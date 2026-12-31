"""Contrôle du catalogue local sur trois tailles, sans compte ni accès réseau."""
from pathlib import Path
import asyncio
from mesures import mesurer,SDK
from playwright.async_api import async_playwright
ROOT = Path(__file__).resolve().parents[1]
async def run():
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(args=['--enable-unsafe-swiftshader'])
        await mesurer(browser,ROOT)
        async def route(r):
            u = r.request.url.split('?')[0]
            if not u.startswith('https://test.local/'):
                return await r.abort()
            f = ROOT / (u[19:] or 'index.html')
            if f.is_dir(): f /= 'index.html'
            await r.fulfill(path=f) if f.is_file() else await r.fulfill(status=404,body="Absent")
        async def page():
            p = await browser.new_page(service_workers='block')
            p.set_default_timeout(6000)
            await p.route('**/*',route)
            return p
        failures=[]
        first=await page()
        await first.goto('https://test.local/')
        await first.locator('#fiche').wait_for()
        for w in (320,390,1280):
            await first.set_viewport_size(dict(width=w,height=720))
            assert await first.locator('#fiche').evaluate('d=>d.scrollWidth<=d.clientWidth+1')
            assert await first.locator('#profilSauver').is_hidden()
            assert await first.locator('#enLocal,#avecCompte,#joueurLocal').count()==0
            assert await first.locator('#compteEntree').inner_text()=='Réessayer'
            assert await first.locator('.marqueEntree img').evaluate('img=>img.naturalWidth>0')
        assert await first.locator('#editionProfil').is_hidden()
        assert await first.locator('#decouverte,a[href*="catalogue/"]').count()==0
        assert not (ROOT/'catalogue').exists()
        assert not await first.locator('main').is_visible()
        await first.close()
        # SDK simulé et validations natives, sans aucune requête de production.
        form=await page()
        await form.route("**/supabase-js@2",lambda r:r.fulfill(content_type="text/javascript",body=SDK))
        await form.goto('https://test.local/')
        await form.locator('#creerProfil').wait_for()
        for w,h in [(320,568),(390,780),(390,350),(1280,720)]:
            await form.set_viewport_size(dict(width=w,height=h))
            assert await form.locator('#fiche').evaluate('d=>d.scrollWidth<=d.clientWidth+1')
            await form.fill('#monPseudo','Pixel')
            await form.press('#nouveauSecret','Enter')
            assert await form.evaluate("document.activeElement.id==='nouvelEmail'")
            await form.fill('#nouvelEmail','pixel@example.invalid')
            await form.fill('#nouveauSecret','fictif-test')
            await form.click('#creerProfil')
            assert 'photo' in await form.inner_text('#etatLocal')
            await form.fill('#nouvelEmail','')
        await form.click('#compteEntree')
        assert await form.locator('#lienDirect').is_visible()
        await form.keyboard.press('Escape')
        await form.evaluate("()=>chargerModule('portail/admin/administration.js')")
        assert await form.evaluate("typeof afficherAdministration==='function'")
        await form.evaluate("""async()=>{
          for(const f of ["jeux/echecs/chess-engine.js","jeux/commun/club/disciplines.js","jeux/commun/club/moteur.js","jeux/commun/club/scene.js","jeux/commun/club/partie.js"])await chargerModule(f)
        }""")
        assert await form.evaluate("typeof partieClub==='function'")
        await form.close()
        # Comptes et messages fictifs uniquement. Vérifie aussi une réponse tardive.
        revue=await page()
        await revue.set_viewport_size(dict(width=320,height=660))
        await revue.set_content('<dialog id="admin"></dialog>')
        await revue.add_style_tag(path=ROOT/'style.css')
        await revue.add_script_tag(content="""
          const $=id=>document.getElementById(id),ADMIN_ID='admin',stockageJeux={uid:'autre'};
          const games=[{dossier:'snake',name:'Snake'}], el=(t,s,c)=>{const a=document.createElement(t);a.textContent=s;a.className=c||'';return a};
          const button=(s,f)=>{const b=el('button',s);b.onclick=f;return b};
          const db={rpc:async(n,p)=>{
            if(p.p_compte!=='exemple'||n!=='moderation132')throw Error();
            if(p.volet==='equipe')await new Promise(r=>window.finEquipe=r);
            return {data:{jeu:'snake',messages:Array.from({length:p.avant?1:61},(_,i)=>({
              curseur:String(130-i),message:'<b>texte</b>',instant:Date.now(),autre:'Test',sortant:true
            }))}}
          }};
          $('admin').showModal()
        """)
        code=(ROOT/'portail/admin/administration.js').read_text()
        await revue.add_script_tag(content=code[code.index('function ouvrirModeration132('):])
        ouvrir="ouvrirModeration132({joueur:'exemple',pseudo:'Test'})"
        await revue.evaluate(ouvrir)
        assert not await revue.locator('.revue132').count()
        await revue.evaluate("stockageJeux.uid='admin';"+ouvrir)
        await revue.get_by_text('En jeu · Snake').wait_for()
        await revue.click('text=Entre amis')
        assert await revue.locator('article').count()==60 and not await revue.locator('article b').count()
        await revue.click('text=Plus anciens')
        assert await revue.locator('article').count()==61
        assert await revue.locator('.revue132').evaluate('d=>d.scrollWidth<=d.clientWidth+1')
        await revue.click('text=Équipe')
        await revue.click('text=Jeu en cours')
        await revue.evaluate('finEquipe()')
        assert not await revue.locator('article').count()
        await revue.click('text=Fermer')
        await revue.locator('.revue132').wait_for(state='detached')
        await revue.close()
        print('Modération simulée · autorisation, pagination, affichage mobile et fermeture OK',flush=True)

        print('Entrée sans catalogue public, clavier, formulaire étroit et récupération OK',flush=True)
        print('Accès sans réseau et logo OK')
        p=await page()
        errors=[]
        p.on('pageerror',lambda e: errors.append(str(e)[:180]))
        await p.add_init_script("""localStorage['sb-woxljspqzqtzzkkypxdd-auth-token']=JSON.stringify({user:{id:'demo'}});localStorage['arcade.compte.demo.profilPublic']=JSON.stringify({pseudo:'Test',photo:document.createElement('canvas').toDataURL('image/jpeg')})""")
        await p.goto('https://test.local/')
        await p.click('#profilSauver')
        await p.locator('#fiche').wait_for(state='hidden')
        await p.evaluate("()=>{retenirDecor('christmas');applySeason()}")
        await p.evaluate('''()=>{
          openGame({...games[0],maintenance:true});
          if(current) throw Error('Maintenance');
          noterFin('mini-foot','Victoire');
          noterFin('mini-foot','Défaite');
          document.getElementById('bilan125').open=true
        }''')
        await p.locator('#cadres125 button').first.wait_for(state='attached')
        assert not await p.locator('#historique125,#stats,#clearHistory,#eco128,#compact128').count()
        assert await p.locator('#home img').count()==1
        assert await p.locator('header #profilHaut + #partager128').count()==1
        assert await p.locator('#raccourcis #chatGauche129').count()==1
        assert await p.locator('#recent .jour129 + .choix129 .selection129').count()==2
        await p.evaluate("document.getElementById('guide129').click()")
        await p.fill('#plus128 input[type=search]','code cadeau')
        assert '30 jours' in await p.inner_text('.manuel129')
        await p.fill('#plus128 input[type=search]','badminton')
        assert 'volant' in await p.inner_text('.manuel129')
        await p.evaluate("document.getElementById('plus128').close()")
        await p.evaluate("document.getElementById('bilan125').open=false")
        assert await p.locator('#accent').is_disabled()
        assert await p.locator('#theme').is_disabled()
        assert not await p.locator('#titreHaut,#titreEquipe,#styleTitre,#bonusTitre').count()
        assert not await p.locator('#seasonIcon,#voirBande,#film').count()
        await p.evaluate("()=>chargerModule('portail/admin/administration.js')")
        await p.evaluate("""()=>{
          if(typeof afficherAdministration==='undefined')throw Error('Module admin absent');
          const date=document.getElementById('essaiDate');
          date.value='2027-02-09';
          date.dispatchEvent(new Event('change'));
          document.getElementById('essaiNotification').click();
        }""")
        assert "Carnaval" in await p.locator('#transition strong').text_content()
        assert "Aperçu" in await p.locator('#notificationEssai').text_content()
        assert await p.inner_text('#seasonTitle')=='Joyeuses fêtes !' 
        assert '🎄' in await p.inner_text('#emojiFete')
        await p.evaluate("()=>{retenirDecor('carnival');applySeason()}")
        assert '🎭' in await p.inner_text('#emojiFete')
        await p.evaluate("()=>{retenirDecor('classic');applySeason()}")
        assert await p.locator('#accent').is_enabled()
        assert not await p.inner_text('#emojiFete')
        await p.evaluate("()=>{retenirDecor('christmas');applySeason()}")
        assert await p.inner_text('#seasonSubtitle')=='51 jeux à découvrir'
        for width in [320,390,1280]:
            await p.set_viewport_size(dict(width=width,height=740))
            assert await p.locator('#seasonBanner').evaluate('b=>b.scrollWidth<=b.clientWidth+1')
        await p.locator('#ouvrirClassements').evaluate('b=>b.click()')
        await p.click('#palmaresModes [data-mode=record]')
        await p.select_option('#palmaresJeu','clash-royal')
        await p.evaluate("""()=>{
          const liste=document.querySelector('#palmaresListe');
          for(let i=1;i<=5;i++){
            const l=document.createElement('li');
            l.dataset.place=i;
            l.innerHTML='<b>#'+i+'</b><span>JoueurAvecUnTresLongPseudo</span><strong>12 345 678</strong>';
            liste.append(l);
          }
        }""")
        for largeur in [320,390,1100]:
            await p.set_viewport_size(dict(width=largeur,height=740))
            assert await p.locator('#classements').evaluate('d=>d.scrollWidth<=d.clientWidth+1')
            assert await p.locator('#palmaresListe').evaluate('d=>d.scrollWidth<=d.clientWidth+1')
        await p.keyboard.press('Escape')
        await p.set_viewport_size(dict(width=1280,height=720))
        print('Classement avec pseudos longs et écrans étroits OK')
        assert await p.title()=="ar-jean-rey"
        assert await p.locator('#games .game').count()==51
        await p.click('#enLigne')
        assert 'Connecte-toi' in await p.inner_text('#statutClub')
        await p.keyboard.press('Escape')
        await p.click('#decouvrir')
        assert await p.evaluate("document.activeElement.id==='listTitle'")
        picks=[]
        for _ in range(2):
            await p.click('#random')
            picks.append(await p.inner_text('#titreJeu'))
            await p.click('#presentation [data-close]')
        assert picks[0]!=picks[1]
        await p.fill('#search','echecs')
        assert await p.inner_text('#listTitle')=='Résultats'
        assert await p.locator('#games .game').count()==1
        await p.fill('#search','introuvablexyz')
        assert await p.locator('#seasonBanner').is_hidden()
        await p.click('#resetRecherche')
        assert await p.locator('#seasonBanner').is_visible()
        assert await p.locator('#games .game').count()==51
        await p.locator('#games [data-actifs=mini-foot]').first.click()
        await p.locator('#lancerJeu').wait_for()
        assert await p.locator('#player').is_hidden()
        assert await p.locator('#ligneJeu').evaluate('e=>e.value')==100
        await p.click('#guidePartie summary')
        assert await p.locator('#commandesJeu').is_visible()
        assert await p.locator('#infosJeu').is_hidden()
        await p.click('#specPartie summary')
        assert 'Ordinateur' in await p.inner_text('#infosJeu')
        assert 'Salon' in await p.inner_text('#infosJeu')
        assert await p.locator('#ouvrirSalon').inner_text()=='Jouer avec des amis'
        await p.click('#ouvrirSalon')
        await p.keyboard.press('Escape')
        print('Accueil, recherche, jeu aléatoire, préchargement et menu sans partie OK')
        for game in await p.locator('#games .play').all():
            await game.click()
            assert await p.locator('#titreJeu').inner_text()
            assert await p.locator('#butJeu').inner_text()
            assert await p.locator('#specPartie summary').text_content()=='Spécificités'
            assert await p.locator('#guidePartie summary').text_content()=='Comment jouer ?'
            assert 'Appareils' in await p.locator('#infosJeu').text_content()
            await p.locator('#presentation [data-close]').click()
        print('51 fiches de jeux ouvertes et fermées')
        await p.evaluate("""()=>{window.maintenanceActive=true;openGame(games[0]);if(current)throw Error('Maintenance inactive');delete window.maintenanceActive}""")
        await p.fill('#search','dames')
        await p.click('#games .play')
        await p.click('#lancerJeu')
        frame=p.frame_locator('#frame')
        await frame.locator('html[data-season=christmas][data-math-skin=christmas]').wait_for()
        await frame.locator('#ouvrir').click()
        await frame.locator('#personalize').click()
        assert 'Couleurs fixes' in await frame.locator('#settings').inner_text()
        assert not await frame.locator('#settings option').filter(has_text='Violet').count()
        await frame.locator('#done').click()
        await frame.locator('#match footer button:visible').first.click()
        await frame.locator('#match canvas').click()
        await p.wait_for_function("()=>!!JSON.parse(localStorage['arcade.compte.demo.jeux.club.dames']||'null')?.game?.t",timeout=9000)
        await p.reload()
        await p.click('#profilSauver')
        await p.locator('#fiche').wait_for(state='hidden')
        await p.evaluate("""()=>{window.maintenanceActive=true;openGame(games[0]);if(current)throw Error('Maintenance inactive');delete window.maintenanceActive}""")
        await p.fill('#search','dames')
        await p.click('#games .play')
        assert await p.inner_text('#lancerJeu')=='Reprendre'
        await p.click('#lancerJeu')
        assert await frame.locator('#match footer button:visible').first.inner_text()=='Reprendre'
        await p.close()
        assert not errors,errors
        print("Accueil, connexion requise, recherche, lancement et reprise des Dames OK")
        for jeu in ['2048','memory','pendu','invasion','casse-brique','jeu-de-voiture','tower-defence']:
            p=await page()
            p.on('pageerror',lambda e: errors.append(str(e)[:160]))
            await p.add_init_script("""localStorage.setItem('arcade.decor','carnival');localStorage.profilPublic=JSON.stringify({pseudo:'Test',photo:document.createElement('canvas').toDataURL('image/jpeg')})""")
            await p.goto('https://test.local/jeux/'+jeu+'/index.html',timeout=20000)
            await p.wait_for_function('id=>document.documentElement.dataset.mathGame===id',arg=jeu,timeout=14000)
            assert await p.evaluate("document.documentElement.dataset.season==='carnival'")
            await p.close()
            assert not errors,errors
        print("Calendrier, aperçu admin et Carnaval sur sept jeux OK")
        # Chat isolé, sans session de production.
        t=await browser.new_page(viewport={"width":390,"height":780})
        t.set_default_timeout(5000)
        html=(ROOT/'index.html').read_text()
        chat=html[html.index('<dialog id="chat127"'):].split('</dialog>')[0]+'</dialog>'
        await t.set_content(chat+'<button id=ouvrirChat></button><dialog id=amis></dialog><div id=frame></div><div id=defi127></div>')
        await t.add_style_tag(path=ROOT/'style.css')
        await t.add_script_tag(content="""
         const $=id=>document.getElementById(id),el=(tag,txt,c)=>{const e=document.createElement(tag);e.textContent=txt;e.className=c||'';return e};
         const norm=s=>s.normalize('NFD').replace(/[^a-zA-Z]/g,'').toLowerCase();
         const stockageJeux={uid:'test'},ADMIN_ID='owner',modeLibre=false,save=()=>true,current=null;
         const db={rpc:async (n,p)=>({data:n==='jeux_amis'?{liens:[{id:'a',pseudo:'Zoé',etat:'ami'},{id:'b',pseudo:'Max',etat:'ami'},{id:'c',pseudo:'Eve',etat:'reçue'}]}:
          p.act==='dire'?[{id:1,moi:true,instant:Date.now(),message:p.val}]:p.act==='bonus'?{pieces:5,skins:[]}:[]})};
        """)
        await t.add_script_tag(path=ROOT/'portail/social.js')
        await t.add_script_tag(content="""
         const jeuxSimules={},read=(k,d)=>jeuxSimules[k]??d,toast=()=>{},games=[],favs=[];
         const button=(l,f)=>{const b=el('button',l);b.onclick=f;return b};
         for(const id of ['taille128','compact128','eco128','partager128','recompenses','deconnexion','demande']){
          const e=document.createElement('div');e.id=id;document.body.append(e)
         }
         const ancien=db.rpc;
         db.rpc=async(n,p)=>n!=='portail128'?ancien(n,p):{data:p.act==='reactions'?{messages:{1:{lu:true,emoji:'👍'}}}:p.act==='groupe'?[{nom:'Test',message:'Bonjour équipe'}]:{}}
        """)
        await t.add_script_tag(path=ROOT/'portail/plus.js')
        await t.click('#ouvrirChat')
        await t.wait_for_function("document.querySelector('#ami127').length===2")
        await t.fill('#texte127','Brouillon de Max')
        await t.fill('#recherche127','zoe')
        assert await t.input_value('#texte127')==''
        await t.fill('#recherche127','max')
        assert await t.input_value('#texte127')=='Brouillon de Max'
        await t.fill('#recherche127','zoe')
        assert await t.locator('#ami127').input_value()=='a'
        await t.fill('#texte127','Salut <b>Max</b>')
        await t.evaluate("""()=>{const fn=db.rpc;db.rpc=async(n,p)=>{
          if(p.act==='dire')await new Promise(r=>window.validerEnvoi=r);
          return fn(n,p)
        }}""")
        await t.click('#envoi127')
        await t.fill('#texte127','Deuxième message')
        await t.evaluate("validerEnvoi()")
        await t.locator('#fil127 .mien').wait_for()
        assert await t.input_value('#texte127')=='Deuxième message'
        await t.fill('#texte127','')
        assert await t.locator('#fil127 b').count()==0
        await t.locator('#fil127 small').filter(has_text='Lu').wait_for()
        await t.click('#fil127 summary')
        await t.get_by_role('button',name='Répondre',exact=True).click()
        assert 'Salut' in await t.input_value('#texte127')
        await t.get_by_role('button',name='Chat d’équipe').click()
        await t.locator('#plus128 .fil128').filter(has_text='Bonjour équipe').wait_for()
        assert await t.locator('#plus128').evaluate('d=>d.scrollWidth<=d.clientWidth+1')
        print('Chat sur mobile · texte brut, réponse, lecture et équipe OK')
        await t.close()
        print('Chat, recherche sans accent et texte brut OK')
        chemins=sorted(ROOT.glob('jeux/*/index.html'))
        assert len(chemins)==50
        for path in chemins:
            name=path.parent.name
            p=await page()
            errors=[]
            p.on('pageerror',lambda e: errors.append(str(e)[:120]))
            await p.add_init_script("""localStorage.profilPublic=JSON.stringify({pseudo:'Test',photo:document.createElement('canvas').toDataURL('image/jpeg')})""")
            await p.add_init_script("localStorage.setItem('arcade.decor','classic')")
            try:
                await p.goto('https://test.local/jeux/'+name+'/index.html')
                await p.wait_for_function('id=>document.documentElement.dataset.mathGame===id',arg=name)
                assert await p.evaluate("""()=>Array.from(document.querySelectorAll('h1,h2,h3,button')).every(n=>getComputedStyle(n).textShadow==='none')""")
                if name=='memory':
                    await p.evaluate("""()=>{
                      const cartes=[...document.querySelectorAll('.card')];
                      cartes[0].click();cartes.find(b=>b.dataset.e!==cartes[0].dataset.e).click();
                      confortJeu.reg.instant=true;confortJeu.suspendre()
                    }""")
                    await p.wait_for_timeout(900)
                    assert await p.locator('.card.on').count()==2
                    await p.locator('#pauseRapide button').click()
                    await p.wait_for_function("document.querySelectorAll('.card.on').length===0")
                if name=='flappy-birth':
                    await p.keyboard.press('Space')
                    await p.wait_for_function("document.querySelector('#go').textContent==='Rejouer'",timeout=14000)
                    await p.keyboard.press('Space')
                    assert await p.locator('#msg').is_hidden()
                    print("Flappy Bird, nouvelle partie au clavier OK")
                if name=='tower-defence':
                    await p.locator('#menu [data-a="play"]').click(timeout=15000)
                    pause=await p.locator('#top [data-a="pause"]').element_handle()
                    await p.wait_for_timeout(350)
                    assert await pause.evaluate('b=>b.isConnected')
                    await p.locator('#top [data-a="pause"]').click()
                    avant=await p.evaluate('confortJeu.temps()')
                    await p.wait_for_timeout(100)
                    assert avant==await p.evaluate('confortJeu.temps()')
                    assert await p.locator('#top [data-a="wave"]').is_disabled()
                    await p.locator('#top [data-a="pause"]').click()
                    await p.locator('#top [data-a="wave"]').click()
                    avant=await p.evaluate('confortJeu.temps()')
                    await p.wait_for_timeout(100)
                    assert avant<await p.evaluate('confortJeu.temps()')
                    assert await p.locator('#top [data-a="wave"]').is_disabled()
                    await p.locator('#top [data-a="spd"]').click()
                    assert '2x' in await p.inner_text('#top')
                    print("Tower Defense, pause, vague et vitesse OK")
                if name=='2048':
                    before=await p.inner_text('#tiles')
                    await p.keyboard.press('Control+d')
                    assert await p.inner_text('#tiles')==before
                    for key in ['ArrowLeft','ArrowUp','ArrowDown','ArrowRight']:
                        await p.keyboard.press(key)
                    assert await p.locator('#tiles .tile').count()>=2
                if name=='clash-royal':
                    for tab in ['shop','deck','prof','play']:
                        await p.locator(f'#tabs [data-t="{tab}"]').click(timeout=15000)
                        assert await p.locator(f'#tabs [data-t="{tab}"].on').count()
                        assert await p.locator('#pane').inner_text()
                    print('Quatre onglets du lobby OK')
                if name=='fish':
                    for action in ['quests','album','shop']:
                        await p.locator(f'#menu [data-a="{action}"]').click()
                        await p.locator('#menu [data-a="close"]').last.click()
                        await p.locator('#top [data-a="accueil"]').click()
                    await p.locator('#menu [data-a="close"]').first.click()
                    await p.locator('#top [data-a="bait"]').click()
                    await p.keyboard.down('Space')
                    await p.wait_for_timeout(240)
                    await p.keyboard.up('Space')
                    print('Pêche, appâts, missions, album et boutique OK')
                if name=='gere-ton-village':
                    for action in ['market','orders','village','mis']:
                        await p.locator(f'#acts [data-a="{action}"]').click()
                        await p.locator('#menu [data-a="close"]').click()
                    await p.locator('#seeds button').first.click()
                    print('Village, marché, commandes, missions et semences OK')
                await p.locator('#ouvrir').click()
                await p.locator('#personalize').click()
                await p.locator('#settings select').first.select_option(label='Violet')
                await p.locator('#done').click()
                for w,h in [(1280,720),(390,780),(760,390)]:
                    await p.set_viewport_size(dict(width=w,height=h))
                    await p.wait_for_timeout(160)
                    if await p.evaluate('document.documentElement.scrollWidth>innerWidth+3'):errors.append('largeur '+str(w))
                await p.locator('#ouvrir').click()
                await p.locator('button#open').click()
                await p.locator('#aide summary').click()
                assert await p.locator('#commandes').inner_text()
                if await p.locator("#match canvas").count():
                    await p.locator("#close").click()
                    if name=='mini-foot':
                        await p.get_by_text("Sur cet écran",exact=True).click()
                    else:
                        await p.locator("#match footer button:visible").first.click()
                    if name in ['mini-golf','billard','mini-foot']:
                        cv=p.locator('#match canvas')
                        await cv.scroll_into_view_if_needed()
                        box=await cv.bounding_box()
                        start=210 if name=='billard' else 150
                        if name=='mini-foot':
                            start=342 if 'Joueur 1' in await p.locator('.scores .actif').inner_text() else 458
                        await p.mouse.move(box['x']+box['width']*start/800,box['y']+box['height']/2)
                        await p.mouse.down()
                        await p.mouse.move(box['x']+box['width']*.50,box['y']+box['height']*.43,steps=6)
                        await p.wait_for_function("document.querySelector('#match progress').value>.18",timeout=3000)
                        await p.mouse.up()
                        await p.wait_for_function("document.querySelector('#match .consigne').textContent.includes('mouvement')",timeout=2000)
                    elif name in ['bowling','basket','flechettes']:
                        cv=p.locator('#match canvas')
                        await cv.scroll_into_view_if_needed()
                        box=await cv.bounding_box()
                        if name=='bowling':
                            await cv.focus()
                            await cv.press('Enter')
                            for _ in range(7):await cv.press('ArrowUp')
                            await p.wait_for_function("document.querySelector('#match progress').value>.42")
                            await cv.press('Backspace')
                            assert await p.locator('#match progress').is_hidden()
                        x=box['x']+box['width']/2
                        y=box['y']+box['height']*.86
                        y2=box['y']+box['height']*.47
                        if name=='flechettes':
                            session=await p.context.new_cdp_session(p)
                            await session.send('Emulation.setTouchEmulationEnabled',{'enabled':True})
                            for action,h in [('touchStart',y),('touchMove',y2)]:
                                await session.send('Input.dispatchTouchEvent',{'type':action,'touchPoints':[{'x':x,'y':h}]})
                        else:
                            await p.mouse.move(x,y)
                            await p.mouse.down()
                            await p.mouse.move(x,y2,steps=6)
                        await p.wait_for_function("document.querySelector('#match progress').value>.42")
                        if name=='flechettes':
                            await session.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
                            await session.send('Emulation.setTouchEmulationEnabled',{'enabled':False})
                            await session.detach()
                        else:
                            await p.mouse.up()
                        await p.wait_for_function("document.querySelector('#match .consigne').textContent.includes('Robot 1 joue')")
                        print('Glisser et lancer',name,'OK')
                    elif name=='flotte':
                        for label in ['Au hasard','Tourner','Prêt']:
                            await p.get_by_text(label,exact=True).click()
                        await p.wait_for_function("document.querySelector('#match .consigne').textContent.includes('joue')",timeout=3000)
                        await p.locator("#match canvas").click()
                    else:
                        await p.locator("#match canvas").click()
                    await p.wait_for_timeout(450)
                    assert await p.locator("#match .consigne").inner_text()
                    await p.locator("#match footer").get_by_text("Pause",exact=True).click()
                    await p.locator("#match footer").get_by_text("Reprendre",exact=True).click()
                    await p.locator("#match footer").get_by_text("Rejouer",exact=True).click()
                else:
                    await p.locator('#close').click()
                # Vérifications des boutons communs sur chaque jeu, avec stockage isolé.
                await p.locator('#ouvrir').click()
                await p.locator('#confort').click()
                if name=='pendu':
                    assert await p.locator('#actionsTouches').is_hidden()
                else:
                    for key in ['zqsd','wasd','']:
                        await p.locator(f'button[data-clavier="{key}"]').click()
                    for b in await p.locator('#actionsTouches button').all():
                        await b.click()
                        await p.keyboard.press('Escape')
                await p.locator('#quitterConfort').click()
                await p.locator('#launchers').wait_for(state='hidden')
                await p.locator('#ouvrir').click()
                await p.locator('button#open').click()
                await p.locator('.commandesJeu #reload').click()  # Playwright annule la confirmation
                assert await p.locator('#options').is_visible()
                await p.locator('#full').click()
                await p.wait_for_timeout(160)
                if await p.evaluate("!!document.fullscreenElement"):
                    await p.evaluate("document.exitFullscreen()")
                if await p.locator('#options').is_visible():
                    await p.locator('#close').click()
                # Actions visibles du jeu, sans réseau, sans accord pour les confirmations.
                boutons=await p.locator('body button:visible:enabled').evaluate_all("""bs=>bs.filter(b=>b.getRootNode()===document).map(b=>b.innerText.trim()).filter(Boolean)""")
                essais=0
                for label in dict.fromkeys(boutons):
                    if label in ['En ligne','Retour'] or len(label)>70:continue
                    choix=p.get_by_role('button',name=label,exact=True).first
                    if await choix.is_visible() and await choix.is_enabled():
                        try:
                            await choix.click(timeout=650)
                            essais+=1
                        except Exception as e:
                            if 'Timeout' not in str(e):raise
                print('Contrôle',name,essais,'actions propres au jeu',flush=True)
                if name=='dino':
                    await p.evaluate("stockageJeux.setItem('confort.dino',JSON.stringify({pad:true}))")
                    await p.set_viewport_size(dict(width=390,height=780))
                await p.goto("https://test.local/jeux/"+name+"/index.html")
                if name=='dino':
                    await p.evaluate('''()=>{
                      window.gestes=[];
                      for (const type of ['keydown','keyup'])
                        window.addEventListener(type,e=>gestes.push(e.code),true)
                    }''')
                    await p.locator('#actionsTactiles button').click()
                    assert await p.evaluate('gestes')==['Space','Space']
                await p.locator('#ouvrir').click()
                if name in ['badminton','restaurant','basket']:
                    await p.locator('#pauseDirecte').click()
                else:
                    await p.locator('button#open').click()
                    await p.locator('#pausePartie').click()
                avant=await p.evaluate('MathV7.tempsSession()')
                await p.wait_for_timeout(90)
                assert avant==await p.evaluate('MathV7.tempsSession()'), 'Temps ajouté pendant la pause'
                assert await p.locator('#pauseRapide progress').evaluate('n=>n.max>1 && n.value<=n.max')
                reprise=p.locator('#pauseRapide button')
                await reprise.click()
                if await p.evaluate('confortJeu.reg.instant'):
                    assert not await reprise.is_visible()
                    assert not await p.evaluate('confortJeu.pause')
                else:
                    assert await reprise.is_disabled()
                actions=await p.locator('#actionsTactiles button').all_text_contents()
                if name in ['2048','puzzle','morpion','mini-golf','billard','memory','flotte','echecs','regate']:
                    assert not actions,actions
                if name in ['badminton','restaurant','parkour','dino','invasion']:
                    assert actions==['Action'],actions
                print('Pause stable et commandes',name,actions,flush=True)
            except Exception as e: errors.append(str(e)[:175])
            finally: await p.close()
            print(name,errors or 'OK',flush=True)
            if errors: failures.append(name)
        await browser.close()
        assert not failures,failures
asyncio.run(run())
