"""骨盤輪の固定のランドマーク: 腸骨仙骨スクリュー (S1) と、恥骨結合の上面のプレート。

スクリューは、仙骨と腸骨 (仙腸関節のすきまは骨とみなす) の中で、軸から骨の表面までの余裕が
もっとも大きい通り道を総当たりで選んだ位置。教材用の近似で、術前計画に使える精度ではない。
"""

from __future__ import annotations

import numpy as np
import trimesh

from femur import _exit
from screws import Depth

# S1 の上縁の前後の中点から見た、先端 (外側・上・前) と、そこから刺入点へ向かう向き (左。右は鏡映)
TIP = np.array([-1.4, -7.7, -3.9])
AXIS = np.array([70.6, -4.0, -25.0])
# 恥骨結合のプレートの点: 正中から外側への距離と、恥骨体の上面の前後の位置 (大腿骨頭中心から前へ)。0 は結合の上
PLATE = ((28.0, 42.0), (19.0, 47.0), (10.0, 48.0))


def add_pelvis(lm, meshes: dict[str, trimesh.Trimesh]) -> None:
    sac = meshes["sacrum"]
    s1 = (lm.get("S1_sup_ant") + lm.get("S1_sup_post")) / 2
    heads = {s: lm.get(f"femoral_head_center_{s}") for s in ("L", "R")}
    mid = (heads["L"] + heads["R"]) / 2
    for side, k in (("L", 1.0), ("R", -1.0)):
        hip = meshes[f"hip_{side}"]
        flip = np.array([k, 1, 1])
        tip, d = s1 + TIP * flip, AXIS * flip / np.linalg.norm(AXIS)
        entry = _exit(hip, tip, d)
        depth = Depth([sac, hip], np.minimum(tip, entry) - 25, np.maximum(tip, entry) + 25, gap=6)
        path = tip + d * np.arange(0, np.linalg.norm(entry - tip) - 6, 0.5)[:, None]
        clear = float(depth(path).min())
        ja = "左" if side == "L" else "右"
        lm.add(f"iliosacral_screw_entry_{side}", f"hip_{side}", f"Iliosacral screw entry, {side}", f"腸骨仙骨スクリュー刺入点({ja})", entry, clearance=round(clear, 2))
        lm.add(f"iliosacral_screw_tip_{side}", "sacrum", f"Iliosacral screw tip, {side}", f"腸骨仙骨スクリュー先端({ja})", tip)

        # 恥骨体は下ほど後ろへ傾くので、スクリューもそれに沿わせる
        down = np.array([0, -0.82, -0.57])
        for i, (x, z) in enumerate(PLATE, 1):
            top = _exit(hip, np.array([mid[0] + k * x, mid[1] - 15, mid[2] + z]), np.array([0, 1.0, 0]))
            # 骨の表面までの距離が、スクリューの半径 (1.75 mm) と余裕を割る手前で止める
            along = np.arange(6.0, 40.5, 0.5)
            near = trimesh.proximity.closest_point(hip, top + down * along[:, None])[1] < 2.4
            end = top + down * (along[max(int(np.argmax(near)) - 1, 0)] if near.any() else along[-1])
            n = i if side == "L" else 8 - i
            lm.add(f"symphysis_plate{n}", f"hip_{side}", f"Symphyseal plate, point {n}", f"恥骨結合プレートの位置 {n}", top)
            lm.add(f"symphysis_plate{n}_tip", f"hip_{side}", f"Symphyseal plate, screw {n} tip", f"恥骨結合プレートのスクリュー {n} の先端", end)
    a, b = lm.get("symphysis_plate3"), lm.get("symphysis_plate5")
    lm.add("symphysis_plate4", "hip_R", "Symphyseal plate, over the symphysis", "恥骨結合プレートの中央", (a + b) / 2)
