# Voice-over for the giveaway reel, made locally with the open-source Kokoro TTS model (Apache-2.0), then laid
# out line by line. Writes vo.wav and rewrites src/giveaway-times.js so every scene and every ticked step
# lands on the words that say it.
#   python3 scripts/giveaway_vo.py MODEL_DIR OUT_DIR [voice] [speed]
#   MODEL_DIR holds kokoro-v1.0.onnx and voices-v1.0.bin (huggingface.co/fastrtc/kokoro-onnx)
import json, os, sys, wave
import numpy as np
from kokoro_onnx import Kokoro

MD, OUT = sys.argv[1], sys.argv[2]
VOICE = sys.argv[3] if len(sys.argv) > 3 else 'af_heart'; SPEED = float(sys.argv[4]) if len(sys.argv) > 4 else 1.05
SR = 48000
LINES = [
    ('offer', "This Christmas, we're giving away a free website!", .15),
    ('who', "Designed, built and launched by Refract, for one lucky business.", .35),
    ('how', "Here's how to enter.", .45),
    ('s1', "Like this video.", .25),
    ('s2', "Share it with your friends and the business owners you know.", .3),
    ('s3', "Follow our page.", .3),
    ('s4', "And tag three of them in the comments.", .3),
    ('end', "Winner announced December thirty-first. Good luck!", .55),
]
k = Kokoro(os.path.join(MD, 'kokoro-v1.0.onnx'), os.path.join(MD, 'voices-v1.0.bin'))

def trim(x, sr):
    e = np.convolve(np.abs(x), np.ones(int(sr * .01)) / int(sr * .01), 'same'); on = np.where(e > .02 * e.max())[0]
    return x[max(0, on[0] - int(sr * .02)):on[-1] + int(sr * .06)]

segs, t = [], 0.0
for key, text, gap in LINES:
    a, sr = k.create(text, voice=VOICE, speed=SPEED, lang='en-us')
    a = trim(np.asarray(a, dtype=np.float64), sr)
    a = np.interp(np.arange(int(len(a) * SR / sr)) * sr / SR, np.arange(len(a)), a)       # to 48 kHz
    t += gap; segs.append((key, t, a)); t += len(a) / SR
DUR = round(t + 1.3, 2)
vo = np.zeros(int(DUR * SR))
for _, s, a in segs: i = int(s * SR); vo[i:i + len(a)] += a
vo /= np.abs(vo).max() / .9
with wave.open(os.path.join(OUT, 'vo.wav'), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((vo * 32767).astype('<i2').tobytes())

S = {key: (s, s + len(a) / SR) for key, s, a in segs}
r = lambda x: round(x, 2)
times = {
    'dur': DUR,
    'offer': [0, r(S['who'][0] - .1)],
    'who': [r(S['who'][0] - .05), r(S['how'][0] - .2)],
    'how': [r(S['how'][0] - .15), r(S['end'][0] - .35)],
    'steps': [r(S[f's{i}'][0] + .2) for i in range(1, 5)],
    'end': r(S['end'][0] - .25),
    'lines': {key: [r(a), r(b)] for key, (a, b) in S.items()},       # for the Arabic captions
}
src = os.path.join(os.path.dirname(__file__), '..', 'src', 'giveaway-times.js')
with open(src, 'w') as f:
    f.write('// The reel\'s timing, in seconds. scripts/giveaway_vo.py rewrites this file from the voice-over, so each\n'
            '// scene and each ticked step lands on the words that say it.\n'
            'export default ' + json.dumps(times, indent=2) + ';\n')
for key, (a, b) in S.items(): print(f'{key:6} {a:6.2f} – {b:6.2f}')
print(times)
