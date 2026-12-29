from photo_test import photo_test
from test_parties import ORIGIN,serve
from playwright.sync_api import sync_playwright
import os

def verifier(page):
    def jeu(nom):
        page.goto(ORIGIN+'jeux/'+nom+'/index.html')
        assert page.evaluate('document.documentElement.dataset.mathGame')==nom
    def lancer(label):
        page.evaluate("label=>gameMenu.find(x=>x.label===label).run()",label)
    page.goto(ORIGIN)
    page.fill("#monPseudo","Test")
    photo_test(page)
    page.click("#profilSauver")
    for bouton, cible in [
        ("#ouvrirClassements", "#classements"), ("#ouvrirProfil", "#fiche"), ("#mathProgressHome", "#mathProgressDialog"),
        ("[data-dialog=settings]", "#settings"),
        ("[data-dialog=idea]", "#idea")
    ]:
        page.click("#ouvrirMenu")
        assert page.locator("#liensMenu button").count()==6
        page.click("#liensMenu " + bouton)
        assert page.is_visible(cible) and not page.is_visible("#menuPrincipal")
        page.keyboard.press("Escape")
    assert not page.locator("#tournoi, #choixCarnet, #horsLigne").count()
    page.evaluate("""() => {
       stockageJeux.setItem('jeux_favs','["favori"]')
       localStorage.setItem('arcade.profils',JSON.stringify([{id:'second',nom:'Autre'}]))
       sessionStorage.setItem('arcade.actif','second')
    }""")
    page.reload()
    if page.is_visible('#fiche'):
        photo_test(page)
        page.click('#profilSauver')
    assert page.evaluate("stockageJeux.getItem('jeux_favs')") is None
    page.evaluate("sessionStorage.removeItem('arcade.actif')")
    page.reload()
    if page.is_visible('#fiche'):
        photo_test(page)
        page.click('#profilSauver')
    assert page.evaluate("stockageJeux.getItem('jeux_favs')")=='["favori"]'
    print('Menu et profils OK',flush=True)
    jeu('morpion')
    page.keyboard.press('F2')
    page.get_by_text('Morpion à neuf grilles',exact=True).click()
    cases=page.locator('.atelierJeu button[aria-label]')
    assert cases.count()==81
    cases.nth(4).click()
    assert page.locator('.atelierJeu button[aria-label]:enabled').count()==9
    page.locator('.atelierJeu button[aria-label]:enabled').first.click()
    assert cases.nth(36).text_content()=='O'
    jeu('snake')
    lancer("Duel local")
    page.locator('.atelierJeu button').last.click()
    page.keyboard.press('z')
    page.wait_for_timeout(200)
    page.locator('.atelierJeu button').first.click()
    print('Deux duels OK',flush=True)
    for nom, retire in [("2048","Défi par code"),("candy-crush","Gravité alternée"),("agario","Atelier de division"),("survit-au-zombit","Escorter le convoi"),("traineau-du-pere-noel","Tournée de livraison")]:
        jeu(nom)
        assert not page.evaluate("label=>gameMenu.some(x=>x.label===label)", retire)
    page.clock.set_fixed_time('2026-07-12T12:00:00Z')
    jeu('jeu-de-voiture')
    assert page.evaluate('!!pontEte')
    page.clock.set_fixed_time('2026-04-05T12:00:00Z')
    jeu('fish')
    page.get_by_label('Trouver l’œuf de Pâques').click()
    assert page.evaluate("JSON.parse(localStorage.getItem('jeux.oeufs.2026'))")==['fish']
    print('Menus, pont et album OK',flush=True)

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--enable-unsafe-swiftshader'])
        page=browser.new_page(service_workers='block')
        page.route('**/*',serve)
        errors=[]
        page.on('pageerror',lambda error:errors.append(str(error)))
        verifier(page)
        assert not errors,errors
        browser.close()
