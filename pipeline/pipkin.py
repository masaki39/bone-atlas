"""大腿骨頭骨折 (Pipkin II 型): 前内下方の骨片の、割れ目の縁の目印と、骨片を留める 2 本のヘッドレススクリュー。

割れ目の向き NORMAL は fracture.ts の HEAD_SPLIT と同じ (骨頭の中心から、外側・上・前。位置・向きは推定)。
"""

from __future__ import annotations

import numpy as np
import trimesh

NORMAL = (-0.55, -0.55, 0.63)
OFFSET = 8.0  # 2 本のスクリューの、骨片の中心からのずれ
SINK = 1.0  # 頭を軟骨の面より沈める
LENGTH = 32.0


def add_pipkin(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    k = 1.0 if side == "L" else -1.0
    c = np.asarray(lm.get(f"femoral_head_center_{side}"))
    femur = meshes[f"femur_{side}"]
    n = np.asarray(NORMAL) * [k, 1, 1]
    n /= np.linalg.norm(n)
    across = np.cross(n, [k, 0, 0])
    across /= np.linalg.norm(across)
    for i, s in enumerate((-1, 1), 1):
        hits = femur.ray.intersects_location([c + across * OFFSET * s], [n])[0]
        p = hits[np.argmin(np.linalg.norm(hits - c, axis=1))]
        lm.add(f"femoral_head_screw{i}_entry_{side}", f"femur_{side}", f"Femoral head fragment screw {i}, entry", f"大腿骨頭の骨片のスクリュー {i} の刺入点", p - n * SINK)
        lm.add(f"femoral_head_screw{i}_tip_{side}", f"femur_{side}", f"Femoral head fragment screw {i}, tip", f"大腿骨頭の骨片のスクリュー {i} の先端", p - n * (SINK + LENGTH))
