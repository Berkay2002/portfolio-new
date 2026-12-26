"""LiTHePlan, from the live site (https://litheplan.vercel.app). No account: the plan is made from a link the way a friend shares one, and lives in this browser only.
Run: python design/shots/litheplan.py [name ...]"""
import sys
from shots import FOLLOW, Film, ease, make, page, still

SITE = 'https://litheplan.vercel.app'
PLAN = '/profile/6CMJU_7-TDDE01-TDTS08-TGTU99-TDDD04-TDDE45_8-TAOP88-TSBK07-TDDD20_9-TDDE15' # an example: Software Testing and Computer Architecture are at the same time
CLASH, FITS = 'Two courses at the same time.', 'Everything fits.'

def go(pg, path='/'):
    pg.route('**/*', lambda r: r.continue_() if r.request.method in ('GET', 'POST') and SITE in r.request.url or r.request.method == 'GET' else r.abort())
    pg.goto(SITE + path, wait_until='load'); pg.evaluate('document.fonts.ready'); pg.add_style_tag(content='html{scroll-behavior:auto!important}'); pg.wait_for_timeout(1500)
def to(pg, y): pg.evaluate(f'scrollTo(0,{y})')
def top(pg, words, tag='h2'): return pg.evaluate('([w,t])=>[...document.querySelectorAll(t)].find(h=>(h.innerText||"").trim().startsWith(w)).getBoundingClientRect().top+scrollY', [words, tag])
def move(f, pg, a, b, s): f.each(s, lambda t: to(pg, a + (b - a) * ease(t)))
def until(f, pg, words, picture=True, most=12):
    """The page goes on until the words are there; without pictures when it is only on its way to the beginning."""
    for _ in range(most * f.fps):
        if pg.evaluate("w=>[...document.querySelectorAll('span')].some(e=>!e.children.length&&e.textContent.trim().startsWith(w)&&getComputedStyle(e).opacity>.5)", words): return # all the lines are always there, and one is lit
        if picture: f.frame()
        else: pg.clock.run_for(17); pg.evaluate(FOLLOW, 17)
    raise SystemExit(f'never came: {words}')

def plan(name, w, h, px, y0, y1):
    """Two courses clash in red, one of them moves to another term and everything fits; then all three terms, and the courses drop in again."""
    with page(width=w, height=h, px=px, mobile=w < 500, gpu=True) as pg: # gpu: without it the letters on the tilted cards are jagged
        go(pg); pg.get_by_text('Play again').wait_for(timeout=30000); a, b = y0(pg), y1(pg); to(pg, b); pg.wait_for_timeout(1500); to(pg, a); pg.wait_for_timeout(500)
        f = Film(pg, name); pg.get_by_text('Play again').click(); until(f, pg, CLASH, picture=False)
        for _ in range(40): pg.clock.run_for(17); pg.evaluate(FOLLOW, 17) # the red has landed
        f.rest(1); until(f, pg, FITS); f.rest(.8); move(f, pg, a, b, 1.6); f.rest(1.6); move(f, pg, b, a, 1.4)
        pg.get_by_text('Play again').click(); until(f, pg, CLASH); f.rest(.66); make(f.done(), name, 60)
def term8(pg): to(pg, 700); pg.wait_for_timeout(600); return top(pg, 'Term 8', 'h3') - 24 # the plan has unfolded, so it stands where it will be
def start(): plan('litheplan/start', 1280, 800, 2560, lambda pg: 0, lambda pg: 700)
def start_phone(): plan('litheplan/start-phone', 430, 611, 1290, lambda pg: pg.evaluate("[...document.querySelectorAll('button')].find(b=>b.innerText.trim()==='Play again').getBoundingClientRect().top+scrollY") + 4, term8)

def my_plan(pg):
    go(pg, PLAN); pg.get_by_role('button', name='Copy to my plan').click(); pg.wait_for_timeout(800)
    pg.locator('a:visible', has_text='My plan').first.click(); pg.wait_for_url('**/profile/edit'); pg.wait_for_timeout(2500)
    pg.add_style_tag(content='header{visibility:hidden!important}')
def planner():
    """The plan as a timetable, with the clash in red and how many courses fit in every open place."""
    with page(width=1280, height=790, px=3024) as pg:
        my_plan(pg); to(pg, 48); pg.wait_for_timeout(500); make(still(pg, 'litheplan/planner'), 'litheplan/planner')
def planner_close():
    with page(width=430, height=560, px=1290, mobile=True) as pg:
        my_plan(pg); to(pg, top(pg, 'Clash.', '*') - 390); pg.wait_for_timeout(500); make(still(pg, 'litheplan/planner-close'), 'litheplan/planner-close')

def count(name, w, h, px, up):
    """Two courses that can't count together, in the dark version: its ground is the same black as the page's."""
    with page(width=w, height=h, px=px, mobile=w < 500, scheme='dark') as pg:
        go(pg); to(pg, top(pg, 'Two courses can') - up); pg.wait_for_timeout(2500); make(still(pg, name), name)
def count_wide(): count('litheplan/count', 1280, 624, 3024, 24)
def count_close(): count('litheplan/count-close', 430, 590, 1290, 24)

if __name__ == '__main__':
    for n in sys.argv[1:] or ['start', 'start_phone', 'planner', 'planner_close', 'count_wide', 'count_close']: globals()[n]()
