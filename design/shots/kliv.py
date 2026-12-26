"""KLIV IF, from the live site (https://www.klivif.se). Only looks: every request that isn't a GET is stopped.
The club's photos show children, so nothing here may come near one: the judo part of the start page ends above its photo, and the
other pictures are the drawn parts of the judo page.
Run: python design/shots/kliv.py [name ...]   (each name on its own, so they can run side by side)"""
import sys
from shots import Film, ease, make, page, still

SITE = 'https://www.klivif.se'
WIDE, PHONE = dict(width=1280, height=788, px=2560), dict(width=430, height=932, px=1290, mobile=True)

def go(pg, path, warm=True):
    pg.route('**/*', lambda r: r.continue_() if r.request.method == 'GET' else r.abort())
    pg.goto(SITE + path, wait_until='load'); pg.evaluate('document.fonts.ready')
    pg.add_style_tag(content='html{scroll-behavior:auto!important}')
    if warm: # everything that is fetched on the way down
        for y in range(0, pg.evaluate('document.documentElement.scrollHeight'), 600): to(pg, y); pg.wait_for_timeout(60)
def to(pg, y): pg.evaluate(f'scrollTo(0,{y})')
def top(pg, css): return pg.evaluate('c=>document.querySelector(c).getBoundingClientRect().top+scrollY', css)
def heading(pg, words): return pg.evaluate('w=>[...document.querySelectorAll("h2")].find(h=>h.innerText.replace(/[\\s\\u2060]+/g," ").startsWith(w)).getBoundingClientRect().top+scrollY', words)

def part(pg, words): # the section, since a heading may be sticky
    return pg.evaluate('w=>[...document.querySelectorAll("h2")].find(h=>h.innerText.replace(/[\\s\\u2060]+/g," ").startsWith(w)).closest("section").getBoundingClientRect().top+scrollY', words)
def before_photo(pg): # the lowest place where nothing of the photo after the week is seen
    return pg.evaluate('()=>{const s=[...document.querySelectorAll("h2")].find(h=>h.innerText.startsWith("Måndagar")).closest("section").getBoundingClientRect();return Math.floor(s.bottom+scrollY-innerHeight)-1}')
NO_BAR = 'header{visibility:hidden!important}'

def there_and_back(film, pg, y0, y1, still_=1.2, move=2.2, hold=2.6):
    film.rest(still_); film.each(move, lambda t: to(pg, y0 + (y1 - y0) * ease(t)))
    film.rest(hold); film.each(move, lambda t: to(pg, y1 + (y0 - y1) * ease(t))); film.rest(.4)

def week():
    """Judo for children 7 to 12, and Monday that grows down the whole week when the page moves."""
    with page(**WIDE) as pg:
        go(pg, '/'); y = heading(pg, 'Judo för barn') - 92; to(pg, y); pg.wait_for_timeout(500)
        f = Film(pg, 'kliv/week'); there_and_back(f, pg, y, before_photo(pg)); make(f.done(), 'kliv/week', 60)
def week_phone():
    with page(**PHONE) as pg:
        go(pg, '/'); y = heading(pg, 'Judo för barn') - 80; to(pg, y); pg.wait_for_timeout(500)
        f = Film(pg, 'kliv/week-phone'); there_and_back(f, pg, y, before_photo(pg)); make(f.done(), 'kliv/week-phone', 60)
def crop(name, words, down, width, height, px):
    with page(width=width, height=height, px=px, mobile=width < 500) as pg:
        go(pg, '/judo'); pg.add_style_tag(content=NO_BAR); to(pg, part(pg, words) + down); pg.wait_for_timeout(2500)
        make(still(pg, name), name)
def first_time():
    """The five steps to a first training, drawn as a staircase."""
    crop('kliv/first-time', 'Så går det', 118, 1280, 640, 3024)
def first_time_close(): crop('kliv/first-time-close', 'Så går det', 40, 430, 560, 1290)
def way():
    """The way from the underground to the hall, drawn by the site itself."""
    crop('kliv/way', 'Så hittar du', 349, 1280, 646, 2560)
def way_close(): crop('kliv/way-close', 'Så hittar du', 40, 430, 594, 1290)
def monday_phone():
    with page(**PHONE) as pg:
        go(pg, '/judo'); to(pg, heading(pg, 'Varje måndag') - 190); pg.wait_for_timeout(2500)
        make(still(pg, 'kliv/monday-phone'), 'kliv/monday-phone')

if __name__ == '__main__':
    for n in sys.argv[1:] or ['week', 'week_phone', 'first_time', 'first_time_close', 'way', 'way_close', 'monday_phone']: globals()[n]()
