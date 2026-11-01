import json
import struct

with open("frontend/public/models/f1_car.glb", "rb") as f:
    magic, version, length = struct.unpack("<III", f.read(12))
    chunk_len, chunk_type = struct.unpack("<II", f.read(8))
    json_bytes = f.read(chunk_len)
    data = json.loads(json_bytes.decode("utf-8"))

for i, m in enumerate(data.get("materials", [])):
    pbr = m.get("pbrMetallicRoughness", {})
    tex = pbr.get("baseColorTexture")
    print(f"Mat {i} ({m.get('name')}): baseColorTexture={tex}")

