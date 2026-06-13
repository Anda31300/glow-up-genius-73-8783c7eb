"""
Verify the new logo asset in the app — all 4 contexts, zoomed on letter counters.
"""
from playwright.sync_api import sync_playwright
import os

OUT = "visuals"
os.makedirs(OUT, exist_ok=True)

CONTEXTS = [
    ("light", "mobile",  375, 812,  ""),
    ("dark",  "mobile",  375, 812,  "dark"),
    ("light", "desktop", 1440, 900, ""),
    ("dark",  "desktop", 1440, 900, "dark"),
]

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    for theme, device, vw, vh, theme_class in CONTEXTS:
        page = browser.new_page(viewport={"width": vw, "height": vh})
        page.goto("http://localhost:8080/", wait_until="networkidle")

        if theme == "dark":
            page.evaluate("""() => {
                document.documentElement.classList.remove('light');
                document.documentElement.classList.add('dark');
            }""")
            page.wait_for_timeout(300)

        # ── Full header screenshot ─────────────────────────────────────────
        tag = f"{theme}_{device}"
        page.screenshot(
            path=f"{OUT}/logo_header_{tag}.png",
            clip={"x": 0, "y": 0, "width": vw, "height": 80}
        )

        # ── Locate the logo img element ────────────────────────────────────
        logo = page.locator("img[alt='GlowRate']").first
        box  = logo.bounding_box()
        if box:
            # Full logo crop with 6px margin
            m = 6
            page.screenshot(
                path=f"{OUT}/logo_crop_{tag}.png",
                clip={"x": max(0, box["x"]-m), "y": max(0, box["y"]-m),
                      "width": box["width"]+m*2, "height": box["height"]+m*2}
            )

            # Zoomed on RIGHT half (letter area)
            text_x = box["x"] + box["width"] * 0.35
            text_w = box["width"] * 0.65
            page.screenshot(
                path=f"{OUT}/logo_letters_{tag}.png",
                clip={"x": text_x, "y": max(0, box["y"]-m),
                      "width": text_w, "height": box["height"]+m*2}
            )
            print(f"{tag}: logo at ({box['x']:.0f},{box['y']:.0f}) "
                  f"{box['width']:.0f}x{box['height']:.0f}")
        else:
            print(f"{tag}: logo element NOT FOUND")

        page.close()
    browser.close()

print("\nDone. Files written to visuals/")
