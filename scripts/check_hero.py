import sys, os
os.environ["PYTHONIOENCODING"] = "utf-8"
sys.stdout.reconfigure(encoding='utf-8', errors='replace')

from playwright.sync_api import sync_playwright

OUT = os.path.join(os.path.dirname(__file__), '..', 'tmp_screenshots')
os.makedirs(OUT, exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width": 390, "height": 844})
    page.goto("http://localhost:4173")
    page.wait_for_load_state("networkidle")
    page.wait_for_timeout(3000)

    # 1. Default: selfie/studio
    page.screenshot(path=os.path.join(OUT, "1_selfie.png"), full_page=False)
    print("1. selfie saved")

    # 2. Products
    page.locator("button", has_text="Products").first.click()
    page.wait_for_timeout(600)
    page.screenshot(path=os.path.join(OUT, "2_products.png"), full_page=False)
    print("2. products saved")

    # 3. Landscape
    btn = page.locator("button", has_text="Landscape")
    if btn.count() > 0:
        btn.first.click()
    else:
        page.locator("button", has_text="Nature").first.click()
    page.wait_for_timeout(600)
    page.screenshot(path=os.path.join(OUT, "3_landscape.png"), full_page=False)
    print("3. landscape saved")

    # 4. Pets/magic
    page.locator("button", has_text="Pets").first.click()
    page.wait_for_timeout(300)
    page.locator("button", has_text="Magic").first.click()
    page.wait_for_timeout(600)
    page.screenshot(path=os.path.join(OUT, "4_pets_magic.png"), full_page=False)
    print("4. pets/magic saved")

    # 5. Couple
    page.locator("button", has_text="Couple").first.click()
    page.wait_for_timeout(600)
    page.screenshot(path=os.path.join(OUT, "5_couple_magic.png"), full_page=False)
    print("5. couple/magic saved")

    browser.close()
    print("Done")
