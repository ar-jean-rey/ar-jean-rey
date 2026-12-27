import os
from playwright.sync_api import sync_playwright, expect
from test_parties import ORIGIN, serve

def verifier(page, mois, nom, circuit, arene, niveau, cartes, ciel):
    page.clock.set_fixed_time(f"2026-{mois}-15T12:00:00Z")

    def ouvrir(dossier):
        page.goto(ORIGIN + 'jeux/' + dossier + '/index.html', timeout=90000)
        expect(page.locator("html")).to_have_attribute("data-season", nom)

    ouvrir('snake')
    expect(page.locator('#arena')).to_have_value(arene)
    page.evaluate("initGame();pauseGame(true)")
    assert page.evaluate("""() => {
      const file = [[8,10]], vus = new Set([cellId(8,10)]);
      for(const [x,y] of file) {
        for(const [a,b] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]]) {
          const id=cellId(a,b);
          if(a<0||b<0||a>=tileCount||b>=tileCount||vus.has(id)||walls.has(id)) continue;
          vus.add(id);
          file.push([a,b]);
        }
      }
      return walls.size>0 && vus.size + walls.size === tileCount**2;
    }""")
    ouvrir('casse-brique')
    expect(page.locator('#parcours option:checked')).to_have_text(niveau)
    page.click('#go')
    expect(page.locator('#msg')).to_be_hidden()
    ouvrir('memory')
    expect(page.locator('#memTheme')).to_have_value(cartes)
    ouvrir('flappy-birth')
    page.click('#personalize')
    expect(page.get_by_label('Paysage').locator('option:checked')).to_have_text(ciel)
    ouvrir('jeu-de-voiture')
    assert page.evaluate('CIRCUITS[S.c].n') == circuit
    assert page.evaluate("pts.length === 400 && pts.every(p => Number.isFinite(p.x+p.z))")
    page.evaluate('save()')
    assert page.evaluate("JSON.parse(localStorage.getItem('kart3d-v2')).c") == 0
    page.locator('[data-s="go"]').click(timeout=60000)
    assert page.evaluate('racing')
    print(nom, 'OK', flush=True)

if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'), args=['--enable-unsafe-swiftshader'])
        page = browser.new_page(service_workers='block',viewport=dict(width=800,height=600))
        page.route('**/*', serve)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        verifier(page, '10', 'halloween', 'Vallée des citrouilles', 'bat', 'Citrouille', 'halloween', 'Pleine lune')
        verifier(page, '12', 'christmas', 'Col des sapins', 'snow', 'Sapin enneigé', 'noel', 'Neige')
        page.clock.set_fixed_time('2027-06-15T12:00:00Z')
        page.goto(ORIGIN + 'jeux/jeu-de-voiture/index.html', timeout=90000)
        assert page.evaluate('S.c === 0')
        assert not errors, errors
        print('Retour classique OK')
        browser.close()
