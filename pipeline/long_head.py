"""上腕二頭筋の長頭腱と、長頭・短頭の筋腹、腱固定術のアンカー。

位置は骨頭の中心から (外側, 上, 前 mm)。長頭腱は関節窩の上縁から骨頭の上を回り、結節間溝の底を通って上腕の前へ出る。
溝の位置は骨のメッシュの水平断から取った。筋腹は biceps.py の通り道を左右に分けたもので、形・太さとアンカーの位置は推定。
"""

from __future__ import annotations

import numpy as np
import trimesh

GROOVE = (  # 高さ、骨の軸の (外側, 前)、軸から見た溝の向き (外側から前へ、度)
    (8, (2, 1), 60), (1, (2, 1), 54), (-6, (2, 1), 54), (-13, (4, 1), 58), (-21, (9, 1), 68), (-31, (13, 0.5), 80),
)
LONG = ((5, 11, 7), (9, 12, 11), (9.5, 13, 12), (6, 10, 10), (0, 5, 4.5))  # biceps1〜5 からの外側へのずれと、半分の太さ (左右, 前後)
SHORT = ((-6, 10, 7), (-9, 12, 10), (-9.5, 12, 11), (-6, 9, 9), (0, 5, 4.5))
ANCHOR_Y = -60.0  # 腱固定術のアンカーの高さ (溝の下、大胸筋の付着部の高さのあたり)
ANCHOR = 12.0


def add_long_head(lm, scapula: trimesh.Trimesh, humerus: trimesh.Trimesh, side: str) -> None:
    k = np.array([1.0 if side == "L" else -1.0, 1, 1])
    c = np.asarray(lm.get(f"humeral_head_center_{side}"))
    sb, hb = f"scapula_{side}", f"humerus_{side}"

    def at(x: float, y: float, z: float) -> np.ndarray:
        return c + np.array([x, y, z]) * k

    def surface(o: np.ndarray, d: np.ndarray) -> np.ndarray:
        hit = humerus.ray.intersects_location([o + d * 80], [-d])[0]
        return hit[np.argmax(hit @ d)]

    def groove(y: float, axis: tuple[float, float], deg: float) -> tuple[np.ndarray, np.ndarray]:
        d = np.array([np.cos(np.radians(deg)), 0, np.sin(np.radians(deg))]) * k
        return surface(at(axis[0], y, axis[1]), d), d

    origin = np.asarray(lm.get(f"glenoid_superior_{side}")) + np.array([-1, 2.5, 0]) * k
    path = [(origin, 3.0, 1.3, sb)]
    first = groove(*GROOVE[0])
    a, b = (origin - c) / np.linalg.norm(origin - c), (first[0] - c) / np.linalg.norm(first[0] - c)
    w = np.arccos(np.clip(a @ b, -1, 1))
    for t in (0.25, 0.45, 0.65, 0.84):
        d = (np.sin((1 - t) * w) * a + np.sin(t * w) * b) / np.sin(w)
        path.append((surface(c, d) + d * 1.9, 3.0, 1.4, hb))
    for g in GROOVE:
        p, d = groove(*g)
        path.append((p + d * 2.0, 2.6, 1.7, hb))
    belly = [np.asarray(lm.get(f"biceps{i}_{side}")) for i in range(1, 6)]
    path += [(p + np.array([dx, 0, 0]) * k, bw, bh, hb) for p, (dx, bw, bh) in zip(belly, LONG)]
    for i, (p, bw, bh, bone) in enumerate(path, 1):
        lm.add(f"biceps_long{i}_{side}", bone, f"Long head of biceps, point {i}", f"上腕二頭筋長頭の通り道 {i}", p, w=bw, h=bh)

    v = (scapula.vertices - c) * k
    tip = scapula.vertices[np.argmax(np.where(v[:, 0] > -25, v[:, 2], -99))]  # 烏口突起の先
    short = [(tip + np.array([0, -3, 0]) * k, 3.5, 2.0)]
    top = belly[0] + np.array([SHORT[0][0], 0, 0]) * k
    short.append((short[0][0] * 0.45 + top * 0.55 + np.array([0, 0, 3]), 3.5, 2.5))
    short += [(p + np.array([dx, 0, 0]) * k, bw, bh) for p, (dx, bw, bh) in zip(belly, SHORT)]
    for i, (p, bw, bh) in enumerate(short, 1):
        lm.add(f"biceps_short{i}_{side}", hb if i > 2 else sb, f"Short head of biceps, point {i}", f"上腕二頭筋短頭の通り道 {i}", p, w=bw, h=bh)

    ring = humerus.section([0, 1, 0], at(0, ANCHOR_Y, 0)).vertices
    mid = (ring.min(0) + ring.max(0)) / 2
    d = np.array([0.1, 0, 1]) * k / np.hypot(0.1, 1)
    p = surface(mid, d)
    lm.add(f"biceps_tenodesis_{side}", hb, "Biceps tenodesis anchor", "長頭腱の固定のアンカー", p)
    lm.add(f"biceps_tenodesis_tip_{side}", hb, "Biceps tenodesis anchor tip", "長頭腱の固定のアンカーの先端", p - d * ANCHOR)
