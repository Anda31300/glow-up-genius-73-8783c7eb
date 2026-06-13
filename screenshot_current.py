from playwright.sync_api import sync_playwright
import time

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    # Desktop
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.goto('http://localhost:5175')
    page.wait_for_load_state('networkidle')
    time.sleep(2)
    page.screenshot(path='visuals/current_desktop.png', full_page=False)
    print("Desktop screenshot saved")

    # Mobile
    page2 = browser.new_page(viewport={"width": 390, "height": 844})
    page2.goto('http://localhost:5175')
    page2.wait_for_load_state('networkidle')
    time.sleep(2)
    page2.screenshot(path='visuals/current_mobile.png', full_page=False)
    print("Mobile screenshot saved")

    browser.close()
print("Done")
