"""Run with Python Playwright, system Chromium and a local pinned Phaser file as argv[1]."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
cdn = 'https://cdnjs.cloudflare.com/ajax/libs/phaser/3.90.0/phaser.min.js'
origin = 'https://lab.invalid/'
def serve(route):
    url = route.request.url
    if url == cdn:
        return route.fulfill(path=sys.argv[1], headers={'Access-Control-Allow-Origin':'*'})
    if url.startswith(origin):
        file = (root / url[len(origin):]).resolve()
        if file.is_relative_to(root) and file.is_file():
            return route.fulfill(path=file)
    route.abort()

with sync_playwright() as w:
    browser = w.chromium.launch(executable_path='/usr/bin/chromium')
    page = browser.new_page(viewport={'width':1180,'height':820},has_touch=True)
    errors = []
    page.on('pageerror',lambda err: errors.append(str(err)))
    page.route('**/*',serve)
    page.goto(origin+'phaser-lab.html')
    page.evaluate("""() => {
      localStorage.ascension2='sentinel'
      localStorage['ascension-phaser-lab']=JSON.stringify({auto:false})
    }""")
    page.reload()
    page.wait_for_function("!!document.querySelector('#attack').onclick",timeout=10000)
    for button in ['gear','summon','wrath']:
        page.tap('#'+button)
    page.wait_for_function("state.wave===2",timeout=6000)
    page.reload()
    assert page.evaluate("state.gear===1 && state.gems===890 && state.wave===2 && localStorage.ascension2==='sentinel'")
    page.set_viewport_size({'width':844,'height':390})
    assert page.locator('#attack').bounding_box()['height']>=44
    page.emulate_media(reduced_motion='reduce')
    page.route(origin+'assets/**',lambda r:r.abort())
    for raw in ['{"version":99,"gold":654}', '{invalid']:
        page.evaluate("raw => localStorage.setItem('ascension-phaser-lab',raw)",raw)
        page.reload()
        page.wait_for_function("!!document.querySelector('#attack').onclick",timeout=15000)
        assert 'temporary' in page.inner_text('#save')
        page.tap('#gear')
        assert page.evaluate("state.gear===1 && localStorage.ascension2==='sentinel'")
        assert page.evaluate("localStorage['ascension-phaser-lab']")==raw
    # Simulate quota exhaustion after a successful read of a known save.
    page.evaluate("localStorage['ascension-phaser-lab']=JSON.stringify({auto:false})")
    page.add_init_script("""if (location.pathname.endsWith('phaser-lab.html')) Storage.prototype.setItem = () => {
      throw new DOMException('Full', 'QuotaExceededError')
    }""")
    page.reload()
    page.wait_for_function("!!document.querySelector('#attack').onclick",timeout=15000)
    page.tap('#attack')
    page.wait_for_function("state.wave===2",timeout=6000)
    assert 'temporary' in page.inner_text('#save')
    assert page.evaluate("localStorage.ascension2==='sentinel'")
    page.route(cdn,lambda r:r.abort())
    page.reload()
    assert 'unavailable' in page.inner_text('#status')
    assert page.is_disabled('#attack')
    page.goto(origin+'nova/index.html')
    page.fill('#q','scout GitHub skills\ninstall a plugin\ncareer\ncode')
    page.tap('#go')
    page.wait_for_selector('article',timeout=12000)
    assert '3 planned · 1 held · 0 failed' in page.inner_text('#summary')
    assert 'scout' in page.inner_text('#out')
    assert 'History unavailable' not in page.inner_text('#memory')
    assert 'scout GitHub skills' not in page.evaluate('JSON.stringify(localStorage)')
    page.evaluate("""() => {
        window.Worker=class {constructor(){throw Error('Unavailable')}}
        Storage.prototype.setItem=()=>{throw new DOMException('Full','QuotaExceededError')}
    }""")
    page.fill('#q','career')
    page.tap('#go')
    page.wait_for_function("document.querySelector('#summary').textContent.includes('1 failed')",timeout=5000)
    assert page.is_enabled('#go')
    assert 'History unavailable' in page.inner_text('#memory')
    assert '0 external actions' in page.inner_text('#summary')
    assert not errors, errors
    print('Touch, save protection, quota, asset, engine and worker checks passed',browser.version)
    browser.close()
