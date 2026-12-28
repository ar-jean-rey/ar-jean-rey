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
    assert page.locator('#choixCarnet option').count()==31
    page.evaluate("""() => {
        $('participants').value='Ada\\nLéo\\nAlex'
        $('tournoi').click()
        $('duels').querySelector('button').click()
        $('duels').querySelector('button').click()
    }""")
    assert 'Victoire' in page.locator('#duels').text_content()
    page.evaluate("""() => {
       stockageJeux.setItem('jeux_favs','["favori"]')
       stockageJeux.archiver()
       localStorage.setItem('arcade.profils',JSON.stringify([{id:'second',nom:'Autre'}]))
       sessionStorage.setItem('arcade.actif','second')
    }""")
    page.reload()
    assert page.evaluate("stockageJeux.getItem('jeux_favs')") is None
    page.evaluate("sessionStorage.removeItem('arcade.actif')")
    page.reload()
    assert page.evaluate("stockageJeux.archives()[0].data.jeux_favs")=='["favori"]'
    print('Profils, archives, tournoi OK',flush=True)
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
    jeu('2048')
    essais=[]
    for _ in range(2):
        page.once('dialog',lambda d:d.accept('12345'))
        lancer('Défi par code')
        for k in ['Left','Up','Right','Down']*4:
            page.keyboard.press('Arrow'+k)
        essais.append(page.evaluate("JSON.parse(localStorage.getItem('math.v7.2048')).grid.map(row=>row.map(t=>t?.v))"))
    assert essais[0]==essais[1]
    page.evaluate('MathV7.verifier()')
    jeu('candy-crush')
    assert page.evaluate("JSON.parse(localStorage.getItem('bilan.2048')).records['Grille 12345']")>0
    lancer('Gravité alternée')
    assert page.evaluate('embranchements')
    jeu('agario')
    lancer('Atelier de division')
    assert page.evaluate('MathV7.isTest()')
    print('2048, bilan, gravité et entraînement OK',flush=True)
    jeu('survit-au-zombit')
    lancer('Escorter le convoi')
    page.wait_for_function('convoi.temps<60')
    jeu('traineau-du-pere-noel')
    page.once('dialog',lambda d:d.accept())
    lancer('Tournée de livraison')
    assert page.evaluate('livraison.droite')
    page.clock.set_fixed_time('2026-07-12T12:00:00Z')
    jeu('jeu-de-voiture')
    assert page.evaluate('!!pontEte')
    page.clock.set_fixed_time('2026-04-05T12:00:00Z')
    jeu('fish')
    page.get_by_label('Trouver l’œuf de Pâques').click()
    assert page.evaluate("JSON.parse(localStorage.getItem('jeux.oeufs.2026'))")==['fish']
    print('Escorte, livraison, pont et album OK',flush=True)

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
