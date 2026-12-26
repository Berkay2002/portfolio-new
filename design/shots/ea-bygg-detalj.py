"""EA Bygg & Detalj, from the live site (https://www.eabyggdetalj.se). The client has said yes to pictures, texts and logo; no customer names, faces or addresses.
Only looks: the form is filled in the browser with a made-up job and never sent, and every request that isn't a GET is stopped.
Run: python design/shots/ea-bygg-detalj.py [name ...]"""
import base64, html, os, pathlib, re, shutil, sys
from shots import RAW, Film, ease, make, page, still

SITE = 'https://www.eabyggdetalj.se'
JOB = 'Vi vill byta vår gamla altan mot en ny i trä, ungefär 25 kvadrat, med en bred trappa ner till trädgården.'
LIKE = 'Vi vill ha en altan som den på bilden, ungefär 25 kvadrat, med en bred trappa ner till trädgården.'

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
def press(f, pg, on):
    """An orange ring where the visitor presses. It is drawn over the site, not a part of it."""
    b = on.bounding_box(); x, y = b['x'] + b['width'] / 2, b['y'] + b['height'] / 2
    pg.evaluate("""([x,y])=>{const e=document.body.appendChild(document.createElement('i'));e.style.cssText=`position:fixed;z-index:999;left:${x-34}px;top:${y-34}px;width:68px;height:68px;border:6px solid #f0a020;border-radius:50%`;
      e.animate([{transform:'scale(.3)',opacity:1},{opacity:1,offset:.6},{transform:'scale(1.15)',opacity:0}],{duration:460,easing:'cubic-bezier(.23,1,.32,1)',fill:'both'})}""", [x, y]); f.rest(.42)

def closer(frame, i, wide=2560):
    """The camera goes in on the form, from the whole screen to 800 of its 1280 pixels. Recorded larger, so that it stays sharp."""
    from PIL import Image
    with Image.open(frame) as im:
        w, t = im.width, ease(min(1, max(0, (i - 24) / 54))); a = 1 - .375 * t
        im.convert('RGB').resize((wide, wide * im.height // w), Image.LANCZOS, (0, .168 * im.height * t, w * a, im.height * (.168 * t + a))).save(frame, compress_level=1)

def visit(name, size, scenes, phone=False):
    """Somebody looks at a finished deck, asks for one like it, and writes what they want. It starts from the same picture as the list. A film for each page, put together. The review beside the form is left out: it has a customer's name."""
    to_ = RAW / f'ea-bygg-detalj/{name}'; shutil.rmtree(to_, ignore_errors=True); to_.mkdir(parents=True); n = 0
    for k, (path, act) in enumerate(scenes):
        near = path == ASK and not phone
        with page(width=size[0], height=size[1], px=1290 if phone else 4096 if near else 2560, mobile=phone) as pg:
            go(pg, path); pg.evaluate("[...document.querySelectorAll('main *')].filter(e=>/omdöme|^”/.test(e.textContent)&&!e.querySelector('form,h1')).forEach(e=>e.style.visibility='hidden')")
            act(pg, lambda: Film(pg, f'ea-bygg-detalj/{name}-{k}'))
        for i, frame in enumerate(sorted((RAW / f'ea-bygg-detalj/{name}-{k}').glob('*.png'))):
            if near: closer(frame, i)
            frame.rename(to_ / f'{n:05d}.png'); n += 1
    make(to_, f'ea-bygg-detalj/{name}', 60)
def write(f, pg):
    pg.evaluate("document.querySelector('#message').spellcheck=false"); pg.locator('#message').focus()
    for i in range(0, len(JOB), 2): pg.keyboard.insert_text(JOB[i:i + 2]); f.rest(1 / 15)
    f.rest(2)
DECK, ASK = '/projekt/altan-arbete', '/kontakt?tjanst=altan-staket-uteplats'
def visit_wide():
    def job(pg, film): to(pg, 78); pg.wait_for_timeout(500); f = film(); f.rest(1.3); press(f, pg, pg.get_by_role('link', name='Offert på liknande jobb').first)
    def ask(pg, film): f = film(); f.rest(.7); write(f, pg)
    visit('visit', (1280, 800), [(DECK, job), (ASK, ask)])
def visit_phone():
    def job(pg, film): a = top(pg, 'h1') - 78; to(pg, a); pg.wait_for_timeout(500); f = film(); f.rest(1); move(f, pg, a, a + 130, .8); f.rest(.3); press(f, pg, pg.get_by_role('link', name='Offert på liknande jobb').first)
    def ask(pg, film): to(pg, top(pg, '#project-question') - 80); pg.wait_for_timeout(400); f = film(); f.rest(.7); write(f, pg)
    visit('visit-phone', (430, 560), [(DECK, job), (ASK, ask)], True)

# The scene in the list: a job on the site, the form one comes to from it, and the email the form makes. Three jobs, each with an enquiry that is made up.
JOBS = {
    'altan': ('altan-arbete', 'altan-staket-uteplats', 'Altan och staket', JOB),
    'golv': ('parkett-och-golvsockling', 'golvlaggning', 'Golv', 'Vi vill lägga ny parkett i två rum, ungefär 40 kvadrat, och byta till vita golvsocklar i hela lägenheten.'),
    'renovering': ('lagenhetsrenovering-sickla', 'renovering-ombyggnad', 'Renovering', 'Vi har köpt en trea och vill göra om den helt: nya golv, målade väggar och nya dörrar.'),
}
def job():
    for n, (slug, *_) in JOBS.items():
        with page(width=430, height=700, px=1935, mobile=True) as pg: # its title just under the bar that follows along
            go(pg, f'/projekt/{slug}'); to(pg, top(pg, 'h1') - 71); pg.wait_for_timeout(900); still(pg, f'ea-bygg-detalj/job-{n}')
def ask():
    for n, (_, service, _, said) in JOBS.items():
        with page(width=430, height=700, px=1290, mobile=True) as pg: # what stands under the box is out of the picture
            go(pg, f'/kontakt?tjanst={service}'); pg.add_style_tag(content='header{visibility:hidden!important}'); to(pg, top(pg, '#project-question') - 16); pg.wait_for_timeout(400)
            pg.evaluate("document.querySelector('#message').spellcheck=false"); shot = lambda name: still(pg, f'ea-bygg-detalj/{name}', (0, 0, 430, 388))
            pg.evaluate("[...document.querySelectorAll('main p')].filter(p=>p.textContent.startsWith('Undvik personer')).forEach(p=>p.style.visibility='hidden')")
            if n == 'altan': shot('ask-empty')
            pg.locator('#message').fill(said); pg.evaluate('document.activeElement.blur()'); pg.wait_for_timeout(400); shot(f'ask-{n}')
def mail():
    """The site's own template for the email, filled in here. Nothing is sent. ELIA: a copy of github.com/Berkay2002/Elia."""
    at = pathlib.Path(os.environ['ELIA']); data = lambda f: 'data:image/png;base64,' + base64.b64encode((at / f).read_bytes()).decode()
    photo = '<div style="margin-bottom:28px;"><h2 style="margin:0 0 12px;font-size:17px;line-height:22px;letter-spacing:-0.4px;">1 bifogad bild</h2><img src="%s" width="600" style="display:block;width:100%%;aspect-ratio:1136/408;object-fit:cover;"></div>' % data('public/images/projects/altan-arbete/04.jpg')
    for n, wide, kind, said, sent in [*((n, 430, kind, said, '') for n, (_, _, kind, said) in JOBS.items()), ('photo', 680, 'Altan och staket', LIKE, photo), ('photo-close', 430, 'Altan och staket', LIKE, photo)]:
        v = dict(PREVIEW='', TITLE=kind, NAME='Exempel Exempelsson', EMAIL='exempel@exempel.se', MAILTO='#', PHONE='', MESSAGE=html.escape(said), PHOTOS=sent)
        page_ = re.sub(r'\{\{([A-Z]+)\}\}', lambda m: v[m[1]], (at / 'emails/contact-request.html').read_text()).replace('cid:ea-mark', data('public/images/ea-logga-transparant.png')).replace('cid:ea-plans', data('emails/ritning.png'))
        with page(width=wide, height=900, px=wide * 3) as pg:
            pg.set_content(page_, wait_until='load'); still(pg, f'ea-bygg-detalj/mail-{n}', (0, 0, wide, pg.locator('.button').bounding_box()['y'] + 72))

if __name__ == '__main__':
    for n in sys.argv[1:] or ['visit_wide', 'visit_phone', 'job', 'ask', 'mail']: globals()[n]()
