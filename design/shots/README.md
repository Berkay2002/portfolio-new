# How the pictures and films are taken

One file per project: `<project>.py` takes everything on that project's page again, from the real thing. `shots.py` is the camera, `make.mjs` makes every size.

1. `uv run --with playwright python design/shots/<project>.py` puts lossless masters in `.shots/raw/<project>/` (out of git).
2. `node design/shots/make.mjs <master> <project>/<name>` writes `public/images/projects/<project>/<name>.avif` with its smaller copies `-860`, `-1290`, `-1720`, `-2560`, or for a film
   (a folder of numbered frames, then the frame rate) `public/videos/<project>/<name>.mp4` with its copies and its poster.
3. `bun scripts/media-files.mjs` notes the sizes. `lib/data/media.ts` finds every copy by its name, `<img>` gets them all in `srcset`, and a film picks one by its width times the screen's density.

Rules: never enlarge a master. Wide things 2560 or 3024 pixels across, phones 1290. Look at text and gradients at 100 % before it goes in.
