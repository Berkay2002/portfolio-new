"""Stackkit's customizer, the live page (stackkit-customizer.vercel.app); nothing is sent. ../bin/lap shoot design/shots/stackkit.py"""
from shots import page, still
URL = 'https://stackkit-customizer.vercel.app'
def go(pg): pg.goto(URL, wait_until='load'); pg.wait_for_timeout(1500)
with page(None, width=1440, height=900, px=3024) as pg:
    go(pg); still(pg, 'stackkit/customizer', (40, 0, 1360, 718)) # between the rows: the preset whole, the command whole, the next heading whole
with page(None, width=900, height=1400, px=2880) as pg:
    go(pg)
    s = pg.locator('section.step').nth(1); b = s.bounding_box()
    r = pg.evaluate("s=>{const c=[...s.querySelectorAll('*')].filter(e=>getComputedStyle(e).borderRadius!='0px'&&e.getBoundingClientRect().height>90&&e!==s).map(e=>e.getBoundingClientRect());return [Math.min(...c.map(r=>r.x)),Math.min(...c.map(r=>r.y)),Math.max(...c.map(r=>r.right)),Math.max(...c.map(r=>r.bottom))]}", s.element_handle())
    m = r[0] - b['x'] - 1
    still(pg, 'stackkit/choices', (r[0] - m, b['y'] + 2, r[2] - r[0] + 2 * m, r[3] - b['y'] + m - 2))
with page(None, width=1280, height=2000, px=4096) as pg:
    go(pg); a = pg.locator('aside.summary').bounding_box(); t = lambda n: pg.locator('aside.summary').get_by_text(n, exact=True).first.bounding_box()
    y = t('Resolved modules')['y'] + 22; still(pg, 'stackkit/needed', (a['x'] + 2, y, a['width'] - 4, t('db/sqlalchemy')['y'] + 24 - y)) # seven rows, under the heading
with page(None, width=430, height=932, px=1290, mobile=True) as pg:
    go(pg); still(pg, 'stackkit/customizer-phone')
