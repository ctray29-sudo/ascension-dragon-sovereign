"""Acquire only vetted Poly Haven CC0 files; check hash and byte length."""
from pathlib import Path
import json, hashlib, urllib.request, concurrent.futures
def grab(task):
    spec,dest=task
    assert spec['url'].startswith('https://dl.polyhaven.org/file/ph-assets/')
    assert spec['size']<40000000,dest
    data=urllib.request.urlopen(spec['url'],timeout=22).read(spec['size']+1)
    assert len(data)==spec['size'] and hashlib.md5(data).hexdigest()==spec['md5'],dest
    dest.parent.mkdir(parents=True,exist_ok=True)
    dest.write_bytes(data)
    print(dest,len(data),flush=True)
def metadata(name):return json.loads(Path('source',name+'.json').read_text())
root=Path('dist/art')
jobs=[]
for category,slug in [('rocks','rock_moss_set_01'),('cliff','coast_rocks_02'),('fern_02','fern_02'),('dead_tree_trunk','dead_tree_trunk')]:
    spec=metadata(category)['gltf']['1k']['gltf']
    folder=(Path('source')/('raw-dead-tree' if category=='dead_tree_trunk' else slug)) if category in ('cliff','dead_tree_trunk') else root/slug
    jobs.extend([(spec,folder/(slug+'_1k.gltf'))]+[(s,folder/p) for p,s in spec['include'].items()])
for cat in ['Diffuse','nor_gl','Rough']:
    jobs.append((metadata('path')[cat]['1k']['jpg'],root/(cat+'.jpg')))
hdr=metadata('forest')['hdri']['1k']['hdr']
jobs.append((hdr,root/'forest.hdr'))
with concurrent.futures.ThreadPoolExecutor(5) as pool:list(pool.map(grab,jobs))
