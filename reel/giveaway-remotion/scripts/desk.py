# The opening, on real footage: three free clips from Mixkit (mixkit.co, Mixkit Stock Video Free License),
# trimmed into assets/.
#   type-mixkit-45677.mp4   "Close-up of a green screen on a laptop": hands typing. The web address is put on
#                           its screen.
#   enter-mixkit-49930.mp4  "Close-up shot of the hands of a woman typing": her finger comes down on the key by
#                           return. Turned 180°, so the keys read the right way up.
#   desk-mixkit-45343.mp4   "Laptop on a table with a green screen": where the website builds itself. The slow
#                           pan is steadied on the laptop.
# The screens are found by their green, their corners kept per frame (smoothed), and the green that spills on
# the bezels and keys is taken out. The film draws each screen's picture over those corners.
# Writes public/type/*.jpg, public/enter/*.jpg, public/desk/*.jpg and src/desk.json.
#   python3 scripts/desk.py
import cv2, json, os
import numpy as np

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
A = lambda *p: os.path.join(ROOT, *p)
JPG = [cv2.IMWRITE_JPEG_QUALITY, 93]

def frames(name):
    cap = cv2.VideoCapture(A('assets', name)); out = []
    while True:
        ok, f = cap.read()
        if not ok: return out
        out.append(f)

def green(f, th=70):
    a = f.astype(np.int16); return (a[:, :, 1] - np.maximum(a[:, :, 0], a[:, :, 2])) > th

def corners(f):
    """The screen's four corners, clockwise from top left, from the largest green area."""
    m = cv2.morphologyEx(green(f).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    m = (lab == 1 + np.argmax(st[1:, cv2.CC_STAT_AREA])).astype(np.uint8)
    cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    hull = cv2.convexHull(max(cs, key=cv2.contourArea))
    for eps in (0.004, 0.008, 0.015, 0.03):
        p = cv2.approxPolyDP(hull, eps * cv2.arcLength(hull, True), True).reshape(-1, 2).astype(np.float64)
        if len(p) == 4: break
    c = p.mean(0); ang = np.arctan2(p[:, 1] - c[1], p[:, 0] - c[0])
    p = p[np.argsort(ang)]                                   # from the top-left corner, clockwise
    k = np.argmin(p.sum(1)); return np.roll(p, -k, axis=0)

def smooth(q, k=9):
    q = np.array(q); out = q.copy()
    for i in range(len(q)): out[i] = q[max(0, i - k // 2):i + k // 2 + 1].mean(0)
    return out

def despill(f, mask):
    """Where the screen's green falls on the laptop, make it grey again."""
    a = f.astype(np.float32); b, g, r = a[:, :, 0], a[:, :, 1], a[:, :, 2]
    g2 = np.minimum(g, (r + b) / 2 + 4)
    a[:, :, 1] = np.where(mask, g2, g); return a.astype(np.uint8)

def laptop_mask(shape, q, below):
    m = np.zeros(shape[:2], np.uint8)
    cv2.fillConvexPoly(m, np.round(q).astype(np.int32), 1)
    m = cv2.dilate(m, np.ones((41, 41), np.uint8))
    if below:
        x0, x1 = int(q[:, 0].min()) - 30, int(q[:, 0].max()) + 30
        m[int(q[:, 1].max()):int(q[:, 1].max()) + below, max(0, x0):x1] = 1
    return m.astype(bool)

out = {}
for d in ('type', 'enter', 'desk'): os.makedirs(A('public', d), exist_ok=True)

# 1 · typing: a still camera
src = frames('type-mixkit-45677.mp4')[:45]
q = smooth([corners(f) for f in src]); X0, W = 200, 470
for i, f in enumerate(src):
    f = despill(f, laptop_mask(f.shape, q[i], 0))
    cv2.imwrite(A('public', 'type', f'{i:03d}.jpg'), f[:, X0:X0 + W], JPG)
out['type'] = {'frames': len(src), 'fps': 30, 'size': [W, 720], 'quads': np.round(q - [X0, 0], 1).tolist()}

# 2 · enter: turned the right way up, framed on her finger and the return key
src = frames('enter-mixkit-49930.mp4')
X0, W = 1920 - 1104, 607                                     # in the turned frame
for i, f in enumerate(src):
    cv2.imwrite(A('public', 'enter', f'{i:03d}.jpg'), cv2.rotate(f, cv2.ROTATE_180)[:, X0:X0 + W], JPG)
out['enter'] = {'frames': len(src), 'fps': 23.976, 'size': [W, 1080], 'press': 18}

# 3 · the desk: steadied on the laptop as the camera drifts
src = frames('desk-mixkit-45343.mp4')
q = [corners(f) for f in src]
cx = smooth([[p[:, 0].mean()] for p in q], 31)[:, 0]
q = smooth(q, 7); W = 760
quads = []
for i, f in enumerate(src):
    x0 = int(round(cx[i] - W / 2))
    f = despill(f, laptop_mask(f.shape, q[i], 165))
    cv2.imwrite(A('public', 'desk', f'{i:03d}.jpg'), f[:, x0:x0 + W], JPG)
    quads.append((q[i] - [x0, 0]).round(1).tolist())
out['desk'] = {'frames': len(src), 'fps': 30, 'size': [W, 720], 'quads': quads}

json.dump(out, open(A('src', 'desk.json'), 'w'))
print('type', out['type']['quads'][0], '· desk', quads[0], quads[-1])
