from pathlib import Path
from urllib.parse import urlsplit
import os
from playwright.sync_api import sync_playwright
root=Path.cwd();origin='https://private-head-review.invalid/'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ['CHROMIUM_EXECUTABLE'],args=['--enable-unsafe-swiftshader'])
 for model in ('antonia','reom','vitruvian'):
  page=b.new_page(viewport={'width':720,'height':820})
  faults=[]
  page.on('pageerror',lambda e:faults.append(str(e)))
  def route(r):
   f=(root/urlsplit(r.request.url).path.lstrip('/')).resolve()
   if r.request.url.startswith(origin) and f.is_relative_to(root) and f.is_file():r.fulfill(path=f)
   else:r.abort()
  page.route('**/*',route)
  page.goto(origin+'review.html?head='+model,wait_until='domcontentloaded')
  page.wait_for_function("document.body.dataset.ready==='1'",timeout=30000)
  for name,a in [('front',0),('quarter',.70),('profile',1.49)]:
   page.evaluate("a=>draw(a)",a);page.screenshot(path='internal/'+model+'-'+name+'.png')
  if model=='vitruvian':
   assert page.evaluate("probeMorph('Eyes_Closed_Max',.85)")>0
   page.screenshot(path='internal/vitruvian-blink-probe.png')
  assert not faults,faults
  print(model,'rendered through WebGL at three angles',flush=True)
  page.close()
 b.close()
