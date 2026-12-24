"""月状三角骨靱帯 (いちばん強い掌側の部分) と、月状骨と三角骨の固定術のスクリュー。

座標は前腕の座標系 (原点は橈骨の遠位端から 5 cm。橈側 l, 近位 u, 掌側 a mm)。
靱帯は、2 つの骨のすき間の掌側の縁を中心に、掌側から当てた骨の面に置く。付着部の広がりと、スクリューの位置と向きは推定。
"""

from __future__ import annotations

import numpy as np
import trimesh

from mpfl import N, _taut

HALF_WIDTH = 1.9  # 靱帯の幅の半分 (近位・遠位の向き)
REACH = (4.2, 4.6)  # すき間の中心から、三角骨と月状骨の付着部まで
SPREAD = 4.2  # 2 本のスクリューの軸の間隔
OUTSIDE = ("hamate", "capitate", "pisiform", "metacarpal5", "metacarpal4", "ulna", "radius")
INSET = 0.8


def add_lunotriquetral(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    k = 1.0 if side == "L" else -1.0
    prox, o, lat = (np.asarray(lm.get(f"radial_shaft_{x}_{side}")) for x in ("prox", "dist", "lateral"))
    up = (prox - o) / np.linalg.norm(prox - o)
    rad = (lat - o) - ((lat - o) @ up) * up
    rad /= np.linalg.norm(rad)
    frame = np.array([rad, up, np.cross(rad, up) * k])
    world = lambda p: o + np.asarray(p, float) @ frame

    def local(name: str) -> trimesh.Trimesh:
        m = meshes[f"{name}_{side}"]
        return trimesh.Trimesh((m.vertices - o) @ frame.T, m.faces if side == "L" else m.faces[:, ::-1], process=False)

    lu, tr = local("lunate"), local("triquetrum")
    s, t = f"lunate_{side}", f"triquetrum_{side}"

    # 向かい合う面 (1.2 mm 以内の余裕で近い所) と、その中心・法線
    p, _ = trimesh.sample.sample_surface(tr, 5000, seed=1)
    q, d, _ = trimesh.proximity.closest_point(lu, p)
    face = d < d.min() + 1.2
    c = (p[face].mean(0) + q[face].mean(0)) / 2
    across = q[face].mean(0) - p[face].mean(0)
    # 面の向き: 向かい合う点の広がりにいちばん垂直な向き。三角骨から月状骨 (橈側) へ
    n = np.linalg.svd(p[face] - p[face].mean(0), full_matrices=False)[2][2]
    n *= np.sign(n[0])

    # 靱帯。すき間の掌側の縁の近くで、掌側から見た骨の面に付ける
    edge = p[face]
    edge = edge[edge[:, 2] > np.quantile(edge[:, 2], 0.7)].mean(0)
    flat = np.array([n[0], n[1], 0]) / np.hypot(n[0], n[1])
    long = np.array([-flat[1], flat[0], 0])
    long *= np.sign(long[1])

    def palmar(bone: trimesh.Trimesh, x: np.ndarray) -> np.ndarray:
        for shrink in np.linspace(1, 0.4, 13):
            at = edge + (x - edge) * shrink
            hit = bone.ray.intersects_location([[at[0], at[1], 60]], [[0, 0, -1]])[0]
            if len(hit):
                return hit[np.argmax(hit[:, 2])]
        raise ValueError(f"lunotriquetral: no palmar surface {side}")

    both = trimesh.util.concatenate([lu, tr])
    for key, w in (("upper", HALF_WIDTH), ("lower", -HALF_WIDTH)):
        ja = "近位縁" if w > 0 else "遠位縁"
        a, b = palmar(tr, edge - flat * REACH[0] + long * w), palmar(lu, edge + flat * REACH[1] + long * w)
        for i, x in enumerate(_taut(both, a, b, np.array([0, 0, 1.0])), 1):
            lm.add(f"lt_ligament_{key}{i}_{side}", s if i == N else t, f"Palmar lunotriquetral ligament, {'proximal' if w > 0 else 'distal'} border {i}", f"月状三角骨靱帯 (掌側) の{ja} {i}", world(x))

    # 固定術のスクリュー。三角骨の尺側から、すき間をまたいで月状骨へ、平行に 2 本
    query = {b: trimesh.proximity.ProximityQuery(m) for b, m in (("tr", tr), ("lu", lu))}
    around = [trimesh.proximity.ProximityQuery(local(b)) for b in OUTSIDE]
    best = None
    e1 = np.cross(n, [0, 0, 1.0])
    e1 /= np.linalg.norm(e1)
    e2 = np.cross(n, e1)
    for tilt1 in np.radians([-25, -12, 0, 12, 25]):
        for tilt2 in np.radians([-25, -12, 0, 12, 25]):
            w = n + np.tan(tilt1) * e1 + np.tan(tilt2) * e2
            w /= np.linalg.norm(w)
            for turn in np.radians([0, 30, 60, 90, 120, 150]):
                g = np.cos(turn) * e1 + np.sin(turn) * e2
                g -= (g @ w) * w
                g /= np.linalg.norm(g)
                for off in (np.array([x, y]) for x in (-2, 0, 2) for y in (-2, 0, 2)):
                    pair, score = [], np.inf
                    for h in (-SPREAD / 2, SPREAD / 2):
                        x = c + e1 * off[0] + e2 * off[1] + g * h
                        hit = tr.ray.intersects_location([x - w * 40], [w])[0]
                        far = lu.ray.intersects_location([x + w * 40], [-w])[0]
                        if not len(hit) or not len(far):
                            break
                        entry = hit[np.argmin(hit @ w)] + w * INSET
                        tip = far[np.argmax(far @ w)] - w * 2.2
                        line = entry + np.linspace(0, 1, 24)[:, None] * (tip - entry)
                        inside = np.max([m.signed_distance(line) for m in query.values()], axis=0)
                        in_tr, in_lu = (m.signed_distance(line) for m in query.values())
                        out = entry - w * np.linspace(2.5, 14, 7)[:, None]
                        clear = -max(m.signed_distance(out).max() for m in around)
                        z = min(inside[3:][(in_tr[3:] > 1) | (in_lu[3:] > 1)].min() if ((in_tr[3:] > 1) | (in_lu[3:] > 1)).any() else -9, in_lu[-3:].min(), in_lu.max(), in_tr.max(), clear)
                        gap = (inside[3:] < 0.9).sum()
                        score = min(score, z - 0.15 * gap)
                        pair.append((entry, tip, float(min(in_lu[-3:].min(), in_tr.max()))))
                    if len(pair) == 2 and (best is None or score > best[0]):
                        best = (score, pair)
    assert best is not None, side
    for i, (entry, tip, clearance) in enumerate(best[1], 1):
        lm.add(f"lt_fusion{i}_entry_{side}", t, f"Lunotriquetral fusion screw {i}, entry", f"月状三角骨固定術のスクリュー {i} の入口", world(entry))
        lm.add(f"lt_fusion{i}_tip_{side}", s, f"Lunotriquetral fusion screw {i}, tip", f"月状三角骨固定術のスクリュー {i} の先端", world(tip), clearance=round(clearance, 2))
    lm.add(f"lt_joint_{side}", t, "Lunotriquetral joint, center", "月状三角骨関節の中心", world(c))
