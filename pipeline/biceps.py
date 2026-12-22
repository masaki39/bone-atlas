"""上腕二頭筋の筋腹と遠位の腱、橈骨粗面への縫着 (皮質ボタン) の孔。

位置は滑車切痕の底から (外側, 上, 前 mm)、w と h は左右と前後の半分の太さ。1〜5 点目が筋腹、5 点目から先が腱で、最後の 2 点は橈骨粗面の面に載る。
腱の長さ約 63 mm・幅 6 mm・厚さ 3 mm は文献の値 (PMC4622363)。筋の形と通り道、孔の向きは推定。
"""

from __future__ import annotations

import numpy as np
import trimesh

PATH = (
    (-19, 225, 41, 12, 8), (-17, 185, 43, 20, 13), (-12, 130, 39, 22, 15), (-5, 80, 32, 17, 11), (3, 40, 28, 7, 5),
    (8, 16, 28, 3.4, 1.8), (11, -4, 28.5, 3, 1.5), (13.5, -20, 27.5, 3, 1.5),
)
FOOTPRINT = (-31, -41)  # 橈骨粗面の付着部の上端と下端の高さ
FROM = (-0.75, 0.66)  # 付着部を見る向き (外側, 前)。粗面は、手のひらを前へ向けた姿勢で内側の前を向く


def add_biceps(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    k = np.array([1.0 if side == "L" else -1.0, 1, 1])
    c = np.asarray(lm.get(f"trochlear_notch_{side}"))
    bone = meshes[f"radius_{side}"]
    out = np.array([FROM[0], 0, FROM[1]]) * k / np.hypot(*FROM)

    def through(up: float) -> tuple[np.ndarray, np.ndarray]:
        """その高さの橈骨の中心を通り、out に沿った線が出入りする 2 点 (粗面の側, 反対側)"""
        v = bone.section([0, 1, 0], c + np.array([0, up, 0])).vertices
        mid = (v.min(0) + v.max(0)) / 2
        hit = bone.ray.intersects_location([mid + out * 60], [-out])[0]
        order = np.argsort((hit - mid) @ out)
        return hit[order[-1]], hit[order[0]]

    pts = [(c + np.array(p[:3]) * k, p[3], p[4]) for p in PATH]
    pts += [(through(up)[0] + out * 0.9, 3.2, 1.4) for up in FOOTPRINT]
    for i, (p, w, h) in enumerate(pts, 1):
        lm.add(f"biceps{i}_{side}", f"{'humerus' if i < 6 else 'radius'}_{side}", f"Biceps brachii, point {i}", f"上腕二頭筋の通り道 {i}", p, w=w, h=h)
    near, far = through(sum(FOOTPRINT) / 2)
    lm.add(f"biceps_tunnel_{side}", f"radius_{side}", "Biceps tunnel, radial tuberosity", "橈骨粗面の孔の口", near)
    lm.add(f"biceps_tunnel_tip_{side}", f"radius_{side}", "Biceps tunnel, far cortex", "橈骨の反対側の皮質の孔の口", far)
