from pathlib import Path
import asyncio,os
from playwright.async_api import async_playwright
root=Path(__file__).parent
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
       for w in (960,390):
        await page.set_viewport_size(dict(width=w,height=600))
        await page.wait_for_timeout(200)
        if await page.evaluate('document.documentElement.scrollWidth>innerWidth+2'):errors.append('largeur '+str(w))
       print(game,errors,repr((await page.locator('body').inner_text())[:45]),flush=True)
      except Exception as exc:
       errors.append(str(exc)[:480]);print(game,errors,flush=True)
      finally:await page.close()
      return errors
    results=await asyncio.gather(*(run(p.parent.name) for p in sorted(root.glob('jeux/*/index.html'))))
    await browser.close()
    assert len(results)==31 and not any(results)
if __name__=='__main__':asyncio.run(main())
