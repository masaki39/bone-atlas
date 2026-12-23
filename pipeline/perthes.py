"""ペルテス病の大腿骨内反骨切りのプレートの位置 (大腿骨の外側の面、小転子のすぐ下の骨切りをまたぐ)。

高さとスクリューの本数は推定。骨切りの高さと向きは `packages/core/src/fracture.ts` の `varusOsteotomy` にある。
"""

from __future__ import annotations

import numpy as np
import trimesh

from femur import _centroid, _exit

HEIGHTS = (-49, -59, -69, -81, -94, -105, -116)  # 骨頭の中心からの高さ (mm)
SCREWS = (1, 2, 3, 5, 6, 7)


def add_perthes(lm, femur: trimesh.Trimesh, side: str) -> None:
    b = f"femur_{side}"
    out = np.array([1.0 if side == "L" else -1.0, 0, 0])
    head = np.asarray(lm.get(f"femoral_head_center_{side}"))
    for i, h in enumerate(HEIGHTS, 1):
        near = femur.vertices[np.abs(femur.vertices[:, 1] - head[1] - h) < 12]
        shaft = near[(near - head) @ out > 5]
        c = _centroid(femur, np.array([shaft[:, 0].mean(), head[1] + h, shaft[:, 2].mean()]), np.array([0, 1.0, 0]))
        c = np.array([c[0], head[1] + h, c[2]])
        lm.add(f"varus_plate{i}_{side}", b, f"Varus osteotomy plate, point {i}", f"内反骨切りのプレートの位置 {i}", _exit(femur, c, out))
        if i in SCREWS:
            lm.add(f"varus_plate{i}_tip_{side}", b, f"Varus osteotomy plate, screw {i} tip", f"内反骨切りのプレートのスクリュー {i} の先端", _exit(femur, c, -out))
