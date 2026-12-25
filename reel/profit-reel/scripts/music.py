"""Original music and sound design, synthesised here and placed on the voice's own timings (src/times.json).
  python3 scripts/music.py MUSIC.wav FX.wav      Tense and sparse in the shop, opening up when the website lights the shutter. Never drops out."""
import json, os, sys, wave
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
J = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'times.json'))); P = J['phrases']
SR = 48000; DUR = round(J['voiceEnd'] + 3, 1); N = int(SR * DUR); s = lambda k: P[k]['start']; e = lambda k: P[k]['end']
BPM = 108; B = 60 / BPM; BAR = 4 * B; LIFT = s('today'); rnd = np.random.default_rng(5); MUS, FX = np.zeros((2, N)), np.zeros((2, N))
hz = lambda m: 440 * 2 ** ((m - 69) / 12); tt = lambda d: np.arange(int(d * SR)) / SR; sine = lambda f, t: np.sin(2 * np.pi * f * t); noise = lambda n: rnd.standard_normal(n)
def flt(x, f, kind, o=2): return sosfilt(butter(o, f, kind, fs=SR, output='sos'), x)
def saw(f, t): return sum(2 * ((f * (1 + d) * t + p) % 1) - 1 for d, p in ((-.004, .1), (0, .5), (.0045, .8))) / 3
def add(M, x, t0, g=1., pan=0.):
    i = int(round(t0 * SR)); x = x[max(0, -i):]; i = max(0, i); j = min(N, i + len(x))
    if j > i: M[0, i:j] += x[:j - i] * g * np.sqrt((1 - pan) / 2) * 1.414; M[1, i:j] += x[:j - i] * g * np.sqrt((1 + pan) / 2) * 1.414
env = lambda t, d, a=.01, r=.1: np.minimum(1, t / a) * np.minimum(1, np.maximum(0, d - t) / r)
def pad(ns, d, f): t = tt(d); return flt(sum(saw(hz(n), t) for n in ns) / len(ns), f, 'low') * env(t, d, .5, .5)
def pluck(n, d=.5, br=2600): t = tt(d); return flt(saw(hz(n), t) * .6 + sine(hz(n), t) * .5, br, 'low') * np.exp(-t * 8) * env(t, d, .003, .05)
def oud(n, d=.9):                                                       # plucked string (Karplus-Strong), a light Levantine colour
    L = int(SR / hz(n)); x = np.zeros(int(d * SR)); b = flt(noise(L), 3800, 'low'); x[:L] = b
    for k in range(L, len(x), L): m = min(L, len(x) - k); q = x[k - L:k]; x[k:k + m] = (.5 * q + .5 * np.roll(q, 1))[:m] * .985
    return x / (abs(x).max() + 1e-9) * env(tt(d), d, .002, .2)
def piano(n, d=2.4): t = tt(d); f = hz(n); return sum(a * sine(f * k * (1 + .0004 * k * k), t) * np.exp(-t * (1.2 + k)) for k, a in ((1, 1), (2, .4), (3, .16), (4, .08))) * env(t, d, .004, .3)
def kick(): t = tt(.4); return np.tanh(np.sin(2 * np.pi * (48 * t + 100 / 34 * (1 - np.exp(-34 * t)))) * np.exp(-t * 8) * 1.6)
def clap(): t = tt(.22); x = flt(noise(len(t)), (900, 5200), 'band'); return x * (np.exp(-t * 26) + .6 * np.exp(-np.maximum(0, t - .012) * 60) * (t > .012)) * .5
def hat(d=.05): t = tt(d); return flt(noise(len(t)), 7500, 'high') * np.exp(-t * 3.4 / d) * .4
def dum(f=95): t = tt(.35); return np.sin(2 * np.pi * (f * t + 1.1 * (1 - np.exp(-40 * t)))) * np.exp(-t * 13)
def tek(): t = tt(.09); return (flt(noise(len(t)), (2200, 6500), 'band') * .7 + sine(880, t) * .3) * np.exp(-t * 60)
def bass(n, d): t = tt(d); return np.tanh((sine(hz(n), t) + .3 * sine(2 * hz(n), t) + .1 * sine(3 * hz(n), t)) * 1.3) * env(t, d, .01, .06)
def bell(n, d=1.4): t = tt(d); f = hz(n); return (sine(f, t) + .45 * sine(2.01 * f, t) * np.exp(-3 * t) + .2 * sine(3.9 * f, t) * np.exp(-7 * t)) * np.exp(-t * 3.4) * env(t, d, .002, .1)
def whoosh(d=.7, a=300, b=5000):
    n = int(d * SR); x = noise(n); y = np.zeros(n); w = 2048; h = np.hanning(w)
    for k in range(0, n - w, w // 2): u = k / n; y[k:k + w] += flt(x[k:k + w], (a + (b - a) * np.sin(np.pi * u) * .5, a * 2 + (b - a) * np.sin(np.pi * u)), 'band') * h
    return y * np.sin(np.pi * np.linspace(0, 1, n)) ** 1.6
def boom(): t = tt(1.6); return np.sin(2 * np.pi * (38 * t + 2.2 * (1 - np.exp(-14 * t)))) * np.exp(-t * 2.6) + flt(noise(len(t)), 900, 'low') * np.exp(-t * 9) * .3

# ---------------------------------------------------------------- music
# the shop (0 to LIFT): B minor, a low pulse, a ticking clock and a lonely oud
g0 = LIFT - 5 * BAR
for b, (ch, root) in enumerate([((59, 62, 66), 35), ((55, 59, 66), 31), ((52, 59, 62), 28), ((54, 58, 61), 30), ((54, 59, 61), 30)]):
    t0 = g0 + b * BAR; add(MUS, pad(ch, BAR + .5, 750), t0 - .1, .34)
    for q in range(8): add(MUS, bass(root, B * .42), t0 + q * B / 2, .24 if q % 4 == 0 else .15)
    for q in range(4): add(MUS, tek(), t0 + q * B, .16, .3 * (-1) ** q)
    if b % 1 == 0: add(MUS, dum(), t0, .5); add(MUS, dum(80), t0 + 1.5 * B, .3)
    for q, n in ((0, ch[2] + 12), (1.5, ch[1] + 12), (2, ch[0] + 12), (3, ch[1] + 12)): add(MUS, oud(n), t0 + q * B, .17, -.2)
r = tt(1.7); add(MUS, flt(noise(len(r)), (1500, 7000), 'band') * (r / 1.7) ** 3, LIFT - 1.7, .16); add(MUS, sum(saw(hz(n), r) for n in (66, 71, 78)) / 3 * (r / 1.7) ** 2.5, LIFT - 1.7, .09)
# the website (LIFT on): D major, warm and driving
CH = [((62, 66, 69, 74), 38), ((61, 66, 69, 73), 35), ((59, 62, 67, 74), 31), ((61, 64, 69, 73), 33)]
bars = int(np.ceil((J['voiceEnd'] + .6 - LIFT) / BAR))          # the last chord lands just after the last word
for b in range(bars):
    t0 = LIFT + b * BAR; ch, root = CH[b % 4]; full = b >= 6
    if b == bars - 1: ch, root = CH[3]
    add(MUS, pad(ch, BAR + .4, 1500 if not full else 2100), t0 - .06, .34); add(MUS, piano(ch[0]), t0, .16, -.2); add(MUS, piano(ch[2]), t0, .12, .2)
    for q in (0, 1, 2, 3): add(MUS, kick(), t0 + q * B, .56)
    for q in (1, 3): add(MUS, clap(), t0 + q * B, .36)
    for q in range(8): add(MUS, hat(.045 if q % 2 == 0 else .1), t0 + (q * .5) * B, .2 if q % 2 else .12, .25); 
    for q in (.75, 2.25, 2.75, 3.5): add(MUS, tek(), t0 + q * B, .2, -.4)
    for q in (0, .75, 1.5, 2.5, 3.25): add(MUS, bass(root, B * .6), t0 + q * B, .42)
    ar = [ch[0], ch[2], ch[3], ch[1] + 12, ch[3], ch[2], ch[3], ch[1] + 12]
    for q, n in enumerate(ar): add(MUS, pluck(n + 12, .5, 2300 + 350 * min(b, 6)), t0 + q * B / 2, .19, .35 * (-1) ** q)
    if full:
        for q, n in ((0, 78), (1, 81), (1.5, 78), (2.5, 76), (3, 74)): add(MUS, oud(n - 12, .8), t0 + q * B, .17, .15)
Z = LIFT + bars * BAR; add(MUS, kick(), Z, .6)                          # last chord rings out under the logo
for n in (38, 50, 62, 66, 69, 74, 78): add(MUS, piano(n, 1.5), Z, .16)
add(MUS, pad((50, 62, 66, 69), 1.6, 1600), Z - .05, .36); add(MUS, bass(38, 1.1), Z, .4)

MUS *= np.interp(np.arange(N) / SR, (0, LIFT - .5, LIFT), (1.75, 1.75, 1))                                      # one steady bed from start to end

# ---------------------------------------------------------------- sound effects
c0, c1 = s('lira') - .55, e('lira') + .15
add(FX, bell(88, .9), c0 - .15, .3, .3); add(FX, flt(noise(int(.12 * SR)), (400, 2500), 'band') * np.exp(-tt(.12) * 30), c0 - .1, .5, .3)          # till opens
for i in range(46): f = rnd.uniform(3200, 6200); t = tt(.22); add(FX, (sine(f, t) + .6 * sine(f * 1.51, t) + .3 * sine(f * 2.27, t)) * np.exp(-t * 26), c0 + .35 + (c1 - c0 + .5) * (i / 45) + rnd.uniform(-.03, .03), rnd.uniform(.03, .075), rnd.uniform(-.6, .6))
a, z = s('why') + .35, e('why') - .35; n = int((z - a) * SR); t = np.arange(n) / SR; rate = 9 + 13 * np.sin(np.pi * t / (z - a)); ph = np.cumsum(rate) / SR
add(FX, flt(noise(n), (500, 3600), 'band') * (.25 + np.exp(-(ph % 1) * 7)) * env(t, z - a, .15, .05), a, .17); add(FX, boom(), z, .55); add(FX, flt(noise(int(.2 * SR)), (300, 1800), 'band') * np.exp(-tt(.2) * 22), z, .4)
add(FX, boom(), LIFT, .5); [add(FX, bell(m, 1.8), LIFT + .04 * i, .1, (-.4, 0, .4)[i % 3]) for i, m in enumerate((74, 81, 86))]
ORD = [s('online') + .55, s('website') + .1, s('website') + .75, s('website') + 1.4]
for i, o in enumerate(ORD): add(FX, bell((81, 83, 86, 90)[i], 1.), o, .2, .2); add(FX, bell((86, 88, 90, 93)[i], 1.), o + .09, .17, .2)
OPEN = s('notjust') - .05
for w in (LIFT + .42, s('track') - .5, s('products') - .25, s('strategy') - .25, s('refract') - .3, OPEN, s('help') - .35, s('contact') - .35): add(FX, whoosh(.75), w - .12, .30, rnd.uniform(-.3, .3))
for a, b in ((s('track') - .15, s('track') + .9), (s('products') + .3, s('products') + 1.4), (s('profit') - .05, s('profit') + .9)):                     # counters
    u = 0
    while u < 1: add(FX, tek(), a + (b - a) * u, .11, .2); u += .035 + .08 * u * u
for i in range(5): add(FX, bell(78 + (0, 2, 4, 7, 12)[i], .5), s('strategy') + .8 + i * .07, .08, -.3 + .15 * i)
for i in range(2): add(FX, bell(90, .6), s('strategy') + 1.8 + i * .2, .11)
for i in range(6): add(FX, dum(150 + 22 * i), s('guess') - .12 + i * .045, .24, (-.5, .5)[i % 2])
add(FX, whoosh(.8, 500, 8000), s('guess') + .36, .55)
for i in range(4): add(FX, dum(260 + 40 * i), OPEN + .35 + i * .1, .2, .4)
for c, k in enumerate((4, 7, 11, 16, 23)):                                                                                                                # coins stack up
    for i in range(0, k, 2): t = tt(.2); f = 2300 * 2 ** (c / 12 * 2 + i / 60); add(FX, (sine(f, t) + .5 * sine(f * 1.5, t)) * np.exp(-t * 30), s('help') - .35 + .45 + c * .33 + i * .042 + .26, .055, -.1 + .12 * c)
add(FX, boom(), s('contact') - .2, .6); [add(FX, bell(m, 2.4), s('contact') - .15 + .05 * i, .11, (-.4, 0, .4, 0)[i]) for i, m in enumerate((74, 78, 81, 86))]
for i in range(16): add(FX, tek(), s('contact') + .35 + i * (e('contact') - .3 - s('contact') - .35) / 16, .13, rnd.uniform(-.2, .2))
add(FX, bell(86, .8), s('dm') - .02, .2); add(FX, bell(93, .8), s('dm') + .08, .16); add(FX, tek(), s('dm') + .95, .3)

def finish(M, wet, peak):
    ir = noise(int(1.3 * SR)) * np.exp(-tt(1.3) * 5.5); ir = flt(ir, (250, 6500), 'band'); ir /= np.sqrt((ir ** 2).sum())
    M = np.stack([c + wet * fftconvolve(c, np.roll(ir, 211 * k))[:N] for k, c in enumerate(M)]); M = flt(M, 32, 'high'); f = np.ones(N); k = int(.9 * SR); f[-k:] = np.cos(np.linspace(0, np.pi / 2, k)) ** 1.2; M = M * f
    return np.tanh(M / np.percentile(abs(M), 99.95) * 1.1) * peak
for M, wet, path in ((MUS, .16, sys.argv[1]), (FX, .22, sys.argv[2])):
    M = finish(M, wet, .7)
    with wave.open(path, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((M.T * 32767).astype('<i2').tobytes())
