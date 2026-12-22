"""膝蓋腱と大腿四頭筋 (遠位の腱と筋腹) の通り道、膝蓋腱・大腿四頭筋腱の縫合で膝蓋骨に縦に通す孔。

膝蓋骨の中心から (外側, 上 mm) で書き、骨の前の面に載せる。w と h は左右と前後の半分の太さ。太さ・筋の形・孔の間隔は推定。
膝蓋腱の付着部は脛骨粗面の点から遠位へ 12 mm まで (推定)。
"""

from __future__ import annotations

import numpy as np
import trimesh

# (外側, 上, w, h)
TENDON = ((0, -11, 15, 1.4), (1, -18, 14.5, 2.2), (2, -28, 14, 2.4), (4, -38, 13, 2.4), (5, -46, 12.5, 2.2), (5, -54, 12, 1.5))
# 1〜3 点目が筋腹 (上から)
QUADRICEPS = ((14, 150, 30, 15), (10, 115, 27, 12), (6, 80, 19, 6), (3, 50, 17, 3.6), (2, 28, 16.5, 3.4), (1, 17, 14, 1.6))
TUNNEL_X = 7.0


def add_patellar_tendon(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    k = np.array([1.0 if side == "L" else -1.0, 1, 1])
    c = np.asarray(lm.get(f"patella_center_{side}"))
    patella = meshes[f"patella_{side}"]
    bones = [patella, meshes[f"tibia_{side}"], meshes[f"femur_{side}"]]

    def front(x: float, y: float) -> float:
        o = c + np.array([x, y, 80.0]) * k
        hits = [m.ray.intersects_location([o], [[0, 0, -1.0]])[0] for m in bones]
        return max(h[:, 2].max() for h in hits if len(h)) - c[2]

    # 膝蓋腱: 膝蓋骨の下端から脛骨までは、前の面どうしを直線で結ぶ
    ys = [p[1] for p in TENDON]
    on = {i: front(TENDON[i][0], ys[i]) + TENDON[i][3] * 0.9 for i in (0, 1, 3, 4, 5)}
    on[2] = np.interp(-ys[2], [-ys[1], -ys[3]], [on[1], on[3]])
    for i, (x, y, w, h) in enumerate(TENDON):
        lm.add(f"patellar_tendon{i + 1}_{side}", f"{'patella' if i < 2 else 'tibia'}_{side}", f"Patellar tendon, point {i + 1}", f"膝蓋腱の通り道 {i + 1}", c + np.array([x, y, on[i]]) * k, w=w, h=h)
    for i, (x, y, w, h) in enumerate(QUADRICEPS, 1):
        z = front(x, y) + h * 0.9 + (1.5 if i < 5 else 0)
        if i == 5:  # 膝蓋骨のすぐ上は、膝蓋骨の前の面に続く
            z = front(1, 17) + 2.5
        lm.add(f"quadriceps{i}_{side}", f"patella_{side}", f"Quadriceps, point {i}", f"大腿四頭筋の通り道 {i}", c + np.array([x, y, z]) * k, w=w, h=h)
    for i, x in enumerate((-TUNNEL_X, TUNNEL_X, 0.0), 1):
        o = c + np.array([2 + x, 0, 0]) * k
        z = patella.ray.intersects_location([o + [0, 0, 60]], [[0, 0, -1.0]])[0][:, 2]
        o[2] = (z.min() + z.max()) / 2
        y = patella.ray.intersects_location([o + [0, -60, 0]], [[0, 1.0, 0]])[0][:, 1]
        if i < 3:
            lm.add(f"patellar_tunnel{i}_{side}", f"patella_{side}", f"Patellar tunnel {i}, lower end", f"膝蓋骨の縦の孔 {i} の下端", [o[0], y.min(), o[2]])
        name = f"patellar_tunnel{i}_tip" if i < 3 else "patellar_knot"
        en, ja = (f"Patellar tunnel {i}, upper end", f"膝蓋骨の縦の孔 {i} の上端") if i < 3 else ("Knot at the upper front of the patella", "膝蓋骨の上端の前の結び目")
        q = [o[0], y.max(), o[2]] if i < 3 else c + np.array([2, 11, front(2, 11)]) * k
        lm.add(f"{name}_{side}", f"patella_{side}", en, ja, q)
    lm.add(f"patellar_knot_low_{side}", f"patella_{side}", "Knot at the lower front of the patella", "膝蓋骨の下端の前の結び目", c + np.array([1, -7, front(1, -7)]) * k)
