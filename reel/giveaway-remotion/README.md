# Floor 31 — free website giveaway film (Remotion)

A short film for the Christmas giveaway: an elevator call panel whose four buttons are the four steps to
enter, a ding on floor 31 (the day the winner is announced), the doors opening on a laptop that wakes up
and flips through websites until it lands on "your-business.com". English voice-over, Lebanese Arabic captions.

- `src/Panel.tsx` — scene 1, the call panel
- `src/Doors.tsx`, `src/Laptop.tsx`, `src/Sites.tsx` — scene 2, the doors, the laptop and its websites
- `src/Captions.tsx` — the Arabic captions
- `src/times.json` — written by `scripts/vo.py`; every moment is placed on the voice-over
- `scripts/music.py` — the score and sound effects, cued from the same timings
- `scripts/build.sh MODEL_DIR` — voice-over, music, 1080p and 4K renders, then the voiced and music-only files

The voice uses the open-source Kokoro model (`kokoro-onnx`, files from huggingface.co/fastrtc/kokoro-onnx).
Fonts are bundled in `public/fonts` so renders don't need the network. In a sandbox that can't download
Remotion's browser, `remotion.config.ts` uses the Playwright Chrome Headless Shell (`REMOTION_CHROME` overrides it).

    npm i
    npx remotion studio         # preview
    bash scripts/build.sh ~/kokoro
