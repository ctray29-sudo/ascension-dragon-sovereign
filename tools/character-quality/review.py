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
  page.on('pageerror',lambda e:faults.append(str(e)))
  def route(r):
   f=(root/urlsplit(r.request.url).path.lstrip('/')).resolve()
   if r.request.url.startswith(origin) and f.is_relative_to(root) and f.is_file():r.fulfill(path=f)
   else:r.abort()
  page.route('**/*',route)
  page.goto(origin+'review.html?asset='+model,wait_until='domcontentloaded')
  page.wait_for_function("document.body.dataset.ready==='1'",timeout=30000)
  meta=page.locator('body').evaluate('o=>({...o.dataset})')
  for style,angle in [('full',.13),('head',.18),('back',3.2)]+([('walk',.7)] if meta['anims'] else []):
   page.evaluate('(s)=>draw(s[0],s[1],.4,s[0]==="walk")',[style,angle])
   page.screenshot(path='internal/'+model+'-'+style+'.png')
  assert not faults,faults
  print(json.dumps({'model':model,**meta}),flush=True)
  page.close()
 b.close()
