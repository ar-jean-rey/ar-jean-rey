import os
from pathlib import Path
from playwright.sync_api import sync_playwright
root = Path(__file__).parent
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
        print(width,errors, page.locator('#games .play').count(),flush=True)
        assert page.locator('#games .play').count()==32
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        columns = page.locator('#games').evaluate("grid => getComputedStyle(grid).gridTemplateColumns.split(' ').length")
        print("colonnes",columns)
        assert columns == (2 if width <= 650 else int((page.locator("#games").bounding_box()["width"]+10)//215))
        assert page.evaluate("GAMES.filter(game => dossierJeu(game.url)).length") == 31
        assert page.locator('#games svg:visible, #heading:visible, .landscape:visible, #mathProgressHome:visible').count()==0
        page.evaluate("prefs.season='christmas';applySeason()")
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
        assert page.locator('#games .fav.on').count()==1
        page.fill('#search','xxxxxxxxxx')
        assert page.is_visible('#empty')
        page.fill('#search','2048')
        page.click('#games .play')
        assert page.is_visible('#player')
        page.frame_locator('#frame').locator('#tiles').wait_for(state='attached')
        assert page.locator('#frame').get_attribute('src').endswith('/jeux/2048/index.html')
        game = page.frame_locator('#frame')
        assert page.locator('.playerbar button:visible').count()==1
        assert not game.locator('button#open').is_visible()
        page.wait_for_function("localStorage.getItem('math.v71.progress')?.includes('2048')")
        page.once('dialog', lambda dialog: dialog.accept())
        page.click('#back')
        page.click('[data-dialog=settings]')
        page.check('#showControls')
        page.evaluate("document.getElementById('settings').close()")
        page.click('#mathProgressHome')
        assert page.is_visible('#mathProgressDialog')
        page.click('#mathProgressClose')
        page.click('#games .play')
        game.locator('button#open').click()
        game.locator('button#close').click()
        assert page.inner_text('#version')=='Version CodeSandbox'
        page.once('dialog', lambda dialog: dialog.accept())
        page.click('#version')
        assert page.locator('#frame').get_attribute('src')=='https://kwc2yw.csb.app/'
        page.once('dialog', lambda dialog: dialog.accept())
        page.click('#version')
        page.frame_locator('#frame').locator('#tiles').wait_for(state='attached')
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
