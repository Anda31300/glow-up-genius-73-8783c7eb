from playwright.sync_api import sync_playwright
from PIL import Image
import numpy as np
import os

# ── 1. Asset inspection ──────────────────────────────────────────────────────
asset_path = r"src\assets\brand\glowrate-logo-final-coral.png"
img = Image.open(asset_path)
arr = np.array(img)

print("=" * 60)
print("ASSET INSPECTION")
print("=" * 60)
print(f"  File:        {os.path.abspath(asset_path)}")
print(f"  Mode:        {img.mode}  ({'has alpha' if 'A' in img.mode else 'NO alpha — opaque'})")
print(f"  Dimensions:  {img.width} x {img.height} px")

# Detect bounding box of non-white content
if img.mode == 'RGB':
    r, g, b = arr[:,:,0], arr[:,:,1], arr[:,:,2]
    non_white = (r < 245) | (g < 245) | (b < 245)
    rows = np.any(non_white, axis=1)
    cols = np.any(non_white, axis=0)
    if rows.any():
        top, bottom = np.where(rows)[0][[0, -1]]
        left, right = np.where(cols)[0][[0, -1]]
        content_w = right - left + 1
        content_h = bottom - top + 1
        padding_top = top
        padding_left = left
        padding_right = img.width - right - 1
        padding_bottom = img.height - bottom - 1
        print(f"\n  Content bounding box (non-white pixels):")
        print(f"    Top-left:     ({left}, {top})")
        print(f"    Bottom-right: ({right}, {bottom})")
        print(f"    Content size: {content_w} x {content_h} px")
        print(f"    Padding:      top={padding_top}px  bottom={padding_bottom}px  left={padding_left}px  right={padding_right}px")
        print(f"\n  At h=40px CSS: visible logo height = {round(40 * content_h / img.height, 1)}px  (canvas wastes {round(100*(img.height-content_h)/img.height,1)}% vertically)")
        print(f"  At h=36px CSS: visible logo height = {round(36 * content_h / img.height, 1)}px")
        print(f"  Tight-crop target CSS height for ~40px visual: h={round(40 * img.height / content_h)}px")

elif 'A' in img.mode:
    alpha = arr[:,:,3]
    non_transparent = alpha > 10
    rows = np.any(non_transparent, axis=1)
    cols = np.any(non_transparent, axis=0)
    if rows.any():
        top, bottom = np.where(rows)[0][[0, -1]]
        left, right = np.where(cols)[0][[0, -1]]
        print(f"  Content bbox: ({left},{top}) → ({right},{bottom})")
        print(f"  Content size: {right-left+1} x {bottom-top+1}")

# ── 2. DOM inspection via Playwright ────────────────────────────────────────
print("\n" + "=" * 60)
print("DOM INSPECTION (Playwright)")
print("=" * 60)

# Find running dev server
import urllib.request
port = None
for p in [8082, 8080, 8081, 5173, 3000]:
    try:
        urllib.request.urlopen(f"http://localhost:{p}", timeout=1)
        port = p
        break
    except:
        pass

if not port:
    print("  ERROR: No dev server found on common ports")
    exit(1)

print(f"  Dev server URL: http://localhost:{port}")

with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True)

    for label, width, height in [("DESKTOP", 1440, 900), ("MOBILE", 390, 844)]:
        print(f"\n  [{label}] viewport {width}x{height}")
        page = browser.new_page(viewport={"width": width, "height": height})
        page.goto(f"http://localhost:{port}")
        page.wait_for_load_state("networkidle")

        result = page.evaluate("""
        () => {
            const imgs = Array.from(document.querySelectorAll('img[alt="GlowRate"]'));
            return imgs.map(img => {
                const r = img.getBoundingClientRect();
                const pr = img.parentElement?.getBoundingClientRect() || {};
                return {
                    src: img.src.split('/').slice(-2).join('/'),
                    className: img.className,
                    naturalWidth: img.naturalWidth,
                    naturalHeight: img.naturalHeight,
                    rendered_w: Math.round(r.width),
                    rendered_h: Math.round(r.height),
                    rect_x: Math.round(r.x),
                    rect_y: Math.round(r.y),
                    parent_w: Math.round(pr.width || 0),
                    parent_h: Math.round(pr.height || 0),
                };
            });
        }
        """)

        if not result:
            # Check for old hardcoded logo
            old = page.evaluate("() => document.querySelector('header .text-xl') !== null")
            print(f"    No img[alt=GlowRate] found. Old hardcoded logo present: {old}")
        else:
            for i, el in enumerate(result):
                print(f"    Logo #{i+1}:")
                print(f"      src:           {el['src']}")
                print(f"      className:     {el['className']}")
                print(f"      natural size:  {el['naturalWidth']} x {el['naturalHeight']}")
                print(f"      rendered size: {el['rendered_w']} x {el['rendered_h']} px")
                print(f"      position:      x={el['rect_x']} y={el['rect_y']}")
                print(f"      parent size:   {el['parent_w']} x {el['parent_h']}")

        # Check for old hardcoded Camera/text logo in TopNav
        old_logo = page.evaluate("""
        () => {
            const spans = Array.from(document.querySelectorAll('header span'));
            const glowrate = spans.find(s => s.textContent.includes('GlowRate') || s.textContent.includes('Glow'));
            return glowrate ? glowrate.textContent.trim() : null;
        }
        """)
        if old_logo:
            print(f"    ⚠️  Old hardcoded text logo found in header: '{old_logo}'")

        page.screenshot(path=f"visuals/diag_{label.lower()}.png")
        page.close()

    browser.close()

print("\n" + "=" * 60)
print("Screenshots saved: visuals/diag_desktop.png, visuals/diag_mobile.png")
print("=" * 60)
