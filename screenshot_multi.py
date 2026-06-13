from playwright.sync_api import sync_playwright
import time

viewports = [
    (1440, 900, "1440x900"),
    (1366, 768, "1366x768"),
    (375, 812, "375x812"),
]

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    for w, h, label in viewports:
        page = browser.new_page(viewport={"width": w, "height": h})
        page.goto('http://localhost:5173')
        page.wait_for_load_state('networkidle')
        time.sleep(1)
        path = f'C:/Users/Utilisateur/Desktop/screen_{label}.png'
        page.screenshot(path=path, full_page=False)
        print(f"Saved {path}")
    browser.close()
