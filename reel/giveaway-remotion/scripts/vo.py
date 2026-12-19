# Voice-over for the "Floor 31" giveaway film, made locally with the open-source Kokoro TTS model (Apache-2.0).
# Writes public/vo.wav and src/times.json (every spoken line, and every cue the film and the score share),
# which the film reads to place each moment on the words that say it.
#   python3 scripts/vo.py MODEL_DIR        (MODEL_DIR holds kokoro-v1.0.onnx and voices-v1.0.bin)
import json, os, sys, wave
import numpy as np
from kokoro_onnx import Kokoro

MD = sys.argv[1]; VOICE = 'af_heart'; SPEED = 1.0; SR = 48000
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
LINES = [   # key, text, pause before it
    ('offer', "This New Year, we're giving away a free website.", .3),
    ('who', "Designed, built and launched by Refract, for one lucky business.", .3),
    ('how', "Here's how to enter.", .55),
    ('s1', "Like this video.", .45),
    ('s2', "Share it with your friends and the business owners you know.", .5),
    ('s3', "Follow our page.", 1.0),          # time to pick contacts and send
    ('s4', "And tag three of them in the comments.", .55),
    ('end', "Winner announced December thirty-first.", 1.85),   # time to type the tags and post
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
DUR = round(t + 2.2, 2)
vo = np.zeros(int(DUR * SR))
for _, s, a, _ in segs: i = int(s * SR); vo[i:i + len(a)] += a
vo /= np.abs(vo).max() / .9
os.makedirs(os.path.join(ROOT, 'public'), exist_ok=True)
with wave.open(os.path.join(ROOT, 'public', 'vo.wav'), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((vo * 32767).astype('<i2').tobytes())
lines = {key: {'start': round(s, 3), 'end': round(s + len(a) / SR, 3), 'text': text} for key, s, a, text in segs}
def said(k, w): l = lines[k]; return l['start'] + (l['end'] - l['start']) * l['text'].lower().index(w.lower()) / len(l['text'])
r = lambda x: round(x, 3)
S2, S4 = lines['s2'], lines['s4']
# every cue the film and the score share
cues = {
    # the address typed, the cut to her finger on the key, Enter, the cut to the desk, the page loading,
    # then the page's stages: designed, built, launched, and the finished site
    'type': [0.1, 0.86], 'cut': 0.95, 'enter': 1.3, 'desk': 1.55, 'load': [1.6, 2.5], 'wake': 2.9,
    'flips': [3.05, 3.85, 4.6, r(said('who', 'for one') - .1)],
    'phoneIn': r(lines['how']['start'] - .45),
    'like': r(lines['s1']['start'] + .35),
    'share': r(S2['start'] + .25), 'contacts': [r(S2['start'] + 1.15), r(S2['start'] + 1.65), r(S2['start'] + 2.15)], 'send': r(S2['end'] + .2),
    'follow': r(lines['s3']['start'] + .35),
    'comment': r(S4['start'] + .25), 'typing': [r(S4['start'] + .7), r(S4['end'] + .5)], 'post': r(S4['end'] + .72),
    'phoneOut': r(lines['end']['start'] - .35),
}
json.dump({'duration': DUR, 'lines': lines, 'cues': cues}, open(os.path.join(ROOT, 'src', 'times.json'), 'w'), indent=2)
for key, v in lines.items(): print(f"{key:6} {v['start']:6.2f} – {v['end']:6.2f}  {v['text']}")
print('duration', DUR)
