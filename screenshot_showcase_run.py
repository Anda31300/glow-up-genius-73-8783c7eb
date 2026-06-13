from playwright.sync_api import sync_playwright
import time

PORT = 8084
BASE = f'http://localhost:{PORT}'

shots = [
    ('showcase_desktop_1440', 1440, 900, False),
    ('showcase_desktop_1366', 1366, 768, False),
    ('showcase_mobile_390',   390,  844, False),
    ('showcase_mobile_375',   375,  812, False),
]

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)

    for name, w, h, full in shots:
        page = browser.new_page(viewport={"width": w, "height": h})
        page.goto(BASE)
        page.wait_for_load_state('networkidle')
        time.sleep(1.5)
        path = f'visuals/{name}.png'
        page.screenshot(path=path, full_page=full)
        print(f'OK: {path}')
        page.close()

    # Crop shots — desktop right card
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.goto(BASE)
    page.wait_for_load_state('networkidle')
    time.sleep(1.5)
    page.screenshot(path='visuals/showcase_card_crop_desktop.png',
                    clip={"x": 700, "y": 60, "width": 700, "height": 600})
    print('OK: visuals/showcase_card_crop_desktop.png')

    # Crop shot — mobile hero
    page2 = browser.new_page(viewport={"width": 390, "height": 844})
    page2.goto(BASE)
    page2.wait_for_load_state('networkidle')
    time.sleep(1.5)
    page2.screenshot(path='visuals/showcase_hero_crop_mobile.png',
                     clip={"x": 0, "y": 64, "width": 390, "height": 500})
    print('OK: visuals/showcase_hero_crop_mobile.png')

    browser.close()

print('All screenshots done.')
