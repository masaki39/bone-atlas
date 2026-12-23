"""手首の背側第1区画: 長母指外転筋腱 (APL)・短母指伸筋腱 (EPB)、2 本を押さえる伸筋支帯、その上を通る橈骨神経浅枝。

位置は橈骨茎状突起の先端から (外側, 上, 前) mm。通り道・太さ・支帯の範囲・神経の位置はすべて推定。
"""

from __future__ import annotations

import numpy as np
import trimesh

APL = ((-21, 72, -29), (-12, 54, -24), (-3.5, 36, -12.5), (1.5, 22, -3), (4, 9, -0.5), (4, -1, 4.5), (6.5, -8, 12), (9.5, -13.5, 16))
EPB = ((-26, 64, -31), (-16, 49, -28), (-6.5, 34, -18), (-0.5, 21, -8), (2, 9, -6), (3, -2, -1), (6.5, -10, 6), (13, -20, 10.5), (24, -30, 18.5), (30.5, -40, 22.5), (33, -47.5, 27))
NERVE = ((-9, 88, -15), (-4, 66, -16), (1.5, 46, -15), (6, 28, -11), (8.5, 12, -9), (9, -2, -5), (13, -15, 2))
ROWS = (22, 17, 12, 7, 3)  # 支帯の高さ
OUT = np.array([0.88, 0, -0.47])  # 区画の外向き
ALONG = np.array([0.47, 0, 0.88])  # 掌側へ
SIZE = {"apl": (2.6, 1.3), "epb": (1.6, 1.0)}


def add_first_compartment(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    k = np.array([1.0 if side == "L" else -1.0, 1, 1])
    o = np.asarray(lm.get(f"radial_styloid_{side}"))
    bones = trimesh.util.concatenate([meshes[f"{x}_{side}"] for x in ("radius", "scaphoid", "trapezium", "metacarpal1", "finger1")])
    b = f"radius_{side}"

    def clear(pts, room: float) -> np.ndarray:
        p = o + np.array(pts, float) * k
        for _ in range(8):
            q, dist, _ = trimesh.proximity.closest_point(bones, p)
            sign = np.where(bones.contains(p), -1.0, 1.0)
            for i in np.flatnonzero(sign * dist < room):
                p[i] = q[i] + sign[i] * (p[i] - q[i]) / max(dist[i], 1e-6) * room
        return p

    lines = {}
    for key, pts, en, ja in (("apl", APL, "Abductor pollicis longus tendon", "長母指外転筋腱"), ("epb", EPB, "Extensor pollicis brevis tendon", "短母指伸筋腱")):
        w, h = SIZE[key]
        lines[key] = clear(pts, h + 0.3)
        for i, p in enumerate(lines[key], 1):
            lm.add(f"{key}{i}_{side}", b, f"{en}, point {i}", f"{ja} {i}", p, w=w, h=h)
    for i, p in enumerate(clear(NERVE, 4), 1):
        lm.add(f"superficial_radial_nerve{i}_{side}", b, f"Superficial radial nerve, point {i}", f"橈骨神経浅枝 {i}", p)

    radius = meshes[b]
    at = lambda p, y: np.array([np.interp(o[1] + y, p[::-1, 1], p[::-1, a]) for a in range(3)])
    out, along = OUT * k, ALONG * k
    for r, y in enumerate(ROWS, 1):
        a, e = at(lines["apl"], y), at(lines["epb"], y)
        foot = [trimesh.proximity.closest_point(radius, [q])[0][0] for q in (a + along * 5.5 - out * 1.5, e - along * 4.5 - out * 1.5)]
        row = [foot[0], a + along * 2.6 + out * 1.0, a + out * 2.0, e + out * 1.8, e - along * 1.9 + out * 0.8, foot[1]]
        for i, p in enumerate(row, 1):
            lm.add(f"first_compartment{r}_{i}_{side}", b, f"First extensor compartment roof, row {r}, point {i}", f"背側第1区画の支帯 {r} 列目の点 {i}", p)
