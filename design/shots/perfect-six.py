"""Perfect Six, the live page (perfect-six-one.vercel.app): three Pokemon he has already, and the team built around them. Everything is worked out in the browser.
On the Mac, for its serif: PYTHONPATH=design/shots ../bin/heavy uv run -q --with playwright --with pillow --with numpy python design/shots/perfect-six.py [wide] [phone]"""
import sys
from shots import page, still
URL = 'https://perfect-six-one.vercel.app'
def built(pg): pg.wait_for_function("!document.body.innerText.includes('Consulting the field guide')", timeout=40000)
def go(pg):
    pg.goto(URL); built(pg)
    for name in ('Magikarp', 'Charmander', 'Eevee'):
        f = pg.get_by_placeholder('Search any Pok').first; f.click(); f.press_sequentially(name, delay=30)
        pg.locator('[role=option]:visible').filter(has_text=name).first.click(); pg.wait_for_timeout(300)
    pg.get_by_role('button', name='Forge').click(); pg.wait_for_timeout(1500); built(pg); pg.wait_for_timeout(2500); pg.mouse.move(1, 1)
    pg.evaluate('document.activeElement.blur()')
def y(pg, text, end=False): b = pg.get_by_text(text, exact=True).first.bounding_box(); return b['y'] + (b['height'] if end else 0)
what = sys.argv[1:] or ['wide', 'phone']
if 'wide' in what:
    with page(None, width=1280, height=1400, px=2880, scheme='dark') as pg:
        go(pg); top = y(pg, 'Team score') - 30
        still(pg, 'perfect-six/cards', (0, top, 1280, y(pg, 'Bug') - 10 - top)); still(pg, 'perfect-six/owned', (0, 74, 1280, top - 74))
if 'phone' in what:
    with page(None, width=430, height=3000, px=1290, scheme='dark', mobile=True) as pg:
        go(pg); t = y(pg, 'Pokémon I already have') - 12; still(pg, 'perfect-six/owned-close', (0, t, 430, y(pg, 'Owned slot 5') - 12 - t))
        pg.evaluate("{ let e = [...document.querySelectorAll('h1,h2,h3')].find((h) => /already have/.test(h.textContent)); while (getComputedStyle(e).borderTopWidth === '0px') e = e.parentElement; e.style.visibility = 'hidden' }") # its lower edge would show above the first card
        still(pg, 'perfect-six/cards-phone', (0, y(pg, 'Gyarados') - 186, 430, 932))
