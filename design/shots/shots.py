"""What every shot in this folder is taken with. Stills and films from a real page in a real browser.
Run a shot: uv run -q --with playwright python design/shots/<project>.py
Raw files go to .shots/raw (out of git); make.mjs turns them into the sizes in public/.

A film is not a screen cast: the page's clock stands still, is moved 1/fps second, and one picture is taken. So no frame is ever
dropped, however slow the machine is. That covers timers, requestAnimationFrame, CSS and Web animations and <video>."""
import base64, pathlib, shutil, subprocess, sys
from contextlib import contextmanager
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[2]
RAW = ROOT / '.shots/raw'

FOLLOW = """(ms)=>{const w=window;w.__born??=new WeakMap();w.__at=(w.__at??0)+ms;
 for(const a of document.getAnimations({subtree:true})){ if(a.timeline&&a.timeline!==document.timeline)continue; // scroll driven: the scroll moves it
  if(!w.__born.has(a)){if(a.playState==='finished'||a.playState==='idle')continue;w.__born.set(a,w.__at-(+a.currentTime||0));a.pause()}
  const t=w.__at-w.__born.get(a),end=a.effect?.getComputedTiming().endTime??Infinity;
  if(a.playState!=='paused')continue; if(t>=end)a.finish();else a.currentTime=t}
 return Promise.all([...document.querySelectorAll('video')].filter(v=>!v.srcObject&&(v.dataset.on!==undefined||!v.paused)).map(v=>{v.dataset.on='';v.pause();if(!v.duration)return;
  return new Promise(r=>{const go=()=>r();v.addEventListener('seeked',go,{once:true});setTimeout(go,400);v.currentTime=(v.currentTime+ms/1000)%v.duration})}))}"""

@contextmanager
def page(url=None, width=1280, height=800, px=2560, scheme='light', locale='en-GB', mobile=False, gpu=False, init=None, args=(), **more):
    """A page whose screenshots are `px` pixels wide. A phone: width=430, height=932, px=1290, mobile=True. gpu=True for WebGL."""
    with sync_playwright() as p:
        b = p.chromium.launch(channel='chrome', args=[
            '--disable-site-isolation-trials', '--disable-features=IsolateSandboxedIframes,IsolateOrigins,site-per-process', # a frame of its own process ignores the density and is painted at half size
            '--hide-scrollbars', *(['--use-angle=' + ('metal' if sys.platform == 'darwin' else 'gl-egl'), '--ignore-gpu-blocklist'] if gpu else []), *args])
        c = b.new_context(viewport=dict(width=width, height=height), device_scale_factor=px / width, color_scheme=scheme, locale=locale, timezone_id='Europe/Stockholm', is_mobile=mobile, has_touch=mobile, permissions=['notifications'], **more)
        if init: c.add_init_script(init)
        pg = c.new_page(); pg._px, pg._mobile = px, mobile
        try:
            if url: pg.goto(url, wait_until='load'); pg.evaluate('document.fonts.ready')
            yield pg
        finally: b.close()

def shoot(pg, to, clip=None):
    """The page as it stands, lossless. clip = (x, y, width, height) in CSS pixels of the viewport."""
    cdp = getattr(pg, '_cdp', None)
    if not cdp: # a session of its own has to be told the density too: without it the picture is one pixel per CSS pixel, and the page falls back to 1x after it
        cdp = pg._cdp = pg.context.new_cdp_session(pg); v = pg.viewport_size
        cdp.send('Emulation.setDeviceMetricsOverride', dict(v, deviceScaleFactor=pg._px / v['width'], mobile=pg._mobile))
    a = dict(format='png', optimizeForSpeed=True)
    if clip: # counted from the top of the document
        x, y = pg.evaluate('[scrollX, scrollY]'); a['clip'] = dict(x=clip[0] + x, y=clip[1] + y, width=clip[2], height=clip[3], scale=1)
    pathlib.Path(to).parent.mkdir(parents=True, exist_ok=True)
    pathlib.Path(to).write_bytes(base64.b64decode(cdp.send('Page.captureScreenshot', a)['data']))

def still(pg, name, clip=None):
    """name = 'vokko/call'. Then: node design/shots/make.mjs .shots/raw/vokko/call.png vokko/call"""
    to = RAW / f'{name}.png'; shoot(pg, to, clip); print(to); return to

class Film:
    """film = Film(pg, 'kliv/week'); film.rest(1); film.each(2, lambda t: pg.evaluate(f'scrollTo(0,{900*ease(t)})')); film.done()
    Make it when the page is loaded and ready. From then on the page's time only moves when a picture is taken."""
    def __init__(self, pg, name, fps=60, clip=None):
        self.pg, self.fps, self.clip, self.n = pg, fps, clip, 0
        self.dir = RAW / name; shutil.rmtree(self.dir, ignore_errors=True); self.dir.mkdir(parents=True)
        pg.clock.install(); pg.clock.pause_at(pg.evaluate('Date.now()') / 1000 + .05) # Python counts in seconds
    def frame(self):
        ms = 1000 / self.fps
        self.pg.clock.run_for(round((self.n + 1) * ms) - round(self.n * ms))
        self.pg.evaluate(FOLLOW, ms)
        shoot(self.pg, self.dir / f'{self.n:05d}.png', self.clip); self.n += 1
    def rest(self, seconds):
        for _ in range(round(seconds * self.fps)): self.frame()
    def each(self, seconds, move):
        """move(t) before every picture, t from 0 to 1."""
        k = round(seconds * self.fps)
        for i in range(k): move((i + 1) / k); self.frame()
    def glide(self, seconds, x0, y0, x1, y1):
        """The mouse, the way a hand moves it."""
        self.each(seconds, lambda t: self.pg.mouse.move(x0 + (x1 - x0) * ease(t), y0 + (y1 - y0) * ease(t)))
    def done(self): print(self.dir, self.n, 'frames'); return self.dir

def ease(t): return t * t * t * (t * (6 * t - 15) + 10)

def make(raw, name, *more):
    subprocess.run(['node', 'design/shots/make.mjs', str(raw), name, *map(str, more)], cwd=ROOT, check=True)
