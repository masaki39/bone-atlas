"""肩甲骨頸部骨折と関節窩の骨折 (Ideberg II 型) の、外側縁から頸部のうしろへ当てるプレートと、関節窩の骨片を留めるスクリュー。

点は関節窩の座標系 (l: 外側, u: 上, a: 前。packages/core/src/fracture.ts の "glenoid" と同じ) で決め、うしろから骨の面へ落とす。位置・長さ・本数は推定。
"""

from __future__ import annotations

import numpy as np
import trimesh

# (l, u)。4 番目が骨折部で、スクリューを入れない
PLATE = ((-53, -50), (-44, -41), (-34, -31), (-24, -21), (-14, -10), (-8, -1))
SCREWS = (1, 2, 3, 5, 6)
MAX = 24.0
# 関節窩の下の骨片を、肩甲骨の外側縁に留めるプレート。3 番目と 4 番目の間が骨折部 (fracture.ts の GLENOID_INFERIOR)
GLENOID_PLATE = ((-50, -46), (-42, -38), (-35, -30), (-28, -23), (-21, -17), (-14, -13), (-7, -9))
GLENOID_SCREWS = (1, 2, 3, 5, 6, 7)
LAG = ((-9, -4), (-15, 9, -1))  # 骨片の下の縁の (l, a) から、上の頸部の (l, u, a) へ


def add_scapular_neck(lm, mesh: trimesh.Trimesh, side: str) -> None:
    c, ball, peg = (np.array(lm.get(f"{x}_{side}")) for x in ("glenoid_center", "glenosphere_center", "glenosphere_peg_tip"))
    left = (ball - peg) / np.linalg.norm(ball - peg)
    up = np.array([0, 1.0, 0]) - left * left[1]
    up /= np.linalg.norm(up)
    ant = np.cross(left, up) * (1 if side == "L" else -1)
    bone = f"scapula_{side}"
    def plate(key: str, points, screws, en: str, ja: str) -> None:
        for i, (l, u) in enumerate(points, 1):
            o = c + left * l + up * u - ant * 80
            hits = np.sort((mesh.ray.intersects_location([o], [ant])[0] - o) @ ant)
            p = o + ant * hits[0]
            lm.add(f"{key}{i}_{side}", bone, f"{en} plate, point {i}", f"{ja}のプレート {i}", p)
            if i in screws:
                depth = min(hits[1] - hits[0] + 1, MAX)
                lm.add(f"{key}{i}_tip_{side}", bone, f"{en} plate, screw {i} tip", f"{ja}のプレートのスクリュー {i} の先端", p + ant * depth)

    plate("scapular_plate", PLATE, SCREWS, "Scapular neck", "肩甲骨頸部")
    plate("glenoid_plate", GLENOID_PLATE, GLENOID_SCREWS, "Glenoid fracture", "関節窩の骨折")
    (l, a), t = LAG
    tip = c + left * t[0] + up * t[1] + ant * t[2]
    below = c + left * l - up * 60 + ant * a
    w = (tip - below) / np.linalg.norm(tip - below)
    hits = mesh.ray.intersects_location([below], [w])[0]
    entry = hits[np.argmin(np.linalg.norm(hits - below, axis=1))]
    lm.add(f"glenoid_lag_entry_{side}", bone, "Glenoid fragment lag screw, entry", "関節窩の骨片のラグスクリューの刺入点", entry)
    lm.add(f"glenoid_lag_tip_{side}", bone, "Glenoid fragment lag screw, tip", "関節窩の骨片のラグスクリューの先端", tip)
