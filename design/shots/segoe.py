"""Windows apps ask for Segoe UI, which only Windows has. Selawik is Microsoft's own free typeface with the same widths.
Once: Selawik_Release.zip from github.com/microsoft/Selawik, unpacked into .shots/fonts/selawik. On the laptop: ../bin/lap -s .shots/fonts/selawik ..."""
import base64
from shots import ROOT

def segoe(pg):
    face = lambda family, weight, file: '@font-face { font-family: "%s"; font-weight: %s; src: url(data:font/woff2;base64,%s) }' % (family, weight, base64.b64encode((ROOT / f'.shots/fonts/selawik/{file}.woff2').read_bytes()).decode())
    pg.add_style_tag(content=''.join(face(f, w, n) for f in ('Segoe UI', 'Segoe UI Variable Text') for w, n in (('100 350', 'selawkl'), ('351 550', 'selawk'), ('551 650', 'selawksb'), ('651 900', 'selawkb'))))
    pg.evaluate('Promise.all([300, 400, 600, 700].map((w) => document.fonts.load(w + " 14px Segoe UI Variable Text")).concat(document.fonts.ready)).then(() => 0)')
