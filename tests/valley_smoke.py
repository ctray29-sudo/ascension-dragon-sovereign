"""Run from repo root with Python Playwright and Chromium. Local routes only."""
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1] / 'valley'
origin = 'https://valley.invalid/'
def route(req):
    url = req.request.url
    path = (root / url[len(origin):]).resolve()
    if url.startswith(origin) and path.parent == root and path.is_file():
        req.fulfill(path=path)
    else:
        req.abort()

with sync_playwright() as w:
    browser = w.chromium.launch(executable_path='/usr/bin/chromium')
    page = browser.new_page(viewport={'width':1180,'height':820},has_touch=True)
    page.route('**/*',route)
    errors=[]
    page.on('pageerror',lambda err:(errors.append(str(err)),print(str(err)[:300],flush=True)))
    page.on('console',lambda msg:print(msg.text[:300],flush=True) if msg.type=='error' else None)
    # Six real frames for visual checks, then synthetic steps for deterministic controls.
    page.add_init_script("""{
      const raf=window.requestAnimationFrame.bind(window)
      let next, clock=0, frames=0
      window.requestAnimationFrame=f=>{
        if(f.name!=='frame')return raf(f)
        if(frames++<6)return raf(t=>{clock=t;f(t)})
        next=f
      }
      window.ready=()=>!!next
      window.step=n=>{for(let i=0;i<n;i++) next(clock+=800)}
    }""")
    page.goto(origin+'index.html',wait_until='domcontentloaded')

    page.wait_for_function("ready()",timeout=60000)
    if 'FPS' not in page.inner_text('#fps'):
        page.evaluate('step(2)')
        print('Synthetic timing only')
    page.locator('#stats').dispatch_event('click')
    print(browser.version,page.inner_text('#metrics'),flush=True)
    page.screenshot(path='/tmp/valley-final.png')
    page.locator('#stats').dispatch_event('click')
    page.screenshot(path='/tmp/valley-preview.png')
    page.locator('#stats').dispatch_event('click')
    initial=page.inner_text('#goal')
    session=page.context.new_cdp_session(page)
    def touch(kind,points):
        session.send('Input.dispatchTouchEvent',dict(type='touch'+kind,touchPoints=[
            dict(x=x,y=y,id=i+1) for i,(x,y) in enumerate(points)]))
    pad=page.locator('#pad').bounding_box()
    pos=(pad['x']+pad['width']/2,pad['y']+9)
    touch('Start',[pos])
    touch('Start',[pos,(810,441)])
    touch('Move',[pos,(720,488)])
    page.wait_for_timeout(150)
    page.evaluate('step(3)')
    assert page.inner_text('#goal')!=initial
    assert 'View 26° / 18°' in page.inner_text('#metrics'),page.inner_text('#metrics')
    touch('End',[])
    print('Travel',initial,page.inner_text('#goal'),flush=True)
    page.locator('#reset').dispatch_event('click')
    for name in ['Performance','Cinematic','Balanced']:
        button=page.get_by_role('button',name=name)
        button.dispatch_event('click')
        assert button.get_attribute('aria-pressed')=='true'
        width=page.evaluate("document.querySelector('canvas').width")
        assert width==(920 if name=='Performance' else 1180)
        page.evaluate('step(1)')
        print(name,width,flush=True)
    page.set_viewport_size({'width':844,'height':390})
    page.wait_for_function("document.querySelector('canvas').width<=844")
    assert page.evaluate("localStorage.length===0")
    assert not errors,errors
    page.add_init_script("HTMLCanvasElement.prototype.getContext=()=>null")
    page.reload()
    page.wait_for_function("document.getElementById('notice').textContent.includes('WebGL2')")
    print('WebGL2 fallback visible')
    browser.close()
