"""Stage exact approved upstream files without committing duplicated media."""
import hashlib
from pathlib import Path
from urllib.request import urlopen
from concurrent.futures import ThreadPoolExecutor
lake='https://raw.githubusercontent.com/ctray29-sudo/ascension-dragon-sovereign/dcd0656ad70673f393a3171c85c7e6bd0c2d52a0/'
rocket='https://raw.githubusercontent.com/memoriesrohit/avatar-studio/2fd9ec82fbe1613d40ae38aadcca3f410725f740/'
base=Path('art/sovereign')
lake_files=['glen/'+f for f in ['rig.json','sovereign.bin','boots.webp','gown.webp','hair.webp']]
lake_files+=['portraits/'+f+'.webp' for f in ['young_lightskinned_female_diffuse','bluegreen_eye','eyebrow003','eyelashes01']]
items=[(lake+f,f) for f in lake_files]+[(rocket+'models/olivia_smart.glb','olivia.glb'),(rocket+'THIRD_PARTY_NOTICES.md','ROCKETBOX-NOTICES.md')]
def stage(item):
 url,f=item;path=base/f
 path.parent.mkdir(parents=True,exist_ok=True)
 with urlopen(url,timeout=35) as r: b=r.read()
 if f=='olivia.glb':
  assert hashlib.sha256(b).hexdigest()=='fbb6e8319d4a6eb04f152b6d51fc10870222490ed78ceb67d63ab2e2425097f5'
 path.write_bytes(b);print(f,len(b))
with ThreadPoolExecutor(max_workers=7) as pool:list(pool.map(stage,items))
