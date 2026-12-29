"""Contrôle du catalogue local sur trois tailles, sans compte ni accès réseau."""
from pathlib import Path
import asyncio
from playwright.async_api import async_playwright
ROOT = Path(__file__).resolve().parents[1]
async def run():
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(args=['--enable-unsafe-swiftshader'])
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
        p=await page()
        errors=[]
        p.on('pageerror',lambda e: errors.append(str(e)[:180]))
        await p.add_init_script("""localStorage.profilPublic=JSON.stringify({pseudo:'Test',photo:document.createElement('canvas').toDataURL('image/jpeg')})""")
        await p.goto('https://test.local/')
        assert await p.title()=="ar-jean-rey"
        assert await p.locator('#games .game').count()==41
        await p.click('#enLigne')
        assert 'Connecte-toi' in await p.inner_text('#statutClub')
        await p.keyboard.press('Escape')
        await p.fill('#search','dames')
        await p.click('#games .play')
        await p.click('#lancerJeu')
        frame=p.frame_locator('#frame')
        await frame.locator('#match footer button:visible').first.click()
        await frame.locator('#match canvas').click()
        await p.wait_for_function("()=>!!JSON.parse(localStorage['jeux.club.dames']||'null')?.game?.t",timeout=9000)
        await p.reload()
        await p.fill('#search','dames')
        await p.click('#games .play')
        assert await p.inner_text('#lancerJeu')=='Reprendre'
        await p.click('#lancerJeu')
        assert await frame.locator('#match footer button:visible').first.inner_text()=='Reprendre'
        await p.close()
        assert not errors,errors
        print("Accueil, connexion requise, recherche, lancement et reprise des Dames OK")
        for path in sorted(ROOT.glob('jeux/*/index.html')):
            name=path.parent.name
            p=await page()
            errors=[]
            p.on('pageerror',lambda e: errors.append(str(e)[:120]))
            await p.add_init_script("""localStorage.profilPublic=JSON.stringify({pseudo:'Test',photo:document.createElement('canvas').toDataURL('image/jpeg')})""")
            try:
                await p.goto('https://test.local/jeux/'+name+'/index.html')
                await p.wait_for_function('id=>document.documentElement.dataset.mathGame===id',arg=name)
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
                    elif name=='flotte':
                        for label in ['Au hasard','Tourner','Prêt']:
                            await p.get_by_text(label,exact=True).click()
                        await p.wait_for_function("document.querySelector('#match .consigne').textContent.includes('joue')",timeout=3000)
                        await p.locator("#match canvas").click()
                    else:
                        await p.locator("#match canvas").click()
                    await p.wait_for_timeout(450)
                    assert await p.locator("#match .consigne").inner_text()
            except Exception as e: errors.append(str(e)[:175])
            finally: await p.close()
            print(name,errors or 'OK',flush=True)
            if errors: failures.append(name)
        await browser.close()
        assert not failures,failures
asyncio.run(run())
