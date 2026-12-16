from pathlib import Path
from urllib.parse import urlsplit
import math,os,sys
from playwright.sync_api import sync_playwright
root=Path.cwd(); origin='https://ascension-cinematic.qa/'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ['CHROMIUM_EXECUTABLE'],args=['--enable-unsafe-swiftshader'])
 def make(touch=False,small=False):
  page=b.new_page(viewport={'width':720 if small else 1365,'height':480 if small else 768},has_touch=touch)
  faults=[]
  page.on('pageerror',lambda e:(faults.append(str(e)),print(e,flush=True)))
  page.on('console',lambda m:(faults.append(m.text),print(m.text,flush=True)) if m.type=='error' else None)
  def route(r):
   f=(root/urlsplit(r.request.url).path.lstrip('/')).resolve()
   if r.request.url.startswith(origin) and f.is_relative_to(root) and f.is_file():r.fulfill(path=f)
   else:r.abort()
  page.route('**/*',route);return page,faults
 if '--inputs-only' not in sys.argv:
  for mode in ('lean',):
   pg,err=make();pg.goto(origin+'index.html?still'+('&full' if mode=='full' else ''),wait_until='domcontentloaded');pg.wait_for_function("document.body.dataset.ready==='true'",timeout=70000)
   poses={}
   for kind in ('portrait','attire','blink','stride','rear'):
    state=pg.evaluate('kind=>sceneShot(kind)',kind);assert state['modules']==6 and state['lead']['blinkNodes']==2 and state['lead']['animatedFabric']==2 and state['triangles']>100000 and state['webgl2'],state
    poses[kind]=state['poseMetrics'];pg.screenshot(path=f'captures/{mode}-{kind}.png',timeout=60000);print(mode,kind,state,flush=True)
   m=poses['stride'];idle=poses['attire']
   assert m['cape']['root']<1e-7 and m['tabard']['root']<1e-7 and m['cape']['tip']>idle['cape']['tip']+.01 and m['tabard']['tip']>.01,m
   assert max(math.dist(x,y) for x,y in zip(m['feet'],idle['feet']))>.10,(m,idle)
   assert not err,err;pg.close()
 if '--stills-only' not in sys.argv:
  for mode in ('keyboard','touch'):
   pg,err=make(mode=='touch',True);pg.goto(origin+'index.html?gatecheck',wait_until='domcontentloaded')
   pg.wait_for_function("document.body.dataset.z!==undefined",timeout=70000)
   print(mode,'loaded',flush=True)
   getz=lambda:float(pg.evaluate("document.body.dataset.z"))
   z=getz()
   if mode=='keyboard':pg.keyboard.down('KeyW')
   else:
    cdp=pg.context.new_cdp_session(pg);box=pg.locator('#pad').bounding_box();x=box['x']+box['width']*.5;y=box['y']+box['height']*.5
    def touch(kind,points):cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':points})
    touch('touchStart',[{'x':x,'y':y}]);touch('touchMove',[{'x':x,'y':y-34}])
   pg.wait_for_function('(z)=>+document.body.dataset.z<z-.85',arg=z,timeout=65000)
   if mode=='keyboard':pg.keyboard.up('KeyW')
   else:touch('touchEnd',[])
   print(mode,z,getz(),flush=True);assert not err,err;pg.close()
 b.close()
