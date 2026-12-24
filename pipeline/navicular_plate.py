"""足の舟状骨の体部骨折 (Sangeorzan 3 型) を留める、背側のプレートの位置とスクリュー。

かかとの座標系 (fracture.ts の heel。l: 外側, u: 上, a: 前) で、砕けた中央の内側と外側に 2 本ずつ入れる。位置と深さは推定。
"""

from __future__ import annotations

import numpy as np
import trimesh

from charcot import _frame

ACROSS = (-39.0, -34.0, -27.5, -21.5, -17.0)  # 内側から外側へ。3 番目は砕けた所の上
LEVEL = 48.5  # 前後の位置 mm (距骨と楔状骨の関節面のまん中)
DEPTH = 13.0


def add_navicular_plate(lm, mesh: trimesh.Trimesh, side: str) -> None:
    facet, (lat, up, fwd) = _frame(lm, side)
    for i, l in enumerate(ACROSS, 1):
        d = up + lat * (l + 27.5) * 0.028  # 甲の丸みに合わせて、端のスクリューほど外から内へ向ける
        d /= np.linalg.norm(d)
        o = facet + lat * l + up * -1 + fwd * LEVEL
        hit = mesh.ray.intersects_location([o], [d])[0]
        p = hit[np.argmax(hit @ d)]
        lm.add(f"navicular_plate{i}_{side}", f"navicular_{side}", f"Navicular plate, point {i}", f"舟状骨のプレートの位置 {i}", p)
        if i != 3:
            far = mesh.ray.intersects_location([p - d * 0.5], [-d])[0]
            room = np.linalg.norm(far - p, axis=1).min() if len(far) else DEPTH
            lm.add(f"navicular_plate{i}_tip_{side}", f"navicular_{side}", f"Navicular plate, screw {i} tip", f"舟状骨のプレートのスクリュー {i} の先", p - d * min(DEPTH, room - 1))
