"""A film that begins in the middle: at the moment that says the most, on to the end, and melted into the beginning, which leads back to it."""
from shots import ease

def loop(film, start, fade=24):
    from PIL import Image
    d, end = film.dir, film.n; frame = lambda i: d / f'{i:05d}.png'
    for k in range(fade):
        Image.blend(Image.open(frame(end - fade + k)).convert('RGB'), Image.open(frame(k)).convert('RGB'), ease((k + 1) / (fade + 1))).save(d / f'mix{k}.png', compress_level=1)
    order = [*map(frame, range(start, end - fade)), *(d / f'mix{k}.png' for k in range(fade)), *map(frame, range(fade, start))]
    for i, f in enumerate(order): f.rename(d / f'new{i:05d}.png')
    for f in d.glob('[0-9]*.png'): f.unlink()
    for f in d.glob('new*.png'): f.rename(f.with_name(f.name[3:]))
    print(d.name, len(order), 'frames', round(len(order) / film.fps, 1), 's')
