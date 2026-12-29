from photo_test import photo_test
import os
from playwright.sync_api import sync_playwright, expect
from test_parties import ORIGIN, serve


def controles(page):
    def jeu(nom):
        page.goto(ORIGIN+'jeux/'+nom+'/index.html')

    jeu('slitherio')
    assert page.evaluate("""Array.from({length:100},createBot).every(({snake}) =>
      snake.every((p,i) => !i || Math.hypot(p.x-snake[i-1].x,p.y-snake[i-1].y)<4.01))""")
    jeu('pendu')
    for lettre in 'XZQBWJK':
        page.keyboard.press(lettre)
    erreurs=int(page.inner_text('#e').split()[0])
    assert erreurs>0
    expect(page.locator('svg .part.on')).to_have_count(erreurs)
    assert page.locator('svg .part.on').evaluate_all("parts => parts.every(p=>getComputedStyle(p).display!=='none' && p.getTotalLength()>0)")
    print("Slither et Pendu OK",flush=True)
    for w,h in [(360,640),(740,360),(1024,768)]:
        page.set_viewport_size(dict(width=w,height=h))
        for nom,zone in [('echecs','#chessboard'),('clash-royal','#app')]:
            jeu(nom)
            if nom=='echecs':
                page.click('#startBtn')
                expect(page.locator('.square')).to_have_count(64)
            rect=page.locator(zone).bounding_box()
            print(nom,w,h,rect,flush=True)
            assert rect['x']>=-1 and rect['y']>=-1 and rect['x']+rect['width']<=w+1 and rect['y']+rect['height']<=h+1
    jeu('tower-defence')
    x,y=page.evaluate("""() => {
      newGame(map);
      for(let r=3; r<8 && !towers.length;r++)for(let c=5;c<10 && !towers.length;c++)
        if(!cells.has(c+','+r))place(c,r);
      const t=towers[0];
      sel=null;ui();cam.updateMatrixWorld();
      const p=new T.Vector3(t.x,1.1,t.z).project(cam);
      return [(p.x+1)*innerWidth/2,(1-p.y)*innerHeight/2];
    }""")
    page.mouse.click(x,y)
    assert page.evaluate('towers.length===1 && sel===towers[0]')
    print("Clic sur tour OK",flush=True)
    jeu('fish')
    page.click('[data-a=shop]')
    page.locator('#menu nav button').last.click()
    expect(page.locator('.rubrique:visible')).to_have_count(1)
    page.click('#menu [data-a=close]')
    page.click('[data-a=accueil]')
    page.click('#menu [data-a=close]')
    expect(page.locator('#menu')).to_be_hidden()
    jeu('jeu-de-voiture')
    page.get_by_role('button',name='Difficulté').click()
    page.click('[data-s="d:3"]')
    assert page.evaluate('S.d===3')
    expect(page.locator('[data-s=go]')).to_be_visible()
    print("Pêche et Karting OK",flush=True)


def compte(page):
    page.add_init_script("""(() => {
      localStorage.setItem('sb-woxljspqzqtzzkkypxdd-auth-token',JSON.stringify({user:{id:"joueur"}}));
      window.supabase={createClient:()=>({
        auth:{
          getUser:async()=>({data:{user:window.sessionUser}}),
          onAuthStateChange:()=>{},
          signUp:async()=>({data:{user:{},session:null}}),
          signInWithPassword:async({email})=>({data:{session:{user:window.sessionUser={id:'joueur',email}}}}),
          signOut:async()=>{window.sessionUser=null;return {}}
        },
        from:()=>({select(){return this},eq(){return this},maybeSingle:async()=>({data:null}),data:[],
          upsert:async rows=>{window.rows=rows;return {}}})
      })};
      localStorage.setItem('arcade.compte.joueur.math.v71.progress',JSON.stringify({2048:{best:512,seconds:600,ach:[],step:128,metric:'Tuile maximale'}}));
    })()""")
    page.goto(ORIGIN)
    page.fill("#monPseudo","Test")
    photo_test(page)
    page.click("#profilSauver")
    page.click('#ouvrirMenu')
    page.click('#mathProgressHome')
    expect(page.locator('#mathProgressList details')).to_have_count(31)
    expect(page.locator('#trophees-2048 .gagne')).to_have_count(6)
    expect(page.locator("#progressionTotale")).to_have_attribute("max","1153")
    page.fill("#rechercheTrophees","echecs")
    expect(page.locator("#mathProgressList details:visible")).to_have_count(1)
    page.fill("#rechercheTrophees","2048")
    page.click("#trophees-2048 summary")
    page.check("#aGagner")
    expect(page.locator("#trophees-2048 .gagne:visible")).to_have_count(0)
    expect(page.locator("#trophees-2048 .verrouille:visible")).to_have_count(31)
    page.click('#mathProgressClose')
    page.click('#profilHaut')
    page.click('#voirCompte')
    for selector in ['button[value=inscription]','button:not([value])']:
        page.fill('#connexion input[type=email]','test@example.invalid')
        page.fill('#connexion input[type=password]','test-local')
        page.click('#connexion '+selector)
        expect(page.locator('#etatCompte')).to_contain_text('Confirme' if 'inscription' in selector else 'Connecté')
    page.evaluate("window.dispatchEvent(new Event('online'))")
    page.wait_for_function('window.rows?.length === 1')
    assert page.evaluate("rows.length===1 && rows[0].user_id==='joueur'")
    assert page.evaluate('rows[0].progress.edition===3 && rows[0].progress.heritage')
    page.click('#deconnexion')
    expect(page.locator('#connexion')).to_be_visible()
    print('Compte simulé et trophées OK',flush=True)


if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--enable-unsafe-swiftshader'])
        page=browser.new_page(service_workers='block')
        page.set_default_timeout(45000)
        page.route('**/*',serve)
        page.add_init_script("""if (location.pathname.includes('/jeux/') && !localStorage.getItem('profilPublic')) localStorage.setItem('profilPublic',JSON.stringify({pseudo:'Test',photo:document.createElement('canvas').toDataURL('image/jpeg')}))""")
        erreurs=[]
        page.on('pageerror',lambda e:erreurs.append(str(e)))
        compte(page)
        controles(page)
        assert not erreurs, erreurs
        browser.close()
