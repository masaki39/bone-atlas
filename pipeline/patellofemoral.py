"""膝蓋大腿関節症: 膝蓋骨と大腿骨滑車の、外側の傷んだ関節面の目印。

いちばん多いのは外側の関節面の関節症なので、膝蓋骨の外側の面の中央と、そこに向き合う滑車の面に置く (位置は推定)。
"""

from __future__ import annotations

import numpy as np
import trimesh

LATERAL = 8.0  # 膝蓋骨の中心から外側へ


def add_patellofemoral(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    k = 1.0 if side == "L" else -1.0
    c = np.asarray(lm.get(f"patella_center_{side}")) + [LATERAL * k, 0, 0]
    back = np.array([0, 0, -1.0])
    patella, femur = meshes[f"patella_{side}"], meshes[f"femur_{side}"]
    hit = patella.ray.intersects_location([c], [back])[0]
    p = hit[np.argmin(hit[:, 2])]
    lm.add(f"patellofemoral_wear_patella_{side}", f"patella_{side}", "Worn lateral facet of the patella", "膝蓋骨の傷んだ外側の関節面", p)
    q = trimesh.proximity.closest_point(femur, [p])[0][0]
    lm.add(f"patellofemoral_wear_trochlea_{side}", f"femur_{side}", "Worn lateral trochlea", "大腿骨滑車の傷んだ外側の関節面", q)
