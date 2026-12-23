"""肩鎖関節症の骨棘の置き場所。鎖骨の外側端と、向かい合う肩峰の下の縁 (場所は推定)。"""

from __future__ import annotations

import numpy as np
import trimesh


def add_acromioclavicular(lm, clavicle: trimesh.Trimesh, scapula: trimesh.Trimesh, side: str) -> None:
    k = 1.0 if side == "L" else -1.0
    v = clavicle.vertices
    end = v[(v[:, 0] * k) > (v[:, 0] * k).max() - 14]
    p, d, _ = trimesh.proximity.closest_point(scapula, end)
    near = np.argsort(d)[:8]
    c, a = end[near].mean(0), p[near].mean(0)  # 鎖骨と肩峰が向かい合う所
    lm.add(f"ac_joint_{side}", f"clavicle_{side}", "Acromioclavicular joint", "肩鎖関節", (c + a) / 2)
    for name, mesh, bone, at in (
        ("clavicle", clavicle, "clavicle", c + np.array([-3.5 * k, -8.0, 0.0])),
        ("acromion", scapula, "scapula", a + np.array([3.5 * k, -8.0, 0.0])),
    ):
        q, _, face = trimesh.proximity.closest_point(mesh, [at])
        n = mesh.face_normals[face[0]]
        en, ja = ("distal clavicle", "鎖骨の外側端") if name == "clavicle" else ("acromion", "肩峰")
        lm.add(f"ac_spur_{name}_{side}", f"{bone}_{side}", f"Osteophyte under the {en}", f"{ja}の下の骨棘", q[0], nx=n[0], ny=n[1], nz=n[2])
