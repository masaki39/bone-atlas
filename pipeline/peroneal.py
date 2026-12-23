"""腓骨筋腱 (短腓骨筋腱・長腓骨筋腱) の外果のまわりの通り道と、上腓骨筋支帯。

腱は外果のうしろの溝を短腓骨筋腱が骨に接して、そのうしろの外側を長腓骨筋腱が通る。支帯は外果のうしろ外側の縁から、腱を押さえて踵骨の外側へ張る。
脱臼した長腓骨筋腱は、外果の外側の面へ乗り上げる。支帯は骨膜ごと腓骨の外側からはがれる (Eckert の I 型)。通り道・太さ・支帯の範囲・ずれの量はすべて推定。
"""

from __future__ import annotations

import numpy as np
import trimesh

# 足関節の中心から (外側, 上, 前) mm
BREVIS = ((19, 50, -24), (20, 28, -24), (20.5, 8, -24.5), (21, -8, -25), (23, -22, -26.5), (24.5, -34, -24), (26, -42, -14), (31, -48, 2))
LONGUS = ((21, 50, -29), (22, 28, -29), (23.5, 8, -29.5), (24, -8, -30), (26, -22, -31), (27, -37, -28), (27, -48, -17), (29, -55, -2), (35, -60, 14), (36, -64, 23), (24, -63, 32), (10, -58, 46), (9, -55, 60))
OUT = {2: (25, 28, -20), 3: (31, 8, -13), 4: (33, -8, -10), 5: (33.5, -21, -9), 6: (32, -35, -8), 7: (29.5, -47, -6.5)}  # 脱臼したときの長腓骨筋腱 (番号は 1 から)
# 支帯の 3 本の線 (高さごと)。前の縁から踵骨まで
ROWS = (-4, -13, -22)
SPR = ((25.3, 0, -19.6), (28, -1, -24.5), (29, -2.5, -30), (25.5, -5, -35), (15, -14, -38))
SPR_OUT = ((31, 0, 0), (36.5, 0, -8), (36, -1, -16), (30.5, -4, -30), (15, -14, -38))
SPR_OPEN = ((33, 4, -58), (31, 2, -52), (28, -1, -46), (23, -6, -41), (15, -14, -38))
BW, BH, LW, LH = 2.6, 1.4, 2.6, 1.8


def add_peroneal(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    k = 1.0 if side == "L" else -1.0
    o = np.asarray(lm.get(f"ankle_center_{side}"))
    bones = trimesh.util.concatenate([meshes[f"{x}_{side}"] for x in ("fibula", "talus", "calcaneus", "cuboid", "metatarsal5", "cuneiform1", "metatarsal1")])
    at = lambda q: o + np.array(q, float) * [k, 1, 1]

    def clear(p: np.ndarray, room: float) -> np.ndarray:
        p = p.copy()
        for _ in range(8):
            q, dist, _ = trimesh.proximity.closest_point(bones, p)
            sign = np.where(bones.contains(p), -1.0, 1.0)
            for i in np.flatnonzero(sign * dist < room):
                p[i] = q[i] + sign[i] * (p[i] - q[i]) / max(dist[i], 1e-6) * room
        return p

    def path(key: str, pts, en: str, ja: str, w: float, h: float, ids=None) -> None:
        for i, p in zip(ids or range(1, len(pts) + 1), pts):
            lm.add(f"{key}{i}_{side}", f"fibula_{side}", f"{en}, point {i}", f"{ja} {i}", p, w=w, h=h)

    end = [np.asarray(lm.get(f"peroneus_brevis{i}_{side}")) for i in (8, 9)]
    path("peroneal_brevis", [*clear(np.array([at(q) for q in BREVIS]), BH + 0.4), *end], "Peroneus brevis tendon behind the malleolus", "外果のうしろの短腓骨筋腱", BW, BH)
    path("peroneal_longus", clear(np.array([at(q) for q in LONGUS]), LH + 0.4), "Peroneus longus tendon", "長腓骨筋腱", LW, LH)
    path("peroneal_longus_out", clear(np.array([at(q) for q in OUT.values()]), LH + 0.4), "Dislocated peroneus longus tendon", "脱臼した長腓骨筋腱", LW, LH, list(OUT))

    calc = meshes[f"calcaneus_{side}"]
    fib = meshes[f"fibula_{side}"]
    for key, table, en, ja in (("spr", SPR, "Superior peroneal retinaculum", "上腓骨筋支帯"), ("spr_out", SPR_OUT, "Stripped superior peroneal retinaculum", "はがれた上腓骨筋支帯"), ("spr_open", SPR_OPEN, "Opened superior peroneal retinaculum", "開いた上腓骨筋支帯")):
        for r, y in enumerate(ROWS, 1):
            pts = np.array([at((a, b + y, c)) for a, b, c in table])
            foot = trimesh.proximity.closest_point(calc, [pts[-1] + [0, -6, 0]])[0][0]
            pts[-1] = foot + [k * 0.6, 0, -0.4]
            if key != "spr_open":
                q = trimesh.proximity.closest_point(fib, pts[:1])[0][0]
                pts[0] = q + (pts[0] - q) / np.linalg.norm(pts[0] - q) * 0.6
            pts[1:-1] = clear(pts[1:-1], 0.8)
            for i, p in enumerate(pts, 1):
                lm.add(f"{key}{r}_{i}_{side}", f"fibula_{side}", f"{en}, row {r}, point {i}", f"{ja} {r} 列目の点 {i}", p)
            if key == "spr":
                # アンカー: 支帯の付く縁から、腓骨の中へ前内側に向ける
                q = trimesh.proximity.closest_point(fib, pts[:1])[0][0]
                d = np.array([-0.45 * k, 0.1, 0.89])
                d /= np.linalg.norm(d)
                lm.add(f"spr_anchor{r}_{side}", f"fibula_{side}", f"Retinaculum anchor {r}", f"支帯のアンカー {r}", q)
                lm.add(f"spr_anchor{r}_tip_{side}", f"fibula_{side}", f"Retinaculum anchor {r}, tip", f"支帯のアンカー {r} の先端", q + d * 9)
