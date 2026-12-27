"""glb の仕上げ: 材質・名前・出典を書き込む。形のデータには触れない。

材質がないと、ほかのビューアや PowerPoint では金属とみなされて黒く見える。このライブラリの描画は自分の材質を使うので、色は変わらない。
  python3 pipeline/glb.py   manifest.json にあるすべてのモデルに当て直す (何度当てても同じ)
"""

from __future__ import annotations

import json
import struct
from pathlib import Path

COPYRIGHT = "BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International"
# packages/core/src/three/structures.ts の COLOR と同じ色
COLOR = {"muscle": 0xA8483F, "artery": 0xD0332F, "vein": 0x3F62B8, "bone": 0xE9DFC9, "airway": 0x9FC4C9}


def _linear(rgb: int) -> list[float]:
    s = [(rgb >> k & 255) / 255 for k in (16, 8, 0)]
    return [round(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4, 4) for c in s] + [1.0]


def finish(path: Path, name: str, kind: str = "bone") -> None:
    data = path.read_bytes()
    size = struct.unpack_from("<I", data, 12)[0]
    doc, rest = json.loads(data[20 : 20 + size]), data[20 + size :]
    doc["asset"]["copyright"] = COPYRIGHT
    doc["materials"] = [{"name": kind, "pbrMetallicRoughness": {"baseColorFactor": _linear(COLOR[kind]), "metallicFactor": 0, "roughnessFactor": 0.65}, "doubleSided": True}]
    for x in doc["nodes"] + doc["meshes"]:
        x["name"] = name
    for mesh in doc["meshes"]:
        mesh.pop("extras", None)
        for p in mesh["primitives"]:
            p["material"] = 0
    head = json.dumps(doc, ensure_ascii=False, separators=(",", ":")).encode()
    head += b" " * (-len(head) % 4)
    path.write_bytes(struct.pack("<4sII", b"glTF", 2, 20 + len(head) + len(rest)) + struct.pack("<I4s", len(head), b"JSON") + head + rest)


if __name__ == "__main__":
    assets = Path(__file__).resolve().parent.parent / "assets"
    manifest = json.loads((assets / "manifest.json").read_text())
    for b in manifest["bones"]:
        finish(assets / b["file"], b["id"])
    for s in manifest["structures"]:
        finish(assets / s["file"], s["id"], s["kind"])
