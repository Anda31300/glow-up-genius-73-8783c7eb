"""
Logo contour-cut extraction — v2.
External contour fill so letter counters (o, R, a, e)
stay white/opaque; only the outside background becomes transparent.
"""
from PIL import Image
import numpy as np
import cv2
import os

SRC = r"src\assets\brand\glowrate-logo-final-coral.png"
DST = r"src\assets\brand\glowrate-logo-final-coral-contour-transparent.png"
PADDING = 14
DIST_THRESHOLD = 22      # pixels further than this from pure white are "content"
MIN_CONTOUR_AREA = 300   # ignore noise speckles smaller than this

img = Image.open(SRC).convert("RGBA")
arr = np.array(img)
rgb = arr[:, :, :3]
h, w = arr.shape[:2]
print(f"Source: {w} x {h} px")

# ── Step 1: content mask ─────────────────────────────────────────────────────
dist_from_white = np.linalg.norm(
    rgb.astype(np.int16) - np.array([255, 255, 255]), axis=2
)
content = (dist_from_white > DIST_THRESHOLD).astype(np.uint8) * 255
print(f"Content pixels (dist>{DIST_THRESHOLD}): {(content > 0).sum()}")

# ── Step 2: morphological closing — seal anti-aliasing gaps ──────────────────
# Smaller kernel (3x3), 4 iterations → seals thin gaps without over-expanding
kernel = np.ones((3, 3), np.uint8)
closed = cv2.morphologyEx(content, cv2.MORPH_CLOSE, kernel, iterations=4)
# 1 px dilation to include outer anti-aliasing fringe
closed = cv2.dilate(closed, np.ones((2, 2), np.uint8), iterations=1)

# ── Step 3: external contours ────────────────────────────────────────────────
contours, _ = cv2.findContours(closed, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
print(f"Raw external contours: {len(contours)}")

# Filter out tiny noise specks
large = [c for c in contours if cv2.contourArea(c) >= MIN_CONTOUR_AREA]
print(f"Significant contours (area>={MIN_CONTOUR_AREA}): {len(large)}")

# ── Step 4: fill contours → solid alpha mask ─────────────────────────────────
# RETR_EXTERNAL + cv2.FILLED = interior holes (letter counters) are opaque
alpha = np.zeros((h, w), dtype=np.uint8)
cv2.drawContours(alpha, large, -1, 255, thickness=cv2.FILLED)

# ── Step 5: diagnostics ──────────────────────────────────────────────────────
opaque   = (alpha == 255).sum()
transp   = (alpha == 0).sum()
print(f"Alpha: {opaque} opaque ({100*opaque/(w*h):.1f}%), {transp} transparent ({100*transp/(w*h):.1f}%)")

# Bounding box of non-zero alpha
ys, xs = np.where(alpha > 0)
if len(ys) == 0:
    print("ERROR: alpha mask empty"); exit(1)
bbox_top, bbox_bot = int(ys.min()), int(ys.max())
bbox_left, bbox_right = int(xs.min()), int(xs.max())
print(f"Alpha bbox: top={bbox_top} bottom={bbox_bot} left={bbox_left} right={bbox_right}")
print(f"  content span: {bbox_right-bbox_left+1} x {bbox_bot-bbox_top+1} px")

# ── Step 6: apply alpha to original RGBA ────────────────────────────────────
out = arr.copy()
out[:, :, 3] = alpha

# ── Step 7: interior white check at middle row ───────────────────────────────
mid_y = (bbox_top + bbox_bot) // 2
opaque_white_mid = 0
for x in range(bbox_left, bbox_right):
    if out[mid_y, x, 3] == 255:
        r_, g_, b_ = out[mid_y, x, :3]
        if r_ > 235 and g_ > 235 and b_ > 235:
            opaque_white_mid += 1
print(f"Opaque-white pixels at mid row (y={mid_y}, inside bbox): {opaque_white_mid}")
if opaque_white_mid == 0:
    print("WARNING: no interior white found in mid-row — counters may be missing")
else:
    print("OK: letter counter / icon interior white pixels preserved")

# ── Step 8: crop ─────────────────────────────────────────────────────────────
top    = max(bbox_top   - PADDING, 0)
bottom = min(bbox_bot   + PADDING + 1, h)
left   = max(bbox_left  - PADDING, 0)
right  = min(bbox_right + PADDING + 1, w)

cropped = out[top:bottom, left:right]
cw, ch = cropped.shape[1], cropped.shape[0]
print(f"\nCropped: {cw} x {ch} px  (aspect {round(cw/ch, 3)}:1)")

# ── Step 9: final alpha stats on crop ────────────────────────────────────────
ca = cropped[:, :, 3]
cr = cropped[:, :, :3]
crop_opaque   = (ca == 255).sum()
crop_transp   = (ca == 0).sum()
interior_white = ((cr[:,:,0] > 235) & (cr[:,:,1] > 235) &
                  (cr[:,:,2] > 235) & (ca == 255)).sum()

print(f"Crop alpha: {crop_opaque} opaque ({100*crop_opaque/(cw*ch):.1f}%), "
      f"{crop_transp} transparent ({100*crop_transp/(cw*ch):.1f}%)")
print(f"Interior opaque-white (counters + icon): {interior_white}")

# ── Step 10: save ─────────────────────────────────────────────────────────────
Image.fromarray(cropped, "RGBA").save(DST)
size_kb = os.path.getsize(DST) / 1024
print(f"\nSaved: {DST}  ({size_kb:.1f} KB)")

ratio = cw / ch
print(f"\nSizing (w-based, aspect {ratio:.2f}:1):")
for tw in [130, 145, 150, 170]:
    th = round(tw / ratio)
    print(f"  w-[{tw}px] -> h={th}px {'OK' if th <= 56 else 'tall'}")
