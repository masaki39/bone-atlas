"""骨盤の前方創外固定: 寛骨臼の上 (下前腸骨棘) から後上方へ入れるピン。

刺入点の高さと向きを、軸から骨の表面までの余裕がもっとも大きくなるように総当たりで選ぶ (範囲は推定)。教材用の近似。
"""

from __future__ import annotations

import numpy as np
import trimesh

DEPTH = 70.0  # 骨の中の長さ (mm。推定)
OUTSIDE = 105.0  # 骨の外に出る長さ。皮膚と脂肪の厚みを越える (推定)


def add_pelvic_fixator(lm, hip: trimesh.Trimesh, side: str) -> None:
    k = 1.0 if side == "L" else -1.0
    c = np.asarray(lm.get(f"femoral_head_center_{side}"))
    along = np.arange(6.0, DEPTH + 1, 4.0)
    best = (-np.inf, None, None)
    for y in np.arange(32.0, 45.0, 2.0):
        v = hip.section(plane_origin=[0, c[1] + y, 0], plane_normal=[0, 1, 0]).vertices
        v = v[(v[:, 0] - c[0]) * k > -17]
        entry = v[np.argmax(v[:, 2])]
        # 狙う先: 坐骨切痕の上、上後腸骨棘の前 (骨頭中心から内側・上・後ろ)
        for x in np.arange(-47.0, -21.0, 4.0):
            for up in np.arange(56.0, 81.0, 4.0):
                d = c + [x * k, up, -50.0] - entry
                d /= np.linalg.norm(d)
                clear = float(trimesh.proximity.signed_distance(hip, entry + d * along[:, None]).min())
                if clear > best[0]:
                    best = (clear, entry, d)
    clear, entry, d = best
    ja = "左" if side == "L" else "右"
    b = f"hip_{side}"
    lm.add(f"pelvic_fixator_entry_{side}", b, f"Supra-acetabular pin, entry, {side}", f"寛骨臼の上のピンの刺入点({ja})", entry, clearance=round(clear, 2))
    lm.add(f"pelvic_fixator_tip_{side}", b, f"Supra-acetabular pin, tip, {side}", f"寛骨臼の上のピンの先端({ja})", entry + d * DEPTH)
    lm.add(f"pelvic_fixator_end_{side}", b, f"Supra-acetabular pin, outer end, {side}", f"寛骨臼の上のピンの外の端({ja})", entry - d * OUTSIDE)
