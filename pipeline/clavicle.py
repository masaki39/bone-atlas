"""鎖骨のランドマークと、骨幹部骨折の上面プレートの位置。

局所座標 (外側・近位 = 上・前) は packages/core/src/fracture.ts の limbAxes と同じで、原点は骨幹の中央、
外側は胸骨端から肩峰端へ向かう向き。
"""

from __future__ import annotations

import numpy as np
import trimesh

from femur import _exit

# 上面のプレート: 骨幹の中央からの距離 (外側 +)。推定。4 (骨折部) 以外の 6 つがスクリューの穴
PLATE = (-44.0, -32.0, -20.0, 0.0, 20.0, 32.0, 44.0)


def add_clavicle(lm, mesh: trimesh.Trimesh, side: str) -> None:
    k = 1.0 if side == "L" else -1.0
    b = f"clavicle_{side}"
    v = mesh.vertices

    def add(i: str, en: str, ja: str, p) -> None:
        lm.add(f"{i}_{side}", b, en, ja, p)

    axis = np.linalg.svd(v - v.mean(0), full_matrices=False)[2][0]
    axis *= np.sign(axis[0]) * k
    t = v @ axis

    def level(s: float) -> np.ndarray:
        """軸に沿った位置 s での断面の中心"""
        sec = mesh.section(plane_normal=axis, plane_origin=axis * s)
        seg = sec.vertices[np.vstack([np.c_[e.points[:-1], e.points[1:]] for e in sec.entities])]
        w = np.linalg.norm(seg[:, 0] - seg[:, 1], axis=1)
        return (seg.mean(1) * w[:, None]).sum(0) / w.sum()

    med, lat = level(t.min() + 4), level(t.max() - 4)
    mid = level((t.min() + t.max()) / 2)
    add("clavicle_medial_end", "Sternal end of clavicle", "鎖骨の胸骨端", med)
    add("clavicle_lateral_end", "Acromial end of clavicle", "鎖骨の肩峰端", lat)
    add("clavicle_mid", "Middle of clavicle", "鎖骨骨幹の中央", mid)
    left = (lat - med) / np.linalg.norm(lat - med)
    up = np.array([0, 1.0, 0]) - left * left[1]
    up /= np.linalg.norm(up)
    for i, s in enumerate(PLATE, 1):
        o = level(mid @ axis + s)
        add(f"clavicle_plate{i}", f"Clavicle plate, point {i}", f"鎖骨プレートの位置 {i}", _exit(mesh, o, up))
        if i != 4:
            add(f"clavicle_plate{i}_tip", f"Clavicle plate, screw {i} tip", f"鎖骨プレートのスクリュー {i} の先端", _exit(mesh, o, -up))
