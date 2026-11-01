import json
import struct

with open("frontend/public/models/f1_car.glb", "rb") as f:
    magic, version, length = struct.unpack("<III", f.read(12))
    chunk_len, chunk_type = struct.unpack("<II", f.read(8))
    json_bytes = f.read(chunk_len)
    data = json.loads(json_bytes.decode("utf-8"))

print(f"Materials count: {len(data.get('materials', []))}")
for i, m in enumerate(data.get("materials", [])):
    mname = m.get("name")
    pbr = m.get("pbrMetallicRoughness", {})
    base_color = pbr.get("baseColorFactor")
    print(f"Material {i}: name={mname}, baseColor={base_color}")

print(f"\nMeshes count: {len(data.get('meshes', []))}")
for i, m in enumerate(data.get("meshes", [])[:20]):
    print(f"Mesh {i}: name={m.get('name')}")

