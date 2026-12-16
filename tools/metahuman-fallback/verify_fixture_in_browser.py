"""Read and play the fixture GLB using the existing project's Three.js."""
import argparse,os
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser()
p.add_argument("fixture",type=Path)
p.add_argument("vendor",type=Path,help="Path to the existing Gloamwater dist/")
p.add_argument("--chromium",default=os.environ.get("CHROMIUM_EXECUTABLE"))
a=p.parse_args()
origin="https://character-fixture.invalid/"
html="""<!doctype html><title>Character export smoke</title><script type="module">
import * as T from './three.js';
import {GLTFLoader} from './loaders/GLTFLoader.js';
const gl=await new GLTFLoader().loadAsync('./fixture.glb');
const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.05,20);
camera.position.set(0,1,4);camera.lookAt(0,1,0);scene.add(gl.scene,new T.AmbientLight(0xffffff,1.5));
const renderer=new T.WebGLRenderer();renderer.setSize(240,240);
document.body.append(renderer.domElement);renderer.render(scene,camera);
const mix=new T.AnimationMixer(gl.scene);
const h=gl.scene.getObjectByName('Head');const mesh=gl.scene.getObjectByProperty('isSkinnedMesh',true);
for(const name of ['Idle','Walk','Turn','Face']){
  const clip=T.AnimationClip.findByName(gl.animations,name);if(!clip)throw Error('Missing '+name);
  const act=mix.clipAction(clip).play();mix.setTime(0);
  const read=()=>name==='Face'?mesh.morphTargetInfluences[0]:h.quaternion.y;
  const start=read();mix.setTime(.36);const end=read();
  if(Math.abs(end-start)<.005)throw Error(name+' did not change pose');
  renderer.render(scene,camera);act.stop();
}
document.body.dataset.pass='true';
</script>"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=a.chromium,args=['--enable-unsafe-swiftshader'])
    page=b.new_page(viewport={'width':360,'height':350})
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    def route(r):
        path=urlsplit(r.request.url).path.lstrip('/')
        if not r.request.url.startswith(origin):return r.abort()
        if path=="":return r.fulfill(body=html,content_type="text/html")
        if path=="fixture.glb":return r.fulfill(path=a.fixture.resolve())
        if path in {"three.js","loaders/GLTFLoader.js","utils/BufferGeometryUtils.js"}:
            return r.fulfill(path=(a.vendor/path).resolve())
        return r.abort()
    page.route("**/*",route)
    page.goto(origin,wait_until="domcontentloaded")
    page.wait_for_function("document.body.dataset.pass==='true'",timeout=30000)
    assert not errors,errors
    print("PASS: WebGL2 rendered the fixture; Idle, Walk, Turn, and Face each changed the loaded rig.")
    b.close()
