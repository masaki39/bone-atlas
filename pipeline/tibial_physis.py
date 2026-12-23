"""小児の脛骨近位骨端線損傷: 骨幹端の内側と外側から入れ、成長軟骨を横切って骨端に入る 2 本の交差する鋼線。

位置は下腿の座標系 (packages/core/src/fracture.ts の limbAxes("tibia_…") と同じ。原点は膝の中心。外側・近位・前 mm)。
先端は関節面の手前で止める。成人の骨に合わせた推定。
"""

from __future__ import annotations

import numpy as np
import trimesh

PHYSIS = -16.0  # 成長軟骨の高さ (packages/core/src/fracture.ts の PROXIMAL_TIBIAL_PHYSIS)
TIP = -7.0  # 先端の高さ
# 進む向き (外側へ +)、成長軟骨を横切る所の外側の範囲
PINS = ((1, (22.0, 32.0)), (-1, (-22.0, -8.0)))


def add_tibial_physis(lm, tibia: trimesh.Trimesh, side: str) -> None:
    knee, ankle, med, lat = (np.asarray(lm.get(f"{x}_{side}"), float) for x in ("knee_center", "ankle_center", "tibial_plateau_medial", "tibial_plateau_lateral"))
    up = (knee - ankle) / np.linalg.norm(knee - ankle)
    left = (lat - med) - up * ((lat - med) @ up)
    left /= np.linalg.norm(left)
    frame = np.array([left, up, np.cross(left, up) * (-1 if side == "R" else 1)])
    local = trimesh.Trimesh((tibia.vertices - knee) @ frame.T, tibia.faces if side == "L" else tibia.faces[:, ::-1], process=False)
    query = trimesh.proximity.ProximityQuery(local)
    for i, (sign, (lo, hi)) in enumerate(PINS, 1):
        c, d = [], []
        for x in np.arange(lo, hi + 0.1, 2.0):
            for z in np.arange(-10, 9, 3.0):
                for lean in np.radians(np.arange(30, 53, 3)):
                    for tilt in np.radians(np.arange(-24, 9, 4)):  # 外側は腓骨の前から入れる
                        v = np.array([sign * np.tan(lean), 1.0, np.tan(tilt)])
                        c.append((x, PHYSIS, z))
                        d.append(v / np.linalg.norm(v))
        c, d = np.array(c, float), np.array(d)
        loc, ray, _ = local.ray.intersects_location(c, -d)
        t = np.full(len(c), np.inf)
        np.minimum.at(t, ray, np.linalg.norm(loc - c[ray], axis=1))
        entry, tip = c - d * t[:, None], c + d * ((TIP - PHYSIS) / d[:, 1])[:, None]
        ok = np.isfinite(t) & (entry[:, 1] < -42) & (entry[:, 1] > -78) & ((entry[:, 2] > 2) | (sign > 0))
        d, entry, tip = d[ok], entry[ok], tip[ok]
        s = np.linspace(0, 1, 15)[:, None, None]
        length = np.linalg.norm(tip - entry, axis=1)[:, None]
        gap = query.signed_distance((entry + d * (8 + s * (length - 8))).reshape(-1, 3)).reshape(15, -1).min(0)
        j = int(np.argmax(gap))
        m = {"clearance": round(float(gap[j]), 2)}
        lm.add(f"tibial_physis_pin{i}_{side}", f"tibia_{side}", f"Proximal tibial physis pin {i} entry", f"脛骨近位骨端線の鋼線 {i} の刺入点", knee + entry[j] @ frame, **m)
        lm.add(f"tibial_physis_pin{i}_tip_{side}", f"tibia_{side}", f"Proximal tibial physis pin {i} tip", f"脛骨近位骨端線の鋼線 {i} の先端", knee + tip[j] @ frame, **m)
