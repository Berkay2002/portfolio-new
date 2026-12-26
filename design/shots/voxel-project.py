"""VoxelCraft, the real engine: voxel-project@ecfbbe4 with design/shots/voxel-project/film.patch. The patch draws to a hidden picture of any size,
moves the camera by numbers instead of by a hand, waits for all land before each picture, and lets a Mac (OpenGL 4.1) run it.
Build: clone the repo to .shots/src-voxel-project, git apply the patch, cmake -G Ninja -DCMAKE_BUILD_TYPE=Release -B ../voxel-build, ninja.
Run: ../bin/heavy python3 design/shots/voxel-project.py hills|night|caves     drawn at twice the size and scaled down, which smooths the edges
     python3 design/shots/voxel-project.py look 'x y z yaw pitch fov time' ...   one sheet of small pictures, .shots/raw/voxel-project/look.png"""
import math, os, pathlib, subprocess, sys, threading

ROOT = pathlib.Path(__file__).resolve().parents[2]; RAW = ROOT / '.shots/raw/voxel-project'; BUILD = ROOT / '.shots/voxel-build'
RAW.mkdir(parents=True, exist_ok=True)

def draw(lines, w, h, *out):
    """lines: x y z yaw pitch fov time seconds crosshair action block, see Application::Film."""
    engine = subprocess.Popen(['./VoxelEngine'], cwd=BUILD, env=os.environ | dict(FILM=f'{w} {h}'), stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
    encoder = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{w}x{h}', '-r', '60', '-i', '-', *out], stdin=engine.stdout)
    engine.stdout.close()
    engine.stdin.write(''.join(' '.join(f'{v:.5f}' if isinstance(v, float) else str(v) for v in l) + '\n' for l in lines).encode()); engine.stdin.close()
    assert encoder.wait() == 0 and engine.wait() == 0

def look(views):
    lines = [tuple(float(v) for v in s.split()) + (1.0, 0, 0, 0) for s in views]
    cols = min(4, len(lines))
    draw(lines, 1280, 800, '-vf', f'vflip,scale=640:-1:flags=area,tile={cols}x{math.ceil(len(lines) / cols)}', '-frames:v', '1', RAW / 'look.png')

ease = lambda t: t * t * t * (t * (6 * t - 15) + 10)

def blocks(x, y, z, box):
    """The solid blocks of a box (x0, x1, y0, y1, z0, z1), from the engine itself."""
    out = subprocess.run(['./VoxelEngine'], cwd=BUILD, env=os.environ | dict(FILM='16 10', BLOCKS=' '.join(map(str, box))), input=f'{x} {y} {z} 0 0 70 .5 0 0 0 0\n'.encode(), capture_output=True).stderr.decode(errors='replace')
    return {tuple(map(int, l.split()[1:4])) for l in out.splitlines() if l.startswith('block ')}

def hit(solid, eye, to):
    """The first block on the way from the eye to a point."""
    d = [b - a for a, b in zip(eye, to)]; n = math.hypot(*d); s = 0
    while s < n + .5:
        b = tuple(math.floor(a + v / n * s) for a, v in zip(eye, d))
        if b in solid: return b
        s += .02

def aim(eye, to):
    x, y, z = (b - a for a, b in zip(eye, to)); return math.degrees(math.atan2(z, x)) % 360, math.degrees(math.atan2(y, math.hypot(x, z)))

DUG = 24
def caves(px=2, look=False):
    """Digging out: the hole gets larger block by block, then out through it to the valley, and back to the dark."""
    solid = blocks(-42.5, 51.6, -107.5, (-64, -40, 46, 58, -116, -99)); near, eye, out = (-44.2, 51.6, -107.4), (-49.6, 51.6, -107.4), (-59.0, 52.6, -107.4); T = .42
    keep = {(53, -110), (53, -105), (50, -110), (54, -109), (54, -106)}  # corners that stay, so that it looks dug
    todo = {b for b in solid if 50 <= b[1] <= 54 and -110 <= b[2] <= -105 and b[0] >= -60 and (b[1], b[2]) not in keep and (b[1] < 54 or b[2] in (-108, -107))}
    order = []; reach = 7.2
    for e in (near, eye):
        while True:
            seen = [b for b in todo if math.dist(e, [v + .5 for v in b]) < reach and hit(solid, e, [v + .5 for v in b]) == b]
            if not seen: break
            b = max(seen, key=lambda b: (b[0], -math.dist(aim(e, [v + .5 for v in b]), (180, 0)))); order.append((e, b)); todo.discard(b); solid.discard(b)
    print(len(order), 'blocks,', len(todo), 'out of sight'); before, film = order[:-DUG], [b for _, b in order[-DUG:]]
    line = lambda e, yaw, pitch, cross, act: (*map(float, e), yaw, pitch, 75.0, T, 1 / 60, cross, act, 0)
    lines = [line(e, *aim(e, [v + .5 for v in b]), 0, 1) for e, b in before]; skip = len(lines)
    at = aim(eye, [v + .5 for v in film[0]])
    lines += [line(eye, *at, 1, 0)] * 14
    for i, b in enumerate(film):
        to = aim(eye, [v + .5 for v in b])
        for k in range(8): t = ease((k + 1) / 8); lines.append(line(eye, at[0] + (to[0] - at[0]) * t, at[1] + (to[1] - at[1]) * t, 1, 0))
        lines += [line(eye, *to, 1, 0)] * 2 + [line(eye, *to, 1, 1)] + [line(eye, *to, 1, 0)] * 3; at = to
    n = 150
    for k in range(n):
        t = ease((k + 1) / n); a = ease(min(1, k / 70)); lines.append(line([p + (q - p) * t for p, q in zip(eye, out)], at[0] + (180 - at[0]) * a, at[1] + (-3 - at[1]) * a, 1 if k < 20 else 0, 0))
    lines += [lines[-1]] * 45
    film_of('caves', lines, skip, px, look)

def hills(px=2, look=False):
    """A slow swing over the slope in daylight. It ends where it began."""
    n = 660; w = [2 * math.pi * k / (n - 24) for k in range(-4, n)]
    film_of('hills', [(80 + 5 * math.cos(a), 79 + 1.2 * math.sin(a), -6 + 11 * math.sin(a), 4 - 7 * math.sin(a), -8.0, 70.0, .53, 1 / 60, 0, 0, 0) for a in w], 4, px, look)

def night(px=2, look=False):
    """The sun goes down behind the hills."""
    n = 600
    film_of('night', [(-57 - 7 * k / n, 58.0, -108.0, 180.0, 5.0, 52.0, .72 + .044 * k / n, 1 / 60, 0, 0, 0) for k in range(-4, n)], 4, px, look)

def film_of(name, lines, skip, px, look):
    """Nearly lossless, or with `look` one sheet of it. The last 24 pictures melt into the first. `skip`: the engine's shadows need a picture or two before they are there."""
    w, h = 2560 * px, 1600 * px; n = len(lines) - skip; print(name, n, 'pictures', round(n / 60, 1), 's')
    if look:
        pick = [*range(skip, len(lines), max(1, n // 11))][:12]
        # Every line is played, small, so that the blocks are gone when they should be.
        return draw(lines, 1280, 800, '-vf', 'vflip,select=' + '+'.join(f'eq(n\\,{i})' for i in pick) + ',scale=640:-1:flags=area,tile=4x3', RAW / 'look.png')
    chain = f'[0]vflip,trim=start_frame={skip},setpts=PTS-STARTPTS,scale=2560:1600:flags=area,split[a][b];[a]trim=start_frame=24,setpts=PTS-STARTPTS[a];[b]trim=end_frame=24,setpts=PTS-STARTPTS[b];[a][b]xfade=transition=fade:duration=0.4:offset={(n - 48) / 60:.4f}'
    draw(lines, w, h, '-filter_complex', chain, '-c:v', 'libx264rgb', '-crf', '5', '-preset', 'veryfast', RAW / f'{name}.mkv')

if __name__ == '__main__':
    if sys.argv[1] == 'look': look(sys.argv[2:])
    else: globals()[sys.argv[1]](look='look' in sys.argv[2:])
