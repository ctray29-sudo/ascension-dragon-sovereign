import hashlib,json
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from urllib.request import urlopen
base=Path('art/fort'); asset=json.load(open('fort-manifest.json'))['gltf']['1k']['gltf']
def save(pair):
 name,item=pair
 assert item['url'].startswith('https://dl.polyhaven.org/file/ph-assets/')
 path=base/name;path.parent.mkdir(exist_ok=True,parents=True)
 with urlopen(item['url'],timeout=25) as r: b=r.read()
 assert hashlib.md5(b).hexdigest()==item['md5'] and len(b)==item['size'],name
 path.write_bytes(b)
 return (name,len(b))
with ThreadPoolExecutor(max_workers=8) as ex: print(list(ex.map(save,[('modular_fort_01_1k.gltf',asset),*asset['include'].items()])))
