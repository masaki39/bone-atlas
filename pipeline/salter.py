"""Salter 骨盤骨切り: 切り口の輪郭 (移植骨の形) と、移植骨を留める 2 本の鋼線。

座標は骨頭の中心から (l: 外側, u: 上, a: 前)。切る面・支点・角度は packages/core/src/fracture.ts の salterOsteotomy と同じ値にする。
骨は発育性股関節形成不全の形 (acetabularDysplasia の turn、20°) にしてから切るので、ランドマークはその変形を戻した位置で書く。
角度・鋼線の位置は推定。
"""

from __future__ import annotations

import numpy as np
import trimesh

DYSPLASIA = 20.0
CUT = (np.array([0.0, 1.0, -0.113]) / np.hypot(1, 0.113), 45 / np.hypot(1, 0.113))  # n·p > k が近位
HINGE = (np.array([-81.0, -6.0, 46.0]), np.array([-24.0, 42.0, -27.0]))  # 恥骨結合と、坐骨切痕の縁
ANGLE = 20.0
DEEP = 18.0  # 鋼線が寛骨臼の側に入る長さ (mm)
STATIONS = np.array([0.34, 0.47, 0.6, 0.73, 0.86, 0.96])  # 移植骨の輪郭を取る所 (支点の側が 0、前が 1)


def _bend(q: np.ndarray, deg: float) -> np.ndarray:
    w = np.clip((72 - np.linalg.norm(q, axis=-1)) / 38, 0, 1)
    r = np.radians(deg) * w * w * (3 - 2 * w)
    c, s = np.cos(r), np.sin(r)
    return np.stack([q[..., 0] * c - q[..., 1] * s, q[..., 0] * s + q[..., 1] * c, q[..., 2]], -1)


def _swing(p: np.ndarray, angle: float = ANGLE) -> np.ndarray:
    """寛骨臼の側の骨片を、恥骨結合と坐骨切痕を結ぶ軸のまわりに、切り口の前と外側が開くように倒す"""
    r = trimesh.transformations.rotation_matrix(np.radians(angle), HINGE[1] - HINGE[0], HINGE[0])
    return p @ r[:3, :3].T + r[:3, 3]


def _outline(hip: trimesh.Trimesh) -> np.ndarray:
    n, k = CUT
    loop = max(hip.section(plane_origin=n * k, plane_normal=n).discrete, key=len)
    back, front = loop[loop[:, 2].argmin()], loop[loop[:, 2].argmax()]
    along = front - back
    along /= np.linalg.norm(along)
    across = np.cross(n, along)
    across *= np.sign(across[0])
    t, w = (loop - back) @ along, (loop - back) @ across
    outer, inner = [], []
    for x in STATIONS * t.max():
        cross = [w[i] + (w[i + 1] - w[i]) * (x - t[i]) / (t[i + 1] - t[i]) for i in range(len(t) - 1) if (t[i] - x) * (t[i + 1] - x) < 0]
        lo, hi = min(cross), max(cross)
        pad = min(0.8, (hi - lo) * 0.1)
        outer.append(back + along * x + across * (hi - pad))
        inner.append(back + along * x + across * (lo + pad))
    return np.array(outer + inner[::-1])


def _wires(hip: trimesh.Trimesh) -> list[tuple[float, np.ndarray, np.ndarray]]:
    n, k = CUT
    near = trimesh.proximity.ProximityQuery(hip)
    head = _swing(np.zeros(3))
    v = hip.vertices
    # 腸骨稜の前のほう: 上に骨がない所
    tops = v[(v[:, 1] > 74) & (v[:, 2] > 12)]
    tops = tops[[not len(hip.ray.intersects_location([p + [0, 1.0, 0]], [[0, 1.0, 0]])[0]) for p in tops]]
    rng = np.random.default_rng(0)
    tops = tops[rng.permutation(len(tops))[:60]]
    ends = np.array(np.meshgrid(np.arange(-24, 9, 4.0), np.arange(-6, 27, 6.0), np.arange(-35, 6, 5.0))).reshape(3, -1).T
    s = np.linspace(0.06, 1, 22)[:, None]
    found = []
    for e in tops:
        lines = e + (ends[:, None] - e) * s  # (先, 点, 3)
        back = _swing(lines, -ANGLE)
        up, low = lines @ n > k, back @ n < k
        # 移植骨の中を通り (切り口の前後のまん中より)、寛骨臼の側の骨片に DEEP 以上入り、関節に入らないもの
        cross = lines[np.arange(len(ends)), up.sum(1) - 1]
        depth = low.sum(1) * np.linalg.norm(ends - e, axis=1) * (s[1, 0] - s[0, 0])
        joint = np.linalg.norm(lines - head, axis=2).min(1) - 29
        ok = (cross[:, 2] >= 2) & (cross[:, 2] <= 26) & (depth >= DEEP) & (joint > 0)
        if not ok.any():
            continue
        lines, back, up, low, joint, tips = (x[ok] for x in (lines, back, up, low, joint, ends))
        d = near.signed_distance(np.where(low[..., None], back, lines).reshape(-1, 3)).reshape(up.shape)
        d[~up & ~low] = 9  # 移植骨の中
        d = np.minimum(d.min(1), joint)
        for i in np.argsort(-d)[:3]:
            found.append((d[i], e, tips[i]))
    found.sort(key=lambda x: -x[0])
    first = found[0]
    line = lambda x: x[1] + (x[2] - x[1]) * np.linspace(0, 1, 9)[:, None]
    second = next(x for x in found if np.linalg.norm(x[1] - first[1]) > 9 and np.linalg.norm(line(x) - line(first), axis=1).min() > 5)
    return [first, second]


def add_salter(lm, hip: trimesh.Trimesh, side: str) -> None:
    b = f"hip_{side}"
    m = np.array([1.0 if side == "L" else -1.0, 1, 1])
    c = np.asarray(lm.get(f"femoral_head_center_{side}"))
    bent = trimesh.Trimesh(_bend((hip.vertices - c) * m, DYSPLASIA), hip.faces if side == "L" else hip.faces[:, ::-1])
    at = lambda p: _bend(np.asarray(p), -DYSPLASIA) * m + c
    for i, p in enumerate(_outline(bent), 1):
        lm.add(f"salter_cut{i}_{side}", b, f"Salter osteotomy outline {i}", f"Salter 骨切りの切り口 {i}", at(p + CUT[0] * 0.2))
    wires = _wires(bent)
    assert wires[1][0] > 1.5, f"Salter 骨切りの鋼線の余裕が足りない {[round(float(x[0]), 1) for x in wires]}"
    for i, (d, entry, tip) in enumerate(wires, 1):
        lm.add(f"salter_wire{i}_tip_{side}", b, f"Salter osteotomy wire {i} on the iliac crest", f"Salter 骨切りの鋼線 {i} の腸骨稜の端", at(entry), clearance=round(float(d), 1))
        lm.add(f"salter_wire{i}_{side}", b, f"Salter osteotomy wire {i} tip", f"Salter 骨切りの鋼線 {i} の先", at(tip))
