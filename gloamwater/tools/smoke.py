"""Verify the static scene without reaching third-party resources."""
from pathlib import Path
from urllib.parse import urlsplit
import os
from playwright.sync_api import sync_playwright
root=Path('dist').resolve()
origin='https://gloamwater-test.invalid/'
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ['CHROMIUM_EXECUTABLE'],args=['--enable-unsafe-swiftshader'])
 page=browser.new_page(viewport={'width':900,'height':620},has_touch=True)
 errors=[]
 page.on('pageerror',lambda exc:errors.append(str(exc)))
 page.on("console",lambda m:print("CONSOLE:",m.text,flush=True) if m.type=="error" else None)
 def route(r):
  f=(root/(urlsplit(r.request.url).path.lstrip('/') or 'index.html')).resolve()
  if r.request.url.startswith(origin) and f.is_relative_to(root) and f.is_file():r.fulfill(path=f)
  else:r.abort()
 page.route('**/*',route)
 page.add_init_script('''(() => {
  const nativeRAF=requestAnimationFrame.bind(window), now=performance.now.bind(performance);
  let next, manual=0, offset=0;
  Object.defineProperty(performance,'now',{value:()=>now()+offset});
  window.requestAnimationFrame=f=>f.name==='frame'&&manual?(next=f,0):nativeRAF(f);
  window.beginProbe=()=>{manual=1;window.inputProbe=true};
  window.probeReady=()=>!!next;
  window.stepProbe=n=>{for(let i=0;i<n;i++){offset+=50;next(now()+offset)}};
  const gl=WebGL2RenderingContext.prototype;
  for(const name of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){
   const original=gl[name];gl[name]=function(...args){if(!window.inputProbe)return original.apply(this,args);};
  }
 })()''')
 target=os.environ.get('VISUAL_LOOK','sentinel')
 page.goto(origin+('?look=rain' if target=='rain' else ''),wait_until='domcontentloaded')
 page.wait_for_function("document.body.dataset.ready==='true'",timeout=65000)
 assert page.locator('body').get_attribute('data-avatar')==target
 assert page.locator('body').get_attribute('data-grove')=='10'
 assert not errors,errors
 page.wait_for_timeout(700)
 if os.environ.get('VISUAL_SCREENSHOT'):page.screenshot(path=os.environ['VISUAL_SCREENSHOT'],timeout=60000)
 page.evaluate('beginProbe()')
 page.wait_for_function('probeReady()',polling=100,timeout=30000)
 before=float(page.locator('body').get_attribute('data-z'))
 idle_phase=page.locator('body').get_attribute('data-anim')
 page.keyboard.down('KeyW')
 page.evaluate('stepProbe(10)')
 assert float(page.locator('body').get_attribute('data-z'))<before-.24
 assert float(page.locator('body').get_attribute('data-walk'))>.18
 if target=='sentinel': assert page.locator('body').get_attribute('data-anim')!=idle_phase
 page.keyboard.up('KeyW')
 page.evaluate('stepProbe(24)')
 assert float(page.locator('body').get_attribute('data-walk'))<.04
 prior=float(page.locator('body').get_attribute('data-z'))
 pad=page.locator('#pad').bounding_box()
 cdp=page.context.new_cdp_session(page)
 cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':pad['x']+pad['width']/2,'y':pad['y']+13}]})
 page.evaluate('stepProbe(10)')
 assert float(page.locator('body').get_attribute('data-z'))<prior-.20
 cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
 page.evaluate('stepProbe(24)')
 assert float(page.locator('body').get_attribute('data-walk'))<.04
 assert not errors,errors
 print('PASS:',target,'assets loaded; keyboard and touch start and stop walking',flush=True)
 browser.close()
