import sys, os
os.environ["PYTHONIOENCODING"] = "utf-8"
sys.stdout.reconfigure(encoding='utf-8', errors='replace')

from playwright.sync_api import sync_playwright

errors = []

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width": 390, "height": 844})

    page.on("console", lambda msg: errors.append(f"[{msg.type}] {msg.text}") if msg.type == "error" else None)

    page.goto("http://localhost:4173", wait_until="domcontentloaded")
    page.wait_for_timeout(4000)

    print(f"URL: {page.url}")
    print(f"Slider: {page.locator('[role=slider]').count()}")
    print(f"Images: {page.locator('img').count()}")

    page.screenshot(path="/tmp/hero_v2.png", full_page=False)
    print("Default screenshot saved")

    # Click categories
    for cat in ["Couple", "Fashion", "Pets"]:
        btn = page.locator("button", has_text=cat)
        if btn.count() > 0:
            btn.first.click()
            page.wait_for_timeout(600)
            page.screenshot(path=f"/tmp/hero_{cat.lower()}_v2.png", full_page=False)
            print(f"{cat} saved")

    # Magic mode
    magic = page.locator("button", has_text="Magic")
    if magic.count() > 0:
        magic.first.click()
        page.wait_for_timeout(600)
        page.screenshot(path="/tmp/hero_magic_v2.png", full_page=False)
        print("Magic saved")

    if errors:
        print(f"\nErrors ({len(errors)}):")
        for e in errors[:10]:
            print(f"  {e}")

    browser.close()
