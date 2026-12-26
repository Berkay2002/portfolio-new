"""The film's 585 frames (300 to 884, rendered by scene.py at 2560) become 540 that go round: the first 45 melt over from the 45 after the end.
python design/shots/solar-system/loop.py <folder with the frames> <out folder>, then ../bin/lap make <out folder> solar-system/planets"""
import sys, numpy as np, pathlib
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
src,out=pathlib.Path(sys.argv[1]),pathlib.Path(sys.argv[2]); out.mkdir(parents=True,exist_ok=True)
f=lambda i: src/f'{300+i:05d}.png'; N,X=540,45
def one(i):
    o=out/f'{i:05d}.png'
    if o.exists(): return
    if i<X:
        t=(i/X); a=np.asarray(Image.open(f(N+i)).convert('RGB'),np.float32); b=np.asarray(Image.open(f(i)).convert('RGB'),np.float32)
        Image.fromarray(np.uint8(a*(1-t)+b*t+.5)).save(o,compress_level=1)
    else: o.symlink_to(f(i).resolve())
list(ThreadPoolExecutor(4).map(one,range(N)))
