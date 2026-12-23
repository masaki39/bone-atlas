"""下腿三頭筋とアキレス腱の通り道。

1〜5 点目が筋腹 (上から)、その先が腱で、最後の 2 点は踵骨の後ろの面に載る。位置は足関節の中心から (外側・上・前 mm)、
w と h は左右と前後の半分の太さ。腱のいちばん細い所の幅 16 mm、厚さ 5〜6 mm は文献の値、筋の形と通り道は推定。
付着部を付け直すアンカーは 2 列・4 本 (上の列 1・2、下の列 3・4)。4 本を使うことは PMC8446883、位置と長さは推定。
"""

from __future__ import annotations

import numpy as np
import trimesh

# (外側, 上, 前, w, h)。前が None の点は踵骨の後ろの面から決める
PATH = (
    (0, 335, -36, 32, 11), (2, 290, -41, 40, 18), (3, 220, -42, 40, 19), (1, 160, -41, 31, 14), (-3, 115, -43, 20, 8),
    (-7, 80, -45, 13, 4), (-10, 45, -47, 9.5, 3), (-12, 10, -49, 8, 2.8), (-13, -20, -50, 8.5, 2.7), (-13, -44, None, 10, 2.4), (-13, -58, None, 11, 1.8),
)

ANCHORS = ((-19, -50), (-7, -50), (-19, -62), (-7, -62))  # 足関節の中心から (外側, 上)
ANCHOR_LENGTH = 14.0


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
    hits = [bone.ray.intersects_location([c + np.array([x, y, -100.0]) * k], [[0, 0, 1.0]])[0] for x, y in ANCHORS]
    entries = np.array([h[h[:, 2].argmin()] for h in hits])
    # 4 本とも骨に収まる向き (足の前への、水平の角度) を選ぶ
    query = trimesh.proximity.ProximityQuery(bone)
    best = None
    for yaw in np.radians(np.arange(-20, 51, 5)):
        fore = np.array([k[0] * np.sin(yaw), 0, np.cos(yaw)])
        gap = query.signed_distance(np.concatenate([entries + fore * t for t in (5, 8, 11, ANCHOR_LENGTH)])).min()
        if best is None or gap > best[0]:
            best = (gap, fore)
    for i, p in enumerate(entries, 1):
        m = {"clearance": round(float(best[0]), 2)}
        lm.add(f"heel_anchor{i}_{side}", f"calcaneus_{side}", f"Achilles insertion, anchor {i}", f"アキレス腱の付着部のアンカー {i}", p, **m)
        lm.add(f"heel_anchor{i}_tip_{side}", f"calcaneus_{side}", f"Achilles insertion, anchor {i} tip", f"アキレス腱の付着部のアンカー {i} の先端", p + best[1] * ANCHOR_LENGTH, **m)
