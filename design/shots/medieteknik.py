"""The start page of https://medieteknik.nu, only looked at. ../bin/lap shoot design/shots/medieteknik.py"""
import sys
from shots import page, still
def go(pg): pg.goto('https://medieteknik.nu/'); pg.wait_for_timeout(5000)
what = sys.argv[1:] or ['wide', 'phone']
if 'wide' in what:
    with page(None, width=1440, height=1060, px=2880) as pg: go(pg); still(pg, 'medieteknik/start', (0, 0, 1440, 872)) # down to the white under the wave, before the text
if 'phone' in what:
    with page(None, width=360, height=600, px=1290, mobile=True) as pg: go(pg); still(pg, 'medieteknik/start-close', (0, 0, 360, 494))
