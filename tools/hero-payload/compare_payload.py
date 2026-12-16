"""Check packaging invariants and visual equality after matched WebGL captures."""
import json
import sys
from pathlib import Path
from PIL import Image, ImageChops

from pack_lossless_webp import read_glb, WEBP

src, dst = map(Path,sys.argv[1:3])
old, old_bytes=read_glb(src)
new, new_bytes=read_glb(dst)
assert dst.stat().st_size < src.stat().st_size
assert len(old['bufferViews'])==len(new['bufferViews'])
def payload(v,b):
    off=v.get('byteOffset',0)
    return b[off : off+v['byteLength']]
converted={before['bufferView'] for before,after in zip(old['images'],new['images']) if after.get('mimeType')=='image/webp' and before.get('mimeType')!='image/webp'}
assert converted and WEBP in new['extensionsRequired']
for i,(before,after) in enumerate(zip(old['bufferViews'],new['bufferViews'])):
    if i not in converted:
        assert payload(before,old_bytes)==payload(after,new_bytes),f'changed non-image view {i}'
for key in ('accessors','animations','meshes','nodes','skins','materials'):
    assert old.get(key)==new.get(key),f'changed {key}'
frames={}
for shot in sys.argv[3:]:
    a,b=[Image.open(Path('internal')/f'{p.stem}-{shot}.png').convert('RGB') for p in (src,dst)]
    diff=ImageChops.difference(a,b)
    frames[shot]=diff.getbbox()
    assert frames[shot] is None,f'WebGL capture changed for {shot}'
print(json.dumps({'source_bytes':src.stat().st_size,'packed_bytes':dst.stat().st_size,'converted_images':len(converted),'unchanged_buffer_views':len(old['bufferViews'])-len(converted),'pixel_exact_render_views':list(frames)}))
