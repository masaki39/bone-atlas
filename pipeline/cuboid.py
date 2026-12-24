"""立方骨の圧迫骨折 (くるみ割り骨折) を留める、外側のプレートの位置とスクリュー。

かかとの座標系 (fracture.ts の heel。l: 外側, u: 上, a: 前) で、つぶれた所 (CUBOID_CRUSH) の近位と遠位に 2 本ずつ入れる。高さと深さは推定。
"""

from __future__ import annotations

import numpy as np
import trimesh

from charcot import _frame

LEVELS = (43.5, 47.5, 52.0, 57.0, 61.5)  # 前後の位置 mm。3 番目はつぶれた所の上
HEIGHT = -15.5
DEPTH = 13.0


def add_cuboid(lm, mesh: trimesh.Trimesh, side: str) -> None:
    facet, (lat, up, fwd) = _frame(lm, side)
    for i, a in enumerate(LEVELS, 1):
        o = facet + lat * -6 + up * HEIGHT + fwd * a
        d = lat * 0.94 + up * 0.34
        hit = mesh.ray.intersects_location([o], [d])[0]
        p = hit[np.argmax(hit @ d)]
        n = d / np.linalg.norm(d)
        lm.add(f"cuboid_plate{i}_{side}", f"cuboid_{side}", f"Cuboid plate, point {i}", f"立方骨のプレートの位置 {i}", p)
        if i != 3:
            lm.add(f"cuboid_plate{i}_tip_{side}", f"cuboid_{side}", f"Cuboid plate, screw {i} tip", f"立方骨のプレートのスクリュー {i} の先", p - n * DEPTH)
