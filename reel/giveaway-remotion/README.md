# Floor 31 — free website giveaway film (Remotion)

A short film for the Christmas giveaway. It opens on an elevator under a lit GIVEAWAY sign: the ding, the
doors open on a laptop that wakes up and flips through websites until it lands on "your-business.com". The
shot turns out to be a post on a phone held in a real hand, with the four steps to enter listed under the
picture; her other hand presses each step's button as it is said (like, share with three people, follow,
tag them in a comment) and the step ticks off. Then the camera dives back into
the picture for the last word: WIN a free website, winner announced 31.12. English voice-over.

- `src/Doors.tsx`, `src/Laptop.tsx`, `src/Sites.tsx` — the elevator, the laptop and its websites
- `src/Phone.tsx` — how to enter: the post and its steps, under the real hands
- `scripts/hand.py` — keys and steadies the hand footage (`assets/hand-mixkit-28300.mp4`, a free green-screen
  clip from Mixkit, clip 28300, under the Mixkit Stock Video Free License) into `public/hand/*.png`, and
  writes `src/hand.json` with the fingertip's position in every frame
- `src/Floor31.tsx` — the three shots and the match cuts between them
- `src/times.json` — written by `scripts/vo.py`; every moment is placed on the voice-over
- `scripts/music.py` — the score and sound effects, cued from the same timings
- `scripts/build.sh MODEL_DIR` — voice-over, music, 1080p and 4K renders, then the voiced and music-only files

The voice uses the open-source Kokoro model (`kokoro-onnx`, files from huggingface.co/fastrtc/kokoro-onnx).
Fonts are bundled in `public/fonts` so renders don't need the network. In a sandbox that can't download
Remotion's browser, `remotion.config.ts` uses the Playwright Chrome Headless Shell (`REMOTION_CHROME` overrides it).

    npm i
    pip install opencv-python-headless && python3 scripts/hand.py
    npx remotion studio         # preview
    bash scripts/build.sh ~/kokoro
