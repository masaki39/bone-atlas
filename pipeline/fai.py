"""大腿骨寛骨臼インピンジメント: α 角を測るための頸部上縁の輪郭、寛骨臼の縁 (関節唇が付く所)、関節唇のアンカー。"""

from __future__ import annotations

import numpy as np
import trimesh

# 輪郭: 骨頭の中心から、頸部の軸を 0° として上へ回した向き (正面から見た面)
CONTOUR = np.arange(40, 119, 3)
RIM = 36  # 縁の点の数。0° が上、90° が前
OPENING = (46.0, 12.0)  # 寛骨臼の開いている向き (packages/core/src/hip.ts の NATURAL と同じ)
ANCHORS = (8.0, 27.0, 46.0)  # アンカーの位置 (縁の角度)。推定
LENGTH = 12.0


def add_fai(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    k = 1.0 if side == "L" else -1.0
    femur, hip = meshes[f"femur_{side}"], meshes[f"hip_{side}"]
    c = np.array(lm.get(f"femoral_head_center_{side}"))
    d = np.array(lm.get(f"femoral_neck_center_{side}")) - c
    d /= np.linalg.norm(d)
    up = np.array([k * abs(d[1]), abs(d[0]), 0]) / np.hypot(d[0], d[1])
    for i, deg in enumerate(CONTOUR, 1):
        x = np.cos(np.radians(deg)) * d + np.sin(np.radians(deg)) * up
        p = femur.ray.intersects_location([c], [x])[0]
        p = p[np.argmax((p - c) @ x)]
        lm.add(f"femoral_contour{i}_{side}", f"femur_{side}", f"Superior outline of the femoral head and neck, point {i}", f"骨頭と頸部の上の輪郭 {i}", p)

    inc, ante = np.radians(OPENING)
    o = np.array([k * np.sin(inc) * np.cos(ante), -np.cos(inc) * np.cos(ante), np.sin(ante)])
    a1 = np.array([0, 1.0, 0]) - o * o[1]
    a1 /= np.linalg.norm(a1)
    a2 = np.cross(o, a1) * k
    t = np.radians(np.arange(RIM) * 360 / RIM)
    tilt, dist = [], []
    for a in t:
        w = a1 * np.cos(a) + a2 * np.sin(a)
        best = (0.0, 28.0)
        for q in range(-50, 41):
            x = w * np.cos(np.radians(q)) + o * np.sin(np.radians(q))
            p = hip.ray.intersects_location([c], [x])[0]
            if len(p):
                r = np.linalg.norm(p - c, axis=1).min()
                if r < 31:
                    best = (float(q), float(r))
        tilt.append(best[0])
        dist.append(best[1])
    # 切れ込みと面の粗さをならす
    fit = np.c_[np.ones(RIM), *[f(m * t) for m in (1, 2, 3, 4) for f in (np.cos, np.sin)]]
    tilt, dist = (fit @ np.linalg.lstsq(fit, np.array(v), rcond=None)[0] for v in (tilt, dist))

    def at(deg: float) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
        """縁の点と、外へ向かう向き (骨頭から離れる)・縁から先へ延びる向き"""
        i = deg / (360 / RIM)
        q, r = (np.interp(i, np.arange(RIM + 1), np.r_[v, v[0]]) for v in (tilt, dist))
        w = a1 * np.cos(np.radians(deg)) + a2 * np.sin(np.radians(deg))
        q = np.radians(q)
        x = w * np.cos(q) + o * np.sin(q)
        return c + x * r, x, o * np.cos(q) - w * np.sin(q)

    b = f"hip_{side}"
    for i in range(RIM):
        p, _, _ = at(i * 360 / RIM)
        lm.add(f"hip_labrum{i + 1}_{side}", b, f"Acetabular labrum, rim point {i + 1}", f"関節唇が付く寛骨臼の縁 {i + 1}", p)

    # アンカー: 縁の外側から、関節を避けて骨の中へ
    for n, deg in enumerate(ANCHORS, 1):
        p, x, y = at(deg)
        best = None
        for out in (1.0, 2.0, 3.0, 4.0):
            for lean in range(0, 61, 5):
                v = -y * np.cos(np.radians(lean)) + x * np.sin(np.radians(lean))
                hits = hip.ray.intersects_location([p + x * out - v * 12], [v])[0]
                if not len(hits):
                    continue
                e = hits[np.argmin(np.linalg.norm(hits - (p + x * out), axis=1))]
                path = e + v * np.linspace(2.5, LENGTH, 6)[:, None]
                if np.linalg.norm(e - p) > 7 or not hip.contains(path).all():
                    continue
                gap = float(trimesh.proximity.closest_point(hip, path[1:])[1].min())
                if best is None or gap > best[0]:
                    best = (gap, e, e + v * LENGTH)
        assert best, f"関節唇のアンカー {n} の通り道がない"
        lm.add(f"hip_labrum_anchor{n}_{side}", b, f"Acetabular labral anchor {n}", f"股関節の関節唇のアンカー {n}", best[1], clearance=round(best[0], 1))
        lm.add(f"hip_labrum_anchor{n}_tip_{side}", b, f"Acetabular labral anchor {n} tip", f"股関節の関節唇のアンカー {n} の先", best[2])
