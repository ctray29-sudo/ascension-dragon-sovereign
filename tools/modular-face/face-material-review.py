from pathlib import Path
from urllib.parse import urlsplit
import os,sys
from playwright.sync_api import sync_playwright
root=Path.cwd();origin='https://private-hair-fit.invalid/'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ['CHROMIUM_EXECUTABLE'],args=['--enable-unsafe-swiftshader'])
 for mode in (sys.argv[1:] or ('A','B','C','D')):
  page=b.new_page(viewport={'width':800,'height':880})
  faults=[]
  page.on('console',lambda m:faults.append(m.text) if m.type=='error' else None)
  page.on('pageerror',lambda e:faults.append(str(e)))
  def route(r):
   f=(root/urlsplit(r.request.url).path.lstrip('/')).resolve()
   if r.request.url.startswith(origin) and f.is_relative_to(root) and f.is_file():r.fulfill(path=f)
   else:r.abort()
  page.route('**/*',route)
  page.goto(origin+'face-material-review.html?head=vitruvian&variant='+mode,wait_until='domcontentloaded')
  page.wait_for_function("document.body.dataset.ready==='1'",timeout=90000)
  for name,angle in [('front',0),('profile',1.49),('three-quarter',.65)]:
   page.evaluate('a=>draw(a)',angle);page.screenshot(path=f'face-material-review/{mode}-{name}.png',timeout=60000)
  n=page.evaluate("probeMorph('Eyes_Closed_Max',1)")
  page.screenshot(path=f'face-material-review/{mode}-blink.png',timeout=60000)
  assert not faults,faults
  assert n==2,n
  meta=page.evaluate('realMetrics()')
  assert meta['webgl2'],meta
  assert meta['environment']==(mode in ('C','D')),meta
  assert meta['materials']['VitSkin']['mapped']==(mode!='A'),meta
  eye=[v for name,v in meta['materials'].items() if 'VitIris' in name or 'VitSclera' in name]
  assert eye and all(v['type']==('MeshPhysicalMaterial' if mode=='D' else 'MeshStandardMaterial') for v in eye),meta
  print(mode,n,meta,flush=True)
  page.close()
 b.close()
