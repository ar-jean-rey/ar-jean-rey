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
    assert page.evaluate('''() => {
      const dates = ['01-15','05-15','06-15','09-15','12-15','10-15','01-03','02-14','04-05'];
      return dates.every((jour,i) => automaticSeason(new Date('2026-'+jour+'T12:00:00'))===ordreUnivers[i]);
    }''')
    assert page.locator('#arena option').count()==5
    assert page.evaluate('ordreUnivers.filter(id=>document.querySelector(".skinBtn[data-skin="+id+"]")).join()===saisonJeu')
    page.evaluate("initGame();pauseGame(true)")
    verifier_cases(page)
    verifier_suite(page, nom, circuit, niveau, cartes, ciel)

def verifier_cases(page):
    assert page.evaluate('!snake.some(p => walls.has(cellId(p.x,p.y)))')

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
def verifier_suite(page, nom, circuit, niveau, cartes, ciel):
    def ouvrir(dossier):
        page.goto(ORIGIN + 'jeux/' + dossier + '/index.html', timeout=90000)
        expect(page.locator("html")).to_have_attribute("data-season", nom)
    ouvrir('casse-brique')
    assert page.locator('#parcours option').count() == 2
    expect(page.locator('#parcours option:checked')).to_have_text(niveau)
    page.click('#go')
    expect(page.locator('#msg')).to_be_hidden()
    ouvrir('memory')
    assert page.evaluate("ordreUnivers.filter(id=>Array.from(document.querySelector('#memTheme').options).some(o=>o.value===id)).join()===saisonJeu")
    expect(page.locator('#memTheme')).to_have_value(cartes)
    assert page.evaluate('ordreUnivers.every(id=>new Set(symbolesSaison[id]).size===12)')
    ouvrir('flappy-birth')
    page.click('#personalize')
    expect(page.get_by_label('Paysage').locator('option:checked')).to_have_text(ciel)
    assert page.get_by_label('Paysage').locator('option').count() == 5
    ouvrir('tower-defence')
    assert page.evaluate("Array.from(document.querySelectorAll('[data-a]')).filter(b=>b.dataset.a.startsWith('map:')).length===premiereCarteSaison+1")
    assert page.evaluate("""() => {
        const routesFetes = MAPS.slice(premiereCarteSaison);
        return routesFetes.length === 9 && MAPS[map].n === terrainJeu.lieu &&
          new Set(routesFetes.map(m=>JSON.stringify(m.path))).size === 9 &&
          routesFetes.every(m=>m.path.every(([x,y],i) =>
            x>=0 && x<W && y>=0 && y<H &&
            (!i || x===m.path[i-1][0] || y===m.path[i-1][1])));
    }""")
    ouvrir('jeu-de-voiture')
    assert page.evaluate('CIRCUITS[S.c].n') == circuit
    assert page.evaluate("""() => {
      const texte=document.querySelector('#menu').innerText;
      return ordreUnivers.every(id =>
        texte.includes(universJeux[id].skin) === (id===saisonJeu) &&
        texte.includes(universJeux[id].lieu) === (id===saisonJeu));
    }""")
    assert page.evaluate('new Set(CIRCUITS.map(c=>JSON.stringify(c.p))).size === CIRCUITS.length')
    assert page.evaluate('SKINS.every(liste => ordreUnivers.every(id => liste.some(s=>s[0]===universJeux[id].skin)))')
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
        for date, saison in [('01-15','winter'), ('03-15','spring'), ('07-15','summer'), ('09-15','autumn'),
                             ('01-03','newyear'), ('02-14','valentine'), ('04-05','easter')]:
            page.clock.set_fixed_time(f"2026-{date}T12:00:00Z")
            page.goto(ORIGIN+'jeux/snake/index.html')
            expect(page.locator('#arena')).to_have_value(saison)
            assert page.locator('#arena option').count()==5
            assert page.evaluate('document.documentElement.dataset.mathSkin') == saison
            page.evaluate("initGame();pauseGame(true)")
            verifier_cases(page)
            page.evaluate("localStorage.setItem('jeux.skin.snake', JSON.stringify(saisonJeu))")
        print('Sept arènes et changement de skin OK',flush=True)
        verifier(page, '10', 'halloween', 'Vallée des citrouilles', 'bat', 'Citrouille', 'halloween', 'Pleine lune')
        verifier(page, '12', 'christmas', 'Col des sapins', 'snow', 'Sapin enneigé', 'christmas', 'Neige')
        page.evaluate("""() => {
          S.skin[0]=SKINS[0].findIndex(s=>s.saison==='christmas');
          S.coins=37;
          save();
        }""")
        page.clock.set_fixed_time('2027-06-15T12:00:00Z')
        page.goto(ORIGIN + 'jeux/jeu-de-voiture/index.html', timeout=90000)
        assert page.evaluate("CIRCUITS[S.c].n === 'Baie turquoise' && choixCircuit === 0")
        assert page.evaluate("S.skin[0]===0 && S.coins===37")
        assert not errors, errors
        print('Été et conservation du choix initial OK')
        browser.close()
