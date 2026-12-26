"""Genomlyst, from its public demo: a static build with example reports whose names are changed. The live app takes payments and is never used.
The build is not in this repo. Copy `dist-demo` from the Genomlyst checkout (pnpm build:demo) to .shots/src/geno-demo; it is read from
there without a server, and every other request is stopped.
Run: python design/shots/genomlyst.py [name ...]"""
import mimetypes, sys
from shots import ROOT, Film, make, page, still

DEMO, SITE = ROOT / '.shots/src/geno-demo', 'http://genomlyst.test'
NO_BAR = 'header:not(article header){display:none!important}'
SHEET = NO_BAR + 'main{padding:0!important;max-width:none!important}article{border-radius:0!important;box-shadow:none!important}' # the paper goes to the edges

def serve(r):
    if not r.request.url.startswith(SITE): return r.abort()
    f = DEMO / r.request.url[len(SITE) + 1:].split('?')[0].split('#')[0]
    if not f.is_file(): f = DEMO / 'index.html'
    r.fulfill(status=200, body=f.read_bytes(), content_type=mimetypes.guess_type(f.name)[0] or 'font/woff2')
def go(pg, path, css):
    pg.route('**/*', serve); pg.goto(SITE + path); pg.add_style_tag(content=css); pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(1800)

def read(name, w, h, px):
    """The finished report, then the same report being read: every figure comes with its page, and at last the stamp."""
    with page(width=w, height=h, px=px, mobile=w < 500, locale='sv-SE') as pg:
        go(pg, '/rapporter/exempel-2024', NO_BAR); f = Film(pg, name)
        f.rest(1.8); pg.get_by_text('Spela upp igen').click()
        for _ in range(60 * 12):
            f.frame()
            if '/rapporter/' in pg.url: break
        f.rest(2.6); make(f.done(), name, 60)
def report(): read('genomlyst/report', 1280, 714, 2560)
def report_phone(): read('genomlyst/report-phone', 430, 858, 1290)

def cost(name, w, h, px):
    """What the flat costs a month, and what it costs when the rate is one percent higher."""
    with page(width=w, height=h, px=px, mobile=w < 500, locale='sv-SE') as pg:
        go(pg, '/rapporter/exempel-2024/manadskostnad', SHEET)
        rate = pg.locator('input').nth(2); rate.scroll_into_view_if_needed()
        if w < 500: pg.evaluate("scrollTo(0,document.querySelectorAll('input')[1].getBoundingClientRect().top+scrollY-24)")
        f = Film(pg, name)
        def rewrite(s):
            rate.click(); rate.select_text(); f.rest(.5)
            for c in s: pg.keyboard.insert_text(c); f.rest(.22)
        f.rest(1.6); rewrite('4,90'); f.rest(2.8); rewrite('3,90'); f.rest(.5); rate.blur(); f.rest(.6); make(f.done(), name, 60)
def monthly_cost(): cost('genomlyst/monthly-cost', 1280, 740, 2560)
def monthly_cost_close(): cost('genomlyst/monthly-cost-close', 430, 620, 1290)

def look(): # the four first frames, to choose the edges by
    for n, w, h, p, css in (('a', 1280, 1100, '', NO_BAR), ('b', 430, 1300, '', NO_BAR), ('c', 1280, 900, '/manadskostnad', SHEET), ('d', 430, 1300, '/manadskostnad', SHEET)):
        with page(width=w, height=h, px=w, mobile=w < 500, locale='sv-SE') as pg: go(pg, '/rapporter/exempel-2024' + p, css); still(pg, 'genomlyst/look-' + n)

if __name__ == '__main__':
    for n in sys.argv[1:] or ['report', 'report_phone', 'monthly_cost', 'monthly_cost_close']: globals()[n]()
