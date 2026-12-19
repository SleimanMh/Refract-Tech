# The real elevator: two free clips from Mixkit (mixkit.co, Mixkit Stock Video Free License), trimmed into
# assets/, and the same pressing hand as the phone scene.
#   lobby-mixkit-20828.mp4   "Office elevator with a green screen": stainless doors in a stone lobby open on a
#                            green cabin. The green is keyed out so the film's own lit cabin and laptop show
#                            through the doorway.
#   button-mixkit-12854.mp4  "Hand presses elevator button": the call buttons close up, taken where no hand is
#                            in shot, as the plate her finger presses.
# The hand comes from public/hand (scripts/hand.py runs first): the pressing hand is cut away from the phone
# and the hand holding it, by what changes from the first frame, where it is still out of shot.
# Writes public/lobby/*.png, public/button/*.jpg, public/press/*.png and src/elevator.json.
#   python3 scripts/elevator.py
import cv2, json, os
import numpy as np

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
A = lambda *p: os.path.join(ROOT, *p)
for d in ('lobby', 'button', 'press'): os.makedirs(A('public', d), exist_ok=True)
hand = json.load(open(A('src', 'hand.json')))

def frames(path):
    cap = cv2.VideoCapture(path); out = []
    while True:
        ok, f = cap.read()
        if not ok: return out
        out.append(f)

# 1 · the lobby: key the green doorway, despill the steel around it
lobby = frames(A('assets', 'lobby-mixkit-20828.mp4'))
door = []
for i, f in enumerate(lobby):
    b, g, r = [f[:, :, k].astype(np.float32) for k in range(3)]
    d = g - np.maximum(r, b)
    alpha = 1 - np.clip((d - 25) / 45, 0, 1)
    g2 = np.minimum(g, (r + b) / 2 + 6)
    cv2.imwrite(A('public', 'lobby', f'{i:03d}.png'), np.dstack([b, g2, r, alpha * 255]).astype(np.uint8), [cv2.IMWRITE_PNG_COMPRESSION, 6])
    ys, xs = np.nonzero(d > 60)
    door.append([int(xs.min()), int(xs.max())] if len(xs) > 500 else None)
full = [d for d in door if d]
L0 = min(d[0] for d in full); R0 = max(d[1] for d in full)
# the doorway's height: the green's lowest row when the doors are fully open
f = lobby[150].astype(np.float32); gy = np.nonzero(((f[:, :, 1] - np.maximum(f[:, :, 0], f[:, :, 2])) > 60).any(1))[0]

# 2 · the button, close up (the first frames still show the man's hand leaving)
button = frames(A('assets', 'button-mixkit-12854.mp4'))[6:]
for i, f in enumerate(button):
    cv2.imwrite(A('public', 'button', f'{i:03d}.jpg'), f, [cv2.IMWRITE_JPEG_QUALITY, 94])

# 3 · her pressing hand, alone
H = lambda i: cv2.imread(A('public', 'hand', f'{i:03d}.png'), cv2.IMREAD_UNCHANGED).astype(np.float32)
p0 = H(0); a0 = p0[:, :, 3] / 255
n, lab, st, _ = cv2.connectedComponentsWithStats((a0 > 0.5).astype(np.uint8), 8)
plate = cv2.dilate((lab == 1 + np.argmax(st[1:, cv2.CC_STAT_AREA])).astype(np.uint8), np.ones((9, 9), np.uint8)).astype(bool)
ell = lambda k: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k))
N = 61; masks = []
for i in range(N):
    p = H(i); a = p[:, :, 3] / 255
    diff = np.abs(p[:, :, :3] - p0[:, :, :3]).sum(2)
    m = (np.where(plate, np.clip((diff - 40) / 50, 0, 1), 1.0) * a > 0.5).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m, 8)
    keep = np.zeros_like(m)
    for j in range(1, n):                                   # the arm reaches in from the right
        x, y, w, h, ar = st[j]
        if ar > 3000 and x + w >= m.shape[1] - 3: keep[lab == j] = 1
    # where it crosses her other hand the difference is faint: look again, closely, right around it
    near = cv2.dilate(keep, ell(41)).astype(bool)
    keep = (keep.astype(bool) | (near & (a > 0.5) & (diff > 14))).astype(np.uint8)
    keep = cv2.morphologyEx(keep, cv2.MORPH_CLOSE, ell(17))
    keep = (keep.astype(bool) & ~(p[:, :, :3].max(2) < 80)).astype(np.uint8)    # not the phone's black edge
    keep = cv2.morphologyEx(keep, cv2.MORPH_OPEN, ell(29))
    n, lab, st, _ = cv2.connectedComponentsWithStats(keep, 8)
    if n > 1: keep = (lab == 1 + np.argmax(st[1:, cv2.CC_STAT_AREA])).astype(np.uint8)
    holes = keep.copy(); ff = np.zeros((keep.shape[0] + 2, keep.shape[1] + 2), np.uint8)
    cv2.floodFill(holes, ff, (0, 0), 1); keep = keep | (1 - holes)
    keep = cv2.erode(keep, np.ones((3, 3), np.uint8))
    soft = cv2.GaussianBlur(keep.astype(np.float32), (5, 5), 0) * np.clip((a - 0.25) / 0.75, 0, 1)
    masks.append((p, soft))
ys, xs = np.nonzero(np.max([m for _, m in masks], axis=0) > 0.02)
X0, Y0, X1, Y1 = int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1
for i, (p, soft) in enumerate(masks):
    out = p.copy(); out[:, :, 1] = np.minimum(p[:, :, 1], (p[:, :, 0] + p[:, :, 2]) / 2 + 6); out[:, :, 3] = soft * 255
    cv2.imwrite(A('public', 'press', f'{i:03d}.png'), out[Y0:Y1, X0:X1].astype(np.uint8), [cv2.IMWRITE_PNG_COMPRESSION, 6])

# where the fingertip ends, to touch a button side-on: the leftmost point of the hand
ends = []
for p, soft in masks:
    ys, xs = np.nonzero(soft[Y0:Y1, X0:X1] > 0.5); x = xs.min()
    ends.append([int(x), round(float(ys[xs <= x + 6].mean()), 1)])
QX, QY = hand['screen']
json.dump({
    'lobby': {'frames': len(lobby), 'fps': 25, 'size': [lobby[0].shape[1], lobby[0].shape[0]], 'door': door, 'doorway': [L0, R0, int(gy.max())]},
    'button': {'frames': len(button), 'fps': 29.97, 'size': [button[0].shape[1], button[0].shape[0]], 'at': [262, 332], 'shape': [15, 78]},
    'press': {'frames': N, 'box': [X0, Y0, X1 - X0, Y1 - Y0],
              'tips': [[t[0] + QX - X0, t[1] + QY + 10 - Y0] if t else None for t in hand['tips'][:N]],
              'ends': ends},
}, open(A('src', 'elevator.json'), 'w'))
print('lobby', len(lobby), 'doorway', L0, R0, int(gy.max()), '· button', len(button), '· press box', X0, Y0, X1 - X0, Y1 - Y0)
