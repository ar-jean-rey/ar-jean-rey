"""Deux joueurs et un spectateur sur trois onglets Chromium. Transport local BroadcastChannel, sans compte de production."""
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    context=browser.new_context()
    errors=[]
    context.route("**/*",lambda r:r.fulfill(content_type="text/html",body="""
    <button id="enLigne">Salons</button><small id="presents"></small><span id="invitations"></span>
    <dialog id="multiclub"><div id="salon"></div><p id="statutClub"></p></dialog>"""))
    pages=[]
    for i in [0,1,-1]:
        p=context.new_page()
        p.set_default_timeout(6500)
        p.on("pageerror",lambda e: errors.append(str(e)))
        p.goto("https://test.local/?clubSalon=A12345" if i==1 else "https://test.local/")
        p.add_script_tag(content="const seat="+str(i)+";"+"""
        const $=id=>document.getElementById(id),el=(tag,t,c)=>{let b=document.createElement(tag);b.textContent=t;if(c)b.className=c;return b},
        button=(t,f)=>{let b=el('button',t);b.onclick=f;return b};
        const stockageJeux={uid:'test'+seat},current=null,capacitesClub={morpion:2},games=[{dossier:'morpion',name:'Morpion'}],guidesJeux={morpion:['','Joue']};
        const db={rpc:async(_,q)=>({data:q.action==='presence'?{amis:{},total:2,invitations:[]}:q.action==='liste'?[]:
          {manche:1,code:'A12345',jeu:'morpion',noms:['Luc','Zoé'],moi:seat,clefs:seat?['b']:['a','b'],canal:'test'}}),
          removeChannel:ch=>ch.bc.close(),
          channel:id=>({bc:new BroadcastChannel(id),on(_,o,f){this.bc.onmessage=e=>{if(e.data.event===o.event)f(e.data)};return this},
           subscribe(cb){cb('SUBSCRIBED')},async send(d){this.bc.postMessage(d)}})};
        """)
        for path in ["jeux/commun/club/club.css","portail/club.css"]:p.add_style_tag(path=ROOT/path)
        for path in ["jeux/commun/club/moteur.js","jeux/commun/club/scene.js","jeux/commun/club/partie.js","portail/club.js"]:p.add_script_tag(path=ROOT/path)
        if i!=1:
            p.click("#enLigne")
            modes=p.locator("#salon .modesSalon button")
            assert modes.count()==2
            assert "Créer un salon privé" in modes.first.inner_text()
            assert "Créer un salon public" in modes.last.inner_text()
            assert "Partie rapide" not in p.inner_text("#salon")
            assert p.locator("#salon select").first.is_visible()
            assert "document.createElement" not in p.inner_text("#salon")
            assert not p.locator('#salon a[href^="mailto:"]').count()
            p.fill("#salon input","A12345")
            p.get_by_text("Rejoindre" if i==0 else "Regarder",exact=True).click()
        p.wait_for_selector("canvas")
        pages.append(p)
    pages[0].get_by_text('👏',exact=True).click()
    pages[1].locator('.reactions125 output').filter(has_text='👏').wait_for()
    assert "Spectateur" in pages[2].inner_text("#match h2")
    assert pages[2].locator('.reactions125 button').count()==0
    pages[1].evaluate("window.dispatchEvent(new Event('offline'))")
    assert "Hors ligne" in pages[1].inner_text('#statutClub')
    pages[1].evaluate("window.dispatchEvent(new Event('online'))")
    pages[1].wait_for_function("document.querySelector('#statutClub').textContent===''")
    for k in range(5):
        p=pages[k%2]
        p.bring_to_front()
        box=p.locator('canvas').bounding_box()
        p.mouse.click(box['x']+(270+130*(k//2))*box['width']/800,box['y']+(90+(k%2)*130)*box['height']/450)
        for t in pages:
            t.bring_to_front()
            t.locator('.consigne').filter(has_text='Victoire' if k==4 else ('Luc joue' if k%2 else 'Zoé joue')).wait_for()
    pages[1].get_by_text('Demander une revanche',exact=True).click()
    pages[0].locator('.reactions125 output').filter(has_text='Revanche ?').wait_for()
    assert not errors,errors
    print('Morpion terminé avec spectateur après reconnexion : même vainqueur')
    from centre139 import verifier_centre
    verifier_centre(browser,ROOT)
    browser.close()
