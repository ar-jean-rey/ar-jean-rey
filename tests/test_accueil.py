from photo_test import photo_test
from test_parties import ORIGIN, serve
from playwright.sync_api import sync_playwright, expect
import os

def verifier(page):
    page.goto(ORIGIN)
    page.fill("#monPseudo","Test")
    photo_test(page)
    page.click("#profilSauver")
    jeux = page.evaluate("GAMES.filter(g => g.dossier).map(g => g.dossier)")
    assert len(jeux) == 31
    saisons = ['winter','spring','summer','autumn','christmas','halloween','newyear','valentine','easter','classic']
    for index, dossier in enumerate(jeux):
        largeur, hauteur = [(360, 720), (740, 360), (1280, 800)][index % 3]
        page.set_viewport_size(dict(width=largeur, height=hauteur))
        saison = saisons[index % len(saisons)]
        page.evaluate("s => {apercuSaison=s;applySeason()}", saison)
        if index == 0:
            page.route(ORIGIN+'jeux/'+dossier+'/index.html',
                       lambda route: route.fulfill(status=404, content_type='text/html', body='Absent'), times=1)
        page.evaluate("id => openGame(GAMES.find(g => g.dossier === id))", dossier)
        if index == 0:
            page.click('#retryGame')
        page.locator('#gameLoading').wait_for(state='hidden', timeout=45000)
        expect(page.frame_locator('#frame').locator('html')).to_have_attribute('data-math-game', dossier)
        assert page.evaluate("document.activeElement.id === 'frame'")
        jeu = page.frame_locator('#frame')
        expect(jeu.locator('html')).to_have_attribute('data-season', saison)
        assert jeu.locator("html").evaluate("""e => {const w=e.ownerDocument.defaultView;w.MathV7.verifier();return !w.pendingGameNotice?.startsWith("Mesure de progression impossible")}"""), dossier
        if saison != 'classic':
            expect(jeu.locator('html')).to_have_attribute('data-math-skin', saison)
        assert page.locator('#customize').count() == 0
        jeu.locator('#ouvrir').click()
        jeu.locator('#personalize').click()
        choix = jeu.get_by_label('Thème du jeu' if dossier=='memory' else 'Skin de ce jeu')
        expect(choix).to_be_visible()
        assert choix.evaluate("""select => {
          const doc = select.ownerDocument;
          const root = doc.documentElement;
          const names = Array.from(select.options, o=>o.textContent);
          const actif = root.dataset.season !== 'classic';
          const titre = select.getRootNode().querySelector('#settings .saison');
          return names.length === (actif ? 11 : 10)
            && (actif ? names.at(-1).endsWith('(' + titre.textContent.split(' ').slice(1).join(' ') + ')') : !titre);
        }""")
        if saison != 'classic':
            expect(jeu.locator('#settings .saison')).to_be_visible()
            choix.select_option(index=10)
            expect(jeu.locator('html')).to_have_attribute('data-math-skin', saison)
        choix.select_option(label='Automatique')
        jeu.locator('#done').click()
        jeu.locator('#ouvrir').click()
        jeu.locator('#open').click()
        jeu.locator('#aide summary').click()
        assert jeu.locator('#commandes').inner_text().strip()
        jeu.locator('#close').click()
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
