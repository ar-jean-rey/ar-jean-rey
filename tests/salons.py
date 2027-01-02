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
    browser.close()

from playwright.sync_api import sync_playwright
from pathlib import Path
import base64,re
ROOT=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    p=browser.new_page(viewport={"width":840,"height":920},locale="fr-BE")
    p.set_default_timeout(4000)
    p.on('pageerror',lambda e: print('Erreur de capture',str(e)[:160]))
    p.route("**/*",lambda r:r.fulfill(body="<!doctype html><meta charset=utf-8>",content_type="text/html"))
    p.goto('https://test.local/')
    html=(ROOT/'index.html').read_text()
    p.set_content(re.sub(r'<script.*?</script>|<link[^>]*>','',html,flags=re.S).replace('class="avantProfil"',''))
    for css in ['style.css','portail/club.css']:
        p.add_style_tag(path=ROOT/css)
    p.add_script_tag(content="""
    const $=id=>document.getElementById(id),el=(tag,txt,c)=>{const e=document.createElement(tag);e.textContent=txt||'';e.className=c||'';return e};
    const norm=s=>s.toLowerCase(),button=(l,f)=>{const b=el('button',l);b.onclick=f;return b};
    const stockageJeux={uid:'test'},ADMIN_ID='owner',modeLibre=false,current=null,save=()=>true,read=(k,d)=>d,toast=()=>{},favs=[];
    const games=[{dossier:'mini-foot',name:'Football'},{dossier:'dames',name:'Dames'}],guidesJeux={},capacitesClub={'mini-foot':4,dames:2};
    const db={rpc:async(n,p)=>({data:n==='jeux_amis'?{code:'a1b2c3d4e5f6',liens:[{id:'a',pseudo:'Luna',etat:'ami'},{id:'b',pseudo:'Pixel',etat:'ami'},{id:'c',pseudo:'Mistral',etat:'reçue'}]}:
    n==='club'?(p.action==='presence'?{amis:{},total:4,invitations:[]}:p.action==='liste'?[{code:'ARC123',places:4,inscrits:2},{code:'PIX420',places:2,inscrits:2,manche:1}]:{jeu:'mini-foot',code:'ARC123',places:4,noms:['Pixel','Luna'],moi:0,manche:0,ouvert:true}):
    n==='partie128'?{prets:[2],votes:{}}:n==='portail128'?{jeux:21,total:83}:p.act==='lire'?[{id:1,nom:'Luna',instant:1798891200000,message:'On fait un match ? ⚽'},{id:2,moi:true,instant:1798891260000,message:'Oui ! Je viens de créer un salon.'},{id:3,nom:'Luna',instant:1798891320000,message:'Parfait, je te rejoins !'}]:[]})};
    """)
    p.add_script_tag(content=(ROOT/'script.js').read_text().split('let requeteAmis=0;')[1].split('$("demande").onsubmit')[0].join(['let requeteAmis=0;','']))
    for f in ['portail/club.js','portail/social.js','portail/plus.js']:
        p.add_script_tag(path=ROOT/f)
    def capture(n,sel):
        p.wait_for_timeout(400)
        b=p.locator(sel).screenshot(type="jpeg",quality=90,animations='disabled')
        print('CAP135'+n+'='+base64.b64encode(b).decode(),flush=True)
    p.evaluate('''async()=>{window.amisClub={a:'mini-foot'};$('amis').showModal();await amis()}''')
    capture('amis','#amis')
    p.evaluate("()=>discuter('a')")
    capture('chat','#chat127')
    p.keyboard.press('Escape')
    p.evaluate("()=>ouvrirClub('mini-foot')")
    capture('salons','#multiclub')
    p.get_by_text('Public',exact=True).first.click()
    capture('equipe','#multiclub')
    p.keyboard.press('Escape')
    p.evaluate("""()=>[...document.querySelectorAll('button')].find(x=>x.textContent==='Défis').click()""")
    capture('defis','#plus128')
    browser.close()
