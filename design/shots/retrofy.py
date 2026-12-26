"""Retrofy, a local copy of github.com/Berkay2002/image-editor without an API key: a picture is opened and a request is written, nothing is sent. The picture is a frame of VoxelCraft's hills (design/shots/voxel-project.py),
as .shots/raw/retrofy/hills.png. On the laptop: npm i and next dev -p 8313 in pic-shots/src/image-editor, then ../bin/lap shoot design/shots/retrofy.py"""
import sys
from shots import RAW, page, still
def go(pg):
    pg.goto('http://127.0.0.1:8313'); pg.wait_for_timeout(2500); pg.add_style_tag(content='nextjs-portal{display:none}')
    pg.locator('input[type=file]').first.set_input_files(str(RAW / 'retrofy/hills.png')); pg.wait_for_timeout(3000)
    t = pg.locator('[placeholder^="Describe how you want"]:visible').last; t.fill('Make it evening, with a low sun over the hills.'); t.blur(); pg.wait_for_timeout(3500)
what = sys.argv[1:] or ['wide', 'phone']
if 'wide' in what:
    with page(None, width=1280, height=660, px=2880) as pg: go(pg); still(pg, 'retrofy/edit')
if 'phone' in what:
    with page(None, width=430, height=580, px=1290, mobile=True) as pg: go(pg); still(pg, 'retrofy/edit-phone')
