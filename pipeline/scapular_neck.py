"""肩甲骨頸部骨折の、外側縁から頸部のうしろへ当てるプレート。

点は関節窩の座標系 (l: 外側, u: 上, a: 前。packages/core/src/fracture.ts の "glenoid" と同じ) で決め、うしろから骨の面へ落とす。位置・長さ・本数は推定。
"""

from __future__ import annotations

import numpy as np
import trimesh

# (l, u)。4 番目が骨折部で、スクリューを入れない
PLATE = ((-53, -50), (-44, -41), (-34, -31), (-24, -21), (-14, -10), (-8, -1))
SCREWS = (1, 2, 3, 5, 6)
MAX = 24.0


def add_scapular_neck(lm, mesh: trimesh.Trimesh, side: str) -> None:
    c, ball, peg = (np.array(lm.get(f"{x}_{side}")) for x in ("glenoid_center", "glenosphere_center", "glenosphere_peg_tip"))
    left = (ball - peg) / np.linalg.norm(ball - peg)
    up = np.array([0, 1.0, 0]) - left * left[1]
    up /= np.linalg.norm(up)
    ant = np.cross(left, up) * (1 if side == "L" else -1)
    bone = f"scapula_{side}"
    for i, (l, u) in enumerate(PLATE, 1):
        o = c + left * l + up * u - ant * 80
        hits = np.sort((mesh.ray.intersects_location([o], [ant])[0] - o) @ ant)
        p = o + ant * hits[0]
        lm.add(f"scapular_plate{i}_{side}", bone, f"Scapular neck plate, point {i}", f"肩甲骨頸部のプレート {i}", p)
        if i in SCREWS:
            depth = min(hits[1] - hits[0] + 1, MAX)
            lm.add(f"scapular_plate{i}_tip_{side}", bone, f"Scapular neck plate, screw {i} tip", f"肩甲骨頸部のプレートのスクリュー {i} の先端", p + ant * depth)
