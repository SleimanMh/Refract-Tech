#!/usr/bin/env python3
"""The narration: the owner's own recording, cleaned, directed and mastered. It stays the speaker's own voice.

  python3 scripts/voice.py RECORDING.m4a DEEP_FILTER_BINARY        (needs: numpy scipy soundfile praat-parselmouth)

  1. one word: the closing line was read as "WhatsApp" where the script says "Website"; the speaker's own
     "Website" from earlier in the take is set in its place, joined inside the soft "w";
  2. denoise and de-echo (DeepFilterNet, limited so the voice keeps its body);
  3. delivery: phrases cut on their silences and paced; the melody is re-drawn with Praat's PSOLA so the read builds,
     stresses the words that matter, lifts the question and lands the endings, instead of staying on one level;
  4. tone: a smooth EQ towards a clear broadcast voice, de-esser, levelling, compression, limiter.
Writes public/vo.wav and src/times.json (when each phrase and word is heard)."""
import json, os, subprocess, sys, tempfile
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt, sosfilt, firwin2, fftconvolve
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); SR = 48000
db = lambda v: 20 * np.log10(np.sqrt(np.mean(np.square(v))) + 1e-9)
band = lambda x, lo, hi: sosfiltfilt(butter(4, [lo, hi], 'band', fs=SR, output='sos'), x)

tmp = tempfile.mkdtemp(); wav = os.path.join(tmp, 'in.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', sys.argv[1], '-ac', '1', '-ar', str(SR), wav], check=True)
x, _ = sf.read(wav)

# 1 -- "Website" (13.76 to 14.36) over "WhatsApp" (30.18 to 30.64), joined where the waveforms line up best
def splice(x, a0, a1, b0, b1, xf=.014):
    n = int(xf * SR); i = int(b0 * SR); ref = x[i - n:i + n]; best = (-9, 0)
    for d in range(-int(.009 * SR), int(.009 * SR)):
        j = int(a0 * SR) + d; c = np.corrcoef(ref, x[j - n:j + n])[0, 1]
        if c > best[0]: best = (c, j)
    c, j = best; don = x[j - n:int(a1 * SR)].copy()
    gain = np.sqrt(np.mean(ref ** 2) / np.mean(x[j - n:j + n] ** 2)); g = np.linspace(gain, 1 + (gain - 1) * .55, len(don)); don *= g
    w = np.sin(np.linspace(0, np.pi / 2, 2 * n)) ** 2
    out = x[:i + n].copy(); out[-2 * n:] = out[-2 * n:] * (1 - w) + don[:2 * n] * w
    f = int(.02 * SR); tail = don[2 * n:].copy(); tail[-f:] *= np.linspace(1, 0, f)
    rest = x[int(b1 * SR):].copy(); rest[:f] *= np.linspace(0, 1, f)
    print('word join: match %.2f, gain %.1f dB, shift %.0f ms' % (c, 20 * np.log10(gain), 1000 * ((len(out) + len(tail)) / SR - b1)))
    return np.concatenate([out, tail, rest]), (len(out) + len(tail)) / SR - b1
x, SHIFT = splice(x, 13.76, 14.36, 30.17, 30.66)

# 2 -- denoise
x *= .7 / np.abs(x).max(); x = sosfiltfilt(butter(2, 65, 'high', fs=SR, output='sos'), x)
sf.write(wav, x, SR); subprocess.run([sys.argv[2], '-D', '-a', '8', '-o', os.path.join(tmp, 'o'), wav], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
y, _ = sf.read(os.path.join(tmp, 'o', 'in.wav')); y = np.pad(y, (0, max(0, len(x) - len(y))))[:len(x)]

# 3 -- pacing: key, in, out (in the take), tempo (1.06 = 6% slower), pause after
k = SHIFT
#      key, in, out (in the take), tempo (1.03 = 3% slower), pause after, register (semitones against the speaker's middle), slope over the phrase
PH = [('shop', 1.89, 2.97, 1.02, .16, .6, .5), ('sales', 3.25, 4.55, 1.0, .24, 1.0, .5), ('grow', 4.94, 6.31, 1.0, .22, 1.6, .5), ('lira', 6.45, 8.06, 1.02, .36, 2.2, .5),
      ('why', 8.36, 10.74, 1.0, .52, .6, .5), ('today', 11.38, 12.03, 1.0, .14, 2.6, 0), ('online', 12.23, 13.42, 1.05, .26, 1.6, 0), ('website', 13.60, 15.86, 1.0, .40, 2.4, .5),
      ('track', 16.28, 17.24, 1.02, .62, 1.0, .5), ('products', 17.60, 19.36, 1.02, .46, 2.0, .5), ('strategy', 19.68, 21.60, 1.0, .16, 3.0, .5), ('guess', 21.77, 22.54, 1.04, .50, .2, -1.5),
      ('refract', 23.13, 24.02, 1.0, .16, 1.6, .5), ('notjust', 24.14, 25.31, 1.02, .24, .8, 0), ('help', 25.45, 27.38, 1.0, .20, 2.0, 1), ('profit', 27.63, 28.66, 1.03, .50, 3.0, 0),
      ('contact', 29.28, 30.66 + k, 1.02, .22, 1.4, .5), ('dm', 30.86 + k, 33.46 + k, 1.0, 0, 2.2, 0)]
#      stressed words: phrase, from, to (in the take), lift in semitones, lift in dB
ST = [('shop', 2.62, 2.97, 2.5, 2), ('sales', 3.55, 3.85, 3, 2.5), ('grow', 4.94, 5.30, 3, 2.5), ('grow', 5.30, 5.75, 1.5, 1), ('lira', 6.80, 7.25, 3.5, 3), ('lira', 7.25, 7.50, 2, 1.5), ('why', 8.36, 8.58, 3.5, 3), ('why', 9.38, 9.60, 3, 2.5),
      ('today', 11.38, 12.03, 1.5, 1.5), ('online', 12.58, 12.95, 3.5, 2.5), ('website', 13.76, 14.36, 2.5, 2), ('website', 14.95, 15.86, 3, 3), ('track', 16.28, 16.55, 2, 1.5), ('track', 16.55, 17.24, 2, 2), ('products', 18.02, 18.28, 3.5, 3), ('products', 18.28, 18.60, 1.5, 1),
      ('strategy', 20.02, 20.45, 3, 2.5), ('strategy', 20.94, 21.60, 3, 3), ('guess', 21.77, 21.95, 4, 3), ('refract', 23.32, 24.02, 3, 3), ('notjust', 24.54, 24.76, 3.5, 3), ('help', 25.98, 26.42, 3.5, 3), ('help', 26.42, 26.85, 1.5, 1),
      ('profit', 27.63, 28.02, 1.5, 1.5), ('profit', 28.02, 28.66, 3.5, 3.5), ('contact', 30.10, 30.66, 3, 2.5), ('dm', 31.46, 32.10, 3, 2.5), ('dm', 32.60, 33.00, 2, 2), ('dm', 33.00, 33.40, 1.2, 2)]
RISE = {'why': (.34, 4.5), 'lira': (.2, 1.5), 'track': (.2, 1.0)}                                    # the question goes up; open list items stay open
FALL = {'guess': (.3, -2.5), 'online': (.25, -1), 'profit': (.22, -2), 'dm': (.3, -1.2)}             # statements land
import parselmouth
from parselmouth.praat import call
from scipy.ndimage import median_filter, gaussian_filter1d
def contour(s):
    p = parselmouth.Sound(s, SR).to_pitch_ac(time_step=.005, pitch_floor=70, pitch_ceiling=300, very_accurate=True, octave_jump_cost=.9, voicing_threshold=.4); return p.xs(), p.selected_array['frequency']
whole = np.concatenate([contour(y[int(q[1] * SR):int(q[2] * SR)])[1] for q in PH]); MID = np.median(whole[whole > 0]); print('speaker middle %.0f Hz' % MID)
def direct(key, s, src, r, reg, slope):
    """One phrase, same words and voice, with its melody and stress re-drawn. Returns the sound and its level contour."""
    snd = parselmouth.Sound(s, SR); t, f = contour(s); on = f > 0; D = len(s) / SR; e = np.sqrt(np.convolve(band(s, 200, 4000) ** 2, np.ones(1440) / 1440, 'same'))
    st = np.interp(t, t[on], 12 * np.log2(f[on] / MID)); base = median_filter(st, 61); st = np.where(st - base > 7, st - 12, np.where(base - st > 7, st + 12, st)); st = gaussian_filter1d(st, 1.6)
    m = np.median(st[on]); slow = gaussian_filter1d(st, 30); new = 1.1 * reg - 2.3 + slope * (t / D * 2 - 1) + 1.15 * (slow - m) + 1.25 * (st - slow); lift = np.zeros(len(s)); T_ = np.arange(len(s)) / SR; slow_ = []
    for p, a, b, up, g in ST:
        if p != key: continue
        i, j = int((a - src) * SR), min(len(s), int((b - src) * SR)); c = (i + np.argmax(e[i:j])) / SR; w = np.clip((b - a) * .34, .07, .16)      # the word's strongest syllable
        new += .85 * up * np.exp(-.5 * ((t - c) / w) ** 2); lift = np.maximum(lift, g * np.exp(-.5 * ((T_ - c) / (w * 1.25)) ** 2)); slow_.append((c, w))
    for d, sg in ((RISE, 1), (FALL, 1)):
        if key in d: q, up = d[key]; end = t[on][-1]; new += up * np.clip((t - (end - q)) / q, 0, 1) ** 1.4
    new = np.clip(new, st - 5.5, st + 6.5); new = np.clip(new, -7, 9); new = gaussian_filter1d(new, 1.5)
    man = call(snd, 'To Manipulation', .005, 70, 300); pt = call('Create PitchTier', 'p', 0, D)
    for a, h in zip(t[on], MID * 2 ** (new[on] / 12)): call(pt, 'Add point', float(a), float(h))
    du = call('Create DurationTier', 'd', 0, D); n = 60; g = np.linspace(0, D, n); q = r * (1 + sum(.10 * np.exp(-.5 * ((g - c) / w) ** 2) for c, w in slow_)) / (1.03 if slow_ else 1)          # stressed words a touch longer
    for a, h in zip(g, q): call(du, 'Add point', float(a), float(h))
    call([pt, man], 'Replace pitch tier'); call([du, man], 'Replace duration tier'); o = call(man, 'Get resynthesis (overlap-add)').values[0]
    pos = np.concatenate([[0], np.cumsum((q[1:] + q[:-1]) / 2 * np.diff(g))]); return o, np.interp(np.arange(len(o)) / SR, pos, np.interp(g, T_, lift)), float(pos[-1] / D)
START = .30; parts = [np.zeros(int(START * SR))]; lifts = [np.zeros(int(START * SR))]; T = START; times = {}
for key, a, b, r, gap, reg, slope in PH:
    s = y[int(a * SR):int(b * SR)].copy(); fi, fo = int(.012 * SR), int((.15 if key == 'dm' else .045) * SR); s, l, r = direct(key, s, a, r, reg, slope)
    s[:fi] *= np.linspace(0, 1, fi); s[-fo:] *= np.linspace(1, 0, fo) ** 1.5; z = np.zeros(int(gap * SR))
    times[key] = dict(start=round(T, 3), end=round(T + len(s) / SR, 3), src=[a, b], rate=round(r, 4)); parts += [s, z]; lifts += [l, z]; T += len(s) / SR + gap
v = np.concatenate(parts + [np.zeros(int(.4 * SR))]); LIFT = np.concatenate(lifts + [np.zeros(int(.4 * SR))])

# 4 -- tone. The take is muffled: on vowels the clarity range (1-4 kHz) sits about 25 dB under the body, where a close mic
# gives 12 to 15, while the "s" sounds are already loud. So match the spectrum of the voiced frames only, and leave the "s" to the de-esser
C = [80, 125, 200, 315, 500, 800, 1250, 2000, 3150, 5000, 8000, 12000, 16000]
WANT = np.array([-7, 0, .5, -1.5, -1, -4.5, -7.5, -10.5, -13.5, -19.5, -26, -32, -39], float)
def voiced_ltas(v):
    n = 2048; fr = v[:len(v) // n * n].reshape(-1, n) * np.hanning(n); P = np.abs(np.fft.rfft(fr)) ** 2; f = np.fft.rfftfreq(n, 1 / SR)
    lo = P[:, (f > 80) & (f < 1000)].sum(1); hi = P[:, f > 3500].sum(1); P = P[(lo > lo.max() * .004) & (hi < lo * .05)].mean(0)
    o = np.array([10 * np.log10(np.interp(np.geomspace(c / 1.19, c * 1.19, 24), f, P).mean() * c + 1e-20) for c in C]); return o - o[2:5].mean()
have = voiced_ltas(v); eq = np.clip((WANT - have) * .95, -5, 11); eq[0] = min(eq[0], -1); eq[9:] = np.minimum(eq[9:], [4.5, 2.5, 2, 0])
eq = np.convolve(np.pad(eq, 1, 'edge'), [.2, .6, .2], 'valid'); print('voiced ', dict(zip(C, have.round(0).tolist()))); print('eq     ', dict(zip(C, eq.round(1).tolist())))
fr = np.concatenate([[0], np.geomspace(40, 20000, 400), [SR / 2]]); gn = np.interp(np.log(np.maximum(fr, 20)), np.log(C), eq); gn[0] -= 12; gn[-1] = gn[-2] - 6
v = fftconvolve(v, firwin2(4097, fr / (SR / 2), 10 ** (gn / 20)), 'same')

def env(z, att, rel):
    a, b = np.exp(-1 / (att * SR)), np.exp(-1 / (rel * SR)); o = np.empty_like(z); e = 0.
    for i, q in enumerate(np.abs(z)): e = (a if q > e else b) * e + (1 - (a if q > e else b)) * q; o[i] = e
    return o
# level every phrase alike before compressing, so none is mumbled or shouted
for key, t in times.items():
    a, b = int(t['start'] * SR), int(t['end'] * SR); s = v[a:b]; loud = s[np.abs(s) > np.abs(s).max() * .06]; g = 10 ** (np.clip(-21 - db(loud), -14, 14) / 20); v[a:b] *= g
# de-esser: turn down 5-11 kHz only while it dominates
hi = band(v, 5000, 11000); e_hi, e_all = env(hi, .001, .04), env(v, .004, .09)
r = 20 * np.log10((e_hi + 1e-6) / (e_all * .42 + 1e-6)); v = v - hi * (1 - 10 ** (-np.clip(r, 0, 9) / 20))
# two gentle compressors, then a little even warmth
def comp(z, th, ratio, att, rel):
    e = 20 * np.log10(env(z, att, rel) + 1e-6); return z * 10 ** (-np.maximum(0, e - th) * (1 - 1 / ratio) / 20)
v = comp(v, -22, 2.2, .012, .16); v = comp(v, -17, 3, .003, .07)
# even the phrases out once more, by ear-weighted level, now that the dynamics are settled
w = {k: (lambda q: db(q[np.abs(q) > np.abs(q).max() * .12]))(band(v[int(t['start'] * SR):int(t['end'] * SR)], 250, 6000)) for k, t in times.items()}; mid = np.median(list(w.values()))
for q, t in times.items(): v[int(t['start'] * SR):int(t['end'] * SR)] *= 10 ** (np.clip(mid - w[q], -3, 4.5) / 20)
# the stress, put back after the compressors so it is heard; then studio colour: a parallel squashed copy for density, soft harmonics for air
v *= 10 ** ((LIFT - .8) / 20); v *= .5 / np.abs(v).max(); v = v + .30 * comp(v, -34, 6, .002, .10) * 1.6
air = band(np.tanh(6 * band(v, 2200, 5200)), 6500, 13000); v *= .5 / np.abs(v).max(); v = v + .05 * np.tanh(2.2 * v) + .10 * air * np.minimum(1, env(v, .004, .05) * 8)
print('after  ', dict(zip(C, voiced_ltas(v).round(0).tolist())))
sf.write(wav, v / np.abs(v).max() * .8, SR)
os.makedirs(os.path.join(ROOT, 'public'), exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=9:linear=true,alimiter=limit=0.84:level=false', '-ar', str(SR), '-c:a', 'pcm_s16le', os.path.join(ROOT, 'public', 'vo.wav')], check=True)
json.dump(dict(phrases=times, voiceEnd=round(T, 3), shift=round(k, 3)), open(os.path.join(ROOT, 'src', 'times.json'), 'w'), indent=1)
print('voice ends %.2f s' % T); [print(' %-9s %.2f %.2f' % (q, t['start'], t['end'])) for q, t in times.items()]
