# Voice-over for the "Floor 31" giveaway film, made locally with the open-source Kokoro TTS model (Apache-2.0).
# Writes public/vo.wav and src/times.json (every spoken line, and the gap where the elevator dings and opens),
# which the film reads to place each moment on the words that say it.
#   python3 scripts/vo.py MODEL_DIR        (MODEL_DIR holds kokoro-v1.0.onnx and voices-v1.0.bin)
import json, os, sys, wave
import numpy as np
from kokoro_onnx import Kokoro

MD = sys.argv[1]; VOICE = 'af_heart'; SPEED = 1.0; SR = 48000
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
LINES = [   # key, text, pause before it
    ('offer', "This Christmas, we're giving away a free website.", .25),
    ('how', "Here's how to enter.", .45),
    ('s1', "Like this video.", .45),
    ('s2', "Share it with your friends and the business owners you know.", .4),
    ('s3', "Follow our page.", .4),
    ('s4', "And tag three of them in the comments.", .4),
    ('who', "One lucky business gets a brand-new website, designed, built and launched by Refract.", 2.6),   # the ding and the doors
    ('end', "Winner announced December thirty-first. Good luck!", .6),
]
k = Kokoro(os.path.join(MD, 'kokoro-v1.0.onnx'), os.path.join(MD, 'voices-v1.0.bin'))

def trim(x, sr):
    n = int(sr * .01); e = np.convolve(np.abs(x), np.ones(n) / n, 'same'); on = np.where(e > .02 * e.max())[0]
    return x[max(0, on[0] - int(sr * .02)):on[-1] + int(sr * .06)]

segs, t = [], 0.0
for key, text, gap in LINES:
    a, sr = k.create(text, voice=VOICE, speed=SPEED, lang='en-us')
    a = trim(np.asarray(a, dtype=np.float64), sr)
    a = np.interp(np.arange(int(len(a) * SR / sr)) * sr / SR, np.arange(len(a)), a)
    t += gap; segs.append((key, t, a, text)); t += len(a) / SR
DUR = round(t + 1.8, 2)
vo = np.zeros(int(DUR * SR))
for _, s, a, _ in segs: i = int(s * SR); vo[i:i + len(a)] += a
vo /= np.abs(vo).max() / .9
os.makedirs(os.path.join(ROOT, 'public'), exist_ok=True)
with wave.open(os.path.join(ROOT, 'public', 'vo.wav'), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((vo * 32767).astype('<i2').tobytes())
lines = {key: {'start': round(s, 3), 'end': round(s + len(a) / SR, 3), 'text': text} for key, s, a, text in segs}
json.dump({'duration': DUR, 'lines': lines}, open(os.path.join(ROOT, 'src', 'times.json'), 'w'), indent=2)
for key, v in lines.items(): print(f"{key:6} {v['start']:6.2f} – {v['end']:6.2f}  {v['text']}")
print('duration', DUR)
