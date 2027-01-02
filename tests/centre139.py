"""Vérification hors ligne des vues staff et joueur avec des données fictives."""
def verifier_centre(browser,root):
    for staff in (True,False):
        p=browser.new_page(viewport={"width":390 if staff else 320,"height":680})
        p.set_default_timeout(4000)
        errors=[]
        p.on("pageerror",lambda e: errors.append(str(e)))
        html=(root/'index.html').read_text()
        p.set_content('<button id="centreBtn"></button><span id="rang139"></span><button id="aide139"></button><dialog id="centre139"'+html.split('<dialog id="centre139"')[1].split('</dialog>')[0]+'</dialog>')
        for name in ['style.css','portail/admin/centre.css']:
            p.add_style_tag(path=root/name)
        p.add_script_tag(content="const staff="+str(staff).lower()+""";
        const $=id=>document.getElementById(id),el=(tag,text,cls)=>{let b=document.createElement(tag);b.textContent=text;if(cls)b.className=cls;return b},
        button=(t,f)=>{let b=el('button',t);b.onclick=f;return b},norm=x=>x.toLowerCase(),stockageJeux={uid:"demo"},ADMIN_ID="demo",games=[];
        let grade=null;const db={rpc:async(_,q)=>({data:({
            moi:grade||{role:staff?"Modérateur":"Joueur",perms:staff?["players","tickets","chat","rooms","penalty","scores","config","staff","log"]:[],measures:[],unread:0,open:1,accept:true,rules:"Bienvenue"},
            dashboard:{online:2,rooms:1,active:0,staff:[],days:[{jour:"2026-01-01",total:2}],games:[]},
            joueurs:[{uid:'abc',nom:'Pixel',grade:'Joueur'}],fiche:{nom:'Pixel',grade:'Joueur',history:[],list:[]},
            options:{regle:"Bienvenue",lent:3,publics:true},avis:[]
        })[q.op]||[]})};
        """)
        p.add_script_tag(path=root/'portail/admin/centre.js')
        p.click('#centreBtn')
        if staff:
            p.get_by_text("Dossiers ouverts",exact=True).wait_for()
            p.get_by_text('Joueurs',exact=True).click()
            p.get_by_text('Voir la fiche',exact=True).click()
            p.get_by_text('Nouvelle mesure',exact=True).wait_for()
            for item in ['Salons','Messages','Sanctions','Signalements','Réglages']:
                p.locator('#nav139').get_by_text(item,exact=True).click()
        else:
            assert not p.locator('#nav139').get_by_text('Sanctions').count()
            p.get_by_text('Demander de l’aide',exact=True).click()
            p.get_by_text('Envoyer',exact=True).wait_for()
        assert p.locator('#page139').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
        assert not errors,errors
        if staff:
            admin=(root/'portail/admin/administration.js').read_text()
            p.add_script_tag(content=admin[admin.index("function rubriqueAdmin"):admin.index('$("adminSearch").oninput')]+"""
                function refreshAdmin(k){$('inbox').hidden=false;rubriqueAdmin(k)}
                function chargerProfils(){}
                window.actualiserActifs=()=>{};
            """)
            for role,rights,expected in [
                ('Testeur','test',['Tests']),
                ('Assistant','tickets warning',['Assistance']),
                ('Modérateur','tickets warning players rooms chat penalty',['Assistance','Joueurs','Salons']),
                ('Responsable','tickets players rooms staff log scores',['Assistance','Joueurs','Salons','Équipe']),
                ('Administrateur','tickets players rooms staff log config',['Assistance','Joueurs','Salons','Équipe','Réglages']),
                ('Fondateur','tickets players rooms staff log config owner test',['Assistance','Joueurs','Salons','Équipe','Réglages','Catalogue','Tests']),
                ('Joueur','',[])
            ]:
                p.evaluate("""([role,rights])=>{grade={role,perms:rights,measures:[],open:0,unread:0,accept:true};return window.pret139()}""",[role,rights.split()])
                assert not p.locator('#centre139').is_visible()
                p.click('#centreBtn')
                links=p.locator('#nav139 button').all_text_contents()
                for key in ['Assistance','Joueurs','Salons','Équipe','Réglages','Catalogue','Tests']:
                    assert (key in links)==(key in expected),(role,links,key)
                if role=='Fondateur':
                    for tab,section in [('Catalogue','catalog'),('Comptes','profilsAdmin'),('Décor','options')]:
                        p.locator('#nav139').get_by_text(tab,exact=True).click()
                        p.locator('#'+section).wait_for()
                        assert p.locator('dialog[open]').count()==1
                        assert not p.locator('#page139').is_visible()
            assert not p.locator('#admin').is_visible()
            assert not errors,errors
        p.close()
    print('Centre · vues équipe et joueur validées')
