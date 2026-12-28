from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright
import os

def verifier(browser,url):
    context=browser.new_context()
    page=context.new_page()
    page.route("https://**/*",lambda r:r.abort())
    page.goto(url)
    page.evaluate("navigator.serviceWorker.ready.then(()=>true)")
    page.reload()
    page.evaluate("""() => {
      $('settings').showModal()
      $('horsLigne').open=true
    }""")
    page.select_option('#jeuLocal','2048')
    page.once('dialog',lambda d:d.accept())
    page.click('#telecharger')
    page.wait_for_function("!document.getElementById('retirerLocal').disabled")
    context.set_offline(True)
    page.reload()
    page.evaluate("openGame(GAMES.find(g=>g.dossier==='2048'))")
    page.frame_locator("#frame").locator("#tiles").wait_for(state="attached")
    assert page.frame_locator("#frame").locator("html").get_attribute("data-math-game")=="2048"
    print("Portail et 2048 disponibles sans réseau")
    context.close()

if __name__=="__main__":
    with ThreadingHTTPServer(("127.0.0.1",0),SimpleHTTPRequestHandler) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
        try:
            verifier(browser,"http://127.0.0.1:"+str(server.server_port)+"/")
        finally:
            browser.close()
            server.shutdown()
