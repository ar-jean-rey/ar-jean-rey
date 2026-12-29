import os
from playwright.sync_api import sync_playwright
from test_parties import ORIGIN, serve


def verifier_commandes(page, jeu, selecteur):
    page.goto(ORIGIN + 'jeux/' + jeu + '/index.html')
    page.evaluate("""selector => {
      document.querySelector(selector).style.display = selector === '#pad' ? 'flex' : 'block';
    }""", selecteur)
    commandes = page.locator(selecteur).bounding_box()
    menu = page.locator('#ouvrir').bounding_box()
    assert menu['y'] + menu['height'] <= commandes['y'], (jeu, menu, commandes)
    page.locator('#ouvrir').click()
    page.locator('#personalize').click()
    assert page.locator('#settings .saison').inner_text() == '🌞 Été'
    print(jeu, 'OK', flush=True)


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),
                                    args=['--enable-unsafe-swiftshader'])
        page = browser.new_page(viewport=dict(width=390, height=740), has_touch=True,
                                service_workers='block')
        page.set_default_timeout(90000)
        page.route('**/*', serve)
        page.add_init_script("""if (location.pathname.includes('/jeux/') && !localStorage.getItem('profilPublic')) localStorage.setItem('profilPublic',JSON.stringify({pseudo:'Test',photo:document.createElement('canvas').toDataURL('image/jpeg')}))""")
        page.clock.set_fixed_time('2026-07-14T12:00:00Z')
        verifier_commandes(page, 'jeu-de-voiture', '#pad')
        verifier_commandes(page, 'traineau-du-pere-noel', '#jump')
        page.goto(ORIGIN + 'jeux/diepio/index.html')
        assert page.evaluate("!T.maps.some(m=>m[0]==='noel') && !T.skins.some(s=>s[0]==='santa')")
        print('Diepio OK', flush=True)
        browser.close()
