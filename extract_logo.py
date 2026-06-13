"""
Logo extraction script:
- Detects actual logo bounds (ignoring near-white background)
- Flood-fill background -> transparent
- Hole-fill post-process: restores isolated transparent holes (letter counters R, O, A, E)
- Exports tightly-cropped transparent PNG
"""
from PIL import Image
import numpy as np
from collections import deque
import os

SRC = r"src\assets\brand\glowrate-logo-final-coral.png"
DST = r"src\assets\brand\glowrate-logo-final-coral-cropped-transparent.png"
PADDING = 12          # px padding around tight crop
WHITE_THRESHOLD = 240  # pixels with R,G,B all >= this are "near-white background"

img = Image.open(SRC).convert("RGBA")
w, h = img.size
arr = np.array(img, dtype=np.uint8)

print(f"Original: {w} x {h} px, mode=RGBA after convert")

# Step 1: Detect near-white pixels
r, g, b = arr[:,:,0], arr[:,:,1], arr[:,:,2]
is_white = (r >= WHITE_THRESHOLD) & (g >= WHITE_THRESHOLD) & (b >= WHITE_THRESHOLD)
non_white_count = (~is_white).sum()
print(f"Non-white pixels (< {WHITE_THRESHOLD} threshold): {non_white_count} / {w*h} ({100*non_white_count/(w*h):.1f}%)")

# Step 2: Find tight bounding box of non-white content
rows_with_content = np.any(~is_white, axis=1)
cols_with_content = np.any(~is_white, axis=0)

if not rows_with_content.any():
    print("ERROR: No non-white content found -- threshold may be too aggressive")
    exit(1)

top    = int(np.where(rows_with_content)[0][0])
bottom = int(np.where(rows_with_content)[0][-1])
left   = int(np.where(cols_with_content)[0][0])
right  = int(np.where(cols_with_content)[0][-1])

content_w = right - left + 1
content_h = bottom - top + 1
aspect = round(content_w / content_h, 3)

print(f"\nContent bounding box (non-white pixels):")
print(f"  Top-left:     ({left}, {top})")
print(f"  Bottom-right: ({right}, {bottom})")
print(f"  Content size: {content_w} x {content_h} px")
print(f"  Aspect ratio: {aspect}:1")
print(f"  White padding removed: top={top}px  bottom={h-bottom-1}px  left={left}px  right={w-right-1}px")

# Step 3: Flood-fill from ALL 4 edges to mark background pixels
print("\nRunning flood-fill from image edges to isolate background...")

visited = np.zeros((h, w), dtype=bool)
queue = deque()

for x in range(w):
    if is_white[0, x]:       queue.append((0, x))
    if is_white[h-1, x]:     queue.append((h-1, x))
for y in range(h):
    if is_white[y, 0]:       queue.append((y, 0))
    if is_white[y, w-1]:     queue.append((y, w-1))

for (y, x) in queue:
    visited[y, x] = True

while queue:
    y, x = queue.popleft()
    for dy, dx in [(-1,0),(1,0),(0,-1),(0,1)]:
        ny, nx = y+dy, x+dx
        if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx] and is_white[ny, nx]:
            visited[ny, nx] = True
            queue.append((ny, nx))

background_pixels = visited.sum()
print(f"Background pixels to remove: {background_pixels} ({100*background_pixels/(w*h):.1f}%)")
interior_white = (is_white & ~visited).sum()
print(f"Interior white pixels (preserved before hole-fill): {interior_white}")

# Step 4: Apply transparency to background pixels
arr[visited, 3] = 0   # background -> fully transparent

# Step 4b: Hole-fill — restore isolated transparent holes (letter counters)
# After step 4, any transparent pixel that is NOT connected to the image border
# is a letter counter (O, R, A, E interior) that the flood-fill leaked into.
# We identify them by running a second flood-fill from ALL 4 edges on transparent
# pixels only. Anything NOT reachable = isolated hole = restore to white opaque.
print("\nRunning hole-fill to restore letter counter interiors (O, R, A, E)...")

alpha_after = arr[:, :, 3]
is_transparent = (alpha_after == 0)

bg_transparent = np.zeros((h, w), dtype=bool)
hole_queue = deque()

for x in range(w):
    if is_transparent[0, x]:    hole_queue.append((0, x))
    if is_transparent[h-1, x]:  hole_queue.append((h-1, x))
for y in range(h):
    if is_transparent[y, 0]:    hole_queue.append((y, 0))
    if is_transparent[y, w-1]:  hole_queue.append((y, w-1))

for (y, x) in hole_queue:
    bg_transparent[y, x] = True

while hole_queue:
    y, x = hole_queue.popleft()
    for dy, dx in [(-1,0),(1,0),(0,-1),(0,1)]:
        ny, nx = y+dy, x+dx
        if 0 <= ny < h and 0 <= nx < w and not bg_transparent[ny, nx] and is_transparent[ny, nx]:
            bg_transparent[ny, nx] = True
            hole_queue.append((ny, nx))

isolated_holes = is_transparent & ~bg_transparent
hole_count = int(isolated_holes.sum())
print(f"Isolated transparent holes found: {hole_count} pixels")

if hole_count > 0:
    arr[isolated_holes, 0] = 255
    arr[isolated_holes, 1] = 255
    arr[isolated_holes, 2] = 255
    arr[isolated_holes, 3] = 255
    print(f"Restored {hole_count} letter counter pixels to white opaque")
else:
    print("No isolated holes found (no letter counters were incorrectly removed)")

result = Image.fromarray(arr, "RGBA")

# Step 5: Crop to tight bounds + padding
pad = PADDING
crop_left   = max(0, left - pad)
crop_top    = max(0, top - pad)
crop_right  = min(w, right + pad + 1)
crop_bottom = min(h, bottom + pad + 1)

cropped = result.crop((crop_left, crop_top, crop_right, crop_bottom))
cw, ch = cropped.size
print(f"\nCropped asset (with {pad}px padding):")
print(f"  Dimensions:  {cw} x {ch} px")
print(f"  Aspect:      {round(cw/ch, 3)}:1")

# Step 6: Verify
cropped_arr = np.array(cropped)
alpha_channel = cropped_arr[:,:,3]
opaque_count = (alpha_channel == 255).sum()
transparent_count = (alpha_channel == 0).sum()
print(f"  Opaque pixels:      {opaque_count} ({100*opaque_count/(cw*ch):.1f}%)")
print(f"  Transparent pixels: {transparent_count} ({100*transparent_count/(cw*ch):.1f}%)")

cropped_rgb = cropped_arr[:,:,:3]
cropped_alpha = cropped_arr[:,:,3]
interior_white_check = ((cropped_rgb[:,:,0] > 240) & (cropped_rgb[:,:,1] > 240) &
                        (cropped_rgb[:,:,2] > 240) & (cropped_alpha == 255))
print(f"  Interior opaque white pixels: {interior_white_check.sum()} (icon + letter counters)")

if interior_white_check.sum() == 0:
    print("  WARNING: No interior white pixels found")
else:
    print("  OK: Interior white pixels present (icon + letter counters preserved)")

# Step 7: Save
cropped.save(DST, "PNG")
file_size = os.path.getsize(DST) / 1024
print(f"\nSaved: {DST}")
print(f"File size: {file_size:.1f} KB")

ratio = cw / ch
print(f"\nSizing recommendations (width-based, aspect {ratio:.2f}:1):")
for target_w in [130, 150, 170]:
    target_h = round(target_w / ratio)
    print(f"  w-[{target_w}px]: height = {target_h}px {'OK fits 72px nav' if target_h <= 56 else 'may be tight'}")
