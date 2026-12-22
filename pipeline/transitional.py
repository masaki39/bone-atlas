"""移行期の足関節の骨折 (Tillaux 骨折・三平面骨折): 前下脛腓靱帯の縁の線と、骨端のスクリュー。

位置は下腿の座標系 (fracture.ts の limbAxes("tibia") と同じ。外側・近位・前 mm、原点は膝の中心)。靱帯の付着部、スクリューの高さと向きは推定。
"""

from __future__ import annotations

import numpy as np
import trimesh

from mpfl import _taut

# 前下脛腓靱帯の上縁と下縁: (脛骨の骨端の前外側, 腓骨の前縁)
AITFL = (((16, -349.5, 15), (20, -357, 0)), ((18, -356.5, 13), (23, -365, 2)))
SCREWS = [(5.0, u, a) for u in (-353, -352.2, -351.4) for a in (6.0, 8.0, 10.0)]  # 骨端のスクリューが通る所の候補。成長軟骨と関節面の間
TOWARD = np.arange(48, 58, 3.0)  # 入れる向き (外側を 0 度、前を 90 度とした、刺入点の側)
SHORT = 7.0  # 反対側の皮質の手前で止める量 (mm)


def add_transitional(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    k = 1.0 if side == "L" else -1.0
    get = lambda x: np.asarray(lm.get(f"{x}_{side}"), dtype=float)
    tibia, fibula = meshes[f"tibia_{side}"], meshes[f"fibula_{side}"]
    knee, ankle = get("knee_center"), get("ankle_center")
    up = (knee - ankle) / np.linalg.norm(knee - ankle)
    w = get("tibial_plateau_lateral") - get("tibial_plateau_medial")
    lat = w - up * (w @ up)
    lat /= np.linalg.norm(lat)
    ant = np.cross(lat, up) * k
    world = lambda q: knee + lat * q[0] + up * q[1] + ant * q[2]
    seat = lambda bone, q: trimesh.proximity.closest_point(bone, [world(q)])[0][0]

    both = trimesh.util.concatenate([tibia, fibula])
    for edge, (p, q), en, ja in zip(("upper", "lower"), AITFL, ("upper border", "lower border"), ("上縁", "下縁")):
        pts = _taut(both, seat(tibia, p), seat(fibula, q), lat * 0.4 + ant)
        for i, x in enumerate(pts, 1):
            lm.add(f"aitfl_{edge}{i}_{side}", f"{'fibula' if i == len(pts) else 'tibia'}_{side}", f"Anterior inferior tibiofibular ligament, {en} {i}", f"前下脛腓靱帯の{ja} {i}", x)

    best = None
    for c in map(world, SCREWS):
        for deg in np.radians(TOWARD):
            d = -(lat * np.cos(deg) + ant * np.sin(deg))  # 前外側から後内側へ。成長軟骨に平行
            ends = [np.linalg.norm(tibia.ray.intersects_location([c], [d * s])[0] - c, axis=1).min() for s in (-1, 1)]
            entry, tip = c - d * ends[0], c + d * (ends[1] - SHORT)
            gap = float(trimesh.proximity.signed_distance(tibia, np.linspace(entry + d * 5, tip, 15)).min())
            if best is None or gap > best[0]:
                best = (gap, entry, tip)
    gap, entry, tip = best
    lm.add(f"epiphyseal_screw_{side}", f"tibia_{side}", "Distal tibial epiphyseal screw, entry", "脛骨遠位の骨端のスクリューの刺入点", entry, clearance=round(gap, 2))
    lm.add(f"epiphyseal_screw_tip_{side}", f"tibia_{side}", "Distal tibial epiphyseal screw, tip", "脛骨遠位の骨端のスクリューの先端", tip, clearance=round(gap, 2))
