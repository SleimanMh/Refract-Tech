# The real hands: a free green-screen clip from Mixkit (mixkit.co, clip 28300, "Hands using a cellphone with
# tracking point on a green background", Mixkit Stock Video Free License), trimmed to its first 100 frames in
# assets/. One hand holds a phone with a green screen, the other reaches in and presses the screen.
#
# For every frame this finds the phone's screen, keys out the green (the background and the screen, so the
# film's own UI shows through under the finger), steadies the frame so the screen never moves, warms the
# grade a little to sit in the film's light, and writes it as a transparent PNG to public/hand/. It also
# records where the fingertip is in each frame, in screen coordinates, to src/hand.json: the film plays the
# reach forward to the frame where the fingertip is on a button, holds, and plays it back.
#   python3 scripts/hand.py
import cv2, json, os
import numpy as np

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = os.path.join(ROOT, 'assets', 'hand-mixkit-28300.mp4')
OUT = os.path.join(ROOT, 'public', 'hand'); os.makedirs(OUT, exist_ok=True)
SW = 580                                   # the screen's width in the film
CW, CH, QX, QY = 1240, 2400, 330, 380      # the canvas, and where the screen's top-left sits on it

frames = []
cap = cv2.VideoCapture(SRC)
while True:
    ok, f = cap.read()
    if not ok: break
    frames.append(f)

def channels(f):
    b, g, r = [f[:, :, k].astype(np.float32) for k in range(3)]
    return r, g, b

# 1 · the screen in every frame: the green inside the phone's dark body
rects = []
for f in frames:
    r, g, b = channels(f)
    green = g - np.maximum(r, b) > 40
    dark = (np.maximum(np.maximum(r, g), b) < 75).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(dark, 8)
    body = (lab == 1 + np.argmax(st[1:, cv2.CC_STAT_AREA])).astype(np.uint8)
    hm = np.zeros_like(body); cv2.fillConvexPoly(hm, cv2.convexHull(cv2.findNonZero(body)), 1)
    scr = cv2.morphologyEx((hm.astype(bool) & green).astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    (cx, cy), (w, h), a = cv2.minAreaRect(cv2.findNonZero(scr))
    if w > h: w, h, a = h, w, a - 90
    while a < -45: a += 180
    while a > 45: a -= 180
    rects.append((cx, cy, w, h, a))
R = np.array(rects)
# steady but true: a light running median, then a short average
def smooth(x, k=7):
    p = np.pad(x, k // 2, mode='edge'); m = np.array([np.median(p[i:i + k]) for i in range(len(x))])
    p = np.pad(m, 2, mode='edge'); return np.convolve(p, np.ones(5) / 5, mode='valid')
cx, cy, ang = smooth(R[:, 0]), smooth(R[:, 1]), smooth(R[:, 4])
W, H = float(np.median(R[:, 2])), float(np.median(R[:, 3]))
K = SW / W; SH = round(H * K)
print(f'screen {W:.1f} x {H:.1f} px in the clip -> {SW} x {SH}, scale {K:.3f}')

tips = []
for i, f in enumerate(frames):
    # source -> canvas: rotate about the screen centre, scale, and put the centre at its place on the canvas
    M = cv2.getRotationMatrix2D((cx[i], cy[i]), ang[i], K)
    M[0, 2] += QX + SW / 2 - cx[i]; M[1, 2] += QY + SH / 2 - cy[i]
    img = cv2.warpAffine(f, M, (CW, CH), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_CONSTANT, borderValue=(0, 255, 0))
    inside = cv2.warpAffine(np.full(f.shape[:2], 255, np.uint8), M, (CW, CH), flags=cv2.INTER_LINEAR)
    r, g, b = channels(img)
    # the key: how much greener than red or blue a pixel is
    d = g - np.maximum(r, b)
    alpha = 1 - np.clip((d - 18) / 50, 0, 1)
    # on the screen, keep only skin (drops the tracking marker and the glass's sheen)
    scr = np.zeros((CH, CW), np.float32)
    cv2.rectangle(scr, (QX + 3, QY + 3), (QX + SW - 4, QY + SH - 4), 1, -1)
    scr = cv2.GaussianBlur(scr, (5, 5), 0)
    skin = np.clip((r - g - 6) / 14, 0, 1) * np.clip((r - b - 14) / 20, 0, 1)
    skin = cv2.GaussianBlur(skin, (3, 3), 0)
    alpha = alpha * (1 - scr) + np.minimum(alpha, skin) * scr
    alpha *= inside / 255.0
    alpha = cv2.GaussianBlur(alpha, (3, 3), 0)
    # despill, then warm it into the film's light
    g2 = np.minimum(g, np.maximum(r, b) * 1.0 + 4)
    out = np.dstack([b * 0.86, g2 * 0.93, r * 1.0])
    out = np.clip(255 * ((out / 255) ** 1.06) * 0.97, 0, 255)
    png = np.dstack([out, alpha * 255]).astype(np.uint8)
    cv2.imwrite(os.path.join(OUT, f'{i:03d}.png'), png, [cv2.IMWRITE_PNG_COMPRESSION, 6])
    # the fingertip: the top of the skin that is over the screen
    sk = (skin > 0.5) & (scr > 0.5)
    sk = cv2.morphologyEx(sk.astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    ys, xs = np.nonzero(sk)
    if len(xs) > 400:
        j = np.argmin(ys); top = ys[j]
        row = xs[ys <= top + 14]                     # the nail's width, to centre the tip
        tips.append([round(float(row.mean()) - QX, 1), round(float(top) + 14 - QY, 1)])
    else:
        tips.append(None)

json.dump({'frames': len(frames), 'fps': 59.94, 'sw': SW, 'sh': SH, 'canvas': [CW, CH], 'screen': [QX, QY], 'tips': tips},
          open(os.path.join(ROOT, 'src', 'hand.json'), 'w'))
print('wrote', len(frames), 'frames')
