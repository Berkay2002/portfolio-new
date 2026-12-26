"""Finly, with the example plan it offers on its first page. Nothing leaves the browser.
First: a clone of github.com/Berkay2002/Finly in .shots/src/Finly, npm ci, npx vite build, npx vite preview --port 8311
Then: ../bin/lap -p 8311 shoot design/shots/finly.py [wide] [phone]"""
import os, sys
os.environ['LANGUAGE'] = 'sv' # Chrome writes the date field in its own language
from shots import page, still

URL = 'http://127.0.0.1:8311'
PURCHASE = {'What is it?': 'MacBook Air', 'Price': '15990', 'Selling the old one': '3000', 'Accessories and setup': '790', 'Worth when you sell it': '5000', 'Insurance per month': '59', 'Software and subscriptions per month': '0'}

def plan(pg):
    pg.clock.set_fixed_time('2026-10-07T09:20:00+02:00')
    pg.goto(URL + '/welcome')
    pg.get_by_role('button', name='example').or_(pg.get_by_role('button', name='sample')).or_(pg.get_by_role('button', name='demo')).first.click()
    pg.wait_for_timeout(1500)

def box(pg, text): return pg.get_by_text(text).first.evaluate_handle("e=>{while(parseFloat(getComputedStyle(e).borderTopLeftRadius)<8||e.offsetWidth<150)e=e.parentElement;return e}").as_element()

def afford(pg):
    pg.goto(URL + '/planning'); pg.get_by_role('button', name='Computer').click()
    for label, value in PURCHASE.items(): pg.get_by_label(label, exact=False).first.fill(value)
    pg.evaluate('document.activeElement.blur()'); pg.wait_for_timeout(700)

what = sys.argv[1:] or ['wide', 'phone']
if 'wide' in what:
    with page(None, width=1440, height=777, px=2880) as pg: # narrower than 1440 its cards cut their own numbers
        plan(pg); still(pg, 'finly/dashboard')
    with page(None, width=1440, height=1300, px=2880) as pg:
        plan(pg); afford(pg); card = box(pg, 'Can I afford this?')
        pg.set_viewport_size(dict(width=1440, height=round(card.evaluate('e=>e.offsetHeight')) + 34)); pg.wait_for_timeout(300) # the whole card and nothing after it
        card.evaluate('e=>scrollTo({top:e.getBoundingClientRect().top+scrollY-16,behavior:"instant"})'); pg.wait_for_timeout(500); still(pg, 'finly/afford')
if 'phone' in what:
    with page(None, width=430, height=932, px=1290, mobile=True) as pg:
        plan(pg); still(pg, 'finly/dashboard-phone')
    with page(None, width=430, height=2900, px=1290, mobile=True) as pg:
        plan(pg); afford(pg)
        top = box(pg, 'fits comfortably').bounding_box(); end = box(pg, 'Owning it per month').bounding_box()
        still(pg, 'finly/afford-close', (0, top['y'] - 12, 430, end['y'] + end['height'] - top['y'] + 24)) # the answer
