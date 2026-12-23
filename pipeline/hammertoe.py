"""第2趾 (ハンマー趾): MTP 関節の座標系と、PIP 関節固定術の鋼線。

座標は第2中足骨の骨頭の中心から (外側 l, 背側 u, 遠位 a mm)。packages/core/src/fracture.ts の座標系 "toe2Axis" と同じ。
骨を切る位置は fracture.ts の hammertoe と同じ値にする。鋼線は、固定した位置 (中節骨と末節骨を近位へ寄せた形) の 3 つの骨の中をまっすぐ通す。
切る量と鋼線の位置は推定。
"""

from __future__ import annotations

import itertools

import numpy as np
import trimesh

CUTS = (31.0, 37.0)  # 基節骨の骨頭と中節骨の付け根を切る位置


def add_hammertoe(lm, toe: trimesh.Trimesh, side: str) -> None:
    k = 1.0 if side == "L" else -1.0
    o = np.asarray(lm.get(f"metatarsal2_head_{side}"))
    parts = sorted(toe.split(only_watertight=False), key=lambda m: m.vertices[:, 2].mean())
    prox = parts[0].vertices
    d = np.linalg.svd(prox - prox.mean(0), full_matrices=False)[2][0]
    a = d * np.sign(d[2])
    left = np.array([k, 0, 0]) - a * a[0] * k
    left /= np.linalg.norm(left)
    up = np.cross(a, left) * k
    frame = np.array([left, up, a])
    lm.add(f"toe2_axis_{side}", f"toe2_{side}", "Second toe, axis of the proximal phalanx", "第2趾の基節骨の長軸の向き", o + a * 20)

    local = [trimesh.Trimesh((m.vertices - o) @ frame.T, m.faces if k > 0 else m.faces[:, ::-1]) for m in parts]
    gap = CUTS[1] - CUTS[0]
    for m in local[1:]:
        m.vertices = m.vertices - [0, 0, gap]
    tip = local[2].bounds[1][2]
    # 骨の中の点での余裕が最大になる直線を選ぶ
    joints = (CUTS[0], local[2].bounds[0][2] + 0.5)  # 骨と骨の境目は数えない
    zs = [z for z in np.arange(9, tip - 2, 1.5) if min(abs(z - j) for j in joints) > 1.8]
    near = [trimesh.proximity.ProximityQuery(m) for m in local]
    mid = lambda m, z: m.vertices[np.abs(m.vertices[:, 2] - z) < 4][:, :2].mean(0)
    p0, p1 = mid(local[0], 8), mid(local[2], tip - 5)
    best = (-np.inf, p0, p1)
    # 1 mm 刻みで探してから、そのまわりを 0.5 mm 刻みで詰める
    for span, step in ((2, 1.0), (0.5, 0.5)):
        c0, c1 = best[1], best[2]
        for shift in itertools.product(np.arange(-span, span + 0.01, step), repeat=4):
            q0, q1 = c0 + shift[:2], c1 + shift[2:]
            pts = np.array([[*(q0 + (q1 - q0) * (z - 8) / (tip - 5 - 8)), z] for z in zs])
            depth = np.max([q.signed_distance(pts) for q in near], axis=0).min()
            if depth > best[0]:
                best = (depth, q0, q1)
    depth, q0, q1 = best
    at = lambda z: o + np.array([*(q0 + (q1 - q0) * (z - 8) / (tip - 5 - 8)), z]) @ frame
    b = f"metatarsal2_{side}"
    lm.add(f"hammertoe_wire_{side}", b, "PIP fusion wire of the second toe, end outside the toe", "第2趾の PIP 関節固定の鋼線の外の端", at(tip + 9), clearance=round(float(depth), 2))
    lm.add(f"hammertoe_wire_tip_{side}", b, "PIP fusion wire of the second toe, tip", "第2趾の PIP 関節固定の鋼線の先端", at(11.0))
