#!/usr/bin/env python3
"""The narration: the owner's own recording, cleaned, paced and mastered. Nothing here is synthetic.

  python3 scripts/voice.py RECORDING.m4a DEEP_FILTER_BINARY

  1. one word: the closing line was read as "WhatsApp" where the script says "Website"; the speaker's own
     "Website" from earlier in the take is set in its place, joined inside the soft "w";
  2. denoise and de-echo (DeepFilterNet, limited so the voice keeps its body);
  3. pacing: phrases cut on their silences, rushed ones slowed a few percent (pitch untouched), pauses set;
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
PH = [('shop', 1.89, 2.97, 1.07, .26), ('sales', 3.25, 4.55, 1.06, .42), ('grow', 4.94, 6.31, 1.07, .30), ('lira', 6.45, 8.06, 1.05, .52),
      ('why', 8.36, 10.74, 1.05, .80), ('today', 11.38, 12.03, 1.0, .26), ('online', 12.23, 13.42, 1.09, .42), ('website', 13.60, 15.86, 1.03, .56),
      ('track', 16.28, 17.24, 1.06, .78), ('products', 17.60, 19.36, 1.06, .62), ('strategy', 19.68, 21.60, 1.04, .22), ('guess', 21.77, 22.54, 1.06, .72),
      ('refract', 23.13, 24.02, 1.02, .22), ('notjust', 24.14, 25.31, 1.05, .36), ('help', 25.45, 27.38, 1.05, .30), ('profit', 27.63, 28.66, 1.04, .72),
      ('contact', 29.28, 30.66 + k, 1.05, .30), ('dm', 30.86 + k, 33.46 + k, 1.04, 0)]
def wsola(s, r, win=.030, tol=.009):
    """Slow a phrase by r without touching its pitch (waveform-similarity overlap-add)."""
    if r <= 1: return s
    n = int(win * SR); h = n // 2; m = int(tol * SR); w = np.hanning(n + 1)[:n]; L = int(len(s) * r)
    s = np.pad(s, (m, n + m + h)); out = np.zeros(L + 2 * n); nw = np.zeros(L + 2 * n); prev = None; o = 0
    while o < L:
        c = int(o / r) + m; c = min(c, len(s) - n - m - 1); best = c
        if prev is not None:
            t = s[prev + h:prev + h + n]
            if len(t) == n:
                q = s[c - m:c + m + n]; e = np.sqrt(np.convolve(q ** 2, np.ones(n), 'valid')) + 1e-9
                best = c - m + int(np.argmax(np.correlate(q, t, 'valid') / e))
        out[o:o + n] += s[best:best + n] * w; nw[o:o + n] += w; prev = best; o += h
    return (out / np.maximum(nw, 1e-3))[:L]
START = .35; parts = [np.zeros(int(START * SR))]; T = START; times = {}
for key, a, b, r, gap in PH:
    s = y[int(a * SR):int(b * SR)].copy(); fi, fo = int(.012 * SR), int(.045 * SR)
    s[:fi] *= np.linspace(0, 1, fi); s[-fo:] *= np.linspace(1, 0, fo) ** 1.5; s = wsola(s, r)
    times[key] = dict(start=round(T, 3), end=round(T + len(s) / SR, 3), src=[a, b], rate=r); parts += [s, np.zeros(int(gap * SR))]; T += len(s) / SR + gap
v = np.concatenate(parts + [np.zeros(int(.4 * SR))])

# 4 -- tone. The take is muffled: on vowels the clarity range (1-4 kHz) sits about 25 dB under the body, where a close mic
# gives 12 to 15, while the "s" sounds are already loud. So match the spectrum of the voiced frames only, and leave the "s" to the de-esser
C = [80, 125, 200, 315, 500, 800, 1250, 2000, 3150, 5000, 8000, 12000, 16000]
WANT = np.array([-9, -2, 0, -1, 0, -4, -7.5, -11.5, -15, -20.5, -27, -33, -40], float)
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
for q, t in times.items(): v[int(t['start'] * SR):int(t['end'] * SR)] *= 10 ** (np.clip(mid - w[q], -3, 3) / 20)
v *= .5 / np.abs(v).max(); v = v + .06 * np.tanh(2.2 * v) + .03 * v * np.abs(v)
print('after  ', dict(zip(C, voiced_ltas(v).round(0).tolist())))
sf.write(wav, v / np.abs(v).max() * .8, SR)
os.makedirs(os.path.join(ROOT, 'public'), exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=7,alimiter=limit=0.84:level=false', '-ar', str(SR), '-c:a', 'pcm_s16le', os.path.join(ROOT, 'public', 'vo.wav')], check=True)
json.dump(dict(phrases=times, voiceEnd=round(T, 3), shift=round(k, 3)), open(os.path.join(ROOT, 'src', 'times.json'), 'w'), indent=1)
print('voice ends %.2f s' % T); [print(' %-9s %.2f %.2f' % (q, t['start'], t['end'])) for q, t in times.items()]
