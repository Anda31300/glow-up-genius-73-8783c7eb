from playwright.sync_api import sync_playwright
import urllib.request

# Find port
port = None
for p in [8082, 8080, 8081, 5173, 3000]:
    try:
        urllib.request.urlopen(f"http://localhost:{p}", timeout=1)
        port = p
        break
    except: pass
print(f"Dev server: http://localhost:{port}")

with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True)
    viewports = [
        ("desktop_1440", 1440, 900, False),
        ("desktop_1366", 1366, 768, False),
        ("mobile_390",   390,  844, False),
        ("mobile_375",   375,  812, False),
        ("dark_mobile",  390,  844, True),
    ]

    for name, vw, vh, dark in viewports:
        page = browser.new_page(viewport={"width": vw, "height": vh})
        if dark:
            page.add_init_script("localStorage.setItem('glowrate-theme-preference','coral-dark');")
        page.goto(f"http://localhost:{port}")
        page.wait_for_load_state("networkidle")
        page.screenshot(path=f"visuals/proof_{name}.png", full_page=False)

        result = page.evaluate("""
        () => {
            const imgs = Array.from(document.querySelectorAll('img[alt="GlowRate"]'))
                .filter(i => i.getBoundingClientRect().width > 0);
            const old = document.querySelector('header .text-xl, header span[translate="no"]');
            return {
                logos: imgs.map(img => {
                    const r = img.getBoundingClientRect();
                    const hr = (img.closest('header') || img.closest('nav') || {getBoundingClientRect:()=>({})}).getBoundingClientRect();
                    return {
                        src: img.src.split('/').pop().split('?')[0],
                        rendered_w: Math.round(r.width),
                        rendered_h: Math.round(r.height),
                        nav_h: Math.round(hr.height || 0),
                    };
                }),
                old_text_logo: old ? old.textContent.trim() : null,
            };
        }
        """)

        print(f"\n[{name}] {vw}x{vh}{'  DARK' if dark else ''}")
        for l in result['logos']:
            print(f"  Logo: {l['src']} | rendered={l['rendered_w']}x{l['rendered_h']}px | nav_h={l['nav_h']}px")
        if result['old_text_logo']:
            print(f"  !! OLD LOGO STILL PRESENT: {result['old_text_logo']}")
        else:
            print(f"  No old hardcoded logo: OK")
        page.close()

    # Logo crop screenshots
    for name, vw, vh, dark in [("crop_desktop", 1440, 900, False), ("crop_mobile", 390, 844, False)]:
        page = browser.new_page(viewport={"width": vw, "height": vh})
        page.goto(f"http://localhost:{port}")
        page.wait_for_load_state("networkidle")
        header = page.locator("header").first
        box = header.bounding_box()
        if box:
            page.screenshot(path=f"visuals/proof_{name}.png", clip={"x": box["x"], "y": box["y"], "width": min(box["width"], 400), "height": box["height"]})
            print(f"\n[{name}] header crop: {round(box['width'])}x{round(box['height'])}px")
        page.close()

    browser.close()
print("\nAll screenshots saved.")
