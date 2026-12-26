"""Makes the display face: Anybody (OFL) at its heaviest weight, every corner a little soft, as heavy type gets in print.
Keeps the width axis, so each word can be stretched until it fills its line.
python3 make.py Anybody.ttf out-folder   (needs fonttools and brotli)"""
import math, os, sys, json
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables._g_l_y_f import Glyph, GlyphCoordinates
from fontTools.varLib import instancer, build
from fontTools.otlLib.builder import buildStatTable
from fontTools.designspaceLib import DesignSpaceDocument, AxisDescriptor, SourceDescriptor
from fontTools.subset import Subsetter, Options
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
import array
src, out = sys.argv[1], sys.argv[2]
WIDTHS = [50, 75, 100, 125, 150]
TEXT = ''.join(map(chr, range(32, 127))) + 'ÅÄÖåäöéÉüÜ·’‘“”„–—…&×°'
R = 62  # corner radius in font units (cap height is 1350)

def master(w):
    f = instancer.instantiateVariableFont(TTFont(src), {'wght': 900, 'wdth': w}, overlap=instancer.OverlapMode.KEEP_AND_DONT_SET_FLAGS)
    o = Options(); o.layout_features = ['kern', 'mark', 'ccmp']; o.name_IDs = ['*']; o.notdef_outline = True; o.hinting = False
    s = Subsetter(o); s.populate(text=TEXT); s.subset(f)
    gs = f.getGlyphSet(); glyf = f['glyf']
    for n in f.getGlyphOrder():
        if glyf[n].isComposite():
            pen = TTGlyphPen(None); rec = DecomposingRecordingPen(gs); gs[n].draw(rec); rec.replay(pen); glyf[n] = pen.glyph()
    return f
fonts = [master(w) for w in WIDTHS]
for f in fonts:
    for t in ('GSUB', 'STAT', 'MVAR', 'HVAR', 'prep', 'gasp', 'GDEF'):
        if t in f: del f[t]

def contours(g):
    if g.numberOfContours <= 0: return []
    c, ends, fl = g.coordinates, g.endPtsOfContours, g.flags; a = 0; r = []
    for e in ends: r.append([(c[i][0], c[i][1], fl[i] & 1) for i in range(a, e + 1)]); a = e + 1
    return r
def sharp(p, q, s):
    a = math.atan2(q[1] - p[1], q[0] - p[0]); b = math.atan2(s[1] - q[1], s[0] - q[0])
    return abs((b - a + math.pi) % (2 * math.pi) - math.pi) > math.radians(28)
def seam(s, k, i):  # a corner where two pieces of a letter meet stays sharp, or a slit shows between them
    return any(math.dist(s[k][i][:2], q[:2]) < 4 for j, c in enumerate(s) if j != k for q in c)
for n in fonts[0].getGlyphOrder():
    sets = [contours(f['glyf'][n]) for f in fonts]
    if not sets[0]: continue
    assert len({tuple(len(c) for c in s) for s in sets}) == 1, n
    mark = [[not any(seam(s, k, i) for s in sets) and any(c[i][2] and c[i - 1][:2] != c[i][:2] and c[i][:2] != c[(i + 1) % len(c)][:2] and sharp(c[i - 1], c[i], c[(i + 1) % len(c)]) for c in (s[k] for s in sets)) for i in range(len(sets[0][k]))] for k in range(len(sets[0]))]
    for f, s in zip(fonts, sets):
        P, F, E = [], [], []
        for k, c in enumerate(s):
            for i, p in enumerate(c):
                if not mark[k][i]: P.append(p[:2]); F.append(p[2]); continue
                a, b = c[i - 1], c[(i + 1) % len(c)]
                def toward(q):
                    d = math.hypot(q[0] - p[0], q[1] - p[1]) or 1; t = min(.42, R / d); return (p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t)
                P += [toward(a), p[:2], toward(b)]; F += [1, 0, 1]
            E.append(len(P) - 1)
        g = Glyph(); g.numberOfContours = len(E); g.coordinates = GlyphCoordinates([(round(x), round(y)) for x, y in P]); g.flags = array.array('B', F); g.endPtsOfContours = E
        g.program = __import__('fontTools.ttLib.tables.ttProgram', fromlist=['Program']).Program(); g.program.fromBytecode([])
        g.recalcBounds(f['glyf']); f['glyf'][n] = g
ds = DesignSpaceDocument(); ax = AxisDescriptor(); ax.tag, ax.name, ax.minimum, ax.default, ax.maximum = 'wdth', 'Width', 50, 100, 150; ds.addAxis(ax)
for w, f in zip(WIDTHS, fonts):
    for r in f['name'].names:
        if r.nameID in (1, 16): r.string = 'Full Colour'
        if r.nameID in (4,): r.string = 'Full Colour Black'
        if r.nameID in (6,): r.string = 'FullColour-Black'
    p = f'/tmp/colour/m{w}.ttf'; f.save(p); s = SourceDescriptor(); s.path = p; s.location = {'Width': w}; s.familyName = 'Full Colour'; s.styleName = str(w); ds.addSource(s)
vf, _, _ = build(ds, exclude=['HVAR', 'MVAR', 'STAT', 'GSUB'])
# Without a STAT table Safari takes this for one of Apple's old variable fonts and draws every word in the narrowest letters.
buildStatTable(vf, [dict(tag='wdth', name='Width', values=[dict(value=v, name=n, flags=2 if v == 100 else 0) for v, n in ((50, 'Narrow'), (100, 'Normal'), (150, 'Wide'))])])
vf.flavor = 'woff2'; vf.save(os.path.join(out, 'full-colour.woff2'))
# advance widths, so the server can stretch a word to its line without any script in the browser
cap = fonts[0]['OS/2'].sCapHeight
json.dump({'widths': WIDTHS, 'cap': cap / 2000, 'adv': {ch: [round(f['hmtx'][f.getBestCmap()[ord(ch)]][0] / 2000, 4) for f in fonts] for ch in TEXT if ord(ch) in fonts[0].getBestCmap()}}, open(os.path.join(out, 'full-colour.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print(os.path.getsize(os.path.join(out, 'full-colour.woff2')), len(vf.getGlyphOrder()), 'GPOS' in vf)
