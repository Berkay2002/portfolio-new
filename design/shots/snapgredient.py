"""Snapgredient: two of its own screens in Flutter for the web, with made-up food (snapgredient/main_shots.dart). On the laptop, in pic-shots/src/tdde02 (a clone of github.com/Berkay2002/tdde02): the file into lib/,
flutter pub get, dart run build_runner build, flutter build web --release --no-web-resources-cdn -t lib/main_shots.dart, python3 -m http.server 8314 -d build/web. Then ../bin/lap shoot design/shots/snapgredient.py"""
import sys
from shots import page, still
def go(pg, screen): pg.goto(f'http://127.0.0.1:8314/?screen={screen}'); pg.wait_for_timeout(6000)
STEPS = 6; TICKS = [int(a) for a in sys.argv[2:] or [586, 642]] # turns of the wheel, and the boxes to tick
what = sys.argv[1:2] or ['recipe', 'ingredients']
if 'recipe' in what:
    with page(None, width=448, height=758, px=1290) as pg:
        go(pg, 'recipe'); pg.mouse.move(200, 400); [(pg.mouse.wheel(0, 314), pg.wait_for_timeout(250)) for _ in range(STEPS)]; pg.wait_for_timeout(700)
        for y in TICKS: pg.mouse.click(68, y); pg.wait_for_timeout(300)
        pg.mouse.move(2, 2); pg.wait_for_timeout(700); still(pg, 'snapgredient/recipe')
if 'ingredients' in what:
    with page(None, width=448, height=758, px=1290) as pg: go(pg, 'ingredients'); still(pg, 'snapgredient/ingredients')
