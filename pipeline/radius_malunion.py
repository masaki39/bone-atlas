"""橈骨遠位端骨折の変形治癒の矯正骨切り: 移植骨の上と下の輪郭。

つぶれて無くなった骨を、掌側が薄く背側が厚いくさびとみなす。上の面は骨折線、下の面はそれを DORSAL 度傾けて SHORT だけ下げたもの。
座標は packages/core/src/fracture.ts の橈骨の局所座標 (l: 外側, u: 近位, a: 掌側)。面は同じファイルの distalRadiusMalunion と同じ値にする。
角度と短縮は推定。
"""

from __future__ import annotations

import numpy as np
import trimesh

DORSAL, SHORT = 30.0, 2.0
TOP = (np.array([0.0, 0.97, 0.243]), -20.0)
HINGE = np.array([0.0, -22.87, 9.0])  # 骨折線の掌側の皮質
STATIONS = np.array([0.04, 0.25, 0.5, 0.75, 0.96])  # 掌側から背側へ


def _planes():
    n, k = TOP
    t = np.radians(DORSAL)
    low = np.array([0.0, n[1] * np.cos(t) + n[2] * np.sin(t), n[2] * np.cos(t) - n[1] * np.sin(t)])
    return (n / np.linalg.norm(n), k / np.linalg.norm(n)), (low / np.linalg.norm(low), low @ (HINGE - [0, SHORT, 0]) / np.linalg.norm(low))


def add_radius_malunion(lm, radius: trimesh.Trimesh, side: str) -> None:
    b = f"radius_{side}"
    get = lambda x: np.asarray(lm.get(f"radial_shaft_{x}_{side}"))
    o = get("dist")
    up = get("prox") - o
    up /= np.linalg.norm(up)
    lat = get("lateral") - o
    lat -= up * (lat @ up)
    lat /= np.linalg.norm(lat)
    T = np.array([lat, up, np.cross(lat, up) * (1.0 if side == "L" else -1.0)])
    mesh = trimesh.Trimesh((radius.vertices - o) @ T.T, radius.faces, process=False)
    for name, (n, k), en, ja in zip(("upper", "lower"), _planes(), ("proximal", "distal"), ("近位", "遠位")):
        loop = max(mesh.section(plane_origin=n * k, plane_normal=n).discrete, key=len)
        a = loop[:, 2]
        outer, inner = [], []
        for x in a.max() - (a.max() - a.min()) * STATIONS:
            hits = [loop[i] + (loop[i + 1] - loop[i]) * (x - a[i]) / (a[i + 1] - a[i]) for i in range(len(a) - 1) if (a[i] - x) * (a[i + 1] - x) < 0]
            hits.sort(key=lambda p: p[0])
            pad = (hits[-1] - hits[0]) * 0.04
            outer.append(hits[-1] - pad)
            inner.append(hits[0] + pad)
        for i, p in enumerate(outer + inner[::-1], 1):
            lm.add(f"radius_wedge_{name}{i}_{side}", b, f"Distal radius osteotomy, {en} outline {i}", f"橈骨遠位の矯正骨切りの{ja}の切り口 {i}", o + p @ T)
