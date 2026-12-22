"""膝窩動脈の通り道と、膝をまたぐ創外固定のピン。

動脈は内転筋腱裂孔とヒラメ筋腱弓で留められ、その間を膝のうしろを通る。骨の面からの離れ、太さは推定。
ピンは関節から 10 cm 以上離す (PMC7144894)。大腿骨は前外側から、脛骨は前内側の皮膚のすぐ下の面から入れる。高さと向きは推定。
"""

from __future__ import annotations

import numpy as np
import trimesh

# 膝の中心から (高さ, 外側, 前) mm と、乗る骨の割合 (0: 大腿骨と動く、1: 脛骨と動く)
ARTERY = ((150, -14, 12, 0), (110, -16, -6, 0), (72, -9, -18, 0), (40, 0, -34, 0), (15, 1, -38, 0.05), (-10, 2, -36, 0.6), (-35, 3, -29, 1), (-70, 6, -20, 1), (-115, 8, -16, 1))
PINS = {"femur": ((190, 130), (0.5, 0.87), 78.0), "tibia": ((-170, -112), (-0.4, 0.92), 52.0)}  # 高さ、外側・前の向き、骨の面から外の端まで
GAP = 5.0  # 動脈の中心と骨の面の、いちばん近い所


def add_popliteal(lm, femur: trimesh.Trimesh, tibia: trimesh.Trimesh, center: np.ndarray, side: str) -> None:
    k = 1.0 if side == "L" else -1.0
    bones = trimesh.util.concatenate([femur, tibia])
    for i, (y, x, z, w) in enumerate(ARTERY, 1):
        p = center + [k * x, y, z]
        near, dist, _ = trimesh.proximity.closest_point(bones, [p])
        if dist[0] < GAP:
            p = near[0] + (p - near[0]) / dist[0] * GAP
        lm.add(f"popliteal_artery{i}_{side}", f"{'tibia' if w > 0.5 else 'femur'}_{side}", f"Popliteal artery, point {i}", f"膝窩動脈の通り道 {i}", p, tibial=w)
    for bone, (levels, (x, z), out) in PINS.items():
        m = {"femur": femur, "tibia": tibia}[bone]
        d = np.array([k * x, 0, z]) / np.hypot(x, z)
        for i, y in enumerate(levels, 1):
            o = center + [0, y, 0]
            v = m.section([0, 1, 0], o).vertices
            mid = (v.min(0) + v.max(0)) / 2
            hit = (m.ray.intersects_location([mid], [d])[0] - mid) @ d
            back = (m.ray.intersects_location([mid], [-d])[0] - mid) @ d
            lm.add(f"fixator_{bone}_pin{i}_{side}", f"{bone}_{side}", f"External fixator, {bone} pin {i}, outer end", f"創外固定: {'大腿骨' if bone == 'femur' else '脛骨'}のピン {i} の外の端", mid + d * (hit.max() + out))
            lm.add(f"fixator_{bone}_pin{i}_tip_{side}", f"{bone}_{side}", f"External fixator, {bone} pin {i}, tip", f"創外固定: {'大腿骨' if bone == 'femur' else '脛骨'}のピン {i} の先", mid + d * (back.min() - 1.0))
