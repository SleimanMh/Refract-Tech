# Profit reel

A 35 s vertical reel on what a website is worth to a shop owner, cut to a recorded Lebanese voice-over.

1. `python3 scripts/voice.py RECORDING.m4a DEEP_FILTER` cleans the voice and directs its delivery: `public/vo.wav`, `src/times.json`
2. `python scripts/shop.py story|thrive|products DIR/…` renders the 3D shop with Blender (`pip install bpy==5.3.1`), `story x --corners` writes `src/shutter.json`
3. `python3 scripts/frames.py DIR` turns the frames into `public/3d`
4. `npm install && scripts/build.sh` renders the film, makes the music and effects, and mixes: `out/refract-profit-reel.mp4`

Everything on screen is timed from `src/times.json`; the 3D shop was rendered to an earlier take (`src/shop-times.json`) and is retimed to match. The shop, its figures and its products are invented (labelled "Sample data" in the film).
