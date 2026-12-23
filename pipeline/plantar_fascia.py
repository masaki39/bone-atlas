"""足底腱膜 (中央の束): 踵骨隆起の内側突起から、5 本の指の基節骨の底へ向かう 5 本の帯。

起始は内側から並べ、足の裏の骨の面より下を通す。幅・厚さ・土踏まずでの高さはすべて推定。厚さは踵の近くで約 3 mm。
"""

from __future__ import annotations

import numpy as np
import trimesh

STEPS = (0.0, 0.08, 0.2, 0.36, 0.55, 0.75, 0.9, 1.0)
WIDTH = (1.9, 2.1, 2.4, 2.8, 3.4, 3.6, 3.2, 2.6)  # 帯の幅の半分
THICK = (1.6, 1.5, 1.3, 1.0, 0.8, 0.7, 0.6, 0.5)  # 厚さの半分


def add_plantar_fascia(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    sx = 1.0 if side == "L" else -1.0
    heel = meshes[f"calcaneus_{side}"]
    v = heel.vertices
    low = v[:, 1].min()
    # 踵の裏の、内側寄りの底 (内側突起) の前の縁
    pad = v[v[:, 1] < low + 4]
    front, inner = pad[:, 2].max(), (pad[:, 0] * sx).min()
    bones = trimesh.util.concatenate([m for k, m in meshes.items() if k.endswith(f"_{side}") and k.startswith(("calcaneus", "cuboid", "navicular", "cuneiform", "metatarsal", "toe"))])

    def below(p, w: float) -> float:
        """p の上にある骨の、いちばん低い面の高さ"""
        x, z = np.meshgrid(p[0] + np.linspace(-w, w, 3), p[2] + np.array([-3, 0, 3]))
        up, _, _ = bones.ray.intersects_location(np.column_stack([x.ravel(), np.full(x.size, low - 40), z.ravel()]), np.tile([0.0, 1.0, 0.0], (x.size, 1)), multiple_hits=False)
        return up[:, 1].min() if len(up) else np.inf

    for ray in range(1, 6):
        t = meshes[f"toe{ray}_{side}"].vertices
        m = meshes[f"metatarsal{ray}_{side}"].vertices
        head = m[m[:, 2] > m[:, 2].max() - 14]
        base = t[t[:, 2] < t[:, 2].min() + 7]
        end = np.array([base[:, 0].mean(), base[:, 1].min() - 0.8, base[:, 2].max()])
        x0 = (inner + 4 + (ray - 1) * 3.2) * sx
        start = np.array([x0, low, front - 0.5])
        start[1] = min(below(start, WIDTH[0]), low + 4) - THICK[0] - 0.3
        under = np.array([head[:, 0].mean(), head[:, 1].min() - 1.6, head[:, 2].mean()])
        for i, (s, w, h) in enumerate(zip(STEPS, WIDTH, THICK), 1):
            if s < 0.9:
                p = start + (under - start) * (s / 0.9)
                p[1] += 5.0 * np.sin(np.pi * s / 0.9)  # 土踏まずで少し上がる
            else:
                p = under if s == 0.9 else end
            p = np.array([p[0], min(p[1], below(p, w) - h - 0.3), p[2]])  # 骨の下を通す
            lm.add(f"plantar_fascia{ray}_{i}_{side}", f"calcaneus_{side}", f"Plantar fascia, band {ray}, point {i}", f"足底腱膜 {ray} 本目の点 {i}", p, w=w, h=h)
