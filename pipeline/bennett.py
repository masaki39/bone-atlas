"""ベネット骨折を留める 2 本の鋼線。1 本目は第1中手骨から大菱形骨へ、2 本目は第1中手骨から第2中手骨へ入れる。

どちらも小さな骨片は狙わず、整復した中手骨を動かないように留める。入れる高さ・向き・深さは推定。
"""

from __future__ import annotations

import numpy as np
import trimesh

LEVELS = (17.0, 24.0)  # CM 関節から遠位へ mm
BASE2 = 20.0  # 第2中手骨の基部から遠位へ mm
OUT = 9.0  # 骨から出ている長さ


def add_bennett(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    mc, tz, mc2 = (meshes[f"{b}_{side}"] for b in ("metacarpal1", "trapezium", "metacarpal2"))
    joint, mp = (np.asarray(lm.get(f"{x}_{side}")) for x in ("cmc_tunnel_entry", "thumb_mp"))
    axis = (mp - joint) / np.linalg.norm(mp - joint)

    def centre(mesh, o, d):
        v = mesh.section(d, o).vertices
        return (v.min(0) + v.max(0)) / 2

    def outer(mesh, p, d):
        hit = mesh.ray.intersects_location([p], [d])[0]
        return hit[np.argmax(hit @ d)]

    # 第2中手骨の軸の上の点
    ax2 = np.linalg.svd(mc2.vertices - mc2.vertices.mean(0), full_matrices=False)[2][0]
    ax2 *= np.sign(ax2 @ axis)
    t = mc2.vertices @ ax2
    m2 = centre(mc2, ax2 * (t.min() + BASE2), ax2)
    a, b = (centre(mc, joint + axis * x, axis) for x in LEVELS)
    # 1 本目: 橈背側から、髄腔をななめに通って大菱形骨の中心へ
    back = np.asarray(lm.get(f"cmc_tunnel_exit_{side}")) - joint
    back -= axis * (back @ axis)
    start = outer(mc, a, back / np.linalg.norm(back))
    c = np.asarray(lm.get(f"trapezium_center_{side}"))
    d1 = (c - start) / np.linalg.norm(c - start)
    d2 = (m2 - b) / np.linalg.norm(m2 - b)
    ends = ((start, c + d1 * 2), (outer(mc, b, -d2), outer(mc2, m2, d2) + d2 * 0.5))
    for i, (p, q) in enumerate(ends, 1):
        d = (q - p) / np.linalg.norm(q - p)
        lm.add(f"bennett_wire{i}_{side}", f"metacarpal1_{side}", f"Bennett fracture, wire {i}, outer end", f"ベネット骨折: 鋼線 {i} の外の端", p - d * OUT)
        lm.add(f"bennett_wire{i}_tip_{side}", f"metacarpal1_{side}", f"Bennett fracture, wire {i}, tip", f"ベネット骨折: 鋼線 {i} の先", q)
