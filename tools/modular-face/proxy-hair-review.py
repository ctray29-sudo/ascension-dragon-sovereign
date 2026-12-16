from pathlib import Path
from urllib.parse import urlsplit
import os,sys
from playwright.sync_api import sync_playwright
root=Path.cwd();origin='https://private-hair-fit.invalid/'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ['CHROMIUM_EXECUTABLE'],args=['--enable-unsafe-swiftshader'])
 for mode in (sys.argv[1:] or ('braid01','long01','ponytail01')):
  page=b.new_page(viewport={'width':800,'height':880})
  faults=[]
  page.on('pageerror',lambda e:faults.append(str(e)))
  def route(r):
   f=(root/urlsplit(r.request.url).path.lstrip('/')).resolve()
   if r.request.url.startswith(origin) and f.is_relative_to(root) and f.is_file():r.fulfill(path=f)
   else:r.abort()
  page.route('**/*',route)
  page.goto(origin+'proxy-hair-review.html?hair='+mode,wait_until='domcontentloaded')
  page.wait_for_function("document.body.dataset.ready==='1'",timeout=90000)
  for name,pose in [('front',[0,0,0]),('profile',[1.49,0,0]),('blink-turn',[0,.63,.91])]:
   page.evaluate('a=>draw(...a)',pose);page.screenshot(path=f'proxy-hair-review/{mode}-{name}.png',timeout=60000)
  assert not faults,faults
  meta=page.evaluate('hairInfo()')
  assert (meta['triangles']>0 and meta['blinkNodes']==2 and 'head' in meta['originalSkeleton']),meta
  assert len(meta['originalSkeleton'])==53,meta
  print(mode,meta['triangles'],len(meta['originalSkeleton']),'source body joints',flush=True)
  page.close()
 b.close()
