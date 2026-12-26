"""Albyrådet, the new yellow design (https://albyradet-forslag-penseldraget.vercel.app), never the old live site. Only looks.
Names decide what is published: start*, start-phone* and member* show the group photo and wait for a yes (bin/make-public takes them out by
name), so no other name may show it. The words, chill and join pictures end above every photo of a person.
Run: python design/shots/albyradet.py [name ...]"""
import sys
from shots import Film, ease, make, page, still

SITE = 'https://albyradet-forslag-penseldraget.vercel.app'
SEEN = "w=>{const h=[...document.querySelectorAll('h1,h2')].find(h=>(h.id||h.innerText)===w);return h.getBoundingClientRect().top+scrollY}"

def go(pg, path='/'):
    pg.route('**/*', lambda r: r.continue_() if r.request.method == 'GET' else r.abort())
    pg.goto(SITE + path, wait_until='load'); pg.evaluate('document.fonts.ready')
    pg.add_style_tag(content='html{scroll-behavior:auto!important}'); pg.wait_for_timeout(2500) # the strokes are painted once, when they are first seen, and only after the script has come
def to(pg, y): pg.evaluate(f'scrollTo(0,{y})')
def top(pg, id): return pg.evaluate(SEEN, id)
def move(f, pg, a, b, s): f.each(s, lambda t: to(pg, a + (b - a) * ease(t)))

def words():
    """What it works for, each word under its stroke of paint, then Botkyrka Chill as it is painted, and back."""
    with page(width=1280, height=564, px=2560) as pg: # it ends between two lines
        go(pg); a = top(pg, 'mal') - 110; to(pg, a + 130); pg.wait_for_timeout(3000); to(pg, a); pg.wait_for_timeout(2500) # the last stroke of the first view too, so that the end meets the beginning
        b = top(pg, 'chill') - 330; f = Film(pg, 'albyradet/words')
        f.rest(1.6); move(f, pg, a, b, 1.8); f.rest(2.8); move(f, pg, b, a, 1.8); f.rest(.4); make(f.done(), 'albyradet/words', 60)
def words_phone():
    with page(width=430, height=430, px=1290, mobile=True) as pg:
        go(pg); a = top(pg, 'mal') - 86; to(pg, a + 130); pg.wait_for_timeout(3000); to(pg, a); pg.wait_for_timeout(2500)
        b = top(pg, 'chill') - 200; f = Film(pg, 'albyradet/words-phone')
        f.rest(1.6); move(f, pg, a, b, 3); f.rest(2.2); move(f, pg, b, a, 2.2); f.rest(.4); make(f.done(), 'albyradet/words-phone', 60)
def goals_phone():
    """The whole list on a phone, for beside the group photo on a computer."""
    with page(width=430, height=932, px=1290, mobile=True) as pg:
        go(pg); to(pg, top(pg, 'mal') - 86); pg.wait_for_timeout(4500); make(still(pg, 'albyradet/goals-phone', clip=(0, 0, 430, 716)), 'albyradet/goals-phone')
def join():
    """How to become a member, in yellow paint on black."""
    with page(width=1280, height=640, px=2560) as pg:
        go(pg); y = pg.evaluate("()=>[...document.querySelectorAll('h3')].find(h=>h.innerText.startsWith('Fyll')).getBoundingClientRect().top+scrollY"); to(pg, y - 390); pg.wait_for_timeout(4000)
        make(still(pg, 'albyradet/join'), 'albyradet/join')
def join_phone():
    with page(width=430, height=520, px=1290, mobile=True) as pg:
        go(pg); pg.add_style_tag(content='header{visibility:hidden!important}')
        y = pg.evaluate("()=>[...document.querySelectorAll('h3')].find(h=>h.innerText.startsWith('Fyll')).getBoundingClientRect().top+scrollY"); to(pg, y - 180); pg.wait_for_timeout(4000)
        make(still(pg, 'albyradet/join-phone'), 'albyradet/join-phone')
# These three wait for a yes from the group.
def start():
    with page(width=1280, height=768, px=2560) as pg:
        go(pg); pg.wait_for_timeout(2500); b = top(pg, 'mal') - 110; f = Film(pg, 'albyradet/start')
        f.rest(1.8); move(f, pg, 0, b, 2.2); f.rest(2.6); move(f, pg, b, 0, 2.2); f.rest(.4); make(f.done(), 'albyradet/start', 60)
def start_phone():
    with page(width=430, height=932, px=1290, mobile=True) as pg:
        go(pg); pg.wait_for_timeout(2500); make(still(pg, 'albyradet/start-phone'), 'albyradet/start-phone')
def member():
    with page(width=1280, height=800, px=2560) as pg:
        go(pg, '/bli-medlem'); pg.wait_for_timeout(2500); make(still(pg, 'albyradet/member'), 'albyradet/member')

if __name__ == '__main__':
    for n in sys.argv[1:] or ['words', 'words_phone', 'goals_phone', 'join', 'join_phone', 'start', 'start_phone', 'member']: globals()[n]()
