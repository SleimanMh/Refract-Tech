#!/usr/bin/env bash
# Builds "Floor 31": the voice-over (sets the timing), the music, the film in 1080p and 4K, then the
# deliverables with the voice-over and music only.
#   bash scripts/build.sh /path/to/kokoro-model-dir        (huggingface.co/fastrtc/kokoro-onnx)
set -euo pipefail
cd "$(dirname "$0")/.."
NAME=Refract-Giveaway-Floor-31; D=out
[ -n "${1:-}" ] && python3 scripts/vo.py "$1"
[ -d public/hand ] || python3 scripts/hand.py
[ -d public/lobby ] || python3 scripts/elevator.py
python3 scripts/music.py $D/music.wav
npx remotion render Floor31 $D/film-1080.mp4 --codec=h264 --crf=17 --muted --concurrency=50%
npx remotion render Floor31 $D/film-4k.mp4 --codec=h265 --crf=24 --scale=2 --muted --concurrency=50%
# music only, and the voice over a steady music bed (no ducking)
ffmpeg -y -loglevel error -i $D/music.wav -af "loudnorm=I=-14:TP=-3:LRA=9,alimiter=limit=0.7:level=false" -ar 48000 $D/master-music.wav
ffmpeg -y -loglevel error -i $D/music.wav -i public/vo.wav -filter_complex \
  "[1:a]highpass=f=90,equalizer=f=3200:t=q:w=1.2:g=3,acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=4,aformat=channel_layouts=stereo,aecho=0.8:0.5:40|70:0.08|0.05[v];\
   [0:a]equalizer=f=2500:t=q:w=1.5:g=-3,volume=0.32[m];[m][v]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-3:LRA=9,alimiter=limit=0.7:level=false" -ar 48000 $D/master-vo.wav
for MIX in vo music; do
  N=$NAME; [ $MIX = music ] && N=$NAME-No-Voice
  ffmpeg -y -loglevel error -i $D/film-1080.mp4 -i $D/master-$MIX.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart $D/$N-1080p.mp4
  ffmpeg -y -loglevel error -i $D/film-4k.mp4 -i $D/master-$MIX.wav -map 0:v -map 1:a -c:v copy -tag:v hvc1 -c:a aac -b:a 192k -shortest -movflags +faststart $D/$N-4K.mp4
done
ls -la $D/$NAME*.mp4
