from pathlib import Path
import asyncio,os,json,re
from datetime import datetime
from zoneinfo import ZoneInfo
from playwright.async_api import async_playwright
root=Path(__file__).resolve().parents[1]
async def serve(route):
    url=route.request.url.split('?')[0]
    if not url.startswith('https://jeux.test/'):return await route.abort()
    path=root/url.split('test/')[1]
    if path.is_dir():path=path/'index.html'
    if path.is_file():return await route.fulfill(path=path)
    await route.fulfill(status=404,body='Absent')
async def main():
 async with async_playwright() as pw:
    browser=await pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
    slots=asyncio.Semaphore(3)
    async def run(game):
     async with slots:
      page=await browser.new_page(viewport=dict(width=960,height=600))
      page.set_default_timeout(50000)
      errors=[]
      page.on('pageerror',lambda e:errors.append(str(e)[:100]))
      page.on('response',lambda r:errors.append(r.url) if r.status==404 else None)
      await page.route('**/*',serve)
      await page.add_init_script("""if (location.pathname.includes('/jeux/') && !localStorage.getItem('profilPublic')) localStorage.setItem('profilPublic',JSON.stringify({pseudo:'Test',photo:document.createElement('canvas').toDataURL('image/jpeg')}))""")
      try:
       await page.goto('https://jeux.test/jeux/'+game+'/',timeout=50000)
       await page.wait_for_timeout(450)
       if game=="morpion":assert await page.locator("select[aria-label=Difficulté]").input_value()=="0.25"
       menu=page.locator('div').locator('button#open').last
       assert await page.evaluate("document.documentElement.dataset.mathGame")==game,game+" identifiant"
       await page.locator('#ouvrir').click()
       await menu.click()
       assert await page.locator('#options > button').all_text_contents()==['Plein écran','Recommencer','Fermer']
       await page.locator('#aide summary').click()
       assert await page.locator('#commandes').inner_text()
       await page.locator('button#close').last.click()
       await page.locator('#ouvrir').click()
       await page.locator('button#personalize').click()
       skins=page.get_by_label('Thème du jeu' if game=='memory' else 'Skin de ce jeu',exact=False)
       assert await skins.count()==1, game+" menu"
       await skins.select_option(label="Aurore boréale")
       assert await page.evaluate("document.documentElement.dataset.mathSkin")=="aurore"
       assert await page.evaluate("game=>JSON.parse(localStorage.getItem('jeux.skin.'+game))",game)=="aurore"
       assert await page.locator("button#done").last.is_visible()
       await page.locator('button#done').last.click()
       await page.locator('#ouvrir').click()
       await page.locator('#confort').click()
       await page.locator('[data-reg=pad]').check()
       await page.locator('#quitterConfort').click()
       for w,h in [(960,600),(390,760),(760,390)]:
        await page.set_viewport_size(dict(width=w,height=h))
        await page.wait_for_timeout(200)
        if await page.evaluate('document.documentElement.scrollWidth>innerWidth+2'):errors.append('largeur '+str(w))
        pad=page.get_by_label('Déplacer le pavé').locator('..')
        for _ in range(25):
         box=await pad.bounding_box()
         if box and box['x']+box['width']<=w+1 and box['y']+box['height']<=h+1:break
         await page.wait_for_timeout(160)
        assert box and min(box['x'],box['y'])>=0 and box['x']+box['width']<=w+1 and box['y']+box['height']<=h+1,(game,box)
        if os.getenv('CAPTURES'):
         path=Path(os.environ['CAPTURES'])/(game+'-'+str(w)+'.png')
         await page.screenshot(path=path,animations='disabled')
       labels=await page.locator('button:visible').all_text_contents()
       assert not any(re.fullmatch('start game|play now|new game|settings|restart|try again',s.strip(),re.I) for s in labels)
       print(game,errors,repr((await page.locator('body').inner_text())[:45]),flush=True)
      except Exception as exc:
       errors.append(str(exc)[:480]);print(game,errors,flush=True)
      finally:await page.close()
      return errors
    jeux=[p.parent.name for p in sorted(root.glob('jeux/*/index.html'))]
    if os.getenv("JEUX"):jeux=os.environ["JEUX"].split(",")
    results=await asyncio.gather(*(run(game) for game in jeux))
    await browser.close()
    assert results and not any(results)
    controle=datetime.now(ZoneInfo("Europe/Brussels")).strftime("%d/%m/%Y à %H h %M")
    rapport={game:"Menus et rotation validés le "+controle for game in jeux}
    if os.getenv("RAPPORT"):Path(os.environ["RAPPORT"]).write_text(json.dumps(rapport,ensure_ascii=False,indent=2)+"\n")
if __name__=='__main__':asyncio.run(main())
