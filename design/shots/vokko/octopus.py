"""The octopus Maya draws in Sketch: strokes on the game's own board (800 x 600, its six colours, its three pens), as a hand with a mouse makes them."""
import math, random
INK, RED, BLUE, GREEN, ORANGE, WHITE = range(6)
THIN, MEDIUM, THICK = range(3)

def curve(pts, n=16):
    """A smooth line through the points (Catmull-Rom)."""
    p = [pts[0], *pts, pts[-1]]; out = []
    for i in range(1, len(p) - 2):
        a, b, c, d = p[i - 1:i + 3]
        for k in range(n):
            t = k / n
            out.append(tuple(.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3) for j in (0, 1)))
    return out + [pts[-1]]

def strokes():
    r = random.Random(7); S = []
    def put(c, w, pts, shake=1.1):
        dx = dy = 0; line = []
        for x, y in pts:
            dx = .8 * dx + r.gauss(0, shake * .5); dy = .8 * dy + r.gauss(0, shake * .5)
            line.append((min(800, max(0, round(x + dx))), min(600, max(0, round(y + dy)))))
        S.append((c, w, line))
    def ring(cx, cy, rx, ry, a=0, b=2 * math.pi + .25, n=34): return [(cx + rx * math.cos(a + (b - a) * i / n), cy + ry * math.sin(a + (b - a) * i / n)) for i in range(n + 1)]
    # the sea floor, scribbled
    put(GREEN, THICK, curve([(0, 585), (110, 572), (230, 590), (360, 577), (500, 591), (640, 574), (800, 588)]))
    # eight arms, thick, then a second pass that makes them fat at the root
    arms = [[(330, 330), (250, 380), (170, 370), (120, 300), (150, 250), (190, 275)], [(340, 350), (260, 430), (170, 460), (90, 430), (62, 372)],
            [(355, 360), (310, 450), (235, 520), (150, 530), (110, 500)], [(380, 365), (365, 460), (330, 540), (270, 560)],
            [(420, 365), (435, 460), (470, 540), (530, 555)], [(445, 360), (490, 450), (565, 515), (650, 520), (685, 480)],
            [(460, 350), (540, 425), (630, 445), (710, 405), (735, 345)], [(470, 330), (550, 370), (625, 350), (668, 280), (640, 232), (600, 255)]]
    for a in arms:
        c = curve(a); put(ORANGE, THICK, c)
        put(ORANGE, THICK, [(x + 9, y + 5) for x, y in c[:len(c) // 2]])
    # the head: outline, then filled the way one fills with a mouse, to and fro
    put(ORANGE, THICK, ring(400, 225, 118, 128))
    put(ORANGE, THICK, [p for i in range(18) for y in [112 + i * 14] for h in [112 * math.sqrt(max(0, 1 - ((y - 225) / 124) ** 2))] for p in ([(400 - h, y), (400, y + 3), (400 + h, y + 5)] if i % 2 == 0 else [(400 + h, y), (400, y + 3), (400 - h, y + 5)])], .6)
    put(ORANGE, THICK, curve([(300, 300), (350, 350), (400, 360), (450, 350), (500, 300)])); put(ORANGE, THICK, curve([(320, 325), (400, 345), (480, 325)]))
    # suckers
    for a in arms:
        c = curve(a)
        for k in (.42, .56, .7, .84): x, y = c[int(k * (len(c) - 1))]; put(WHITE, MEDIUM, [(x, y), (x + 1, y + 1)], 0)
    # face
    for x in (355, 445):
        put(WHITE, THICK, ring(x, 235, 17, 21)); put(WHITE, THICK, [(x - 8, 228), (x + 8, 242), (x - 6, 246), (x + 6, 224)])
        put(INK, MEDIUM, ring(x, 235, 30, 34)); put(INK, THICK, [(x + 6, 243), (x + 8, 245)], 0); put(WHITE, THIN, [(x + 10, 238), (x + 11, 239)], 0)
    put(INK, MEDIUM, curve([(352, 296), (375, 316), (402, 322), (430, 314), (450, 294)]))
    put(RED, MEDIUM, curve([(300, 288), (312, 280), (322, 290)])); put(RED, MEDIUM, curve([(478, 290), (490, 280), (500, 288)]))
    # a party hat
    put(BLUE, MEDIUM, [(338, 112), (376, 20), (384, 16), (452, 100)], .8); put(BLUE, MEDIUM, curve([(336, 114), (392, 122), (454, 102)]))
    put(BLUE, THICK, [(358, 98), (380, 44), (386, 60), (372, 96), (396, 66), (392, 102), (412, 78), (414, 100), (430, 94)], .8)
    put(RED, THICK, [(381, 14), (385, 12)], 0); put(WHITE, MEDIUM, [(378, 74), (379, 75)], 0); put(WHITE, MEDIUM, [(404, 90), (405, 91)], 0); put(WHITE, MEDIUM, [(368, 96), (369, 97)], 0)
    # bubbles, a fish that wonders, weed
    for x, y, q in ((545, 130, 13), (575, 88, 20), (556, 40, 9), (235, 150, 11), (212, 104, 17)): put(BLUE, THIN if q < 12 else MEDIUM, ring(x, y, q, q, n=18), .6)
    put(RED, MEDIUM, curve([(742, 170), (700, 142), (655, 160), (640, 176), (658, 194), (700, 206), (742, 178)])); put(RED, MEDIUM, [(740, 174), (776, 148), (772, 204), (741, 176)]); put(INK, MEDIUM, [(668, 172), (669, 173)], 0)
    for x in (40, 72, 748): put(GREEN, MEDIUM, curve([(x, 575), (x - 14, 530), (x + 12, 490), (x - 8, 450), (x + 6, 415)]))
    return S

def batches():
    """As the game sends them: at most 300 points at a time, the pen's id kept."""
    out = []
    for i, (c, w, p) in enumerate(strokes(), 1):
        for k in range(0, len(p), 40): out.append(dict(id=i, c=c, w=w, p=[v for q in p[max(0, k - 1):k + 40] for v in q]))
    return out

if __name__ == '__main__':
    col = ['#202124', '#e8453c', '#3b7ded', '#2fa84f', '#f29d38', '#ffffff']; wid = [3, 8, 20]
    print('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><rect width="800" height="600" fill="#fff"/>' + ''.join(f'<polyline fill="none" stroke="{col[b["c"]]}" stroke-width="{wid[b["w"]]}" stroke-linecap="round" stroke-linejoin="round" points="{" ".join(map(str, b["p"]))}"/>' for b in batches()) + '</svg>')
