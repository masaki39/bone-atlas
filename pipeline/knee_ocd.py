"""膝離断性骨軟骨炎: 大腿骨内側顆の病巣の中心と、かけらを留める 2 本のヘッドレススクリュー。

いちばん多い内側顆の、顆間窩寄りの荷重面に置く。fracture.ts の KNEE_OCD と同じ場所 (位置・大きさ・スクリューの向きは推定)。
"""

from __future__ import annotations

import numpy as np
import trimesh

CENTER = (-17.0, -2.0)  # 膝の中心から (外側, 前)
SCREWS = ((-21.0, -2.0), (-13.5, -2.0))  # 病巣の中心を通る前額面に並べる
SINK = 1.0  # 頭を軟骨の面より沈める
LENGTH = 22.0


def add_knee_ocd(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    k = 1.0 if side == "L" else -1.0
    c = np.asarray(lm.get(f"knee_center_{side}"))
    femur = meshes[f"femur_{side}"]

    def surface(x: float, z: float) -> np.ndarray:
        hit = femur.ray.intersects_location([c + [x * k, -60, z]], [[0, 1, 0]])[0]
        return hit[np.argmin(hit[:, 1])]

    lm.add(f"knee_ocd_{side}", f"femur_{side}", "Osteochondritis dissecans of the medial femoral condyle", "大腿骨内側顆の離断性骨軟骨炎の病巣", surface(*CENTER))
    for i, (x, z) in enumerate(SCREWS, 1):
        p = surface(x, z)
        lm.add(f"knee_ocd_screw{i}_entry_{side}", f"femur_{side}", f"Osteochondral fixation screw {i}, entry", f"骨軟骨片の固定スクリュー {i} の刺入点", p + [0, SINK, 0])
        lm.add(f"knee_ocd_screw{i}_tip_{side}", f"femur_{side}", f"Osteochondral fixation screw {i}, tip", f"骨軟骨片の固定スクリュー {i} の先端", p + [0, SINK + LENGTH, 0])
