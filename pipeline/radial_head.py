"""橈骨頭骨折の座標系と、固定のスクリュー・人工橈骨頭の軸。

橈骨頭の中心は骨頭の輪切り 5〜9 mm の中央、軸はそこから頸部の遠位へ引く。スクリューの位置は推定。
"""

from __future__ import annotations

import numpy as np
import trimesh

from femur import _exit

# 骨折面に垂直なスクリュー 2 本: 中心からの高さと、骨折面に沿うずれ (mm)
SCREWS = ((-0.5, -3.2), (-1.5, 3.2))
FRACTURE = np.array([0.6, 0, 0.8])  # packages/core/src/fracture.ts の RADIAL_FRAGMENT と同じ
SHORT = 2.0  # 反対側の皮質の手前で止める


def add_radial_head(lm, radius: trimesh.Trimesh, side: str) -> None:
    k = 1.0 if side == "L" else -1.0
    top = radius.bounds[1][1]

    def mid(depth: float) -> np.ndarray:
        v = radius.section([0, 1, 0], [0, top - depth, 0]).vertices
        return (v.min(0) + v.max(0)) / 2

    c = np.mean([mid(d) for d in (5, 6, 7, 8, 9)], axis=0)
    neck = mid(33)
    b = f"radius_{side}"
    lm.add(f"radial_head_center_{side}", b, "Center of the radial head", "橈骨頭の中心", c)
    lm.add(f"radial_neck_axis_{side}", b, "Axis of the radial neck (distal point)", "橈骨頸部の軸 (遠位の点)", neck)
    up = (c - neck) / np.linalg.norm(c - neck)
    ant = np.array([0, 0, 1.0]) - up * up[2]
    ant /= np.linalg.norm(ant)
    left = np.cross(up, ant) * k
    n = left * FRACTURE[0] + ant * FRACTURE[2]
    along = np.cross(up, n)
    for i, (u, s) in enumerate(SCREWS, 1):
        o = c + up * u + along * s
        a, z = _exit(radius, o, n), _exit(radius, o, -n)
        lm.add(f"radial_head_screw{i}_entry_{side}", b, f"Radial head screw {i} entry", f"橈骨頭のスクリュー {i} の入口", a - n * 0.6)
        lm.add(f"radial_head_screw{i}_tip_{side}", b, f"Radial head screw {i} tip", f"橈骨頭のスクリュー {i} の先", z + n * SHORT)
