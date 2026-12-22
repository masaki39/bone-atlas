"""下腿三頭筋とアキレス腱の通り道。

1〜5 点目が筋腹 (上から)、その先が腱で、最後の 2 点は踵骨の後ろの面に載る。位置は足関節の中心から (外側・上・前 mm)、
w と h は左右と前後の半分の太さ。腱のいちばん細い所の幅 16 mm、厚さ 5〜6 mm は文献の値、筋の形と通り道は推定。
"""

from __future__ import annotations

import numpy as np
import trimesh

# (外側, 上, 前, w, h)。前が None の点は踵骨の後ろの面から決める
PATH = (
    (0, 335, -36, 32, 11), (2, 290, -41, 40, 18), (3, 220, -42, 40, 19), (1, 160, -41, 31, 14), (-3, 115, -43, 20, 8),
    (-7, 80, -45, 13, 4), (-10, 45, -47, 9.5, 3), (-12, 10, -49, 8, 2.8), (-13, -20, -50, 8.5, 2.7), (-13, -44, None, 10, 2.4), (-13, -58, None, 11, 1.8),
)


def add_achilles(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    k = np.array([1.0 if side == "L" else -1.0, 1, 1])
    c = np.asarray(lm.get(f"ankle_center_{side}"))
    bone = meshes[f"calcaneus_{side}"]
    for i, (x, y, z, w, h) in enumerate(PATH, 1):
        if z is None:
            hit = bone.ray.intersects_location([c + np.array([x, y, -100.0]) * k], [[0, 0, 1.0]])[0]
            z = hit[:, 2].min() - c[2] - h * 0.8
        on = "calcaneus" if i > len(PATH) - 2 else "tibia"
        lm.add(f"achilles{i}_{side}", f"{on}_{side}", f"Triceps surae and Achilles tendon, point {i}", f"下腿三頭筋とアキレス腱の通り道 {i}", c + np.array([x, y, z]) * k, w=w, h=h)
