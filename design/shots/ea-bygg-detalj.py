"""EA Bygg & Detalj, from the live site (https://www.eabyggdetalj.se). The client has said yes to pictures, texts and logo; no customer names, faces or addresses.
Only looks: the form is filled in the browser with a made-up job and never sent, and every request that isn't a GET is stopped.
The largest start film is encoded once more with -maxrate 32M -bufsize 24M (10 MB in place of 21): only frames in the fastest movement are touched.
Run: python design/shots/ea-bygg-detalj.py [name ...]"""
import sys
from shots import Film, ease, make, page, still

SITE = 'https://www.eabyggdetalj.se'
JOB = 'Vi vill byta vår gamla altan mot en ny i trä, ungefär 25 kvadrat, med en bred trappa ner till trädgården.'

def go(pg, path='/'):
    pg.route('**/*', lambda r: r.continue_() if r.request.method == 'GET' else r.abort())
    pg.goto(SITE + path, wait_until='load'); pg.evaluate('document.fonts.ready')
    pg.add_style_tag(content='html{scroll-behavior:auto!important}'); pg.wait_for_timeout(1200)
    pg.get_by_role('button', name='Endast nödvändiga').click(); pg.wait_for_timeout(600)
    for y in list(range(0, pg.evaluate('document.documentElement.scrollHeight'), 500)): to(pg, y); pg.wait_for_timeout(120)
    to(pg, 0); pg.wait_for_timeout(1500)
def to(pg, y): pg.evaluate(f'scrollTo(0,{y})')
def top(pg, css): return pg.evaluate('c=>document.querySelector(c).getBoundingClientRect().top+scrollY', css)
def move(f, pg, a, b, s): f.each(s, lambda t: to(pg, a + (b - a) * ease(t)))

def start():
    """From the first view down to the finished jobs, with the wooden steps, and there it stays: photographs that move are heavy, and back again would double it."""
    with page(width=1280, height=800, px=2560) as pg:
        go(pg); b = top(pg, '#projects-title') + 8; f = Film(pg, 'ea-bygg-detalj/start')
        f.rest(1.4); move(f, pg, 0, b, 2.2); f.rest(3); make(f.done(), 'ea-bygg-detalj/start', 60)
def start_phone():
    with page(width=430, height=560, px=1290, mobile=True) as pg:
        go(pg); b = top(pg, '#projects-title') + 40; f = Film(pg, 'ea-bygg-detalj/start-phone')
        f.rest(1.6); move(f, pg, 0, b, 2.2); f.rest(3); make(f.done(), 'ea-bygg-detalj/start-phone', 60)

def fill(f, pg, down=0):
    """Somebody asks for a new deck: the kind of work is pressed, and the job is written."""
    f.rest(1); pg.locator('label:visible', has_text='Altan').first.click(); f.rest(.7)
    pg.evaluate("document.querySelector('#message').spellcheck=false"); pg.locator('#message').focus()
    for i in range(0, len(JOB), 2): pg.keyboard.insert_text(JOB[i:i + 2]); f.rest(1 / 15)
    f.rest(2.2)
def quote():
    with page(width=1280, height=644, px=2560) as pg:
        go(pg, '/kontakt'); f = Film(pg, 'ea-bygg-detalj/quote'); fill(f, pg); make(f.done(), 'ea-bygg-detalj/quote', 60)
def quote_close():
    with page(width=430, height=436, px=1290, mobile=True) as pg:
        go(pg, '/kontakt'); pg.add_style_tag(content='header{visibility:hidden!important}'); to(pg, top(pg, '#project-question') - 20); pg.wait_for_timeout(400)
        f = Film(pg, 'ea-bygg-detalj/quote-close'); fill(f, pg); make(f.done(), 'ea-bygg-detalj/quote-close', 60)

if __name__ == '__main__':
    for n in sys.argv[1:] or ['start', 'start_phone', 'quote', 'quote_close']: globals()[n]()
