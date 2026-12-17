#!/usr/bin/env bash
# Builds the giveaway reel: voice-over (sets the timing), frames in 4K, the music, then two cuts:
# with the voice-over and music only. Each comes as 1080p H.264 and 4K HEVC.
#   bash scripts/giveaway.sh /path/to/kokoro-model-dir
set -euo pipefail
cd "$(dirname "$0")/.."
D=out/v3/giveaway; NAME=Refract-Free-Website-Giveaway
mkdir -p "$D"; rm -rf "$D/samples"
python3 scripts/giveaway_vo.py "$1" "$D" af_heart 1.05 | tail -1
node scripts/render.js --page giveaway.html --out "$D" --scale 2 --quality 96 | tail -1
python3 scripts/giveaway_music.py "$D"
# music only, and the voice over a steady music bed (no ducking: the bed sits ~10 dB under the voice throughout)
ffmpeg -y -loglevel error -i "$D/music.wav" -af "loudnorm=I=-14:TP=-3:LRA=9,alimiter=limit=0.7:level=false" -ar 48000 "$D/master-music.wav"
ffmpeg -y -loglevel error -i "$D/music.wav" -i "$D/vo.wav" -filter_complex \
  "[1:a]highpass=f=90,equalizer=f=3200:t=q:w=1.2:g=3,acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=4,aformat=channel_layouts=stereo,aecho=0.8:0.5:40|70:0.08|0.05[v];\
   [0:a]equalizer=f=2500:t=q:w=1.5:g=-3,volume=0.3[m];[m][v]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-3:LRA=9,alimiter=limit=0.7:level=false" \
  -ar 48000 "$D/master-vo.wav"
VF="tmix=frames=3,select='not(mod(n+1\,3))',setpts=N/30/TB"
for MIX in vo music; do
  N=$NAME; [ $MIX = music ] && N=$NAME-No-Voice
  ffmpeg -y -loglevel error -framerate 90 -i "$D/samples/s%05d.jpg" -i "$D/master-$MIX.wav" -vf "$VF,scale=1080:1920:flags=lanczos,format=yuv420p" -r 30 -c:v libx264 -profile:v high -preset slow -crf 18 -tag:v avc1 -c:a aac -b:a 192k -shortest -movflags +faststart "$D/$N-1080p.mp4"
  ffmpeg -y -loglevel error -framerate 90 -i "$D/samples/s%05d.jpg" -i "$D/master-$MIX.wav" -vf "$VF,format=yuv420p" -r 30 -c:v libx265 -preset medium -crf 24 -tag:v hvc1 -x265-params log-level=error -c:a aac -b:a 192k -shortest -movflags +faststart "$D/$N-4K.mp4"
done
ls -la "$D"/*.mp4
