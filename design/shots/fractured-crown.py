"""Fractured Crown, in the game's own demo page with made-up players. First: a clone in .shots/src/fractured-crown, bun install, python design/shots/fractured-crown/setup.py .shots/src/fractured-crown,
npx vite build, npx vite preview --port 8312. Then: ../bin/lap -p 8312 shoot design/shots/fractured-crown.py. Its server is never asked for anything but the background picture."""
import sys
from shots import page, still
URL = 'http://127.0.0.1:8312'
def ready(pg):
    pg.route('**/*supabase.co/**', lambda r: r.continue_() if '/storage/' in r.request.url else r.abort())
    pg.goto(URL + '/demo'); pg.add_style_tag(content='.fixed.bottom-4.right-4,img[src*="in-game-background"]{display:none!important} span:has(> img[alt="loyalist"]){display:none!important}') # the panel that steers the demo, and a background whose server is gone; and the badge with a drawn knight, since the site shows no generated people
    pg.get_by_text('Break the seal').click(); pg.wait_for_timeout(2500)
    pg.locator('button:visible').last.click(); pg.wait_for_timeout(4500)
what = sys.argv[1:] or ['wide', 'phone']
if 'wide' in what:
    with page(None, width=1440, height=900, px=3703, scheme='dark') as pg: ready(pg); still(pg, 'fractured-crown/council', (320, 45, 1120, 596)) # without the column to the left, so that the choice can be read
if 'phone' in what:
    with page(None, width=430, height=932, px=1290, scheme='dark', mobile=True) as pg: ready(pg); pg.evaluate("{ let c = [...document.querySelectorAll('*')].filter(e => !e.children.length && e.textContent.trim() == 'Chronicle' && e.offsetWidth).at(-1); while (c.offsetHeight < 100) c = c.parentElement; c.style.marginTop = '56px' }; document.querySelectorAll('[data-radix-scroll-area-viewport]').forEach(e => e.scrollTop -= 11)"); pg.wait_for_timeout(400); still(pg, 'fractured-crown/council-close', (0, 0, 430, 846)) # the panel under the choice stands lower, so that the page's crop on a phone ends between them
