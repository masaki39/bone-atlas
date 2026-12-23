"""第4中手骨の骨幹部骨折: 長軸の座標系の 3 点と、背側のプレート・スクリュー。

骨折の面は fracture.ts の MC4_SHAFT と同じ (骨頭の中心から 22 mm 近位を通る短い斜骨折)。高さ・大きさは推定。
"""

from __future__ import annotations

import numpy as np
import trimesh

from femur import _exit

LEVELS = (4.0, 10.0, 16.0, 28.5, 34.5, 40.5)  # 骨頭の中心からの高さ (mm)。骨折の上下に 3 本ずつ


def add_metacarpal_shaft(lm, mc4: trimesh.Trimesh, mc2: trimesh.Trimesh, side: str) -> None:
    k = 1.0 if side == "L" else -1.0
    b = f"metacarpal4_{side}"
    v = mc4.vertices
    up = np.linalg.svd(v - v.mean(0), full_matrices=False)[2][0]
    up *= np.sign(up[1])
    t = v @ up
    head = v[t < t.min() + 10].mean(0)
    h2 = mc2.vertices[mc2.vertices[:, 1] < mc2.vertices[:, 1].min() + 10].mean(0)
    lat = h2 - head
    lat -= (lat @ up) * up
    lat /= np.linalg.norm(lat)
    ant = np.cross(lat, up) * k
    lm.add(f"metacarpal4_head_{side}", b, "Head of fourth metacarpal, centre", "第4中手骨頭の中心", head)
    lm.add(f"metacarpal4_base_{side}", b, "Long axis of fourth metacarpal, near the base", "第4中手骨の長軸 (底の側)", head + up * 45)
    lm.add(f"metacarpal4_radial_{side}", b, "Radial side of the fourth metacarpal head", "第4中手骨頭の橈側", _exit(mc4, head, lat))
    for i, u in enumerate(LEVELS, 1):
        q = mc4.section(plane_origin=head + up * u, plane_normal=up).vertices - head
        l, a = q @ lat, q @ ant
        o = head + up * u + lat * (l.min() + l.max()) / 2 + ant * (a.min() + a.max()) / 2
        lm.add(f"metacarpal4_plate{i}_{side}", b, f"Fourth metacarpal plate, point {i}", f"第4中手骨のプレートの位置 {i}", _exit(mc4, o, -ant), nx=-ant[0], ny=-ant[1], nz=-ant[2])
        lm.add(f"metacarpal4_plate{i}_tip_{side}", b, f"Fourth metacarpal plate, screw {i} tip", f"第4中手骨のプレートのスクリュー {i} の先", _exit(mc4, o, ant) + ant * 0.7)
