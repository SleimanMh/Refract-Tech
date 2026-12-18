# Music for the Christmas giveaway reel: bright, festive house in F major. Four-on-the-floor, claps on 2 and
# 4, offbeat hats, a sleigh-bell shaker and a house-piano riff, with the Jingle Bells chorus (public domain,
# 1857) on glockenspiel and celesta. The tempo is set from the reel's length so the tune resolves at the end.
# One chime per ticked step, a sparkle on each scene, a riser into the end card. The level never
# drops anywhere in the reel, so it sits as a steady bed under the voice-over.
#   python3 scripts/giveaway_music.py out/v3/giveaway      (reads events.json there, writes music.wav)
import json, os, sys, wave
import numpy as np

DIR = sys.argv[1]
EV = json.load(open(os.path.join(DIR, 'events.json')))
SR = 48000; DUR = float(EV['duration']); N = int(SR * DUR)
rnd = np.random.default_rng(24)
BAR = float(np.clip((DUR - .9) / 10, 1.7, 2.1)); B = BAR / 4                 # 10 bars: the chorus, a cadence, home (src/giveaway.js uses the same grid)
END = EV['cta'][0]
M = np.zeros((2, N))

def hz(m): return 440.0 * 2 ** ((m - 69) / 12)
def tt(d): return np.arange(max(1, int(d * SR))) / SR
def sine(f, t): return np.sin(2 * np.pi * f * t)
def saw(f, t, det=0.0): return sum(2 * ((f * (1 + d) * t) % 1.0) - 1 for d in (-det, 0, det)) / 3
def lp(x, a):
    n = min(len(x), int(np.log(1e-4) / np.log(1 - a)) + 1); k = a * (1 - a) ** np.arange(n)
    m = len(x) + n - 1; F = 1 << (m - 1).bit_length()
    return np.fft.irfft(np.fft.rfft(x, F) * np.fft.rfft(k, F), F)[:len(x)]
def hp(x, a): return x - lp(x, a)
def add(sig, t0, g=1.0, pan=0.0):
    i = int(round(t0 * SR))
    if i >= N or len(sig) == 0: return
    if i < 0: sig = sig[-i:]; i = 0
    j = min(N, i + len(sig)); s = sig[:j - i] * g
    M[0, i:j] += s * np.sqrt((1 - pan) / 2) * 1.414; M[1, i:j] += s * np.sqrt((1 + pan) / 2) * 1.414
def noise(n): return rnd.standard_normal(n)

def kick():
    t = tt(.32); return np.tanh(sine(52 + 120 * np.exp(-t * 45), t) * np.exp(-t * 9) * 2.2) + hp(noise(len(t)), .6) * np.exp(-t * 200) * .25
def clap():
    t = tt(.25); n = hp(noise(len(t)), .18)
    env = sum(np.exp(-np.maximum(0, t - o) * 90) * (t >= o) for o in (0, .009, .018)) * .5 + (t > .02) * np.exp(-np.maximum(0, t - .02) * 22)
    return lp(n, .55) * env * .55
def ohat():
    t = tt(.16); return hp(noise(len(t)), .7) * np.exp(-t * 22) * .3
def chat():
    t = tt(.03); return hp(noise(len(t)), .8) * np.exp(-t * 160) * .22
def crash():
    t = tt(1.8); n = lp(hp(noise(len(t)), .55), .5); m = sum(sine(f, t) for f in (3150, 4420, 5870, 7310)) * .05
    return (n * .5 + m) * np.exp(-t * 2.4) * np.minimum(1, t / .002)
def snare():
    t = tt(.2); return np.tanh((hp(noise(len(t)), .2) * np.exp(-t * 22) * .8 + sine(200, t) * np.exp(-t * 30) * .6) * 1.4)
def jingle(g=1.0):   # one shake of sleigh bells: bright noise with metallic partials
    t = tt(.09); n = hp(noise(len(t)), .75) * np.exp(-t * 55)
    m = sum(sine(f, t) for f in (5200, 6900, 8300)) * np.exp(-t * 40) * .12
    return (n * .5 + m) * np.minimum(1, t / .004) * g
def piano(notes, d=.4):
    t = tt(d); s = 0
    for m in notes:
        f = hz(m); s = s + sum(a * sine(f * k * (1 + .0004 * k * k), t) * np.exp(-t * (3 + k * 2.2)) for k, a in ((1, 1), (2, .5), (3, .28), (4, .14), (5, .07)))
    return s / len(notes) * np.minimum(1, t / .002) * np.minimum(1, (d - t) / .03)
def bass(m, d):
    t = tt(d); s = sine(hz(m), t) + .25 * lp(saw(hz(m), t), .06)
    return np.tanh(s * 1.6) * np.minimum(1, t / .004) * np.minimum(1, (d - t) / .02)
def glock(m, d=.9):
    t = tt(d); f = hz(m); return (sine(f, t) + .25 * sine(f * 2.76, t) * np.exp(-t * 9) + .1 * sine(f * 5.4, t) * np.exp(-t * 16)) * np.exp(-t * 4.5)
def pad(notes, d):
    t = tt(d); s = sum(saw(hz(m), t, .007) for m in notes) / len(notes)
    return lp(s, .025) * np.minimum(1, t / .4) * np.minimum(1, (d - t) / .4)
def whoosh(d):
    t = tt(d); return lp(noise(len(t)) * (t / d) ** 2.4, .12)
def boom():
    t = tt(1.2); return np.tanh(sine(40 + 70 * np.exp(-t * 14), t) * np.exp(-t * 3) * 1.8) + lp(noise(len(t)), .25) * np.exp(-t * 12) * .3

F_, Bb, G7, C7 = (53, [65, 69, 72]), (46, [65, 70, 74]), (43, [65, 71, 74]), (48, [64, 67, 70])
PROG = [F_, F_, F_, F_, Bb, F_, G7, C7, C7, F_]
A, C6, F5, G5, B5 = 81, 84, 77, 79, 82
TUNE = [[(0, A, 1), (1, A, 1), (2, A, 2)], [(0, A, 1), (1, A, 1), (2, A, 2)], [(0, A, 1), (1, C6, 1), (2, F5, 1.5), (3.5, G5, .5)], [(0, A, 4)],
        [(0, B5, 1), (1, B5, 1), (2, B5, 1.5), (3.5, B5, .5)], [(0, B5, 1), (1, A, 1), (2, A, 1), (3, A, .5), (3.5, A, .5)],
        [(0, A, 1), (1, G5, 1), (2, G5, 1), (3, A, 1)], [(0, G5, 2), (2, C6, 2)], [(0, C6, 1), (1, C6, 1), (2, B5, 1), (3, G5, 1)], [(0, F5, 4)]]
RIFF = [0, 1.5, 2.5, 3.5]                                                    # house-piano hits within the bar
def celesta(m, d):
    t = tt(d + .5); f = hz(m); return (sine(f, t) + .35 * sine(2 * f, t) * np.exp(-t * 6)) * np.exp(-t * 2.2) * np.minimum(1, t / .003)

nb = int(np.ceil(DUR / BAR)) + 1
for b in range(nb):
    t0 = b * BAR
    if t0 > DUR: break
    root, ch = PROG[min(b, len(PROG) - 1)]
    add(pad([n - 12 for n in ch], BAR + .3), t0, .09)
    for i in range(4):
        add(kick(), t0 + i * B, .95)
        add(ohat(), t0 + i * B + B / 2, .9, .25)
        if i in (1, 3): add(clap(), t0 + i * B, .75, -.1)
        add(bass(root, B * .42), t0 + i * B + B / 2, .55)
        add(bass(root + 12, B * .3), t0 + i * B, .22)
        for q in (1, 3): add(chat(), t0 + i * B + q * B / 4, .6, -.3)
    for k in range(16):
        add(jingle(1.0 if k % 2 else .55), t0 + k * B / 4, .6, .35 * np.sin(k))
    for r in RIFF: add(piano([n + 12 for n in ch], B * (.9 if r % 1 else 1.2)), t0 + r * B, .36)
    if b < len(TUNE):
        for bt, m, d in TUNE[b]:
            add(glock(m, max(.5, d * B + .3)), t0 + bt * B, .3, -.15)
            add(celesta(m - 12, d * B), t0 + bt * B, .16, .2)
# home: a last F chord rung out on piano and bells
add(piano([65, 69, 72, 77, 81], 2.5), 9 * BAR, .5)

# one rising chime per ticked step and a sparkle on each new scene, both built from the chord underneath
def arp(t): ch = PROG[min(int(t / BAR), len(PROG) - 1)][1]; return [n + 24 for n in ch] + [ch[0] + 36]
for s_ in EV.get('ticks', []):
    for i, m in enumerate(arp(s_)): add(glock(m, .8), s_ + i * .045, .14, .4)
for c in EV.get('cuts', []):
    add(whoosh(.45), c - .45, .25)
    for i, m in enumerate(arp(c)[:3]): add(glock(m - 12, .7), c + i * .045, .1, -.4)
# into every scene: a two-beat snare fill that builds, then a crash and a low hit on the change
for c in EV.get('cuts', []):
    for k in range(8): add(snare(), c - 2 * B + k * B / 4, .18 + .5 * k / 7, .1 * (-1) ** k)
    add(crash(), c, .55, .2); add(boom(), c, .45)
add(crash(), 0, .5, -.2); add(boom(), 0, .4)                                  # the first frame hits too
for f in EV.get('free', []): add(crash(), f, .35, -.3)
add(whoosh(1.2), END - 1.2, .35); add(boom(), END, .55)
for i, m in enumerate(arp(END)): add(glock(m, 1.4), END + .05 + i * .09, .15, -.5 + i * .25)

tsec = np.arange(N) / SR
M *= np.clip(tsec / .005, 0, 1) * (1 - np.clip((tsec - (DUR - .8)) / .8, 0, 1) ** 1.5)
M = np.tanh(M * 1.2) / np.tanh(1.2); M /= np.max(np.abs(M)) / .88
with wave.open(os.path.join(DIR, 'music.wav'), 'wb') as w_:
    w_.setnchannels(2); w_.setsampwidth(2); w_.setframerate(SR); w_.writeframes((M.T * 32767).astype('<i2').tobytes())
print('music.wav', DUR, 's', round(60 / B, 1), 'BPM')
