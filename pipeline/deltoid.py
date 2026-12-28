"""足関節の内側の三角靱帯の前縁と後縁の線と、内果に打つアンカー。

位置は足関節の中心から (内側, 上, 前 mm) で書き、骨の面に置く。前縁は内果の前の丘から距骨頸部、後縁は内果の後ろの丘から距骨体の後ろへ張る。
浅い層と深い層を 1 枚にまとめた形で、付着部の位置とアンカーの向き・長さは推定。
"""

from __future__ import annotations

import numpy as np
import trimesh

from mpfl import _taut

EDGES = (("upper", (23, -11, 17), (16, -25, 26), "anterior border", "前縁"), ("lower", (27, -8, -1), (25, -28, -5), "posterior border", "後縁"))
ANCHOR = ((25, -9.5, 7), (-0.5, 0.86, 0.0), 14.0)


def add_deltoid(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    k = np.array([-1.0 if side == "L" else 1.0, 1, 1])
    c = np.asarray(lm.get(f"ankle_center_{side}"), dtype=float)
    tibia, talus = meshes[f"tibia_{side}"], meshes[f"talus_{side}"]
    seat = lambda bone, q: trimesh.proximity.closest_point(bone, [c + np.array(q) * k])[0][0]
    both = trimesh.util.concatenate([tibia, talus])
    for edge, p, q, en, ja in EDGES:
        pts = _taut(both, seat(tibia, p), seat(talus, q), np.array([1.0, 0, 0.2]) * k)
        for i, x in enumerate(pts, 1):
            lm.add(f"deltoid_{edge}{i}_{side}", f"{'talus' if i == len(pts) else 'tibia'}_{side}", f"Deltoid ligament, {en} {i}", f"三角靱帯の{ja} {i}", x)
    at, d, depth = ANCHOR
    entry = seat(tibia, at)
    d = np.array(d) * k / np.linalg.norm(d)
    lm.add(f"deltoid_anchor_{side}", f"tibia_{side}", "Deltoid ligament anchor, entry", "三角靱帯の修復のアンカーの刺入点", entry)
    lm.add(f"deltoid_anchor_tip_{side}", f"tibia_{side}", "Deltoid ligament anchor, tip", "三角靱帯の修復のアンカーの先", entry + d * depth)
