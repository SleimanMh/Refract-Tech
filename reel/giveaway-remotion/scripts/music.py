# Music and sound for "Floor 31": a warm late-night lounge piece in D, with the film's own sounds on its
# cues. Keys as the address is typed, the Enter key, the page loading, then the groove drops on the downbeat
# as the page starts to take shape, with celesta twinkles for the New Year. The page draws, codes and goes live. On the phone every tap, key and send has its sound,
# and each finished step rings one note higher. Never drops out.
#   python3 scripts/music.py OUT.wav          (reads src/times.json)
import json, os, sys, wave
import numpy as np

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
TM = json.load(open(os.path.join(ROOT, 'src', 'times.json'))); L = TM['lines']
SR = 48000; DUR = float(TM['duration']); N = int(SR * DUR)
def said(k, w): l = L[k]; return l['start'] + (l['end'] - l['start']) * l['text'].lower().index(w.lower()) / len(l['text'])
# the film's cues, from src/times.json (written by scripts/vo.py)
CU = TM['cues']
WAKE = CU['wake']; FLIPS = CU['flips']
WIN = L['end']['start'] - .25; HOW = L['how']['start']
BPM = 100; B = 60 / BPM; BAR = 4 * B
O = WAKE - BAR                                                        # the bar grid, so a downbeat lands on the wake
rnd = np.random.default_rng(31)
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
def noise(n): return rnd.standard_normal(n)
def add(sig, t0, g=1.0, pan=0.0):
    i = int(round(t0 * SR))
    if i >= N or len(sig) == 0: return
    if i < 0: sig = sig[-i:]; i = 0
    j = min(N, i + len(sig)); s = sig[:j - i] * g
    M[0, i:j] += s * np.sqrt((1 - pan) / 2) * 1.414; M[1, i:j] += s * np.sqrt((1 + pan) / 2) * 1.414

def felt(notes, d, bright=.18):        # soft felt piano: few harmonics, slow decay, gentle hammer
    t = tt(d + 1.2); s = 0
    for m in notes:
        f = hz(m); s = s + sum(a * sine(f * k * (1 + .0003 * k * k), t) * np.exp(-t * (1.1 + k * 1.3)) for k, a in ((1, 1), (2, .38), (3, .16), (4, .07)))
    s = lp(s / len(notes), bright) + hp(noise(len(t)), .3) * np.exp(-t * 80) * .02
    return s * np.minimum(1, t / .006) * np.minimum(1, (d + 1.2 - t) / .4)
def pad(notes, d, cut=.02):
    t = tt(d); s = sum(saw(hz(m), t, .006) for m in notes) / len(notes)
    return lp(s, cut) * np.minimum(1, t / .8) * np.minimum(1, (d - t) / .8)
def kick(g=1.0):
    t = tt(.45); return np.tanh(sine(46 + 90 * np.exp(-t * 32), t) * np.exp(-t * 6.5) * 1.8) * g + lp(noise(len(t)), .3) * np.exp(-t * 120) * .08
def rim():
    t = tt(.08); return (sine(1650, t) * .5 + hp(noise(len(t)), .4) * .5) * np.exp(-t * 70) * .5
def shaker(g=1.0):
    t = tt(.07); return hp(noise(len(t)), .7) * np.sin(np.pi * np.minimum(1, t / .07)) ** 2 * .22 * g
def hat(d=.05):
    t = tt(d); return hp(noise(len(t)), .75) * np.exp(-t * 2.5 / d) * .2
def bass(m, d):
    t = tt(d); s = sine(hz(m), t) + .18 * sine(hz(m) * 2, t)
    return np.tanh(s * 1.4) * np.minimum(1, t / .01) * np.minimum(1, (d - t) / .05) * np.exp(-t * .8)
def bell(m, d=1.6, g=1.0):
    t = tt(d); f = hz(m); return (sine(f, t) + .4 * sine(f * 2.0, t) * np.exp(-t * 3) + .22 * sine(f * 3.01, t) * np.exp(-t * 6) + .12 * sine(f * 4.2, t) * np.exp(-t * 9)) * np.exp(-t * 2.4) * np.minimum(1, t / .002) * g
def celesta(m, d=1.0):
    t = tt(d); f = hz(m); return (sine(f, t) + .3 * sine(2 * f, t) * np.exp(-t * 7)) * np.exp(-t * 3.5) * np.minimum(1, t / .002)
def click():   # a real button: a hard tick, a little spring, a body thump
    t = tt(.12); return (hp(noise(len(t)), .5) * np.exp(-t * 400) * .9 + sine(2300, t) * np.exp(-t * 90) * .3 + sine(140, t) * np.exp(-t * 40) * .6)
def tick():
    t = tt(.03); return (sine(3100, t) * .4 + hp(noise(len(t)), .6) * .3) * np.exp(-t * 220)
def whoosh(d):
    t = tt(d); e = np.sin(np.pi * t / d) ** 2; return lp(noise(len(t)) * e, .05) * 1.4 + sine(55, t) * e * .3
def rise(d):
    t = tt(d); return lp(noise(len(t)) * (t / d) ** 2.5, .03 + .1 * 0) * 1.2

# -- harmony. Before the page takes shape: Dm9 - Bbmaj7 - Gm9 - A7sus/A7. After: Dmaj9 - Bm9 - Gmaj9 - A6/9.
MINOR = [(38, [62, 65, 69, 72, 76]), (34, [58, 62, 65, 69]), (43, [55, 58, 62, 65, 69]), (45, [57, 62, 64, 67])]
MAJOR = [(38, [62, 66, 69, 73, 76]), (35, [59, 62, 66, 69, 73]), (43, [55, 59, 62, 66, 69]), (45, [57, 61, 64, 66, 71])]
nb = int(np.ceil((DUR - O) / BAR)) + 1
for b in range(nb):
    t0 = O + b * BAR
    if t0 >= DUR: break
    root, ch = MAJOR[b % 4]
    add(pad([n - 12 for n in ch], BAR + .9), t0, .16)
    # piano: the chord, then a soft answer on beat 3 and a high note
    add(felt([n - 12 for n in ch[:3]] + ch[3:], BAR * .45, .2), t0, .5, -.15)
    add(felt([ch[-1] + 12], B * 1.5, .25), t0 + 2.5 * B, .22, .3)
    add(felt(ch[1:4], B * 1.2, .2), t0 + 3 * B, .25, .1)
    for i in range(4):
        tb = t0 + i * B
        if tb >= DUR: break
        groove = tb >= WAKE - .01
        if groove: add(kick(.95), tb, .9)
        if tb >= HOW - .01:
            add(shaker(1 if groove else .7), tb + B / 2, .9, .3); add(shaker(.6), tb + B / 4, .7, -.3); add(shaker(.6), tb + 3 * B / 4, .7, -.3)
            if i in (1, 3): add(rim(), tb, .5 if not groove else .65, -.2)
        if groove:
            add(hat(.09), tb + B / 2, 1.0, .25)
            add(bass(root, B * .45), tb + B / 2, .5); add(bass(root, B * .3), tb, .25)
    if t0 >= WAKE - .01 and b % 2 == 1:                                # celesta twinkles, for the New Year
        for k, m in enumerate([ch[-1] + 12, ch[-2] + 12, ch[-1] + 19, ch[-1] + 24]): add(celesta(m), t0 + (2 + k * .5) * B, .14, .4 - k * .2)

# -- the film's sounds
def tap(g=1.0):    # a fingertip on glass: a soft high tick and a little body
    t = tt(.07); return (sine(2600, t) * .35 * np.exp(-t * 160) + hp(noise(len(t)), .55) * .25 * np.exp(-t * 300) + sine(520, t) * .35 * np.exp(-t * 70)) * g
def key():
    t = tt(.04); return (hp(noise(len(t)), .5) * .4 + sine(1900, t) * .2) * np.exp(-t * 260)
def pop(m):
    t = tt(.25); f = hz(m) * (1 + .5 * np.exp(-t * 60)); return sine(f, t) * np.exp(-t * 18) * np.minimum(1, t / .003)
def swish(d, up=True):
    t = tt(d); e = np.sin(np.pi * t / d) ** 2; x = noise(len(t)) * e; w = t / d if up else 1 - t / d
    return lp(x, .06) * (1 - w) + lp(x, .25) * w * .7

# the address typed, a key for each letter, then Enter
A0, A1 = CU['type']; n = len('your-business.com')
for j in range(n): add(key(), A0 + (A1 - A0) * j / (n - 1), .32, -.2 + .3 * j / n)
add(click(), CU['enter'] - .005, .5, .15)
add(swish(.6, True), CU['cut'] - .25, .2)
add(whoosh(1.2), CU['desk'] - .1, .4)                                                # the page loads
add(pad([62, 66, 69, 74, 78], 2.2, .03), CU['desk'] + .1, .3)
# the page: the wireframe draws, the code runs, then it goes live
D_, B_, L_, F_ = FLIPS
for k in range(9): add(tick(), D_ - .05 + k * .06, .35, -.4 + k * .1)
for k in range(int((L_ - .2 - B_) / .045)): add(key(), B_ + .05 + k * .045, .14, .3)
add(rise(.5), L_ - .5, .3)
for k, m in enumerate([81, 86, 90]): add(celesta(m, 1.4), L_ + .02 + k * .05, .3, -.3 + k * .3)
# into the phone and back out: the camera's rush
add(swish(.7, False), CU['phoneIn'] - .2, .5)
add(swish(.6, True), CU['phoneOut'] - .5, .5)
# the steps
DONE = [CU['like'], CU['send'], CU['follow'], CU['post']]
for p in [CU['like'], CU['share'], CU['follow'], CU['comment']]: add(tap(), p - .01, .6, .15)      # her four presses
add(pop(86), CU['post'] + .02, .2, .1)
add(pop(88), CU['like'] + .02, .25, .2)
add(swish(.35), CU['share'] + .05, .3, .1)
for k, p in enumerate(CU['contacts']): add(pop(81 + k * 2), p + .02, .16, .1)
add(swish(.45), CU['send'] + .03, .35, -.1)
T0, T1 = CU['typing']; n = len('@sara @karim.cafe @nour.studio')
for j in range(n): add(key(), T0 + (T1 - T0) * j / (n - 1), .2, .2 - .4 * j / n)
for i, p in enumerate(DONE): add(bell([74, 78, 81, 86][i], 1.8), p + .08, .28, .25)
for k, m in enumerate([74, 78, 81, 86, 90]): add(bell(m, 2.6), WIN + .05 + k * .07, .2, -.4 + k * .2)
add(felt([50, 57, 62, 66, 69, 73, 76], 3.5, .22), WIN, .55)

tsec = np.arange(N) / SR
M *= np.clip(tsec / .004, 0, 1) * (1 - np.clip((tsec - (DUR - 1.4)) / 1.4, 0, 1) ** 1.5)
M = np.tanh(M * 1.15) / np.tanh(1.15); M /= np.max(np.abs(M)) / .88
with wave.open(sys.argv[1], 'wb') as w_:
    w_.setnchannels(2); w_.setsampwidth(2); w_.setframerate(SR); w_.writeframes((M.T * 32767).astype('<i2').tobytes())
print('music', DUR, 's · wake', round(WAKE, 2))
