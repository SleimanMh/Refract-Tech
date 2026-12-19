# Floor 31 — free website giveaway film (Remotion)

A short film for the New Year giveaway. It opens on real footage: hands type "your-business.com" on a
laptop, her finger comes down by the return key, and on a laptop on a desk the page loads and builds itself
as the voice says it: a wireframe on "designed", code on "built", the live site on "launched". The
shot turns out to be a post on a phone held in a real hand, with the four steps to enter listed under the
picture; her other hand presses each step's button as it is said (like, share with three people, follow,
tag them in a comment) and the step ticks off. Then the camera dives back into
the picture for the last word: WIN a free website, winner announced 31.12. English voice-over.

- `src/Desk.tsx`, `src/Build.tsx` — the three opening shots and the desk; what the laptop screens show
- `src/Phone.tsx` — how to enter: the post and its steps, under the real hands
- `scripts/hand.py` — keys and steadies the hand footage (`assets/hand-mixkit-28300.mp4`, a free green-screen
  clip from Mixkit, clip 28300) into `public/hand/*.png`, and writes `src/hand.json` with the fingertip's
  position in every frame
- `scripts/desk.py` — prepares the opening's footage, three more free Mixkit clips: hands typing on a
  green-screen laptop (`assets/type-mixkit-45677.mp4`, clip 45677), a woman's hands typing
  (`assets/enter-mixkit-49930.mp4`, clip 49930, turned 180°) and a green-screen laptop on a desk
  (`assets/desk-mixkit-45343.mp4`, clip 45343, steadied). It finds each screen's corners in every frame and
  takes the green off the bezels and keys; the film pins its own pages into those corners. Writes
  `public/{type,enter,desk}/*.jpg` and `src/desk.json`

All the footage is under the Mixkit Stock Video Free License.
- `src/Floor31.tsx` — the shots, the opening titles and the match cuts
- `src/times.json` — written by `scripts/vo.py`; every moment is placed on the voice-over
- `scripts/music.py` — the score and sound effects, cued from the same timings
- `scripts/build.sh MODEL_DIR` — voice-over, music, 1080p and 4K renders, then the voiced and music-only files

The voice uses the open-source Kokoro model (`kokoro-onnx`, files from huggingface.co/fastrtc/kokoro-onnx).
Fonts are bundled in `public/fonts` so renders don't need the network. In a sandbox that can't download
Remotion's browser, `remotion.config.ts` uses the Playwright Chrome Headless Shell (`REMOTION_CHROME` overrides it).

    npm i
    pip install opencv-python-headless && python3 scripts/hand.py && python3 scripts/desk.py
    npx remotion studio         # preview
    bash scripts/build.sh ~/kokoro
