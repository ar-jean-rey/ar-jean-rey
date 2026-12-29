from photo_test import photo_test
import os
from pathlib import Path
from playwright.sync_api import sync_playwright,expect

ROOT=Path(__file__).resolve().parents[1]
ORIGIN="https://portail.test/"
def serve(route):
    url=route.request.url.split('?')[0]
    if url.startswith(ORIGIN):
        route.fulfill(path=ROOT/(url[len(ORIGIN):] or 'index.html'))
    else:
        route.abort()

def profile_tests(page):
    def game(name):
        page.goto(ORIGIN+'jeux/'+name+'/index.html')
        expect(page.locator('input[placeholder*="pseudo" i]')).to_have_count(0)
    game('agario')
    page.click('.playButton')
    assert page.evaluate('playerName') == 'Test'
    game('slitherio')
    expect(page.locator('#playerName')).to_have_text('Test')
    page.click('#startBtn')
    expect(page.locator('#gameCanvas')).to_be_visible()
    game('geometry-dash')
    expect(page.locator('#levelButtons button')).to_have_count(25)
    page.locator('#levelButtons button').first.click()
    assert page.evaluate('playerName') == 'Test'
    game('sudoku')
    page.click('#start-btn')
    expect(page.locator('#pseudo-name')).to_have_text('Test')
    game('candy-crush')
    page.click('button[onclick="startGame()"]')
    expect(page.locator('#player-name')).to_have_text('Test')
    page.evaluate("""() => {
      localStorage.ra_pseudo = 'Ancien';
      localStorage.ra_p_ancien = JSON.stringify({gold:765});
      localStorage['jeux.deck.p_ancien.1'] = '[]';
      localStorage.profilPublic = JSON.stringify({pseudo:'Nouveau',photo:document.createElement('canvas').toDataURL('image/jpeg')});
    }""")
    game('clash-royal')
    expect(page.locator('#ln')).to_have_text('Nouveau')
    assert page.evaluate("P.gold === 765 && stockageJeux.getItem(cleDeck(1)) === '[]'")
    page.evaluate("""() => {
      localStorage['arcade.profils'] = JSON.stringify([{id:'b',nom:'Autre'}]);
      sessionStorage['arcade.actif'] = 'b';
      localStorage['arcade.b.profilPublic'] = JSON.stringify({pseudo:'Autre',photo:document.createElement('canvas').toDataURL('image/jpeg')});
    }""")
    page.reload()
    expect(page.locator('#ln')).to_have_text('Autre')
    assert page.evaluate("P.gold !== 765 && !stockageJeux.getItem(cleDeck(1))")

def player_tests(page):
    def game(name):
        page.goto(ORIGIN+'jeux/'+name+'/index.html')
    game('dino')
    page.click('#go')
    page.keyboard.press('ArrowUp')
    page.wait_for_timeout(70)
    page.keyboard.press('ArrowUp')
    page.wait_for_function("""JSON.parse(localStorage.getItem('math.v71.progress.dino'))?.ach.includes('Initiation')""")
    page.reload()
    assert page.evaluate("""JSON.parse(localStorage.getItem('math.v71.progress.dino')).ach.includes('Initiation')""")
    game('puzzle')
    page.locator('#lv button').first.click()
    assert page.locator('#board .p').count()>0
    page.click('#bp')
    assert page.locator('#peek').evaluate("image => image.complete && image.naturalWidth > 0")
    game('block-blast')
    page.click('#playBtn')
    assert page.evaluate('board.flat().filter(Boolean).length===4 && hasAnyValidMove()')
    game('candy-crush')
    expect(page.locator('#pseudo')).to_have_count(0)
    page.click('button[onclick="startGame()"]')
    expect(page.locator('#board .candy')).to_have_count(64)
    assert page.evaluate('fruits.length === 6 && fruits.every(f=>symbolesSaison[saisonJeu].includes(f))')
    game('morpion')
    page.click('#m2')
    cases = page.locator('#g button')
    cases.first.focus()
    page.keyboard.press('ArrowRight')
    expect(cases.nth(1)).to_be_focused()
    page.keyboard.press('Enter')
    for cell in (3, 0, 4, 2):
        cases.nth(cell).click()
    expect(page.locator('#s1')).to_have_text('1')
    game('puissance-4')
    page.click('#modes button:last-child')
    page.keyboard.down('1')
    page.keyboard.down('1')
    page.keyboard.up('1')
    expect(page.locator('#board .p1, #board .p2')).to_have_count(1)
    for key in '212121':
        page.keyboard.press(key)
    expect(page.locator('#board .win')).to_have_count(4)
    game('pendu')
    page.evaluate("document.dispatchEvent(new KeyboardEvent('keydown',{key:'é'}))")
    expect(page.locator('#kb [data-l=E]')).to_be_disabled()
    game('clickers')
    page.click('#gem')
    expect(page.locator('#g')).to_have_text('1')
    game('snake')
    assert page.locator('#arena').count()==0
    page.click('[data-skin=bee]')
    page.click('#startBtn')
    page.click('#pause')
    assert page.evaluate('paused && selectedSkin==="bee"')
    page.evaluate('snake=Array.from({length:625},(_,i)=>({x:i%25,y:Math.floor(i/25)}));spawnFood()')
    expect(page.locator('#gameOver')).to_contain_text('complète')
    game('memory')
    page.select_option('#memTheme','sport')
    page.select_option('#memLevel','12')
    assert page.locator('.card').count()==24
    assert page.evaluate('new Set(Array.from(document.querySelectorAll(".card"),b=>b.dataset.e)).size')==12
    page.evaluate('''() => {
      const pairs = new Map();
      for(const b of document.querySelectorAll('.card')){
        if(pairs.has(b.dataset.e)){pairs.get(b.dataset.e).click();b.click()} else pairs.set(b.dataset.e,b)
      }
    }''')
    expect(page.locator('#h')).to_contain_text('Bravo')
    game('casse-brique')
    expect(page.locator('#t')).to_contain_text('14 niveaux')
    page.click('#go')
    expect(page.locator('#lv')).to_have_text('1')
    game('dino')
    page.click('#go')
    page.keyboard.press('p')
    expect(page.locator('#pause')).to_have_text('Reprendre')
    page.click('#pause')
    expect(page.locator('#pause')).to_have_text('Pause')
    game('2048')
    before=page.evaluate('JSON.parse(localStorage.getItem("math.v7.2048")).grid')
    for key in ['ArrowLeft','ArrowUp','ArrowDown']:
        page.keyboard.press(key)
        if not page.get_by_text('Annuler',exact=True).is_disabled():break
    page.keyboard.press('Control+z')
    assert before==page.evaluate('JSON.parse(localStorage.getItem("math.v7.2048")).grid')
    game('tetris')
    page.click('#go')
    page.keyboard.press('Space')
    assert int(page.inner_text('#s'))>0
    page.keyboard.press('p')
    expect(page.locator('#pause')).to_have_text("Reprendre")
    page.keyboard.press('p')
    expect(page.locator('#pause')).to_have_text("Pause")
    game('geometry-dash')
    page.evaluate("startLevel(25)")
    assert page.evaluate("levelLength>Math.max(...obstacles.map(item=>item.x))")
    initial=page.evaluate("JSON.stringify(levels[24])")
    page.reload()
    assert initial==page.evaluate("JSON.stringify(levels[24])")
    game('flappy-birth')
    page.locator('#ouvrir').click()
    page.click('#personalize')
    page.get_by_label('Paysage').select_option(label="Lagune")
    expect(page.locator('#done')).to_be_hidden()
    game('ping-pong')
    page.locator('#ouvrir').click()
    page.click('#personalize')
    page.get_by_label('Adversaire').select_option(index=1)
    page.click('#go')
    page.keyboard.down('w')
    page.keyboard.down('ArrowDown')
    page.keyboard.up('ArrowDown')
    page.keyboard.up('w')
    assert page.locator('#msg').is_hidden()

def platinum_test(page):
    page.goto(ORIGIN)
    page.fill("#monPseudo","Test")
    photo_test(page)
    page.click("#profilSauver")
    page.evaluate("""localStorage.setItem("math.v71.progress.snake",JSON.stringify({
      best:100,seconds:600,ach:[],edition:2
    }))""")
    page.evaluate("openGame(GAMES.find(g=>g.dossier==='snake'))")
    jeu=page.frame_locator('#frame')
    expect(jeu.locator('html')).to_have_attribute('data-math-game','snake')
    key="math.v71.progress.snake"
    for mode,points in [('classic',100),('fast',120),('insane',160)]:
        frame=page.locator('#frame').element_handle().content_frame()
        frame.evaluate('([mode,points])=>{selectedMode=mode;score=points;MathV7.verifier()}',[mode,points])
        profil=page.evaluate("k=>JSON.parse(localStorage.getItem(k))",key)
        assert not profil["heritage"]
        assert ('Passionné' in profil['ach']) == (mode=='insane')
    page.wait_for_function("JSON.parse(localStorage.getItem('math.v71.progress')).snake?.ach.includes('Passionné')")
    page.once('dialog',lambda dialog:dialog.accept())
    page.click('#back')
    page.reload()
    if page.is_visible('#fiche'):
        photo_test(page)
        page.click('#profilSauver')
    page.click('#ouvrirMenu')
    page.click('#mathProgressHome')
    expect(page.locator('#trophees-snake summary')).to_contain_text('31/31')
    expect(page.locator('#trophees-snake .gagne')).to_have_count(31)

def role_tests(page):
    page.add_init_script('''(() => {
      window.supabase={createClient:()=>({
        auth:{
          getUser:async()=>({data:{user:window.sessionUser}}),
          onAuthStateChange:fn=>window.updateAuth=fn
        },
        from:()=>({select:()=>({eq:()=>({maybeSingle:async()=>({data:null})}),data:[]})}),
        rpc:async()=>window.consentTest?{data:'test-local'}:{error:{message:'Refus simulé'}}
      })};
    })()''')
    page.goto(ORIGIN)
    page.fill("#monPseudo","Test")
    photo_test(page)
    page.click("#profilSauver")
    page.fill('#search','2048')
    page.click('#games .play')
    page.wait_for_function("localStorage.getItem('math.v71.progress')?.includes('2048')")
    admin=page.locator('#jeuxDiagnostic')
    expect(admin).to_be_hidden()
    page.evaluate("window.sessionUser={id:'visiteur'};window.updateAuth()")
    page.wait_for_timeout(120)
    expect(admin).to_be_hidden()
    page.evaluate("window.sessionUser={id:ADMIN_ID};window.updateAuth()")
    expect(admin).to_be_visible()
    admin.click()
    expect(page.locator('#mathAdminControls')).to_contain_text('Fixer le score')
    apply=page.locator('#mathAdminControls button').first
    apply.click()
    expect(page.locator('#jeuxDiagnosticInfo')).to_contain_text("Refus simulé")
    game=page.frame_locator('#frame')
    expect(game.locator('#score')).to_have_text('0')
    page.route('**/rest/v1/rpc/math_v71_consume',lambda route:route.fulfill(json=True,headers={'Access-Control-Allow-Origin':ORIGIN.rstrip('/'),'Access-Control-Allow-Headers':'content-type,apikey','Access-Control-Allow-Methods':'POST, OPTIONS'}))
    page.evaluate('window.consentTest=true')
    apply.click()
    expect(page.locator('#jeuxDiagnosticInfo')).to_contain_text('Action appliquée')
    expect(game.locator('#score')).to_have_text('1000')
    game.locator('html').evaluate("e => e.ownerDocument.defaultView.MathV7.verifier()")
    assert page.evaluate("""!JSON.parse(localStorage.getItem('math.v71.progress.2048'))?.ach.includes('Initiation')""")
    assert page.evaluate("JSON.parse(localStorage.getItem('math.v7.2048')).score===0")
    page.evaluate("window.sessionUser=null;window.updateAuth()")
    expect(admin).to_be_hidden()
    expect(page.locator('#jeuxDiagnosticPanel')).to_be_hidden()

if __name__=="__main__":
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
        for test in (profile_tests,player_tests,platinum_test,role_tests):
            page=browser.new_page(viewport=dict(width=390,height=800),service_workers="block")
            page.set_default_timeout(7000)
            errors=[]
            page.on('pageerror',lambda error:errors.append(str(error)))
            page.route('**/*',serve)
            page.add_init_script("""if (location.pathname.includes('/jeux/') && !localStorage.getItem('profilPublic')) localStorage.setItem('profilPublic',JSON.stringify({pseudo:'Test',photo:document.createElement('canvas').toDataURL('image/jpeg')}))""")
            test(page)
            assert not errors,errors
            print(test.__name__,'OK',flush=True)
            page.close()
        browser.close()
