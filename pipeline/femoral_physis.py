"""小児の大腿骨遠位骨端線損傷 (Salter-Harris II 型): 外側の骨幹端の骨片を留める、成長軟骨に平行な 2 本のスクリュー。

位置は下腿の座標系 (packages/core/src/fracture.ts の limbAxes("tibia_…") と同じ。原点は膝の中心。外側・近位・前 mm)。成人の骨に合わせた推定。
"""

from __future__ import annotations

import numpy as np
import trimesh

LEVELS = (61.0, 70.5)  # スクリューの高さ。成長軟骨の近位の面 (53) から、太さ 6.5 mm の半径と余裕をとる
FRONT = np.arange(4, 19, 1.5)  # 前後の位置の候補
TURN = np.radians(np.arange(-24, 25, 6))  # 水平面での向きの候補
SHORT = 2.0  # 反対側の皮質の手前で止める長さ


def add_femoral_physis(lm, femur: trimesh.Trimesh, side: str) -> None:
    knee, ankle, med, lat = (np.asarray(lm.get(f"{x}_{side}"), float) for x in ("knee_center", "ankle_center", "tibial_plateau_medial", "tibial_plateau_lateral"))
    up = (knee - ankle) / np.linalg.norm(knee - ankle)
    left = (lat - med) - up * ((lat - med) @ up)
    left /= np.linalg.norm(left)
    frame = np.array([left, up, np.cross(left, up) * (-1 if side == "R" else 1)])
    local = trimesh.Trimesh((femur.vertices - knee) @ frame.T, femur.faces if side == "L" else femur.faces[:, ::-1], process=False)
    query = trimesh.proximity.ProximityQuery(local)
    for i, level in enumerate(LEVELS, 1):
        c = np.array([(5.0, level, a) for a in FRONT for _ in TURN])
        d = np.array([(-np.cos(t), 0.0, np.sin(t)) for _ in FRONT for t in TURN])
        ends = []
        for s in (-1, 1):
            loc, ray, _ = local.ray.intersects_location(c, d * s)
            t = np.full(len(c), np.inf)
            np.minimum.at(t, ray, np.linalg.norm(loc - c[ray], axis=1))
            ends.append(t)
        ok = local.contains(c) & np.isfinite(ends[0]) & np.isfinite(ends[1])
        entry, tip = (c - d * ends[0][:, None])[ok], (c + d * (ends[1] - SHORT)[:, None])[ok]
        s = np.linspace(0.15, 0.85, 13)[:, None, None]
        gap = query.signed_distance((entry + s * (tip - entry)).reshape(-1, 3)).reshape(13, -1).min(0)
        j = int(np.argmax(gap))
        m = {"clearance": round(float(gap[j]), 2)}
        lm.add(f"femoral_metaphyseal_screw{i}_{side}", f"femur_{side}", f"Distal femoral metaphyseal screw {i}, entry", f"大腿骨遠位の骨幹端のスクリュー {i} の刺入点", knee + entry[j] @ frame, **m)
        lm.add(f"femoral_metaphyseal_screw{i}_tip_{side}", f"femur_{side}", f"Distal femoral metaphyseal screw {i}, tip", f"大腿骨遠位の骨幹端のスクリュー {i} の先端", knee + tip[j] @ frame, **m)
