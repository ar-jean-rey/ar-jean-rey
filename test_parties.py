import os
from pathlib import Path
from playwright.sync_api import sync_playwright,expect

ROOT=Path(__file__).parent
ORIGIN="https://portail.test/"
def serve(route):
    url=route.request.url.split('?')[0]
    if url.startswith(ORIGIN):
        route.fulfill(path=ROOT/(url[len(ORIGIN):] or 'index.html'))
    else:
        route.abort()

def player_tests(page):
    def game(name):
        page.goto(ORIGIN+'jeux/'+name+'/index.html')
    game('puzzle')
    page.locator('#lv button').first.click()
    expect(page.locator('#board .p')).to_have_count(15)
    page.click('#bp')
    assert page.locator('#peek').evaluate("image => image.complete && image.naturalWidth === 800")
    game('block-blast')
    page.click('#playBtn')
    assert page.evaluate('board.flat().filter(Boolean).length===4 && hasAnyValidMove()')
    game('candy-crush')
    page.fill('#pseudo','Test')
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
    page.select_option('#arena','bridges')
    page.click('[data-skin=bee]')
    page.click('#startBtn')
    page.click('#pause')
    assert page.evaluate('paused && walls.size===24 && selectedSkin==="bee"')
    page.evaluate('for(let i=0;i<200;i++){spawnFood(); if(walls.has(cellId(food.x,food.y)))throw Error("Fruit inaccessible")}')
    page.evaluate('arena.value="loop";initGame();snake=[{x:24,y:12}];tick();pauseGame(true)')
    assert page.evaluate('snake[0].x===0 && !isGameOver')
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
    page.click('#personalize')
    page.get_by_label('Paysage').select_option(label="Lagune")
    expect(page.locator('#done')).to_be_hidden()
    game('ping-pong')
    page.click('#personalize')
    page.get_by_label('Adversaire').select_option(index=1)
    page.click('#go')
    page.keyboard.down('w')
    page.keyboard.down('ArrowDown')
    page.keyboard.up('ArrowDown')
    page.keyboard.up('w')
    assert page.locator('#msg').is_hidden()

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
    assert page.evaluate("JSON.parse(localStorage.getItem('math.v7.2048')).score===0")
    page.evaluate("window.sessionUser=null;window.updateAuth()")
    expect(admin).to_be_hidden()
    expect(page.locator('#jeuxDiagnosticPanel')).to_be_hidden()

if __name__=="__main__":
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
        for test in (player_tests,role_tests):
            page=browser.new_page(viewport=dict(width=390,height=800),service_workers="block")
            page.set_default_timeout(7000)
            errors=[]
            page.on('pageerror',lambda error:errors.append(str(error)))
            page.route('**/*',serve)
            test(page)
            assert not errors,errors
            print(test.__name__,'OK',flush=True)
            page.close()
        browser.close()
