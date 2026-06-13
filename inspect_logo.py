from PIL import Image
import os

path = r"src\assets\brand\glowrate-logo-final-coral.png"
img = Image.open(path)

print(f"File: {path}")
print(f"Format: {img.format}")
print(f"Mode: {img.mode}")
print(f"Dimensions: {img.width} x {img.height} px")
print(f"Has alpha channel: {'A' in img.mode or img.mode == 'P'}")

if 'A' in img.mode:
    import numpy as np
    arr = np.array(img)
    alpha = arr[:, :, 3]
    transparent_pixels = (alpha < 255).sum()
    total = alpha.size
    print(f"Transparent pixels: {transparent_pixels} / {total} ({100*transparent_pixels/total:.1f}%)")
    fully_transparent = (alpha == 0).sum()
    print(f"Fully transparent (alpha=0): {fully_transparent} ({100*fully_transparent/total:.1f}%)")
    print(f"Semi-transparent: {(transparent_pixels - fully_transparent)} pixels")

    # Check if the "checkerboard" content is baked into RGB pixels
    # by looking at a known transparent corner region
    top_left_alpha = alpha[:20, :20]
    print(f"\nTop-left 20x20 block — avg alpha: {top_left_alpha.mean():.1f} (0=transparent, 255=opaque)")
else:
    print("No alpha channel — image is fully opaque")
    print("Mode suggests: white background baked in" if img.mode == 'RGB' else "")

print(f"\nMax safe display height (no upscale): {img.height}px")
print(f"At 2x DPR: safe display height = {img.height // 2}px CSS")
print(f"At 3x DPR: safe display height = {img.height // 3}px CSS")
