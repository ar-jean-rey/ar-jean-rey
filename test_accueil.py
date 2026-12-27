from test_parties import ORIGIN, serve
from playwright.sync_api import sync_playwright, expect
import os

def verifier(page):
    page.goto(ORIGIN)
    jeux = page.evaluate("GAMES.filter(g => g.dossier).map(g => g.dossier)")
    assert len(jeux) == 31
    for index, dossier in enumerate(jeux):
        largeur, hauteur = [(360, 720), (740, 360), (1280, 800)][index % 3]
        page.set_viewport_size(dict(width=largeur, height=hauteur))
        page.evaluate("id => openGame(GAMES.find(g => g.dossier === id))", dossier)
        menu = page.locator('#gameHome')
        expect(menu).to_be_visible()
        assert not page.is_visible('#player')
        menu.locator('summary').click()
        assert page.inner_text('#homeTip').strip()
        assert menu.evaluate("m => m.scrollWidth <= m.clientWidth + 1")
        if index == 0:
            page.keyboard.press('Escape')
            expect(menu).to_be_hidden()
            page.evaluate("id => openGame(GAMES.find(g => g.dossier === id))", dossier)
            page.route(ORIGIN+'jeux/'+dossier+'/index.html',
                       lambda route: route.fulfill(status=404, content_type='text/html', body='Absent'), times=1)
        page.click('#homeStart')
        if index == 0:
            page.click('#retryGame')
        page.locator('#gameLoading').wait_for(state='hidden', timeout=45000)
        expect(page.frame_locator('#frame').locator('html')).to_have_attribute('data-math-game', dossier)
        assert page.evaluate("document.activeElement.id === 'frame'")
        page.once('dialog', lambda dialog: dialog.accept())
        page.click('#back')
        print(dossier, 'OK', flush=True)

if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'), args=['--enable-unsafe-swiftshader'])
        page = browser.new_page(service_workers='block')
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.route('**/*', serve)
        verifier(page)
        assert not errors, errors
        browser.close()
