from pathlib import Path
from urllib.parse import urlsplit
import os,sys
from playwright.sync_api import sync_playwright
root=Path.cwd();origin='https://private-hair-fit.invalid/'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ['CHROMIUM_EXECUTABLE'],args=['--enable-unsafe-swiftshader'])
 for mode in ['olivia']:
  page=b.new_page(viewport={'width':800,'height':880})
  faults=[]
  page.on('console',lambda m:faults.append(m.text) if m.type=='error' else None)
  page.on('pageerror',lambda e:(faults.append(str(e)),print('PAGE',e,flush=True)))
  def route(r):
   f=(root/urlsplit(r.request.url).path.lstrip('/')).resolve()
   if r.request.url.startswith(origin) and f.is_relative_to(root) and f.is_file():r.fulfill(path=f)
   else:r.abort()
  page.route('**/*',route)
  page.goto(origin+'olivia-hair-tips.html',wait_until='domcontentloaded')
  page.wait_for_function("document.body.dataset.ready==='1'",timeout=90000)
  meta=page.evaluate('inspectTips()')
  assert meta['webgl2'] and meta['kept']>10 and meta['tips']>10 and meta['rootsDelta']<1e-7 and .015<meta['tipsDelta']<.05,meta
  assert meta['blink']==[.9]*8,meta
  for k in range(16 if '--strip' in sys.argv else 4):
   sparse=[.34,.52,.65,.92]
   t=k/15 if '--strip' in sys.argv else sparse[k]
   for variant in ['control','flex']:
    page.evaluate('([t,on])=>pose(.38+t*.36,1.08*t,Math.max(0,1-Math.abs(t-.52)*12)*.85,.14, "close",0,on?sway(t):0)',[t,variant=='flex'])
    page.screenshot(path=f'olivia-hair-tips/{variant}-{k:02}.png',timeout=60000)
  for variant in ['control','flex']:
   page.evaluate('on=>pose(.55,.58,.25,.14,"rear",0,on?sway(.46):0)',variant=='flex')
   page.screenshot(path=f'olivia-hair-tips/{variant}-rear.png',timeout=60000)
  assert not faults,faults
  print(meta,flush=True)
  page.close()
 b.close()
