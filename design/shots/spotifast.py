"""Spotifast: whole windows from spotifast/shoot.sh (the real app in its own demo mode, demo.patch), and the parts of them the page shows large.
Windows: chat 1440x900 2 and chat-n 760x1000 3 (dj dj-chat), approval 1280x1000 4 and approval-n 760x900 3 (dj dj-approval), start 1440x900 3 and home-n 760x900 3 (home -).
python design/shots/spotifast.py, then make.mjs for each. The boxes are in the window's own points."""
import pathlib
from PIL import Image
RAW = pathlib.Path('.shots/raw/spotifast')
for name, window, scale, box in (
    ('dj-chat', 'chat', 2, None),
    ('dj-approval', 'approval', 4, (372, 336, 1268, 565)),  # what he asked, and the question back
    ('home', 'start', 3, (270, 336, 1346, 612)),  # six whole covers
    ('dj-chat-close', 'chat-n', 3, (254, 412, 756, 908)),
    ('dj-approval-close', 'approval-n', 3, (262, 330, 750, 566)),
    ('home-close', 'home-n', 3, (262, 62, 750, 398)),
):
    i = Image.open(RAW / f'{window}.png').convert('RGB')
    if box: i = i.crop([v * scale for v in box])
    i.save(RAW / f'{name}.png'); print(name, i.size)
