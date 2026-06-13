from playwright.sync_api import sync_playwright
import time

PORT = 8085
BASE = f'http://localhost:{PORT}'

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)

    shots = [
        ('v2_desktop_1440', 1440, 900),
        ('v2_desktop_1366', 1366, 768),
        ('v2_mobile_390',   390,  844),
        ('v2_mobile_375',   375,  812),
    ]

    for name, w, h in shots:
        page = browser.new_page(viewport={"width": w, "height": h})
        page.goto(BASE)
        page.wait_for_load_state('networkidle')
        time.sleep(1.5)
        page.screenshot(path=f'visuals/{name}.png', full_page=False)
        print(f'OK: visuals/{name}.png')
        page.close()

    # Card crop — desktop
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.goto(BASE)
    page.wait_for_load_state('networkidle')
    time.sleep(1.5)
    page.screenshot(path='visuals/v2_card_crop_desktop.png',
                    clip={"x": 660, "y": 40, "width": 740, "height": 520})
    print('OK: visuals/v2_card_crop_desktop.png')

    # Hero crop — mobile
    page2 = browser.new_page(viewport={"width": 390, "height": 844})
    page2.goto(BASE)
    page2.wait_for_load_state('networkidle')
    time.sleep(1.5)
    page2.screenshot(path='visuals/v2_hero_crop_mobile.png',
                     clip={"x": 0, "y": 64, "width": 390, "height": 520})
    print('OK: visuals/v2_hero_crop_mobile.png')

    browser.close()

print('All done.')
