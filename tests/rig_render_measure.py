"""Compare equivalent headless WebGL frames, not physical-device FPS."""
import os,re,sys
from urllib.parse import urlsplit
from pathlib import Path
from playwright.sync_api import sync_playwright
def measure(browser,root,label):
 origin='https://vale-compare.invalid/'
 page=browser.new_page(viewport={'width':1180,'height':820},has_touch=True)
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 def route(r):
  f=(root/urlsplit(r.request.url).path.lstrip('/')).resolve()
  if r.request.url.startswith(origin) and f.is_relative_to(root) and f.is_file():r.fulfill(path=f)
  else:r.abort()
 page.route('**/*',route)
 page.add_init_script("""localStorage.setItem('ascension:vale-chapter:v1',JSON.stringify({version:1,defeated:3,gold:240,ward:1}));
 const raf=requestAnimationFrame.bind(window);window.rigStats=[];
 const gl=WebGL2RenderingContext.prototype;
 let calls=0,triangles=0;
 for(const [name,ci,mi] of [['drawElements',1,-1],['drawArrays',2,-1],['drawElementsInstanced',1,4],['drawArraysInstanced',2,3]]){
  const fn=gl[name];gl[name]=function(...a){calls++;if(a[0]===4)triangles+=a[ci]/3*(mi<0?1:a[mi]);return fn.apply(this,a);};
 }
 window.requestAnimationFrame=f=>raf(t=>{
  if(f.name!=='frame')return f(t);
  calls=triangles=0;f(1000);
  const d=document.querySelector('#view').dataset;
  if(d.character==='dragonbound'&&d.vanguard==='textured'&&d.ranger==='textured'&&d.warden==='textured'){
   window.rigStats.push([calls,Math.round(triangles),d.rigBatches??'0']);
   if(window.rigStats.length>6)window.rigStats.shift();
  }
 });""")
 page.goto(origin+'valley/combat.html',wait_until='domcontentloaded')
 page.wait_for_function('window.rigStats.length>=4',timeout=60000)
 stats=page.evaluate('window.rigStats.slice(-4)')
 assert not errors,errors
 print(label,stats[-1],flush=True)
 assert len({x[0] for x in stats})==1,stats
 page.close();return stats[-1]
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ['CHROMIUM_EXECUTABLE'],args=['--enable-unsafe-swiftshader'])
 a=measure(browser,Path(sys.argv[1]).resolve(),'Live-design baseline');b=measure(browser,Path(sys.argv[2]).resolve(),'Batched rig')
 assert 0<b[0]<a[0] and b[1]==a[1] and a[0]-b[0]>=20,(a,b)
 print(f'PASS: {a[0]-b[0]} fewer calls; same {a[1]} rendered triangles',flush=True)
 browser.close()
