from pathlib import Path
from urllib.parse import urlsplit
import os,json,sys
from playwright.sync_api import sync_playwright
root=Path.cwd();origin='https://character-private.invalid/'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ['CHROMIUM_EXECUTABLE'],args=['--enable-unsafe-swiftshader'])
 for model in sys.argv[1:]:
  page=b.new_page(viewport={'width':780,'height':880})
  faults=[]
  page.on('pageerror',lambda e:(faults.append(str(e)),print(e,flush=True)))
  page.on('console',lambda m:(faults.append(m.text),print(m.text,flush=True)) if m.type=='error' else None)
  def route(r):
   f=(root/urlsplit(r.request.url).path.lstrip('/')).resolve()
   if r.request.url.startswith(origin) and f.is_relative_to(root) and f.is_file():r.fulfill(path=f)
   else:r.abort()
  page.route('**/*',route)
  page.goto(origin+'review.html?asset='+model,wait_until='domcontentloaded')
  page.wait_for_function("document.body.dataset.ready==='1'",timeout=90000)
  meta=page.locator('body').evaluate('o=>({...o.dataset})')
  for style,angle,phase in [('full',.13,0),('head',.18,0),('profile',1.43,0),('back',3.2,0)]+([('walk-1',.7,.18),('walk-2',.7,.61)] if meta['anims'] else []):
   page.evaluate('(s)=>draw(s[0],s[1],s[2],s[0].startsWith("walk"))',[style,angle,phase])
   page.screenshot(path='internal/'+model+'-'+style+'.png')
  blink=page.evaluate('window.blink()'); print('Blink slots',blink);
  if blink:page.screenshot(path='internal/'+model+'-blink.png')
  assert not faults,faults
  print(json.dumps({'model':model,**meta}),flush=True)
  page.close()
 b.close()
