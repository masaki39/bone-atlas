"""橈骨神経の通り道と、上腕骨骨幹部骨折のうしろのプレートの位置。

神経は上腕骨の長さの約 40% の高さでうしろの面の内側の縁に入り、約 57% で外側の縁から出て、外側上顆の前へ回る
(PMC10065362、PMC13219995)。骨のまわりの向きと、骨から離す量は推定。
プレートは骨幹のうしろの面から、遠位で外側の柱へ寄る。
"""

from __future__ import annotations

import numpy as np
import trimesh

from femur import _centroid, _exit

W, H = 2.2, 1.6  # 神経の半分の幅と厚み (推定)
# 上端からの長さの割合 (%)、骨の軸のまわりの向き (度。0 = 外側、90 = 前、-90 = うしろ、-180 = 内側)、骨の面からのすき間 (mm)
NERVE = ((20, -188, 14), (28, -176, 9), (34, -160, 5), (40.3, -138, 1.2), (45, -112, 0.6), (49.5, -84, 0.6), (53.5, -56, 0.6), (57.3, -30, 1), (63, -8, 2), (69, 14, 3), (76, 36, 4), (84, 46, 5), (92, 52, 5), (99, 56, 6))
# プレートと重なる点を、プレートの厚みの分だけ持ち上げる量 (mm)。番号は 1 から
OVER = {4: 2.0, 5: 4.2, 6: 4.6, 7: 3.6, 8: 1.4}
PLATE = ((37.5, 0), (42, 0), (46.5, 0), (51, 0), (57, 0.5), (64, 1.5), (70.5, 3), (75, 4), (79.5, 5), (84, 6))  # 長さの割合 (%) と、中心から外側への距離
SCREWS = (1, 2, 3, 4, 7, 8, 9, 10)


def add_humeral_shaft(lm, mesh: trimesh.Trimesh, side: str) -> None:
    k = 1.0 if side == "L" else -1.0
    b = f"humerus_{side}"
    v = mesh.vertices
    top, low = v[:, 1].max(), v[:, 1].min()
    y, back = np.array([0, 1.0, 0]), np.array([0, 0, -1.0])

    def level(pct: float) -> np.ndarray:
        h = top - (top - low) * pct / 100
        return _centroid(mesh, v[np.abs(v[:, 1] - h) < 12].mean(0) * [1, 0, 1] + [0, h, 0], y)

    centers = [level(p) for p, *_ in NERVE]
    for i, ((_, deg, gap), c) in enumerate(zip(NERVE, centers), 1):
        a = np.radians(deg)
        d = np.array([k * np.cos(a), 0, np.sin(a)])
        r = float(np.linalg.norm(_exit(mesh, c, d) - c))
        for key, more in (("radial_nerve", 0.0), ("radial_nerve_over", OVER.get(i, 0.0))):
            text = (" lying over the plate", " (プレートの上)") if more or key.endswith("over") else ("", "")
            lm.add(f"{key}{i}_{side}", b, f"Radial nerve{text[0]}, point {i}", f"橈骨神経{text[1]} {i}", c + d * (r + gap + H + more), w=W, h=H, ox=round(float(d[0]), 3), oz=round(float(d[2]), 3))

    for i, (pct, out) in enumerate(PLATE, 1):
        o = level(pct) + np.array([k * out, 0, 0])
        p = _exit(mesh, o, back)
        near = [p] + [p + np.array(q) for q in ((4, 0, 0), (-4, 0, 0), (0, 4, 0), (0, -4, 0))]
        n = mesh.face_normals[trimesh.proximity.closest_point(mesh, near)[2]].mean(0)
        n /= np.linalg.norm(n)
        lm.add(f"humeral_shaft_plate{i}_{side}", b, f"Posterior humeral plate, point {i}", f"上腕骨のうしろのプレートの位置 {i}", p, **{f"n{a}": round(float(x), 3) for a, x in zip("xyz", n)})
        if i in SCREWS:
            lm.add(f"humeral_shaft_plate{i}_tip_{side}", b, f"Posterior humeral plate, screw {i} tip", f"上腕骨のうしろのプレートのスクリュー {i} の先端", _exit(mesh, o, -back))
