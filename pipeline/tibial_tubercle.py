"""小児の脛骨結節の裂離骨折 (Ogden III 型): 前から後ろへ入れる 2 本のスクリュー。

位置は下腿の座標系 (packages/core/src/fracture.ts の limbAxes("tibia_…") と同じ。原点は膝の中心。外側・近位・前 mm)。
1 本目は骨端の中、2 本目は骨幹端で、どちらも関節面に平行。成人の骨に合わせた推定。
"""

from __future__ import annotations

import numpy as np
import trimesh

LEVELS = (-8.5, -26.0)  # 成長軟骨 (-15〜-17) の上と下
START, AIM = 14.0, 6.0  # 前の口と、奥の (外側) の位置
SHORT = 4.0  # 後ろの皮質の手前で止める長さ


def add_tibial_tubercle(lm, tibia: trimesh.Trimesh, side: str) -> None:
    knee, ankle, med, lat = (np.asarray(lm.get(f"{x}_{side}"), float) for x in ("knee_center", "ankle_center", "tibial_plateau_medial", "tibial_plateau_lateral"))
    up = (knee - ankle) / np.linalg.norm(knee - ankle)
    left = (lat - med) - up * ((lat - med) @ up)
    left /= np.linalg.norm(left)
    frame = np.array([left, up, np.cross(left, up) * (-1 if side == "R" else 1)])
    for i, u in enumerate(LEVELS, 1):
        a, b = (knee + np.array(q) @ frame for q in ((START, u, 60.0), (AIM, u, -40.0)))
        d = (b - a) / np.linalg.norm(b - a)
        t = np.sort((tibia.ray.intersects_location([a], [d])[0] - a) @ d)
        lm.add(f"tibial_tubercle_screw{i}_{side}", f"tibia_{side}", f"Tibial tubercle screw {i}, entry", f"脛骨結節のスクリュー {i} の刺入点", a + d * t[0])
        lm.add(f"tibial_tubercle_screw{i}_tip_{side}", f"tibia_{side}", f"Tibial tubercle screw {i}, tip", f"脛骨結節のスクリュー {i} の先端", a + d * (t[-1] - SHORT))
