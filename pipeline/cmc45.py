"""第4・第5手根中手関節の脱臼骨折: 有鈎骨のスクリュー 2 本と、中手骨の底を横に貫く鋼線。

位置は第4中手骨の長軸の座標系 (metacarpal_shaft.py。l: 橈側, u: 近位, a: 掌側) で決める。骨折の面は fracture.ts の HAMATE_SPLIT と同じ。高さと向きは推定。
"""

from __future__ import annotations

import numpy as np
import trimesh

SPLIT = np.array([0.0, 0.414, 0.91])  # 骨折の面に垂直で、掌側・近位へ向かう
SCREWS = ((-5.0, 59.5), (0.5, 60.5))  # 有鈎骨の背側から入れる点 (l, u)
DEPTH = 9.0  # 背側の皮質からの深さ mm (掌側の皮質は貫かない)
WIRE = ((-14.0, 50.0, 5.5), (10.0, 51.0, 0.5))  # 第5中手骨から第3中手骨へ通す線の上の 2 点
OUT = 8.0  # 骨から出ている長さ mm


def add_cmc45(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    head, base, radial = (np.asarray(lm.get(f"metacarpal4_{x}_{side}")) for x in ("head", "base", "radial"))
    up = (base - head) / np.linalg.norm(base - head)
    lat = radial - head
    lat -= (lat @ up) * up
    lat /= np.linalg.norm(lat)
    ant = np.cross(lat, up) * (1 if side == "L" else -1)
    R = np.array([lat, up, ant])
    world = lambda p: head + np.asarray(p) @ R  # noqa: E731
    hamate = meshes[f"hamate_{side}"]
    d = SPLIT @ R
    d /= np.linalg.norm(d)
    for i, (l, u) in enumerate(SCREWS, 1):
        c = world((l, u, 0.0))
        entry = hamate.ray.intersects_location([c], [-d])[0]
        entry = entry[np.argmin(entry @ d)]
        lm.add(f"cmc45_screw{i}_{side}", f"hamate_{side}", f"Hamate body fracture, screw {i}", f"有鈎骨体部骨折のスクリュー {i}", entry)
        lm.add(f"cmc45_screw{i}_tip_{side}", f"hamate_{side}", f"Hamate body fracture, screw {i} tip", f"有鈎骨体部骨折のスクリュー {i} の先", entry + d * DEPTH)
    p, q = (world(x) for x in WIRE)
    w = (q - p) / np.linalg.norm(q - p)
    hit = meshes[f"metacarpal5_{side}"].ray.intersects_location([p], [-w])[0]
    start = hit[np.argmin(hit @ w)]
    lm.add(f"cmc45_wire1_{side}", f"metacarpal5_{side}", "Wire across the metacarpal bases, outer end", "中手骨の底を貫く鋼線の外の端", start - w * OUT)
    lm.add(f"cmc45_wire1_tip_{side}", f"metacarpal5_{side}", "Wire across the metacarpal bases, tip", "中手骨の底を貫く鋼線の先", q)
