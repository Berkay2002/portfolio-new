"""Upstage, from a throwaway checkout of the app beside its own stand-in: made-up accounts and history, real artists, and nobody's Spotify.
  git clone --depth 1 https://github.com/Berkay2002/statsforspotify.git ~/r2pics-sfs && cd ~/r2pics-sfs && bun install
  uv run -q --with pillow python design/shots/upstage_artists.py ~/r2pics-sfs   from this repository: the artists' names and pictures
  STAND_IN=15 scripts/stand-in/run.sh up; the same with "with bunx next build", and then "with bunx next start -p 3650"
  APP=http://127.0.0.1:3650 COVERS=http://127.0.0.1:4750 when they run somewhere else. It has to be Maja Lindqvist, or nothing is taken.
Run: python design/shots/statsforspotify.py [name ...]"""
import os, sys
from shots import Film, ease, make, page, still
from upstage_artists import ARTISTS, LEAD

APP, COVERS = os.environ.get('APP', 'http://127.0.0.1:3650'), os.environ.get('COVERS', 'http://127.0.0.1:4750')
DARK = dict(scheme='dark', init="try{localStorage.setItem('theme','dark')}catch{}")
BARE = 'html{scroll-behavior:auto!important}.player,.dock,[class*=player-band],[class*=floating]{display:none!important}'
NO_BAR = '.top-bar{visibility:hidden!important}'

def to(pg, y): pg.evaluate(f'scrollTo(0,{y})')
def top(pg, words, tag='*'): return pg.evaluate('([w,t])=>[...document.querySelectorAll(t)].filter(h=>h.offsetHeight&&h.textContent.trim().startsWith(w)).pop().getBoundingClientRect().top+scrollY', [words, tag])
def move(f, pg, a, b, s): f.each(s, lambda t: to(pg, a + (b - a) * ease(t)))
def live(pg, css=''):
    pg.route('**/*', lambda r: r.continue_() if r.request.method == 'GET' else r.abort())
    pg.goto(APP, wait_until='load'); pg.evaluate('document.fonts.ready'); pg.add_style_tag(content='html{scroll-behavior:auto!important}' + css)
    for y in range(0, 2400, 400): to(pg, y); pg.wait_for_timeout(150)
    to(pg, 0); pg.wait_for_timeout(1200)
def app(pg, path, css=''):
    def r(x):
        u = x.request.url
        if u.startswith('https://i.scdn.co/'): x.fulfill(response=pg.context.request.get(COVERS + u[len('https://i.scdn.co'):]))
        elif u.startswith((APP, COVERS, 'http://localhost:4750')): x.continue_()
        else: x.abort()
    pg.context.route('**/*', r); pg.goto(APP + '/auth/callback?action=login'); pg.wait_for_timeout(500)
    if pg.locator('[data-account="maja"]').count(): pg.click('[data-account="maja"]'); pg.wait_for_timeout(800)
    pg.goto(APP + path, wait_until='load'); pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(1500)
    assert 'Maja Lindqvist' in pg.evaluate('document.body.textContent'), 'not the made-up account'
    pg.add_style_tag(content=BARE + css); pg.wait_for_timeout(600)

FULL = '860,1290,1720,2560,3024,3840' # what stands across a whole screen
UNDER = 60 # the heading's place under the app's bar, so that no strip of the pictures above it is left
def start():
    """Your number 1 was once number 9: the ribbons, then the artists, then a friend's list beside yours."""
    for px, name in ((2080, 'upstage/start-2080'), (2880, 'upstage/start')): # it stands on 72 % of a screen that is 1440 (two pixels a point), 2560 or 3840 wide
        with page(width=1280, height=800, px=px, **DARK) as pg:
            live(pg); a, b = top(pg, 'Your artists', 'h2') - 84, top(pg, 'Compare with friends', 'h2') - UNDER; f = Film(pg, name)
            f.rest(1.8); move(f, pg, 0, a, 1.8); f.rest(1.4); move(f, pg, a, b, 1.6); f.rest(1.6); move(f, pg, b, 0, 2.2); f.rest(.4); f.done()
    make(f.dir, name, 60, '860,1290,2080,2880')
PHONE = 414 # both ends of the phone's film lie between two rows, so that no artist's picture is cut where it rests
def rows(pg): a = top(pg, '14 February') - 16; return a, a + 138.4 # three rows further down
def start_phone():
    """The winner's ribbon followed from number one down to number nine, and up again."""
    with page(width=430, height=PHONE, px=1290, mobile=True, **DARK) as pg:
        live(pg, NO_BAR); a, b = rows(pg); to(pg, a); pg.wait_for_timeout(500); f = Film(pg, 'upstage/start-phone')
        f.rest(1.6); move(f, pg, a, b, 2.4); f.rest(1.4); move(f, pg, b, a, 2.2); f.rest(.4); make(f.done(), 'upstage/start-phone', 60)

def overview():
    with page(width=1280, height=831, px=3024, **DARK) as pg: app(pg, '/dashboard'); make(still(pg, 'upstage/overview'), 'upstage/overview') # ends between two rows
def overview_phone():
    with page(width=430, height=779, px=1290, mobile=True, **DARK) as pg: app(pg, '/dashboard', NO_BAR); make(still(pg, 'upstage/overview-phone', clip=(0, 56, 430, 723)), 'upstage/overview-phone')

SET = "([e,v])=>{Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,v);e.dispatchEvent(new Event('input',{bubbles:true}))}"
def friends(pg, css=''):
    """Iris's page on the day the two have the most artists in common. Gives the slider and that day's number."""
    app(pg, '/dashboard/friends/Iris%20Okafor/7702', css); pg.get_by_text('Most in common').last.click(); to(pg, 0); pg.wait_for_timeout(2500)
    grip = pg.locator('input[type=range]').first.element_handle(); return grip, int(grip.evaluate('e=>e.value')), int(grip.evaluate('e=>e.max'))
def days(name, w, h, px, cut, *sizes):
    """Two friends' lists, and the day is dragged: the bands between the artists they share move from place to place."""
    with page(width=w, height=h, px=px, mobile=w < 500, **DARK) as pg:
        grip, best, _ = friends(pg, NO_BAR if cut else ''); at = [best]
        def day(d):
            if d != at[0]: at[0] = d; pg.evaluate(SET, [grip, str(d)])
        def drag(a, b, s): f.each(s, lambda t: day(round(a + (b - a) * ease(t))))
        f = Film(pg, name, clip=(0, cut, w, h - cut))
        f.rest(1.4); drag(best, best - 20, 3); f.rest(.6); there_and_back(f.dir); make(f.done(), name, 60, *sizes)
def there_and_back(d):
    """The bands get other colours on the way back, so the film would blink where it begins again. Its own frames the other way do not."""
    fs = sorted(d.glob('*.png'))
    for i, p in enumerate(reversed(fs[40:-1])): os.link(p, d / f'{int(fs[-1].stem) + 1 + i:05d}.png')
def friend(): days('upstage/friend', 1280, 812, 3840, 0, FULL)
def friend_close(): days('upstage/friend-close', 430, 812, 1290, 56)

def lead(pg, css=''):
    app(pg, '/dashboard', css); href = pg.evaluate("[...document.querySelectorAll('a')].map(a=>a.getAttribute('href')).find(h=>/\\/artists?\\/.+/.test(h||''))"); assert href, 'no link to the artist'
    pg.goto(APP + href, wait_until='load'); pg.wait_for_timeout(1500); pg.add_style_tag(content=BARE + css); pg.wait_for_timeout(500); assert ARTISTS[LEAD][0] in pg.evaluate("document.querySelector('h1').textContent")
def artist():
    """The whole chart with its months: a line on the page goes on where the band leaves it at the right edge."""
    with page(width=1512, height=1172, px=3840, **DARK) as pg: lead(pg); make(still(pg, 'upstage/artist', clip=(0, 0, 1512, 1171)), 'upstage/artist', 62, FULL) # a point less, or the edge of what comes below shows
def artist_phone():
    with page(width=430, height=860, px=1290, mobile=True, **DARK) as pg: lead(pg, NO_BAR); make(still(pg, 'upstage/artist-phone', clip=(0, 56, 430, 664)), 'upstage/artist-phone')
def older():
    """The four pictures from before, at the same names, sizes and views. They are used where a project has one picture and in its gallery."""
    from PIL import Image
    def put(pg, n): p = still(pg, f'upstage/older-{n}'); Image.open(p).convert('RGB').save(f'public/images/projects/statsforspotify-{n}.webp', quality=84, method=6)
    light = dict(scheme='light', init="try{localStorage.setItem('theme','light')}catch{}")
    with page(width=1280, height=800, px=2560, **light) as pg: live(pg); put(pg, 'start'); to(pg, top(pg, 'Compare with friends', 'h2') - UNDER); pg.wait_for_timeout(500); put(pg, 'friends')
    with page(width=1280, height=831, px=2560, **DARK) as pg: app(pg, '/dashboard'); put(pg, 'overview')
    with page(width=390, height=844, px=1170, mobile=True, **DARK) as pg: app(pg, '/dashboard'); put(pg, 'phone')

def scene():
    """The start page of the portfolio draws on top of these: the same page, light, at rest. Two and three pixels per point, and -x is the wide one for a screen of 3840."""
    from PIL import Image
    for n, w, h, px, m in (('w', 1440, 900, 2880, False), ('x', 1440, 900, 3840, False), ('t', 390, 844, 1170, True)):
        with page(width=w, height=h, px=px, mobile=m, scheme='light', init="try{localStorage.setItem('theme','light')}catch{}") as pg:
            live(pg); p = still(pg, f'upstage/scene-{n}'); Image.open(p).convert('RGB').save(f'public/scene/upstage-{n}.webp', quality=84, method=6)

def look(): # the frames the films begin and turn at
    for n, w, h, m in (('w', 1280, 812, False), ('p', 430, 846, True)):
        with page(width=w, height=h, px=w, mobile=m, **DARK) as pg: print(friends(pg, NO_BAR if m else '')[1:]); still(pg, f'upstage/look-{n}')
    with page(width=430, height=PHONE, px=430, mobile=True, **DARK) as pg:
        live(pg, NO_BAR); a, b = rows(pg); to(pg, a); pg.wait_for_timeout(400); still(pg, 'upstage/look-a'); to(pg, b); pg.wait_for_timeout(400); still(pg, 'upstage/look-b')
    with page(width=1280, height=800, px=1280, **DARK) as pg:
        live(pg)
        for n, y in (('c', top(pg, 'Your artists', 'h2') - 66), ('d', top(pg, 'Compare with friends', 'h2') - UNDER)): to(pg, y); pg.wait_for_timeout(500); still(pg, f'upstage/look-{n}')

if __name__ == '__main__':
    for n in sys.argv[1:] or ['start', 'start_phone', 'overview', 'overview_phone', 'friend', 'friend_close', 'artist', 'artist_phone', 'older', 'scene']: globals()[n]()
