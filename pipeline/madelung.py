"""マーデルング変形: 橈骨の掌側から月状骨へ張る Vickers 靱帯と、ドーム状の骨切りを留める 2 本の鋼線。

どちらも変形した形の上で探し、もとの骨の座標に戻して置く (描くときに同じ変形が当たる)。
変形・骨切りの数値は packages/core/src/fracture.ts の MADELUNG・DOME と同じ (推定)。
"""

from __future__ import annotations

import numpy as np
import trimesh

FROM, TO, EDGE, SLOPE = 2.0, -36.0, (13.0, -7.0), (0.42, 0.34)
DOME_CENTER, DOME_RADIUS, CORRECTION = np.array([2.0, -26.0]), 17.0, 12.0
CARPUS = 0.8  # 手根骨が関節面の傾きについて動く割合
# 骨切りの円を横切る所の角度 (近位から外側へ。度)、近位へ向かう向きの尺側への傾き、横切る所の掌側の位置
PINS = (((-5, 30), (12, 32), (1, 6)), ((-40, 20), (18, 56), (-7, 1)))
N = 5
WIDTH = 9.0  # 靱帯の幅


def _rise(q: np.ndarray) -> np.ndarray:
    return SLOPE[0] * np.maximum(0, EDGE[0] - q[..., 0]) + SLOPE[1] * np.maximum(0, q[..., 2] - EDGE[1])


def deform(q: np.ndarray) -> np.ndarray:
    t = np.clip((FROM - q[..., 1]) / (FROM - TO), 0, 1)
    out = q.copy()
    out[..., 1] += t * t * (3 - 2 * t) * _rise(q)
    return out


def rest(p: np.ndarray) -> np.ndarray:
    """deform の逆 (高さだけが変わり、単調なので二分法で解く)"""
    lo, hi = p[..., 1] - 60, p[..., 1].copy()
    for _ in range(50):
        mid = (lo + hi) / 2
        q = p.copy()
        q[..., 1] = mid
        over = deform(q)[..., 1] > p[..., 1]
        lo, hi = np.where(over, lo, mid), np.where(over, mid, hi)
    q = p.copy()
    q[..., 1] = (lo + hi) / 2
    return q


def turn(q: np.ndarray, deg: float) -> np.ndarray:
    """ドームの中心のまわりを前額面で回す"""
    c, s = np.cos(np.radians(deg)), np.sin(np.radians(deg))
    d = q[..., :2] - DOME_CENTER
    return np.stack([DOME_CENTER[0] + d[..., 0] * c - d[..., 1] * s, DOME_CENTER[1] + d[..., 0] * s + d[..., 1] * c, q[..., 2]], -1)


def carpus(q: np.ndarray) -> np.ndarray:
    """変形した関節面について動いた手根骨 (fracture.ts の madelung と同じ)"""
    pivot = np.array([EDGE[0], -44.0, EDGE[1]])
    az, lx = (-np.arctan(k) * CARPUS for k in SLOPE)
    v = q - pivot
    x, y = v[:, 0] * np.cos(az) - v[:, 1] * np.sin(az), v[:, 0] * np.sin(az) + v[:, 1] * np.cos(az)
    return pivot + np.stack([x, y * np.cos(lx) - v[:, 2] * np.sin(lx), y * np.sin(lx) + v[:, 2] * np.cos(lx)], 1)


def add_madelung(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    b = f"radius_{side}"
    o, far, lat = (np.asarray(lm.get(f"{x}_{side}"), float) for x in ("radial_shaft_dist", "radial_shaft_prox", "radial_shaft_lateral"))
    up = (far - o) / np.linalg.norm(far - o)
    w = lat - o
    left = w - up * (w @ up)
    left /= np.linalg.norm(left)
    frame = np.array([left, up, np.cross(left, up) * (-1 if side == "R" else 1)])
    faces = lambda m: m.faces if side == "L" else m.faces[:, ::-1]  # noqa: E731
    local = lambda m: (m.vertices - o) @ frame.T  # noqa: E731
    radius = trimesh.Trimesh(deform(local(meshes[b])), faces(meshes[b]), process=False)
    lunate = carpus(local(meshes[f"lunate_{side}"]))
    put = lambda i, en, ja, q, **m: lm.add(f"{i}_{side}", b, en, ja, o + rest(np.asarray(q, float)) @ frame, **m)  # noqa: E731

    # 靱帯: 橈骨の掌側の尺側寄り (関節面の近位) から、月状骨の掌側へ
    v = radius.vertices
    joint = v[(v[:, 0] < 0) & (v[:, 1] < -20)][:, 1].min()
    bones = np.concatenate([v, lunate])
    a = v[(np.abs(v[:, 0]) < 3) & (np.abs(v[:, 1] - joint - 15) < 3)]
    a, z = a[np.argmax(a[:, 2])], lunate[np.argmax(lunate[:, 2])]
    along = (z - a)[:2] / np.linalg.norm((z - a)[:2])
    side_to = np.array([along[1], -along[0]])  # 帯の幅の向き (前から見た面の中)
    side_to *= 1 if side_to[0] < 0 else -1
    t = np.linspace(0, 1, N)[:, None]
    line = a + (z - a) * t
    for k in range(N):
        # 骨の掌側の面のすぐ前を通す
        near = bones[np.linalg.norm(bones[:, :2] - line[k, :2], axis=1) < (5 if k == 0 else 6)]
        if len(near):
            line[k, 2] = max(line[k, 2], near[:, 2].max() + 0.6)
    for key, s, ja in (("upper", 1, "尺側"), ("lower", -1, "橈側")):
        for i, p in enumerate(line + np.append(side_to, 0) * s * WIDTH / 2, 1):
            put(f"vickers_{key}{i}", f"Vickers ligament, {'ulnar' if key == 'upper' else 'radial'} border {i}", f"Vickers 靱帯の{ja}の縁 {i}", p)

    # 鋼線: 茎状突起の側から骨切りを横切り、近位の骨片の尺側の皮質へ
    query = trimesh.proximity.ProximityQuery(radius)

    def depth(p: np.ndarray) -> np.ndarray:
        """矯正したあとの骨の中の深さ (骨の外は負)"""
        distal = np.hypot(*(p[:, :2] - DOME_CENTER).T) < DOME_RADIUS
        distal |= p[:, 1] < DOME_CENTER[1]
        return query.signed_distance(np.where(distal[:, None], turn(p, -CORRECTION), p))

    for i, ((t0, t1), (a0, a1), (z0, z1)) in enumerate(PINS, 1):
        best = None
        for th in np.radians(np.arange(t0, t1 + 1, 7)):
            for lean in np.radians(np.arange(a0, a1 + 1, 4)):
                for z in np.arange(z0, z1 + 0.1, 2.5):
                    for tilt in np.radians((-10, 0, 10)):
                        c = np.array([DOME_CENTER[0] + DOME_RADIUS * np.sin(th), DOME_CENTER[1] + DOME_RADIUS * np.cos(th), z])
                        d = np.array([-np.sin(lean), np.cos(lean), np.sin(tilt)])
                        d /= np.linalg.norm(d)
                        s = np.arange(-40, 60.1, 1.0)
                        g = depth(c + d * s[:, None])
                        k = 40
                        lo = k - int(np.argmax(g[k::-1] < 0))
                        hi = k + int(np.argmax(g[k:] < 0))
                        if g[k] < 0 or lo == k or hi == k or s[hi] < 10 or s[lo] > -14 or (c + d * s[lo])[0] < 8:
                            continue
                        # 横切る所の前後 10 mm と、刺入点・先端の近くを除く骨の中での余裕
                        gap = g[max(lo + 6, 0):hi - 5].min()
                        if best is None or gap > best[0]:
                            best = (gap, c + d * s[lo], c + d * (s[hi] + 1))
        gap, entry, tip = best
        m = {"clearance": round(float(gap), 2)}
        put(f"madelung_pin{i}", f"Dome osteotomy pin {i} entry", f"ドーム状骨切りの鋼線 {i} の刺入点", turn(entry, -CORRECTION), **m)
        put(f"madelung_pin{i}_tip", f"Dome osteotomy pin {i} tip", f"ドーム状骨切りの鋼線 {i} の先端", tip, **m)
