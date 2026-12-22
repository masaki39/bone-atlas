"""示指の基節骨の座標系と、基節骨骨折を留める 2 本の交差鋼線。

骨折の高さは、骨幹端と骨幹の境 (付け根から長さの 20%。PMC13052001) の少し先に置いた。鋼線は付け根の橈側と尺側から入れ、
骨折より先で交差させる。入れる位置と深さは推定。
"""

from __future__ import annotations

import numpy as np
import trimesh

from flexor import index_chain

LEVEL = 0.24  # 骨折の高さ (付け根からの割合)
ENTRY, TIP = 0.05, 0.80  # 鋼線の入口と先の高さ


def add_phalanx(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    bone = f"finger2_{side}"
    m, c, d, rad, vol, y0, size = index_chain(meshes, side)[1]

    def ring(t: float) -> tuple[np.ndarray, float, float]:
        """長さの割合 t の断面の中心と、橈側・尺側の半分の幅と掌背の半分の厚み"""
        o = c + d * (y0 + t * size)
        q = m.section(d, o).vertices - o
        x, z = q @ rad, q @ vol
        return o + rad * (x.min() + x.max()) / 2 + vol * (z.min() + z.max()) / 2, np.ptp(x) / 2, np.ptp(z) / 2

    o = ring(LEVEL)[0]
    for name, p, en, ja in (("", o, "fracture level", "骨折の高さの中心"), ("_axis", o - d * 20, "axis", "長軸の向き"), ("_radial", o + rad * 10, "radial direction", "橈側の向き")):
        lm.add(f"finger2_pp{name}_{side}", bone, f"Proximal phalanx of the index finger, {en}", f"示指の基節骨: {ja}", p)
    (a, wa, _), (b, wb, _) = ring(ENTRY), ring(TIP)
    for i, s in enumerate((1, -1), 1):
        # 2 本は、掌背に 0.7 mm ずつずらしてすれ違わせる
        entry, tip = a + rad * s * (wa - 0.5) + vol * s * 0.7, b - rad * s * (wb - 1.6) + vol * s * 0.7
        along = (tip - entry) / np.linalg.norm(tip - entry)
        lm.add(f"phalanx_wire{i}_{side}", bone, f"Proximal phalanx fracture, crossed wire {i}, outer end", f"基節骨骨折: 交差鋼線 {i} の外の端", entry - along * 7)
        lm.add(f"phalanx_wire{i}_tip_{side}", bone, f"Proximal phalanx fracture, crossed wire {i}, tip", f"基節骨骨折: 交差鋼線 {i} の先", tip)
