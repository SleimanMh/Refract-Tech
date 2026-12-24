"""Upscales the Blender frames to 1080 x 1920 WebP with alpha.   python3 scripts/frames.py SRC_DIR   (holds story/ thrive/ products/)"""
import cv2, glob, os, sys, numpy as np
from concurrent.futures import ThreadPoolExecutor
src, out = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', '3d'); cv2.setNumThreads(1)
def one(f):
    k = os.path.basename(os.path.dirname(f)); o = os.path.join(out, k, os.path.basename(f)[:-3] + 'webp')
    if os.path.exists(o) and os.path.getmtime(o) > os.path.getmtime(f): return
    i = cv2.imread(f, -1)
    if i is None: return                                                    # still being written
    i = i.astype('float32')
    a = i[..., 3:] / 255; i[..., :3] *= a; s = (1080, 1920) if k != 'products' else i.shape[1::-1]
    i = cv2.resize(i, s, interpolation=cv2.INTER_CUBIC); i[..., :3] += .45 * (i[..., :3] - cv2.GaussianBlur(i[..., :3], (0, 0), 1.6)); a = np.clip(i[..., 3:] / 255, 1e-3, 1); i[..., :3] /= a
    if k == 'products':                                                     # trim to the product, centred on a square
        y, x = np.where(i[..., 3] > 12); w = int(max(np.ptp(x), np.ptp(y)) * 1.06) // 2; cx, cy = (x.min() + x.max()) // 2, (y.min() + y.max()) // 2; i = cv2.copyMakeBorder(i, w, w, w, w, cv2.BORDER_CONSTANT)[cy:cy + 2 * w, cx:cx + 2 * w]
    os.makedirs(os.path.dirname(o), exist_ok=True); cv2.imwrite(o, np.clip(i, 0, 255).astype('uint8'), [cv2.IMWRITE_WEBP_QUALITY, 93])
with ThreadPoolExecutor(3) as p: list(p.map(one, sorted(glob.glob(src + '/*/*.png'))))
