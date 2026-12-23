"""内側半月板の後根の付着部と、脛骨の前内側からそこへ抜ける骨孔 (引き抜き縫合用)。角度と向きは推定。"""

from __future__ import annotations

import numpy as np
import trimesh

ANGLE = 52.0  # 関節面に対する骨孔の角度 (度)
MEDIAL = 0.12  # 前へ進むあいだに内側へ寄る割合


def add_meniscus_root(lm, tibia: trimesh.Trimesh, side: str) -> None:
    k = 1.0 if side == "L" else -1.0
    b = f"tibia_{side}"
    end = lm.get(f"meniscus_medial11_{side}")
    x, z = end[0] + k * 1.0, end[2] + 3.0  # 後角の端の、幅の中ほど
    hit = tibia.ray.intersects_location([[x, end[1] + 40, z]], [[0, -1.0, 0]])[0]
    root = hit[hit[:, 1].argmax()]
    d = np.array([-k * MEDIAL, 0, 1.0])
    d /= np.linalg.norm(d)
    d = d * np.cos(np.radians(ANGLE)) + np.array([0, -1.0, 0]) * np.sin(np.radians(ANGLE))
    out = tibia.ray.intersects_location([root + d * 3], [d])[0]
    entry = out[np.argmin(np.linalg.norm(out - root, axis=1))]
    line = root + np.outer(np.linspace(0.25, 0.75, 20), entry - root)
    gap = float(trimesh.proximity.closest_point(tibia, line)[1].min())
    lm.add(f"meniscus_root_{side}", b, "Posterior root of the medial meniscus", "内側半月板の後根の付着部", root)
    lm.add(f"meniscus_root_entry_{side}", b, "Tunnel to the posterior root, anterior opening", "後根への骨孔の前の口", entry, clearance=round(gap, 1))
