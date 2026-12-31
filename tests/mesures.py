"""Trois contextes indépendants, cache HTTP réel, sans service distant."""
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
import mimetypes
from threading import Thread

SDK="""window.supabase={createClient:()=>({auth:{onAuthStateChange(fn){fn('INITIAL_SESSION',null)},async getUser(){return {data:{user:null}}}},from(){return {select(){return this},eq(){return this},async maybeSingle(){return {data:null}}}},async rpc(){return {data:null}}})}"""

async def mesurer(browser,root):
    class Local(BaseHTTPRequestHandler):
        def log_message(self,*a): pass
        def do_GET(self):
            path=self.path.split('?')[0]
            f=(root/(path.lstrip('/') or 'index.html')).resolve()
            mime=mimetypes.guess_type(str(f))[0]
            if path=='/sdk.js':
                body=SDK.encode()
            elif root in f.parents and f.is_file() and f.suffix in ('.js','.css','.html','.svg','.json','.png'):
                body=f.read_bytes().replace(b'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2',b'/sdk.js')
            else:
                return self.send_error(404)
            self.send_response(200)
            self.send_header('Content-Type',mime or 'application/octet-stream')
            self.send_header('Cache-Control','no-store' if path=='/' else 'public,max-age=3600')
            self.send_header('Content-Security-Policy',"default-src 'self' data: blob:; style-src 'self' 'unsafe-inline'")
            self.send_header('Content-Length',str(len(body)))
            self.end_headers()
            self.wfile.write(body)
    with ThreadingHTTPServer(('127.0.0.1',0),Local) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        try:
            for i in range(3):
                p=await browser.new_page(viewport=dict(width=390,height=780),service_workers='block')
                await p.add_init_script("""()=>{
                    window.m={lcp:0,shifts:0,interaction:null};
                    for(const type of ['largest-contentful-paint','layout-shift','event']){
                      new PerformanceObserver(list=>{
                        for(const e of list.getEntries()){
                          if(type==='largest-contentful-paint')m.lcp=Math.round(e.startTime);
                          if(type==='layout-shift'&&!e.hadRecentInput)m.shifts+=e.value;
                          if(type==='event'&&e.interactionId)m.interaction=Math.max(m.interaction,e.duration);
                        }
                      }).observe({type,buffered:true,durationThreshold:16})
                    }
                }""".replace('()=>{','(()=>{',1)+')()')
                for etat in ('froid','chaud'):
                    await p.goto(f'http://127.0.0.1:{server.server_port}/')
                    await p.locator('#creerProfil').wait_for(timeout=6000)
                    await p.wait_for_timeout(300)
                    await p.click('#compteEntree',timeout=4000)
                    await p.wait_for_timeout(240)
                    print('Perf131',i+1,etat,await p.evaluate("""()=>({...m,
                      load:Math.round(performance.getEntriesByType('navigation')[0].loadEventEnd),
                      ressources:performance.getEntriesByType('resource').reduce((n,e)=>n+e.transferSize,0)})"""),flush=True)
                await p.close()
        finally:
            server.shutdown()
