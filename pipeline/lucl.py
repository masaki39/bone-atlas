"""肘の外側尺側側副靱帯 (LUCL) と、鉤状突起のスクリュー。

外側上顆から橈骨頭の後ろをまわり、尺骨の回外筋稜へ張る。付着部の位置・幅、アンカーとスクリューの向きは推定。
座標は滑車切痕の底から (外側, 上, 前) mm。
"""

from __future__ import annotations

import numpy as np
import trimesh

from femur import _exit
from mpfl import N, _taut

LINES = {"upper": ((31, 10, -2), (15, -34, 1), "posterior", "後縁"), "lower": ((32, 7, 3), (16, -26, 3), "anterior", "前縁")}
ANCHOR = ((-0.8, 0.55, 0.05), 13.0)
SCREW = ((3.8, -13.5, 14.0), (0.03, 0.53, 0.85))  # 鉤状突起の中を通る点と、先へ向かう向き


def add_lucl(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    k = np.array([1.0 if side == "L" else -1.0, 1, 1])
    c = np.asarray(lm.get(f"trochlear_notch_{side}"))
    h, u = f"humerus_{side}", f"ulna_{side}"
    bones = trimesh.util.concatenate([meshes[h], meshes[u], meshes[f"radius_{side}"]])
    on = lambda bone, p: trimesh.proximity.closest_point(meshes[bone], [c + np.array(p) * k])[0][0]
    starts = []
    for key, (a, b, en, ja) in LINES.items():
        line = _taut(bones, on(h, a), on(u, b), np.array([0.75, 0, -0.66]) * k)
        starts.append(line[0])
        for i, p in enumerate(line, 1):
            lm.add(f"elbow_lucl_{key}{i}_{side}", u if i == N else h, f"Lateral ulnar collateral ligament of the elbow, {en} border {i}", f"肘の外側尺側側副靱帯の{ja} {i}", p)
    e = on(h, (np.mean(starts, axis=0) - c) * k)
    d = np.array(ANCHOR[0]) * k / np.linalg.norm(ANCHOR[0])
    lm.add(f"elbow_lucl_anchor_{side}", h, "Suture anchor for the lateral ulnar collateral ligament", "外側尺側側副靱帯のアンカーの入口", e)
    lm.add(f"elbow_lucl_anchor_tip_{side}", h, "Suture anchor for the lateral ulnar collateral ligament, tip", "外側尺側側副靱帯のアンカーの先", e + d * ANCHOR[1])
    o, d = c + np.array(SCREW[0]) * k, np.array(SCREW[1]) * k / np.linalg.norm(SCREW[1])
    lm.add(f"coronoid_screw_entry_{side}", u, "Coronoid screw entry (back of the ulna)", "鉤状突起のスクリューの入口 (尺骨の後ろ)", _exit(meshes[u], o, -d))
    lm.add(f"coronoid_screw_tip_{side}", u, "Coronoid screw tip", "鉤状突起のスクリューの先", _exit(meshes[u], o, d) - d * 1.5)
