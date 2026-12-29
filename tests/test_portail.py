from photo_test import photo_test
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
root = Path(__file__).resolve().parents[1]
def serve(route):
    url = route.request.url.split('?')[0]
    if url.startswith('https://portail.test/'):
        return route.fulfill(path=root / (url.removeprefix('https://portail.test/') or 'index.html'))
    route.abort()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for width in (360, 527, 768, 1366):
        page = browser.new_page(viewport=dict(width=width,height=768),service_workers='block')
        page.set_default_timeout(10000)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.route('**/*',serve)
        page.goto('https://portail.test/')
        assert not page.is_visible("main")
        page.keyboard.press("Escape")
        page.fill("#monPseudo","   ")
        page.click("#profilSauver")
        assert not page.is_visible("main")
        page.fill("#monPseudo","Test")
        photo_test(page)
        page.click("#profilSauver")
        print(width,errors, page.locator('#games .play').count(),flush=True)
        assert page.locator('#games .play').count()==32
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        columns = page.locator('#games').evaluate("grid => getComputedStyle(grid).gridTemplateColumns.split(' ').length")
        print("colonnes",columns)
        assert columns == (2 if width <= 650 else int((page.locator("#games").bounding_box()["width"]+10)//215))
        assert page.evaluate("GAMES.filter(game => dossierJeu(game.url)).length") == 31
        assert page.locator('#games svg:visible, #heading:visible, .landscape:visible').count()==0
        assert page.locator('#season,#seasonStatus,#decorations,#showControls').count()==0
        page.evaluate("apercuSaison='christmas';applySeason()")
        assert page.locator('.season-particle:visible').count()>0
        page.click('#category')
        assert page.is_visible('#categoryPanel')
        assert page.evaluate("document.querySelector('#categoryPanel').getBoundingClientRect().bottom <= document.querySelector('#games').getBoundingClientRect().top")
        page.locator('#categoryPanel button',has_text='Arcade').click()
        assert 0 < page.locator('#games .play').count() < 32
        page.click('#category')
        page.locator('#categoryPanel button').first.click()
        page.click('#sort')
        page.locator('#sortPanel button').nth(1).click()
        assert not page.is_visible('#sortPanel')
        page.fill('#search','2048')
        assert page.inner_text('#count')=='1 jeu'
        page.click('#games .fav')
        page.reload()
        page.wait_for_selector("#games")
        assert page.locator('#games .fav.on').count()==1
        for query in ['ping-pong', 'cassebrique', 'echecs', 'village']:
            page.fill('#search',query)
            assert page.inner_text('#count')=='1 jeu', query
        page.fill('#search','xxxxxxxxxx')
        assert page.is_visible('#empty')
        page.fill('#search','2048')
        page.press('#search', 'Enter')
        assert page.is_visible('#player')
        page.frame_locator('#frame').locator('#tiles').wait_for(state='attached')
        assert page.locator('#frame').get_attribute('src').endswith('/jeux/2048/index.html')
        game = page.frame_locator('#frame')
        assert not page.is_visible('#jeuxDiagnostic')
        game.locator('#ouvrir').click()
        game.locator('button#open').click()
        assert game.locator('#options > button').all_text_contents() == ['Plein écran', 'Recommencer', 'Fermer']
        assert not game.get_by_label('Skin de ce jeu').is_visible()
        game.locator('button#close').click()
        page.wait_for_function("localStorage.getItem('math.v71.progress')?.includes('2048')")
        assert page.locator('#customize').count() == 0
        game.locator('#ouvrir').click()
        game.locator('#personalize').click()
        game.get_by_label("Skin de ce jeu").select_option(label="Récif corail")
        assert game.locator("html").get_attribute("data-math-skin")=="corail"
        game.locator('button#done').click()
        page.once("dialog", lambda dialog: dialog.accept())
        page.click('#back')
        assert not page.is_visible('#player')
        page.evaluate("""() => {Storage.prototype.setItem=()=>{throw new Error('QuotaExceededError')}}""")
        page.click('#games .fav')
        assert 'Enregistrement impossible' in page.inner_text('#toast')
        assert page.locator('#games .fav.on').count()==1
        assert not errors, errors
        page.close()
    browser.close()
