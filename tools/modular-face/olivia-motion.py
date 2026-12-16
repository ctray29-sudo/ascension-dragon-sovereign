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
  page.goto(origin+'olivia-motion.html',wait_until='domcontentloaded')
  page.wait_for_function("document.body.dataset.ready==='1'",timeout=90000)
  grid=[('idle',[.11,0,0,0,'full',1]),('walk-a',[.12,0,0,0,'full']),('walk-b',[.62,0,0,0,'full']),
        ('turn-front',[.16,0,0,.12,'close']),('turn-mid',[.44,.56,.90,.21,'close']),
        ('turn-end',[.72,1.27,0,.12,'close']),('blend',[.22,.3,.2,.12,'full',.50])]
  meta=page.evaluate('inspectMotion()')
  assert meta['webgl2'] and min(meta['poseA'])>.05,meta
  for name,pose in grid:
   r=page.evaluate('a=>pose(...a)',pose)
   if name=='turn-mid':assert len(r['blink'])==8 and all(x==.90 for x in r['blink']),r
   page.screenshot(path=f'olivia-motion/{name}.png',timeout=60000)
  if '--strip' in sys.argv:
   for k in range(20):
    t=k/19
    page.evaluate('a=>pose(...a)',[t,1.1*t,max(0,1-abs(t-.55)*15)*.95,.15,'close',0])
    page.screenshot(path=f'olivia-motion/anim-{k:02}.png',timeout=60000)
  assert not faults,faults
  print(meta,flush=True)
  page.close()
 b.close()
