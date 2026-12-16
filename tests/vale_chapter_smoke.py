"""Run from the repo root using Python Playwright and system Chromium."""
import json
import os
import re
from urllib.parse import urlsplit
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = "https://vale-test.invalid/"
KEY = "ascension:vale-chapter:v1"

def route(r):
    path = (ROOT / urlsplit(r.request.url).path.lstrip("/")).resolve()
    if r.request.url.startswith(ORIGIN) and path.parent in (ROOT / "valley", ROOT / "portraits") and path.is_file():
        r.fulfill(path=path)
    else:
        r.abort()

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get("CHROMIUM_EXECUTABLE","/usr/bin/chromium"), args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width":1180,"height":820},has_touch=True)
    page.route("**/*",route)
    errors = []
    page.on("pageerror",lambda exc:errors.append(str(exc)))
    page.add_init_script("""{
      const origNow=Date.now.bind(Date);let advance=0;
      Date.now=()=>origNow()+advance;
      window.advanceBossClock=ms=>{advance+=ms;};
      localStorage.setItem('ascension2','disposable legacy sentinel');
      const render=window.requestAnimationFrame.bind(window);
      let next, clock=0, frames=0, stepping=false;
      const real=WebGL2RenderingContext.prototype;
      for(const name of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){
        const fn=real[name];real[name]=function(...args){if(!stepping)return fn.apply(this,args);};
      }
      window.requestAnimationFrame=f=>{
        if(f.name!=='frame')return render(f);
        if(frames++<2)return render(t=>{clock=t;f(t);});
        next=f;
      };
      window.steppingReady=()=>!!next;
      window.drawStep=()=>{stepping=false;next(clock+=80);};
      window.step=n=>{stepping=true;for(let i=0;i<n;i++)next(clock+=80);stepping=false;};
    }""")
    def load():
        page.goto(ORIGIN+"valley/combat.html",wait_until="domcontentloaded")
        page.wait_for_function("window.steppingReady()",timeout=60000)
        assert not errors,errors
        if os.environ.get("VALE_PERFORMANCE"):
            quality = page.get_by_role("button",name="Performance",exact=True)
            quality.click()
            assert quality.get_attribute("aria-pressed")=="true"
            page.evaluate("drawStep()")
    def step(n): page.evaluate("n=>step(n)",n)
    def click(id): page.locator("#"+id).dispatch_event("click")
    def move(code,n):
        page.keyboard.down(code)
        step(n)
        page.keyboard.up(code)
    load()
    page.wait_for_function("document.querySelector('#view').dataset.character==='dragonbound' && document.querySelector('#view').dataset.vanguard==='textured' && document.querySelector('#view').dataset.ranger==='textured' && document.querySelector('#view').dataset.warden==='textured'",timeout=20000)
    assert int(page.locator("#view").get_attribute("data-rig-batches"))>=20
    if os.environ.get("VALE_SCREENSHOT"):
        page.mouse.move(1070,460)
        page.mouse.down()
        page.mouse.move(440,460,steps=8)
        page.mouse.up()
        page.evaluate("drawStep()")
        page.screenshot(path=os.environ["VALE_SCREENSHOT"])
        click("reset"); step(1)
    assert "Ash Wyrmling" in page.inner_text("#goal")
    # The wardrobe uses tap-sized controls and edits the 3D party inside Emberwatch.
    primary=page.get_by_role("button",name="Party style",exact=True)
    box=primary.bounding_box()
    assert box and primary.is_enabled()
    page.touchscreen.tap(box["x"]+box["width"]/2,box["y"]+box["height"]/2)
    wardrobe=page.get_by_role("dialog",name="Party style")
    assert wardrobe.is_visible()
    assert page.locator("#view").get_attribute("data-dragonbound-kit")=="duelist"
    wardrobe.get_by_role("button",name="Face close-up").click()
    assert wardrobe.get_by_role("button",name="Full body").get_attribute("aria-pressed")=="true"
    if os.environ.get("DRAGONBOUND_SCREENSHOT"):
        page.evaluate("drawStep()")
        page.screenshot(path=os.environ["DRAGONBOUND_SCREENSHOT"])
    wardrobe.get_by_role("button",name="Full body").click()
    if os.environ.get("WARDEN_SCREENSHOT"):
        wardrobe.get_by_label("Party member").select_option("3")
        page.evaluate("drawStep()")
        page.screenshot(path=os.environ["WARDEN_SCREENSHOT"])
    if os.environ.get("PARTY_KIT_SCREENSHOT_DIR"):
        for index,role in [(1,"vanguard"),(2,"ranger")]:
            wardrobe.get_by_label("Party member").select_option(str(index))
            page.evaluate("drawStep()")
            page.screenshot(path=os.path.join(os.environ["PARTY_KIT_SCREENSHOT_DIR"],role+"-field-kit.png"))
    for i,face in enumerate(["male","female","male","male"]):
        wardrobe.get_by_label("Party member").select_option(str(i))
        wardrobe.get_by_label("Face model").select_option(face)
        wardrobe.get_by_label("Armor dye").select_option(["ember","moon","forest","moon"][i])
    wardrobe.get_by_label("Body frame").select_option("tall")
    wardrobe.get_by_label("Face shape").select_option("angular")
    wardrobe.get_by_label("Hair color").select_option("silver")
    wardrobe.get_by_role("button",name="Front view").click()
    assert wardrobe.get_by_role("button",name="Three-quarter view").is_visible()
    if os.environ.get("VALE_STYLE_SCREENSHOT"):
        page.evaluate("drawStep()")
        page.screenshot(path=os.environ["VALE_STYLE_SCREENSHOT"])
    wardrobe.get_by_role("button",name="Done").click()
    page.reload()
    page.wait_for_function("window.steppingReady()",timeout=60000)
    page.wait_for_function("""()=>['character','vanguard','ranger','warden'].every(
        (k,i)=>document.querySelector('#view').dataset[k+'Face']===['male','female','male','male'][i] &&
            document.querySelector('#view').dataset[k]=== (i?'textured':'dragonbound'))""",timeout=20000)
    saved_style=page.evaluate("JSON.parse(localStorage.getItem('ascension:vale-party:v1'))")
    assert saved_style["members"][3]["frame"]=="tall" and saved_style["members"][3]["hair"]=="silver"
    assert saved_style["members"][2]["dye"]=="forest"
    assert page.evaluate("key=>localStorage.getItem(key)",KEY) is None
    primary.click()
    wardrobe.get_by_label("Party member").select_option("3")
    wardrobe.get_by_role("button",name="Reset member").click()
    assert wardrobe.get_by_label("Face model").input_value()=="female"
    assert wardrobe.get_by_label("Body frame").input_value()=="standard"
    wardrobe.get_by_role("button",name="Done").click()

    assert page.locator("#forge").is_disabled()
    assert page.locator("#attune").is_hidden()
    # Real touch events, not synthetic click dispatch, on the visible controls.
    for name,expected in [("Strike","Practice swing"),("Assault","30 Bond"),
                          ("Dragon form","enter a boss fight"),("Dodge","Dodge!")]:
        b=page.get_by_role("button",name=name,exact=True).bounding_box()
        assert b,name
        page.touchscreen.tap(b["x"]+b["width"]/2,b["y"]+b["height"]/2)
        assert expected in page.inner_text("#action-note"),name
    step(1); assert page.locator("#view").get_attribute("data-motion")=="roll"
    step(7); assert page.locator("#view").get_attribute("data-motion")!="roll"
    click("reset"); step(1)
    move("w",20)
    def enemy_hp(): return int(re.search(r"(\d+) HP",page.inner_text("#battle")).group(1))
    assert primary.is_disabled()
    previous=enemy_hp()
    click("attack"); step(1)
    assert enemy_hp()<previous
    # In Manual, release input and confirm three independent combat animations.
    actions=page.evaluate("""()=>{let samples=[];for(let i=0;i<44;i++){step(1);samples.push(document.querySelector('#pawns').textContent);}return samples;}""")
    assert any("Vanguard: Slash" in x for x in actions),actions[-1]
    assert any("Ranger: Loose arrow" in x for x in actions),actions[-1]
    assert any("Warden: Cast heal" in x for x in actions),actions[-1]
    click("auto"); assert page.inner_text("#auto")=="Assist"
    click("auto"); assert page.inner_text("#auto")=="Auto"
    for _ in range(40):
        if "Dragonfire incoming" in page.inner_text("#battle"):
            break
        step(1)
    assert "Dragonfire incoming" in page.inner_text("#battle")
    held_range=page.inner_text("#goal")
    step(6)
    assert page.inner_text("#goal")==held_range, "Auto pushed the hero away during dragonfire"
    step(420)
    assert "Cinder Drake" in page.inner_text("#goal"),page.inner_text("#battle")
    assert "55 gold" in page.inner_text("#gear")
    click("reset"); step(1); assert page.locator("#forge").is_enabled()
    click("forge"); step(1); assert "5 gold · Ward 1" in page.inner_text("#gear")
    assert page.evaluate("localStorage.getItem('ascension2')")=="disposable legacy sentinel"
    saved=json.loads(page.evaluate("key=>localStorage.getItem(key)",KEY))
    assert (saved["defeated"],saved["ward"])==(1,1)
    page.reload()
    page.wait_for_function("window.steppingReady()",timeout=60000)
    assert "Cinder Drake" in page.inner_text("#goal")
    assert "5 gold · Ward 1" in page.inner_text("#gear")
    click("auto"); click("auto")
    move("w",49); move("a",13); step(460)
    assert "Vhalar" in page.inner_text("#goal"),page.inner_text("#battle")
    move("w",27); move("d",7); step(620)
    assert "Ashfang" in page.inner_text("#goal"),page.inner_text("#battle")
    assert "Embercrest" in page.inner_text("#gear")
    assert page.evaluate("key=>JSON.parse(localStorage.getItem(key)).defeated",KEY)==3
    # Start from the exact save version and completed state already used by players.
    page.reload()
    page.wait_for_function("window.steppingReady()",timeout=60000)
    assert "Fight 4/5" in page.inner_text("#goal") and "Ashfang" in page.inner_text("#goal")
    assert "Ashfang is behind the gate" in page.inner_text("#route")
    assert page.locator("#boss-marker").text_content()=="◆ Ashfang"
    assert "Ward 1" in page.inner_text("#gear")
    assert page.locator("#view").get_attribute("data-boss-design")=="blackglass"
    # Same Ashfang fight, two genuinely different outcomes from legal input.
    move("w",96)
    assert "Blackglass Crucible" in page.inner_text("#region-name")
    if os.environ.get("ASHFANG_SCREENSHOT"):
        page.evaluate("drawStep()")
        page.screenshot(path=os.environ["ASHFANG_SCREENSHOT"])
    click("attack"); step(9)
    click("attack"); step(9)
    assert "Assault for Guardbreak" in page.inner_text("#combo-guide"),page.inner_text("#battle")
    assert "Dragonfire incoming" in page.inner_text("#battle"),page.inner_text("#battle")
    click("skill"); step(1)
    assert "Dragonfire interrupted" in page.inner_text("#action-note")
    assert page.locator("#view").get_attribute("data-combo-effect")=="guardbreak"
    assert "Dragonfire incoming" not in page.inner_text("#battle")
    followups = []
    for _ in range(18):
        followups.append(page.inner_text("#pawns"))
        step(1)
    assert any("Ranger: Piercing Arrow" in line for line in followups),followups[-1]
    click("attack"); step(9)
    click("skill"); step(18)
    assert "Strike for Flame Arc" in page.inner_text("#combo-guide"),page.inner_text("#battle")
    click("attack"); step(1)
    assert "Flame Arc" in page.inner_text("#action-note")
    assert page.locator("#view").get_attribute("data-combo-effect")=="flamearc"
    if os.environ.get("VALE_COMBO_SCREENSHOT"):
        page.evaluate("drawStep()")
        page.screenshot(path=os.environ["VALE_COMBO_SCREENSHOT"])
    step(9)
    assert page.locator("#view").get_attribute("data-combo-effect")=="none"
    click("reset"); step(1)
    move("w",96)
    # Hold still in Manual: block a blast, then let the Warden use its crisis heal.
    skills=page.evaluate("""()=>{let samples=[];for(let i=0;i<105;i++){
        step(1);
        samples.push([document.querySelector('#pawns').textContent,
                      document.querySelector('#party').textContent,
                      document.querySelector('#action-note').textContent,
                      document.querySelector('#view').dataset.wardenEffect]);
    }return samples;}""")
    assert any("Vanguard: Intercept" in skills and "shielded you" in note and "Party HP 80" in hp
               for skills, hp, note, _ in skills),skills[-1]
    assert any("Warden: Sanctuary" in actions and fx=="sanctuary" for actions, _, _, fx in skills),skills[-1]
    click("reset"); step(1)

    click("auto"); click("auto")
    move("w",96); move("a",15)
    found=page.evaluate("""()=>{for(let i=0;i<450;i++){
      step(1);
      if(document.querySelector('#battle').textContent.includes('GLASSFIRE SWEEP'))return true;
    } return false;}""")
    assert found,page.inner_text("#battle")
    click("auto"); assert page.inner_text("#auto")=="Manual"
    step(11)
    tap=page.get_by_role("button",name="Dodge",exact=True).bounding_box()
    page.touchscreen.tap(tap["x"]+tap["width"]/2,tap["y"]+tap["height"]/2)
    step(6)
    assert any(x in page.inner_text("#action-note") for x in
               ["Glassfire Sweep · Dodged","Glassfire Sweep · Escaped the lane"]),page.inner_text("#action-note")
    click("auto"); click("auto")
    sweep_test=page.evaluate("""()=>{let auto=false,pawn=false;for(let i=0;i<750;i++){
      step(1);
      const note=document.querySelector('#action-note').textContent;
      const actions=document.querySelector('#pawns').textContent;
      auto ||= note.includes('Glassfire Sweep interrupted') ||
              (note.includes('Glassfire Sweep · Dodged') && document.querySelector('#view').dataset.motion==='dodge');
      pawn ||= actions.includes('Clear Glassfire');
      if(document.querySelector('#goal').textContent.includes('Nightshear'))break;
    }return [auto,pawn];}""")
    assert sweep_test==[True,True],sweep_test
    assert "Nightshear" in page.inner_text("#goal"),page.inner_text("#battle")
    click("reset"); step(1)
    move("s",19); move("a",6); step(850)
    assert "Route complete" in page.inner_text("#goal"),page.inner_text("#battle")
    assert "Hollow Crown" in page.inner_text("#gear")
    assert page.locator("#attune").is_disabled()
    assert page.locator("#view").get_attribute("data-boss-design")=="none"
    assert page.locator("#boss-marker").is_hidden()
    assert page.evaluate("key=>JSON.parse(localStorage.getItem(key)).defeated",KEY)==5
    assert "Nightshear returns in" in page.inner_text("#respawn")
    prior=page.evaluate("key=>JSON.parse(localStorage.getItem(key))",KEY)
    click("reset"); step(1)
    button=page.get_by_role("button",name="Rematch",exact=True)
    def tap_rematch():
        box=button.bounding_box()
        assert box
        page.touchscreen.tap(box["x"]+box["width"]/2,box["y"]+box["height"]/2)
    tap_rematch()
    assert "Next rematch in" in page.inner_text("#action-note")
    page.evaluate("advanceBossClock(60001)")
    step(4)
    assert "Tap Rematch" in page.inner_text("#goal")
    tap_rematch(); step(2)
    assert "Rematch · Nightshear" in page.inner_text("#goal")
    step(850)
    following=page.evaluate("key=>JSON.parse(localStorage.getItem(key))",KEY)
    assert following["defeated"]==5 and following["gold"]==prior["gold"]
    assert following["defeatedAt"][4]>prior["defeatedAt"][4]
    click("reset"); step(1)
    attune=page.get_by_role("button",name="Attune Glassheart")
    box=attune.bounding_box()
    assert box and attune.is_enabled()
    page.touchscreen.tap(box["x"]+box["width"]/2,box["y"]+box["height"]/2)
    step(1)
    assert "Ember Edge" in page.inner_text("#relic-info")
    click("attune"); step(1)
    assert "Kin Ward" in page.inner_text("#relic-info")
    page.reload()
    page.wait_for_function("window.steppingReady()",timeout=60000)
    assert "Kin Ward" in page.inner_text("#relic-info")
    kept=page.evaluate("key=>JSON.parse(localStorage.getItem(key))",KEY)
    assert kept["attunement"]=="ward" and kept["gold"]==prior["gold"] and kept["defeated"]==5
    assert page.evaluate("localStorage.getItem('ascension2')")=="disposable legacy sentinel"
    page.set_viewport_size({"width":844,"height":390})
    assert page.get_by_role("button",name="Dodge").is_visible()
    primary.click()
    bounds=wardrobe.bounding_box()
    assert bounds and bounds["y"]>=0 and bounds["y"]+bounds["height"]<=390
    assert wardrobe.get_by_label("Body frame").is_visible()
    wardrobe.get_by_role("button",name="Done").click()
    page.get_by_role("button",name="Dodge").wait_for(state="visible",timeout=3000)
    assert not errors,errors
    fallback=browser.new_page(viewport={"width":844,"height":390})
    fallback.route("**/portraits/**",lambda r:r.abort())
    fallback.route("**/*",lambda r:r.abort() if "/portraits/" in r.request.url else route(r))
    fallback.goto(ORIGIN+"valley/combat.html",wait_until="domcontentloaded")
    fallback.wait_for_function("document.querySelector('#view').dataset.character==='fallback' && document.querySelector('#goal').textContent.includes('Ash Wyrmling')",timeout=20000)
    print("All four portrait assets loaded successfully; blocking them kept the Vale playable.")
    print("Vale chapter Chromium smoke passed: five encounters, rewards, forge, reload, responsive controls and legacy isolation.")
    browser.close()
