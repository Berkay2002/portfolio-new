"""Ignition Lab, the lab itself: ignition-lab@19880f4 built with `npm ci && npm run build` in .shots/src-ignition-lab.
Run: ../bin/lap -s .shots/src-ignition-lab/dist shoot design/shots/ignition-lab.py [look] lab lab_phone drive drive_phone crank"""
import functools, http.server, pathlib, sys, threading
from shots import Film, ease, page, shoot, still, RAW, ROOT
from hand import hand, middle
from loop import loop

DIST = ROOT / '.shots/src-ignition-lab/dist'

class Quiet(http.server.SimpleHTTPRequestHandler):
    extensions_map = http.server.SimpleHTTPRequestHandler.extensions_map | {'.js': 'text/javascript'}
    def log_message(self, *a): pass

def lab(width, height, px, **more):
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=DIST)); threading.Thread(target=server.serve_forever, daemon=True).start()
    return page(f'http://127.0.0.1:{server.server_port}/', width, height, px, gpu=True, **more)

def sharp(pg, most=3):
    """The lab draws at most two pixels per point. A phone of today has three."""
    pg.route('**/js/*.js', lambda r: r.fulfill(response=(a := r.fetch()), body=a.text().replace('devicePixelRatio || 1, 2)', f'devicePixelRatio || 1, {most})').replace('devicePixelRatio, 2)', f'devicePixelRatio, {most})')))
    pg.reload(); pg.wait_for_timeout(1200)

def looks(pg, name, clip, *steps):
    for i, step in enumerate(steps):
        step(); pg.wait_for_timeout(1500); shoot(pg, RAW / f'ignition-lab/{name}-look-{i}.png', clip)

mode = lambda m: f'#view-modes button[data-mode={m}]'

def press(film, at, target, seconds):
    to = middle(film.pg, target); film.glide(seconds, *at, *to); film.rest(.15); film.pg.mouse.down(); film.rest(.08); film.pg.mouse.up(); return to

def study(look):
    """The engine runs, cut open. It is pulled apart, turned a little, and put together again."""
    with lab(1280, 840, 2560) as pg:
        pg.wait_for_timeout(1500); hand(pg)
        at = middle(pg, mode('exploded')); at = at[0] + 150, at[1] + 190; pg.mouse.move(*at)
        film = Film(pg, 'ignition-lab/lab'); film.rest(1.6)
        at = press(film, at, mode('exploded'), .7); film.rest(1.1)
        x, y = 620, 400; film.glide(.6, *at, x, y); pg.mouse.down(); film.glide(1.3, x, y, x + 170, y); film.glide(1.3, x + 170, y, x, y); film.rest(.1); pg.mouse.up()
        at = press(film, (x, y), mode('cutaway'), .7); film.rest(.7); press(film, at, '#pause', .8); film.rest(1.4); loop(film, 24)

def study_phone(look):
    with lab(430, 932, 1290, mobile=True) as pg:
        sharp(pg); tap = lambda m: pg.evaluate('(q) => document.querySelector(q).click()', m)
        film = Film(pg, 'ignition-lab/lab-phone', clip=(0, 0, 430, 786)); film.rest(1.8)
        tap(mode('exploded')); film.rest(3.4); tap(mode('cutaway')); film.rest(.9); tap('#pause'); film.rest(1.9); loop(film, 24)

RUN = """() => [...document.querySelectorAll('button')].find((b) => /^(Run scenario|Restart run)$/.test(b.textContent.trim()))"""

def run(pg, name, clip, go):
    """0 to 100 km/h. The film begins in the middle of the run, goes on to the end and starts it again."""
    film = Film(pg, f'ignition-lab/{name}', clip=clip); go(film); first = film.n; film.rest(7.2); loop(film, first + 132)

def drive(look):
    with lab(1280, 840, 2560) as pg:
        pg.wait_for_timeout(1200); pg.get_by_role('button', name='Driving lab').click(); pg.wait_for_timeout(600); hand(pg); pg.evaluate(f'({RUN})().id ||= "go"'); b = '#' + pg.evaluate(f'({RUN})().id')
        x, y = middle(pg, b); at = x + 130, y + 150; pg.mouse.move(*at)
        def go(film): film.rest(.4); press(film, at, b, .6)
        if look: pg.click(b); pg.wait_for_timeout(2600); return shoot(pg, RAW / 'ignition-lab/drive-look-1.png')
        run(pg, 'drive', None, go)

def drive_phone(look):
    with lab(430, 932, 1290, mobile=True) as pg:
        sharp(pg); pg.get_by_role('button', name='Driving lab').click(); pg.wait_for_timeout(600)
        def go(film): film.rest(.7); pg.evaluate(f'({RUN})().click()')
        if look: pg.evaluate(f'({RUN})().click()'); pg.wait_for_timeout(2600); return shoot(pg, RAW / 'ignition-lab/drive-phone-look-0.png')
        run(pg, 'drive-phone', (0, 0, 430, 899), go)

def crank(look):
    """The crankshaft and the pistons alone, close. One cycle, two turns, takes two seconds, so the end meets the beginning."""
    with lab(1280, 840, 5120) as pg:
        sharp(pg, 4); pg.evaluate("""document.querySelectorAll('#layer-list label, #layer-list .layer-row').forEach((r) => { const i = r.querySelector('input'); if (i && i.checked && !/Crank/.test(r.textContent)) i.click() })""")
        pg.add_style_tag(content='header, .layer-panel, aside, .overlay, .sequence, .canvas-note, [class*=panel]:not(.engine-panel), body > :not(main):not(script) { visibility: hidden !important }')  # the panels around it throw a shadow into the picture
        pg.wait_for_timeout(900)
        if look: return shoot(pg, RAW / 'ignition-lab/crank-look.png')
        film = Film(pg, 'ignition-lab/crank', clip=(312, 204, 634, 542)); film.rest(4); film.done()

SHOTS = dict(lab=study, lab_phone=study_phone, drive=drive, drive_phone=drive_phone, crank=crank)
if __name__ == '__main__':
    for n in [a for a in sys.argv[1:] if a != 'look'] or SHOTS: SHOTS[n]('look' in sys.argv)
