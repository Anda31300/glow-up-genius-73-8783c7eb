from playwright.sync_api import sync_playwright
import time

viewports = [
    ("desktop_1440", 1440, 900),
    ("desktop_1366", 1366, 768),
    ("mobile_390", 390, 844),
    ("mobile_375", 375, 812),
]

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    for name, w, h in viewports:
        page = browser.new_page(viewport={"width": w, "height": h})
        page.goto('http://localhost:5173')
        page.wait_for_load_state('networkidle')
        time.sleep(1.2)
        path = f'visuals/showcase_{name}.png'
        page.screenshot(path=path, full_page=False)
        print(f"Saved: {path}")
        page.close()
    browser.close()
print("All done.")
