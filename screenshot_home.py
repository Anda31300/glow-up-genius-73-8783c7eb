from playwright.sync_api import sync_playwright
import time

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.goto('http://localhost:5173')
    page.wait_for_load_state('networkidle')
    time.sleep(1)
    page.screenshot(path='C:/Users/Utilisateur/Desktop/homepage_screenshot.png', full_page=False)
    print("Screenshot saved.")
    browser.close()
