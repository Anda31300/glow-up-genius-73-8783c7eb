"""
extract_logo_true_transparent.py
True cut-out transparent logo.
- Icon zone (left):  contour-fill preserves intentional white icon details inside coral shape.
- Wordmark zone (right): chromatic/dark mask only — all white, gray, checker = transparent.
  Letter counters (o, R, a, e) become truly transparent.
"""
from PIL import Image
import numpy as np
import cv2
import os

SRC = r"src\assets\brand\glowrate-logo-final-coral.png"
DST = r"src\assets\brand\glowrate-logo-final-coral-true-transparent.png"
PADDING = 12
MIN_CONTOUR_AREA = 200
EDGE_BLUR_SIGMA = 0.8   # Gaussian feather on alpha edges (sub-pixel smooth)

img = Image.open(SRC).convert("RGBA")
arr = np.array(img)
h, w = arr.shape[:2]
print(f"Source: {w} x {h} px")

r = arr[:,:,0].astype(np.float32)
g = arr[:,:,1].astype(np.float32)
b = arr[:,:,2].astype(np.float32)

# ── Perceptual lightness + saturation ────────────────────────────────────────
lightness = 0.299*r + 0.587*g + 0.114*b
max_rgb = np.maximum(np.maximum(r, g), b)
min_rgb = np.minimum(np.minimum(r, g), b)
saturation = np.where(max_rgb > 1, (max_rgb - min_rgb) / max_rgb, 0.0)

# Diagnostic: what are the background pixel values?
# Near-white range: lightness > 220 and saturation < 0.12
bg_mask = (lightness > 220) & (saturation < 0.12)
gray_mask = (lightness > 150) & (lightness <= 220) & (saturation < 0.12)
print(f"Near-white bg pixels (L>220, S<0.12): {bg_mask.sum()}")
print(f"Gray/checker pixels  (150<L<=220, S<0.12): {gray_mask.sum()}")

# Logo content = dark letters OR colored (coral, etc.)
# Gray checker pixels (~L=170-210, low saturation) are NOT logo content
# Slightly tighter thresholds to avoid capturing light anti-aliasing noise
is_content = (lightness < 160) | (saturation > 0.15)
content_u8 = is_content.astype(np.uint8) * 255
print(f"Content pixels (L<160 or S>0.15): {is_content.sum()}")

# ── Bounding box ─────────────────────────────────────────────────────────────
ys, xs = np.where(is_content)
if len(ys) == 0:
    print("ERROR: no content detected — adjusting thresholds"); exit(1)
ct, cb = int(ys.min()), int(ys.max())
cl, cr = int(xs.min()), int(xs.max())
cw_full = cr - cl + 1
ch_full = cb - ct + 1
print(f"Content bbox: {cw_full} x {ch_full} at ({cl},{ct})")

# ── Icon / wordmark split ─────────────────────────────────────────────────────
# The icon is on the left and roughly square (width ~ content_height).
# Find first all-empty column in the first 40% of content width = gap between icon and wordmark.
search_end = cl + int(cw_full * 0.40)
gap_col = None
for col in range(cl + 5, search_end):
    col_has_content = is_content[ct:cb+1, col].any()
    if not col_has_content:
        gap_col = col
        break

if gap_col is not None:
    split_x = gap_col
    print(f"Icon/wordmark gap detected at x={split_x}")
else:
    # Fallback: icon is ~square, its width ≈ content height
    split_x = cl + ch_full
    print(f"No gap — estimating split at x={split_x} (content_height={ch_full})")

print(f"Icon zone:     x=[0 .. {split_x}]")
print(f"Wordmark zone: x=[{split_x} .. {w}]")

# ── Zone A: Icon — contour fill ──────────────────────────────────────────────
icon_content = content_u8.copy()
icon_content[:, split_x:] = 0  # blank out wordmark region

# Morphological close + dilate to seal anti-aliasing gaps
k3 = np.ones((3, 3), np.uint8)
k2 = np.ones((2, 2), np.uint8)
icon_closed = cv2.morphologyEx(icon_content, cv2.MORPH_CLOSE, k3, iterations=4)
icon_closed = cv2.dilate(icon_closed, k2, iterations=1)

contours, _ = cv2.findContours(icon_closed, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
large = [c for c in contours if cv2.contourArea(c) >= MIN_CONTOUR_AREA]
print(f"Icon: {len(large)} contour(s) found")

icon_alpha = np.zeros((h, w), dtype=np.uint8)
cv2.drawContours(icon_alpha, large, -1, 255, cv2.FILLED)

# ── Zone B: Wordmark — content mask only (no fill — counters stay transparent) ─
wordmark_content = content_u8.copy()
wordmark_content[:, :split_x] = 0  # blank out icon region

# Morphological opening: removes isolated stray pixels and tiny protrusions
wm_opened = cv2.morphologyEx(wordmark_content, cv2.MORPH_OPEN, k2, iterations=1)

wordmark_alpha = np.zeros((h, w), dtype=np.uint8)
wordmark_alpha[:, split_x:] = wm_opened[:, split_x:]

# ── Merge ────────────────────────────────────────────────────────────────────
alpha_binary = np.maximum(icon_alpha, wordmark_alpha)

# ── Global cleanup: remove any remaining isolated noise specks ───────────────
alpha_clean = cv2.morphologyEx(alpha_binary, cv2.MORPH_OPEN, k2, iterations=1)

# ── Edge feathering: Gaussian blur on the alpha channel ──────────────────────
# This converts hard binary mask edges into smooth anti-aliased transitions.
# Pixels deep inside shapes stay fully opaque; boundary pixels get partial alpha.
alpha_float = alpha_clean.astype(np.float32) / 255.0
alpha_blurred = cv2.GaussianBlur(alpha_float, (0, 0),
                                  sigmaX=EDGE_BLUR_SIGMA, sigmaY=EDGE_BLUR_SIGMA)
alpha = (alpha_blurred * 255).clip(0, 255).astype(np.uint8)

# ── Diagnostics ──────────────────────────────────────────────────────────────
total = w * h
opaque = (alpha == 255).sum()
transp = (alpha == 0).sum()
print(f"\nAlpha: {opaque} opaque ({100*opaque/total:.1f}%), {transp} transparent ({100*transp/total:.1f}%)")

# Icon interior whites (should be > 0 — icon details preserved)
icon_white = ((r > 240) & (g > 240) & (b > 240) & (icon_alpha == 255)).sum()
print(f"Icon interior opaque-white pixels: {icon_white}")
if icon_white < 50:
    print("  WARNING: very few icon whites — icon zone might be wrong")
else:
    print("  OK: icon white details preserved")

# Wordmark opaque whites (target: 0 — true cut-out)
wm_only = wordmark_alpha.astype(bool)
wm_white = ((r > 235) & (g > 235) & (b > 235))[wm_only].sum() if wm_only.any() else 0
print(f"Wordmark opaque-white pixels (target ~0): {wm_white}")
if wm_white > 500:
    print("  WARNING: many white pixels in wordmark — counters may not be fully transparent")
else:
    print("  OK: wordmark counters are transparent")

# ── Apply alpha ───────────────────────────────────────────────────────────────
out = arr.copy()
out[:, :, 3] = alpha

# ── Crop ─────────────────────────────────────────────────────────────────────
ys2, xs2 = np.where(alpha > 0)
bbox_t = max(int(ys2.min()) - PADDING, 0)
bbox_b = min(int(ys2.max()) + PADDING + 1, h)
bbox_l = max(int(xs2.min()) - PADDING, 0)
bbox_r = min(int(xs2.max()) + PADDING + 1, w)

cropped = out[bbox_t:bbox_b, bbox_l:bbox_r]
ocw, och = cropped.shape[1], cropped.shape[0]
print(f"\nCropped: {ocw} x {och} px (aspect {round(ocw/och, 3)}:1)")

# ── Save ──────────────────────────────────────────────────────────────────────
Image.fromarray(cropped, "RGBA").save(DST)
size_kb = os.path.getsize(DST) / 1024
print(f"Saved: {DST} ({size_kb:.1f} KB)")

# ── Final pixel-level verification ───────────────────────────────────────────
ca = cropped[:, :, 3]
total_crop = ocw * och
print(f"\nCrop alpha: {(ca==255).sum()} opaque ({100*(ca==255).sum()/total_crop:.1f}%), "
      f"{(ca==0).sum()} transparent ({100*(ca==0).sum()/total_crop:.1f}%)")

# Check counter pixels: sample the CENTER of the image vertically
# at horizontal positions known to be inside letter holes
mid_y = och // 2
print(f"\nMid-row pixel check (y={mid_y}) — scan for opaque-white pixels in wordmark zone:")
wm_start_in_crop = max(split_x - bbox_l, 0)
white_in_mid = 0
for x in range(wm_start_in_crop, ocw):
    if ca[mid_y, x] == 255:
        pr, pg, pb = cropped[mid_y, x, :3]
        if pr > 230 and pg > 230 and pb > 230:
            white_in_mid += 1
print(f"  Opaque near-white in mid-row wordmark: {white_in_mid} (target: 0 or very small for anti-alias only)")

# Size guide
ratio = ocw / och
print(f"\nSizing guide (aspect {ratio:.2f}:1):")
for tw in [130, 145, 150, 170]:
    th = round(tw / ratio)
    status = "OK" if th <= 56 else "tall"
    print(f"  w-[{tw}px] -> h={th}px  {status}")
