"""Primitive UI's documentation, the live page (tddc73.vercel.app), dark. ../bin/lap shoot design/shots/primitive-ui.py [wide] [phone]"""
import sys
from shots import page, still
URL = 'https://tddc73.vercel.app/'
def go(pg, path): pg.goto('about:blank'); pg.goto(URL + path, wait_until='load'); pg.wait_for_timeout(5000) # Flutter starts in the frame
what = sys.argv[1:] or ['wide', 'phone']
if 'wide' in what:
    with page(None, width=1100, height=640, px=2880, scheme='dark') as pg: # narrow enough that the list of headings to the right is gone and the example is large
        go(pg, 'components/primitive-slider'); f = pg.locator('iframe').first.bounding_box()
        pg.evaluate(f"scrollTo({{top: {f['y'] + f['height'] + 14 - 640}, behavior: 'instant'}})"); pg.wait_for_timeout(600); still(pg, 'primitive-ui/slider') # the whole example
    with page(None, width=1100, height=1000, px=2880, scheme='dark') as pg:
        go(pg, 'components/primitive-button'); f = pg.locator('iframe').first.bounding_box(); still(pg, 'primitive-ui/button', (0, 0, 1100, f['y'] + 388)) # to under the sixth variant
if 'phone' in what:
    with page(None, width=430, height=480, px=1290, mobile=True) as pg:
        go(pg, 'demo/index.html#/snippet/primitive_slider'); still(pg, 'primitive-ui/slider-close')
    with page(None, width=430, height=700, px=1290, mobile=True) as pg:
        go(pg, 'demo/index.html#/snippet/primitive_button'); still(pg, 'primitive-ui/button-close', (11, 6, 408, 366))
