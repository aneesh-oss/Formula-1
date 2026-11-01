import json
import struct

with open("frontend/public/models/f1_car.glb", "rb") as f:
    magic, version, length = struct.unpack("<III", f.read(12))
    chunk_len, chunk_type = struct.unpack("<II", f.read(8))
    json_bytes = f.read(chunk_len)
    data = json.loads(json_bytes.decode("utf-8"))

mats = data.get("materials", [])
print(f"Total Meshes: {len(data.get('meshes', []))}")
for i, m in enumerate(data.get("meshes", [])):
    mname = m.get("name", "")
    for prim in m.get("primitives", []):
        mat_idx = prim.get("material")
        mat_name = mats[mat_idx].get("name") if mat_idx is not None and mat_idx < len(mats) else "NONE"
        if any(k in mname.lower() or k in mat_name.lower() for k in ["body", "chassis", "car", "paint", "detail", "safety"]):
            print(f"Mesh {i}: {mname} -> Mat: {mat_name}")

