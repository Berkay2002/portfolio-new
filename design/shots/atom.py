"""Atom, the app itself in the browser: https://atom-eta-smoky.vercel.app, only looked at.
Run: ../bin/lap shoot design/shots/atom.py cloud_3d cloud_4f controls"""
import json, sys
from shots import RAW, Film, page
from hand import hand, middle
from loop import loop

URL = 'https://atom-eta-smoky.vercel.app/'

def atom(width, height, px, **state):
    state = dict(elementZ=1, n=3, l=2, m=0, colormap='INFERNO', autoRotate=True, hudVisible=False, useBareZ=False) | state
    return page(URL, width, height, px, scheme='dark', gpu=True, init=f"localStorage.setItem('atom-demo-state', {json.dumps(json.dumps(state))})")

def turn(name, first=0, **state):
    """One whole turn takes the app twelve seconds, so the end meets the beginning and the film can open on any picture of it (first). The button in the corner is outside the picture."""
    def shot(look):
        with atom(560, 560, 2240, **state) as pg:
            pg.wait_for_timeout(5000); film = Film(pg, f'atom/{name}', clip=(100, 100, 360, 360)); film.rest(12); film.done()
        files = sorted((RAW / 'atom' / name).glob('*.png'))
        for i, f in enumerate(files): f.rename(f.with_suffix('.tmp'))
        for i, f in enumerate(files): f.with_suffix('.tmp').rename(files[(i - first) % len(files)])
    return shot

def controls(look):
    """Three orbitals chosen in the panel while the cloud turns."""
    with atom(1200, 750, 2560, elementZ=10, useBareZ=True, hudVisible=True, m=-2) as pg:
        pg.wait_for_timeout(4000); hand(pg); chips = pg.get_by_role('radiogroup', name='presets'); at = 430, 600; pg.mouse.move(*at)
        film = Film(pg, 'atom/controls'); film.rest(1.8)
        for name in ('3d_(z²)', '4f_(z³)', '2p_z', '3d_xy'):
            to = middle(pg, chips.get_by_text(name, exact=True)); film.glide(.6, *at, *to); film.rest(.1); pg.mouse.down(); film.rest(.08); pg.mouse.up(); at = to
            pg.wait_for_timeout(700); film.rest(1.7)  # the cloud is worked out beside the page, in real time
        film.glide(.6, *at, 430, 600); film.rest(.5); loop(film, 24)

SHOTS = {'cloud_3d': turn('3d', elementZ=14, useBareZ=True, n=3, l=2, m=-2), 'cloud_4f': turn('4f', first=195, elementZ=14, useBareZ=True, n=4, l=3, m=0), 'controls': controls}
if __name__ == '__main__':
    for n in [a for a in sys.argv[1:] if a != 'look'] or SHOTS: SHOTS[n]('look' in sys.argv)
