#!/usr/bin/env bash
# Renders the film and mixes the sound:  scripts/build.sh [OUT.mp4]
# Needs public/vo.wav (scripts/voice.py) and public/3d (scripts/shop.py, then scripts/frames.py).
# The music is one steady bed under the voice, with no ducking.
set -euo pipefail; cd "$(dirname "$0")/.."; OUT=${1:-out/refract-profit-reel.mp4}; mkdir -p out
END=$(python3 -c "import json;print(round(json.load(open('src/times.json'))['voiceEnd']+3,1))")
[ -n "${SKIP_VIDEO:-}" ] || npx remotion render src/index.ts Profit out/video.mp4 --codec h264 --crf 16 --image-format jpeg --jpeg-quality 96 --pixel-format yuv420p --color-space bt709 --concurrency 4 --log error
python3 scripts/music.py out/music.wav out/fx.wav
MIX="[0:a]aresample=48000,volume=${VOICE_DB:--2}dB,pan=stereo|c0=c0|c1=c0,apad[v];[1:a]equalizer=f=2200:t=q:w=.8:g=-5,volume=${MUSIC_DB:--14.5}dB[m];[2:a]volume=${FX_DB:--15}dB[f];[v][m][f]amix=inputs=3:normalize=0:duration=longest,atrim=0:$END"
ffmpeg -v error -y -i public/vo.wav -i out/music.wav -i out/fx.wav -filter_complex "$MIX[a]" -map "[a]" -c:a pcm_f32le out/mix.wav
G=$(ffmpeg -hide_banner -nostats -i out/mix.wav -af ebur128 -f null - 2>&1 | awk '/I:/{v=$2} END{print -15.5-v}')
ffmpeg -v error -y -i out/video.mp4 -i out/mix.wav -map 0:v -map 1:a -af "volume=${G}dB,alimiter=limit=0.80:level=false:attack=3:release=60" -c:v copy -c:a aac -b:a 256k -ar 48000 -movflags +faststart -shortest "$OUT"
ls -la "$OUT"
