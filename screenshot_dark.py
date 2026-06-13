from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)

    # Mobile dark mode
    page = browser.new_page(viewport={"width": 390, "height": 844})
    page.add_init_script("localStorage.setItem('glowrate-theme-preference', 'coral-dark');")
    page.goto("http://localhost:8082")
    page.wait_for_load_state("networkidle")
    page.screenshot(path="visuals/dark_mobile.png", full_page=False)

    # Desktop dark mode
    page2 = browser.new_page(viewport={"width": 1440, "height": 900})
    page2.add_init_script("localStorage.setItem('glowrate-theme-preference', 'coral-dark');")
    page2.goto("http://localhost:8082")
    page2.wait_for_load_state("networkidle")
    page2.screenshot(path="visuals/dark_desktop.png", full_page=False)

    browser.close()
print("done")
