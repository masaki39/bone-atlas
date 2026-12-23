"""小児の脛骨近位の外反を成長で治すプレート (guided growth): 内側の成長軟骨をまたぐ 2 本のスクリュー。

位置は下腿の座標系 (packages/core/src/fracture.ts の limbAxes("tibia_…") と同じ。原点は膝の中心。外側・近位・前 mm)。
1 本目は骨端、2 本目は骨幹端に入る。外反しているときに平行で、まっすぐに戻ると先が開くように、2 本目は遠位へ傾けておく。
成人の骨に合わせた推定。
"""

from __future__ import annotations

import numpy as np
import trimesh

LEVELS = (-8.5, -27.0)  # 成長軟骨 (-15〜-17) の上と下
FORWARD = np.arange(-8.0, 13.0, 1.0)  # 前後の位置の候補。2 本とも骨に収まる所を選ぶ
LENGTH = 26.0
LEAN = 10.5  # 外反 12° のときに、2 本目のところで骨が曲がっている角度 (fracture.ts の proximalTibialValgus)


def add_guided_growth(lm, tibia: trimesh.Trimesh, side: str) -> None:
    knee, ankle, med, lat = (np.asarray(lm.get(f"{x}_{side}"), float) for x in ("knee_center", "ankle_center", "tibial_plateau_medial", "tibial_plateau_lateral"))
    up = (knee - ankle) / np.linalg.norm(knee - ankle)
    left = (lat - med) - up * ((lat - med) @ up)
    left /= np.linalg.norm(left)
    frame = np.array([left, up, np.cross(left, up) * (-1 if side == "R" else 1)])
    query = trimesh.proximity.ProximityQuery(tibia)
    best = None
    for forward in FORWARD:
        screws = []
        for u, lean in zip(LEVELS, (0.0, LEAN)):
            d = np.array([np.cos(np.radians(lean)), -np.sin(np.radians(lean)), 0.0]) @ frame
            a = knee + np.array([-80.0, u, forward]) @ frame
            a = a - d * ((a - knee) @ d) - d * 80
            hits = tibia.ray.intersects_location([a], [d])[0]
            if not len(hits):
                break
            entry = a + d * ((hits - a) @ d).min()
            gap = query.signed_distance(np.array([entry + d * x for x in (8.0, 14.0, 20.0, LENGTH)])).min()
            screws.append((float(gap), entry, entry + d * LENGTH))
        if len(screws) < len(LEVELS):
            continue
        worst = min(x[0] for x in screws)
        if best is None or worst > best[0]:
            best = (worst, screws)
    for i, (gap, entry, tip) in enumerate(best[1], 1):
        m = {"clearance": round(gap, 2)}
        lm.add(f"guided_growth_screw{i}_{side}", f"tibia_{side}", f"Guided growth screw {i}, entry", f"成長を抑えるプレートのスクリュー {i} の刺入点", entry, **m)
        lm.add(f"guided_growth_screw{i}_tip_{side}", f"tibia_{side}", f"Guided growth screw {i}, tip", f"成長を抑えるプレートのスクリュー {i} の先端", tip, **m)
