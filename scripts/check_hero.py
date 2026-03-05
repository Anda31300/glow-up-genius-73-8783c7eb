from playwright.sync_api import sync_playwright
import os

OUT = os.path.join(os.path.dirname(__file__), '..', 'tmp_screenshots')
os.makedirs(OUT, exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width": 390, "height": 844})  # iPhone 14 size
    page.goto("http://localhost:4173")
    page.wait_for_load_state("networkidle")
    page.wait_for_timeout(2500)  # Wait for scanner effect

    # Screenshot 1: Default view (selfie/studio)
    path1 = os.path.join(OUT, "hero_selfie_studio.png")
    page.screenshot(path=path1, full_page=False)
    print(f"Saved: {path1}")

    # Screenshot 2: Click "Couple" category
    couple_btn = page.locator("button", has_text="Couple")
    if couple_btn.count() > 0:
        couple_btn.first.click()
        page.wait_for_timeout(600)
        path2 = os.path.join(OUT, "hero_couple_studio.png")
        page.screenshot(path=path2, full_page=False)
        print(f"Saved: {path2}")

    # Screenshot 3: Click "Magic Transform" mode
    magic_btn = page.locator("button", has_text="Magic")
    if magic_btn.count() > 0:
        magic_btn.first.click()
        page.wait_for_timeout(600)
        path3 = os.path.join(OUT, "hero_couple_magic.png")
        page.screenshot(path=path3, full_page=False)
        print(f"Saved: {path3}")

    # Screenshot 4: Click "Pets"
    pets_btn = page.locator("button", has_text="Pets")
    if pets_btn.count() > 0:
        pets_btn.first.click()
        page.wait_for_timeout(600)
        path4 = os.path.join(OUT, "hero_pets_magic.png")
        page.screenshot(path=path4, full_page=False)
        print(f"Saved: {path4}")

    # Check console errors
    errors = []
    page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
    page.reload()
    page.wait_for_load_state("networkidle")
    page.wait_for_timeout(1000)

    if errors:
        print(f"Console errors: {errors}")
    else:
        print("No console errors")

    browser.close()
