import json
import struct

with open("frontend/public/models/f1_car.glb", "rb") as f:
    magic, version, length = struct.unpack("<III", f.read(12))
    chunk_len, chunk_type = struct.unpack("<II", f.read(8))
    json_bytes = f.read(chunk_len)
    data = json.loads(json_bytes.decode("utf-8"))

# Check accessors min/max to find scene bounding box
min_x = min_y = min_z = float('inf')
max_x = max_y = max_z = float('-inf')

for acc in data.get("accessors", []):
    if acc.get("type") == "VEC3" and "min" in acc and "max" in acc:
        mn = acc["min"]
        mx = acc["max"]
        min_x = min(min_x, mn[0])
        min_y = min(min_y, mn[1])
        min_z = min(min_z, mn[2])
        max_x = max(max_x, mx[0])
        max_y = max(max_y, mx[1])
        max_z = max(max_z, mx[2])

print(f"Raw Bounds:")
print(f"X: {min_x:.4f} to {max_x:.4f} (width: {max_x - min_x:.4f})")
print(f"Y: {min_y:.4f} to {max_y:.4f} (height: {max_y - min_y:.4f})")
print(f"Z: {min_z:.4f} to {max_z:.4f} (length: {max_z - min_z:.4f})")

