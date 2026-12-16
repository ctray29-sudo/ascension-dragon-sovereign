"""Lossless image repack for embedded, single-buffer GLBs; leaves geometry and motion bytes intact."""
import io
import json
from pathlib import Path
import struct
import sys

from PIL import Image

WEBP = "EXT_texture_webp"

def read_glb(path):
    data = path.read_bytes()
    if struct.unpack_from("<4sII", data) != (b"glTF", 2, len(data)):
        raise ValueError("Expected valid GLB v2")
    size, kind = struct.unpack_from("<I4s", data, 12)
    bin_size, bin_kind = struct.unpack_from("<I4s", data, 20 + size)
    if kind != b"JSON" or bin_kind != b"BIN\x00" or len(data) != size + bin_size + 28:
        raise ValueError("Expected exactly JSON and BIN chunks")
    return json.loads(data[20:20 + size]), data[28 + size:]

def pack(infile, outfile):
    d, blob = read_glb(infile)
    if len(d["buffers"]) != 1 or "uri" in d["buffers"][0]:
        raise ValueError("One embedded buffer is required")
    views = d["bufferViews"]
    nblob, packed = bytearray(), {}
    images = d.get("images", [])
    if any("bufferView" not in i for i in images):
        raise ValueError("Only embedded images are supported")
    by_source = {}
    for tex in d.get("textures", []):
        if "source" in tex and not tex.get("extensions"):
            by_source.setdefault(tex["source"], []).append(tex)
    accessor_views = {i for a in d.get("accessors", []) for i in (
        a.get("bufferView"), a.get("sparse", {}).get("indices", {}).get("bufferView"),
        a.get("sparse", {}).get("values", {}).get("bufferView"))}
    extension_sources = {e.get("source") for t in d.get("textures", [])
                         for e in t.get("extensions", {}).values() if isinstance(e,dict)}
    for i, img in enumerate(images):
        k = img.get("bufferView")
        if (i not in by_source or i in extension_sources or img.get("mimeType") != "image/png" or k is None
                or k in accessor_views or sum(x.get("bufferView")==k for x in images) != 1
                or any(t.get("source")==i and t.get("extensions") for t in d.get("textures", []))):
            continue
        view = views[k]
        off = view.get("byteOffset", 0)
        raw = blob[off:off + view["byteLength"]]
        source = Image.open(io.BytesIO(raw))
        if source.mode not in ("RGB", "RGBA") or "icc_profile" in source.info or "gamma" in source.info:
            continue
        candidate = io.BytesIO()
        source.save(candidate, format="WEBP", lossless=True, method=6, exact=True)
        result = candidate.getvalue()
        decoded = Image.open(io.BytesIO(result)).convert(source.mode)
        if source.tobytes() != decoded.tobytes() or len(result) >= len(raw):
            continue
        packed[k] = result
        img["mimeType"] = "image/webp"
        for tex in by_source[i]:
            tex.pop("source")
            tex["extensions"] = {WEBP: {"source": i}}
        print(f"image {i}: {len(raw)} -> {len(result)} bytes (pixel-exact)")
    if not packed:
        return 0
    if any(v.get("extensions") for v in views):
        raise ValueError("Extension-packed bufferViews need a separate repacker")
    for k, view in enumerate(views):
        if view["buffer"] != 0:
            raise ValueError("Unexpected buffer index")
        off = view.get("byteOffset",0)
        content = packed.get(k, blob[off:off + view["byteLength"]])
        nblob.extend(b"\x00" * (-len(nblob) % 4))
        view.update(byteOffset=len(nblob), byteLength=len(content))
        nblob.extend(content)
    nblob.extend(b"\x00" * (-len(nblob) % 4))
    d["buffers"][0]["byteLength"] = len(nblob)
    for key in ("extensionsUsed", "extensionsRequired"):
        d[key] = sorted(set(d.get(key, [])) | {WEBP})
    meta = json.dumps(d, ensure_ascii=True, separators=(",", ":")).encode()
    meta += b" " * (-len(meta) % 4)
    with outfile.open("xb") as f:
        f.write(struct.pack("<4sIII4s", b"glTF", 2, 28+len(meta)+len(nblob),len(meta),b"JSON"))
        f.write(meta)
        f.write(struct.pack("<I4s",len(nblob),b"BIN\x00"))
        f.write(nblob)
    return len(packed)

if __name__ == "__main__":
    count=pack(*(Path(x) for x in sys.argv[1:]))
    print(f"Repacked {count} image(s).")
    sys.exit(0 if count else 1)
