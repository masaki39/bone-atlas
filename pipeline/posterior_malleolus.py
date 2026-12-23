"""後果骨折 (後外側の骨片) を支える、脛骨のうしろのプレートとスクリュー。

座標は fracture.ts の limbAxes("tibia") と同じ (外側・近位・前。原点は膝の中心)。関節面は -357 mm 付近。
骨折の面は fracture.ts の POSTERIOR_MALLEOLUS と同じ値にする。高さ・向き・長さは推定。
"""

from __future__ import annotations

import numpy as np
import trimesh

from femur import _exit

LATERAL = 1.0  # プレートを置く内外の位置
LEVELS = (-348.0, -340.0, -331.0, -320.0, -308.0, -296.0, -284.0)
SCREWS = (1, 5, 6, 7)  # 1 は骨片を通して前へ締める。5 から上は骨幹で両方の皮質を通す
SHORT = 7.0  # 1 番の先を、前の皮質の手前で止める量


def add_posterior_malleolus(lm, tibia: trimesh.Trimesh, side: str) -> None:
    k = 1.0 if side == "L" else -1.0
    get = lambda x: np.asarray(lm.get(f"{x}_{side}"), dtype=float)
    knee, ankle = get("knee_center"), get("ankle_center")
    up = (knee - ankle) / np.linalg.norm(knee - ankle)
    w = get("tibial_plateau_lateral") - get("tibial_plateau_medial")
    lat = w - up * (w @ up)
    lat /= np.linalg.norm(lat)
    ant = np.cross(lat, up) * k
    for i, u in enumerate(LEVELS, 1):
        o = knee + up * u + lat * LATERAL + ant * 6
        p = _exit(tibia, o, -ant)
        n = -ant
        lm.add(f"posterior_malleolus_plate{i}_{side}", f"tibia_{side}", f"Posterior malleolar plate, point {i}", f"後果のプレートの位置 {i}", p, nx=n[0], ny=n[1], nz=n[2])
        if i in SCREWS:
            tip = _exit(tibia, o, ant) - ant * (SHORT if i == 1 else -1)
            lm.add(f"posterior_malleolus_plate{i}_tip_{side}", f"tibia_{side}", f"Posterior malleolar plate, screw {i} tip", f"後果のプレートのスクリュー {i} の先", tip)
