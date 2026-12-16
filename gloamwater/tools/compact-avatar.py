"""Compact embedded character textures and byte-identical views. No re-rigging."""
from pathlib import Path
from io import BytesIO
import hashlib,json,struct,sys
from PIL import Image
src,dst=map(Path,sys.argv[1:3])
raw=src.read_bytes()
assert raw[:4]==b'glTF'
n=struct.unpack_from('<I',raw,12)[0]
doc=json.loads(raw[20:20+n])
binary=memoryview(raw)[28+n:]
out=bytearray(); seen={}
images={im['bufferView']:im for im in doc['images']}
for i,v in enumerate(doc['bufferViews']):
 start=v.get('byteOffset',0);data=bytes(binary[start:start+v['byteLength']])
 if i in images:
  ref=images[i]
  img=Image.open(BytesIO(data)); name=ref.get('name','')
  lim=384 if (name.endswith('_n.png') or '_nor_' in name) else 768
  img.thumbnail((lim,lim),Image.Resampling.LANCZOS)
  bio=BytesIO()
  # Alpha-bearing assets (skin edges, brows and lashes) stay lossless.
  if img.mode in ('RGBA','LA') or 'transparency' in img.info or (name.endswith('_n.png') or '_nor_' in name) or 'roughness' in name:
   img.save(bio,'PNG',optimize=True);mime='image/png'
  else:
   img.convert('RGB').save(bio,'JPEG',quality=87,optimize=True);mime='image/jpeg'
  if len(bio.getvalue())<len(data):
   data=bio.getvalue();ref['mimeType']=mime
 h=hashlib.sha256(data).digest()
 if h not in seen:
  out.extend(b'\x00'*(-len(out)%4));seen[h]=len(out);out.extend(data)
 v['byteOffset']=seen[h];v['byteLength']=len(data)
out.extend(b'\x00'*(-len(out)%4));doc['buffers'][0]['byteLength']=len(out)
j=json.dumps(doc,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
dst.write_bytes(struct.pack('<4sII',b'glTF',2,28+len(j)+len(out))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(out),b'BIN\x00')+out)
assert dst.stat().st_size<src.stat().st_size
print(src.stat().st_size,'->',dst.stat().st_size)
