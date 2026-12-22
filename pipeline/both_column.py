"""寛骨臼の両柱骨折の、骨盤の内側からの固定 (分界線に沿うプレートと 2 本の長いスクリュー) と、横骨折の前柱スクリュー。

位置は大腿骨頭の中心から (外側・上・前 mm) で書く。どれもこのモデルの骨に合わせた推定で、スクリューは骨の余裕が
大きい通り道を探した結果。
"""

from __future__ import annotations

import numpy as np
import trimesh

from femur import _exit
from pelvis import HipBone
from screws import Depth

# 骨の中の点。ここから OUT の向きへ出た面をプレートが通る (後ろ: 仙腸関節の前 → 前: 恥骨体)
BRIM = ((-14, 58, -16), (-15, 49, -6), (-16, 40, 4), (-21, 30, 14), (-28, 20, 21), (-37, 10, 28), (-47, 2, 34), (-57, -7, 39), (-67, -11, 45))
OUT = (-0.35, 0.75, 0.56)
BRIM_SCREWS = (1, 2, 8, 9)
# (刺入点の側, 先端)。1: 腸骨窩から後柱を通って坐骨へ、2: 前下腸骨棘の下から関節の上を通って後ろの腸骨へ
COLUMNS = (((-14, 52, -4), (-34, -44, -36)), ((24, 46, 30), (-32, 66, -44)))
# 横骨折の前柱スクリュー: 関節の上の腸骨の外側から前柱を通り、恥骨上枝へ
ANTERIOR = ((14, 48, 0), (-48, -6, 36))

SCREWS = (
    ("column_screw1", "Posterior column screw", "後柱スクリュー"),
    ("column_screw2", "Supra-acetabular screw", "寛骨臼上部のスクリュー"),
    ("anterior_column_screw1", "Anterior column screw", "前柱スクリュー"),
)


def add_both_column(lm, hip: trimesh.Trimesh, side: str) -> None:
    k = np.array([1.0 if side == "L" else -1.0, 1, 1])
    c = np.asarray(lm.get(f"femoral_head_center_{side}"))
    b = f"hip_{side}"
    world = lambda p: c + np.array(p, float) * k
    bone = HipBone(hip, c)
    out = np.array(OUT) * k / np.linalg.norm(OUT)
    grid = sorted(((x, y) for x in np.arange(-0.9, 0.91, 0.3) for y in np.arange(-0.9, 0.91, 0.3)), key=lambda q: np.hypot(*q))
    for i, q in enumerate(BRIM, 1):
        p, n = bone.seat(_exit(hip, world(q), out), out)
        lm.add(f"brim_plate{i}_{side}", b, f"Pelvic brim plate, point {i}", f"分界線のプレートの位置 {i}", p, nx=n[0], ny=n[1], nz=n[2])
        if i in BRIM_SCREWS:
            u = np.cross(n, [0, 0, 1.0])
            u /= np.linalg.norm(u)
            w = np.cross(n, u)
            lm.add(f"brim_plate{i}_tip_{side}", b, f"Pelvic brim plate, screw {i} tip", f"分界線のプレートのスクリュー {i} の先端", bone.drill(p, [-n + u * x + w * y for x, y in grid], 45))
    depth = Depth([hip], hip.bounds[0] - 5, hip.bounds[1] + 5)
    for i, (q, t) in enumerate((*COLUMNS, ANTERIOR)):
        a, tip = world(q), world(t)
        d = (a - tip) / np.linalg.norm(a - tip)
        # 骨の中の点から手前へ、はじめに骨の外へ出る所を刺入点にする
        hits = np.sort((hip.ray.intersects_location([a], [d])[0] - a) @ d)
        entry = a + d * hits[hits > 0][0]
        path = tip + (entry - tip) * np.linspace(0, 1 - 6 / np.linalg.norm(entry - tip), 200)[:, None]
        key, name, ja = SCREWS[i]
        lm.add(f"{key}_{side}", b, f"{name}, entry", f"{ja}の刺入点", entry, clearance=round(float(depth(path).min()), 2))
        lm.add(f"{key}_tip_{side}", b, f"{name}, tip", f"{ja}の先端", tip)
