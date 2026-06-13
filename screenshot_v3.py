from playwright.sync_api import sync_playwright
import time

PORT = 8080
BASE = f'http://localhost:{PORT}'

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)

    # Full-page shots
    shots = [
        ('v3_desktop_1440', 1440, 900),
        ('v3_desktop_1366', 1366, 768),
        ('v3_mobile_390',   390,  844),
        ('v3_mobile_375',   375,  812),
    ]

    for name, w, h in shots:
        page = browser.new_page(viewport={"width": w, "height": h})
        page.goto(BASE)
        page.wait_for_load_state('networkidle')
        time.sleep(1.8)
        page.screenshot(path=f'visuals/{name}.png', full_page=False)
        # Measure rendered card
        dims = page.evaluate('''() => {
          const card = document.querySelector('[data-showcase-card]');
          const overlay = document.querySelector('[data-criteria-overlay]');
          const criteria = Array.from(document.querySelectorAll('[data-criterion]'));
          if (!card) return {error: 'no card'};
          const cr = card.getBoundingClientRect();
          const or_ = overlay ? overlay.getBoundingClientRect() : null;
          const cw = criteria.map(c => Math.round(c.getBoundingClientRect().width));
          return {
            card: {w: Math.round(cr.width), h: Math.round(cr.height)},
            overlay: or_ ? {w: Math.round(or_.width), h: Math.round(or_.height)} : null,
            criteriaWidths: cw,
          };
        }''')
        print(f'OK [{w}x{h}]: {dims}')
        page.close()

    # Card crop — desktop 1440
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.goto(BASE)
    page.wait_for_load_state('networkidle')
    time.sleep(1.8)
    # Find card position
    box = page.evaluate('''() => {
      const card = document.querySelector('[data-showcase-card]');
      if (!card) return null;
      const r = card.getBoundingClientRect();
      return {x: Math.round(r.left)-20, y: Math.round(r.top)-20, w: Math.round(r.width)+60, h: Math.round(r.height)+60};
    }''')
    print(f'Card box at 1440: {box}')
    if box:
        page.screenshot(path='visuals/v3_card_crop_desktop.png',
                        clip={"x": max(0, box['x']), "y": max(0, box['y']),
                              "width": box['w'], "height": box['h']})
    page.close()

    # Mobile hero crop
    page2 = browser.new_page(viewport={"width": 390, "height": 844})
    page2.goto(BASE)
    page2.wait_for_load_state('networkidle')
    time.sleep(1.8)
    page2.screenshot(path='visuals/v3_hero_crop_mobile.png',
                     clip={"x": 0, "y": 60, "width": 390, "height": 560})
    page2.close()

    browser.close()

print('All done.')
