"""内反肘の矯正骨切り (外側閉じくさび): 外側から入れる 3 本の鋼線。

座標は肘 (packages/core/src/fracture.ts の "elbow"。滑車切痕から l: 外側, u: 上, a: 前)。変形・くさび・支点は同じファイルの cubitusVarus と同じ値にする。
上腕骨の遠位を内反に曲げ、外側のくさびを抜いて閉じた形を作り、その中を通る直線を探す。角度・位置は推定。
"""

from __future__ import annotations

import numpy as np
import trimesh

VARUS, FROM, TO = 30.0, 60.0, 26.0  # 変形の角度 (度) と、曲がる範囲 (u)
HINGE = np.array([-12.0, 50.0])  # 内側の皮質の支点 (l, u)
CROSS = (13.0, 5.0, -4.0)  # 骨切りの面を通る所 (l)


def _turn(p: np.ndarray, deg, about) -> np.ndarray:
    r = np.radians(deg)
    l, u = p[..., 0] - about[0], p[..., 1] - about[1]
    return np.stack([about[0] + l * np.cos(r) - u * np.sin(r), about[1] + l * np.sin(r) + u * np.cos(r), p[..., 2]], -1)


def bend(p: np.ndarray, deg: float = -VARUS) -> np.ndarray:
    t = np.clip((FROM - p[..., 1]) / (FROM - TO), 0, 1)
    return _turn(p, deg * t * t * (3 - 2 * t), (0, (FROM + TO) / 2))


def add_cubitus_varus(lm, humerus: trimesh.Trimesh, side: str) -> None:
    b = f"humerus_{side}"
    k = np.array([1.0 if side == "L" else -1.0, 1, 1])
    o = np.asarray(lm.get(f"trochlear_notch_{side}"))
    faces = humerus.faces if side == "L" else humerus.faces[:, ::-1]
    varus = bend((humerus.vertices - o) * k)
    shaft, distal = (trimesh.Trimesh(v, faces, process=False) for v in (varus, _turn(varus, VARUS, HINGE)))
    half = np.radians(VARUS / 2)
    # 閉じたあとの骨切りの面: 支点から外側へ VARUS / 2 だけ上がる
    n = np.array([-np.sin(half), np.cos(half), 0.0])
    height = lambda p: (p[..., :2] - HINGE) @ n[:2]
    near = {True: trimesh.proximity.ProximityQuery(shaft), False: trimesh.proximity.ProximityQuery(distal)}
    # 閉じた形の遠位は、もとの骨をずらしただけになる (回転は打ち消し合う)
    move = _turn(bend(np.array([0.0, 0.0, 0.0])), VARUS, HINGE)
    used = []
    for i, cross in enumerate(CROSS, 1):
        cands = []
        for a in np.arange(-22, 3, 3.0):
            c = np.array([cross, HINGE[1] + (cross - HINGE[0]) * np.tan(half), a])
            for lean in np.arange(16, 62, 4.0):
                for tilt in np.arange(-16, 17, 8.0):
                    t, s = np.radians(lean), np.radians(tilt)
                    d = np.array([-np.sin(t), np.cos(t), np.sin(s)])
                    cands.append((c, d / np.linalg.norm(d)))
        c, d = (np.array([q[j] for q in cands]) for j in (0, 1))
        ends = []
        for mesh, s in ((distal, -1), (shaft, 1)):
            loc, ray, _ = mesh.ray.intersects_location(c, d * s)
            t = np.full(len(c), np.inf)
            np.minimum.at(t, ray, np.linalg.norm(loc - c[ray], axis=1))
            ends.append(t)
        ok = np.isfinite(ends[0]) & np.isfinite(ends[1]) & (ends[0] > 14) & (ends[1] > 12)
        c, d, down, up = c[ok], d[ok], ends[0][ok], ends[1][ok]
        entry, tip = c - d * down[:, None], c + d * up[:, None]
        ok = (entry[:, 0] - move[0] > 18) & (np.abs(entry[:, 1] - move[1] - 13) < 19) & (tip[:, 1] > FROM + 2)
        d, entry, tip = d[ok], entry[ok], tip[ok]
        s = np.linspace(0, 1, 15)[:, None, None]
        length = np.linalg.norm(tip - entry, axis=1)[:, None]
        pts = entry + d * (6 + s * (length - 12))
        gap = np.where(height(pts) > 0, *(near[x].signed_distance(pts.reshape(-1, 3)).reshape(pts.shape[:2]) for x in (True, False))).min(0)
        for u in used:  # ほかの鋼線とぶつからない
            gap[np.linalg.norm(pts[:, :, None] - u[None, None], axis=3).min((0, 2)) < 2.4] = -9
        j = int(np.argmax(gap))
        assert gap[j] > 0.9, f"内反肘の鋼線 {i} の余裕が足りない {gap[j]:.1f}"
        used.append(entry[j] + d[j] * np.linspace(0, length[j, 0], 60)[:, None])
        m = {"clearance": round(float(gap[j]), 2)}
        lm.add(f"cubitus_pin{i}_{side}", b, f"Cubitus varus osteotomy pin {i} entry", f"内反肘の矯正骨切りの鋼線 {i} の刺入点", o + (entry[j] - move) * k, **m)
        lm.add(f"cubitus_pin{i}_tip_{side}", b, f"Cubitus varus osteotomy pin {i} tip", f"内反肘の矯正骨切りの鋼線 {i} の先端", o + (tip[j] + d[j] * 2) * k, **m)
