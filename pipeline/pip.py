"""示指の PIP 関節の座標系と、有鈎骨の移植骨を留める 2 本のスクリュー。

座標は中節骨の付け根の中心から (橈側 l, 近位 u, 掌側 a mm)。u は中節骨の長軸。スクリューは掌側から背側の皮質へ向ける (PMC13254866)。
位置と間隔は推定。
"""

from __future__ import annotations

import numpy as np
import trimesh

from flexor import index_chain

SCREWS = ((1.7, -3.4), (-1.5, -5.6))  # (橈側, 近位)
SHORT = 0.4  # 背側の皮質の手前で止める長さ


def add_pip(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    bone = f"finger2_{side}"
    mesh, c, d, rad, vol, y0, _ = index_chain(meshes, side)[2]
    v = mesh.vertices
    o = v[(v - c) @ d < y0 + 4].mean(0)
    for name, p, en, ja in (("", o, "centre", "中節骨の付け根の中心"), ("_axis", o - d * 20, "axis", "中節骨の長軸の向き"), ("_radial", o + rad * 10, "radial direction", "橈側の向き")):
        lm.add(f"finger2_pip{name}_{side}", bone, f"PIP joint of the index finger, {en}", f"示指の PIP 関節: {ja}", p)
    for i, (l, u) in enumerate(SCREWS, 1):
        q = o + rad * l - d * u
        a = (mesh.ray.intersects_location([q - vol * 30], [vol])[0] - q) @ vol
        entry, tip = q + vol * a.max(), q + vol * (a.min() + SHORT)
        lm.add(f"hemi_hamate_screw{i}_{side}", bone, f"Hemi-hamate graft screw {i}, entry", f"有鈎骨の移植骨のスクリュー {i} の刺入点", entry)
        lm.add(f"hemi_hamate_screw{i}_tip_{side}", bone, f"Hemi-hamate graft screw {i}, tip", f"有鈎骨の移植骨のスクリュー {i} の先端", tip)
