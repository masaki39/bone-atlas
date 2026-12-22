"""手首と指を反らす 3 本の伸筋 (長橈側手根伸筋 ECRL・短橈側手根伸筋 ECRB・総指伸筋 EDC) の通り道。

起始は骨の面、その先は橈骨の断面の中心から見た向き (0° = 外側, 90° = 後ろ) へ、骨の面からの距離で置く。
高さは滑車切痕の底から (mm)、w と h は幅と厚さの半分。起始と停止の骨のほかは、並び方・太さとも推定。
"""

from __future__ import annotations

import numpy as np
import trimesh

LEVELS = (-14, -34, -62, -95, -130, -165, -200, -232)
# 名前: (起始 (滑車切痕から 外側・上・前) と w・h, 各高さの (向き, 骨から筋の内側の面まで, w, h), 停止の中手骨)
MUSCLES = {
    "ecrl": (((25, 38, -3), 6.0, 1.6), ((-12, 4.6, 7.5, 4.0), (0, 5.5, 8, 4.2), (14, 4.5, 7.5, 3.8), (30, 2.5, 5, 2.8), (42, 1.2, 3, 1.4), (50, 1, 2.6, 1.1), (54, 0.8, 2.5, 1.0), (60, 0.6, 2.5, 1.0)), 2),
    "ecrb": (((32.5, 14, 4), 3.2, 1.3), ((12, 0.8, 4.2, 1.7), (24, 1.0, 6.0, 3.0), (36, 1.0, 7.5, 4.2), (46, 1.0, 7.5, 4.2), (56, 1.0, 5.5, 3.2), (64, 1, 3.2, 1.5), (68, 0.8, 2.7, 1.1), (78, 0.6, 2.7, 1.1)), 3),
    "edc": (((33, 11, 0), 3.2, 1.5), ((44, 1.6, 5.0, 2.2), (62, 2.5, 7.0, 3.8), (74, 2.5, 8.5, 4.6), (84, 2, 8.5, 4.6), (92, 1.5, 7, 3.6), (98, 1, 5, 2.2), (100, 0.8, 4.5, 1.4), (104, 0.6, 4.5, 1.2)), 4),
}
NAMES = {"ecrl": ("Extensor carpi radialis longus", "長橈側手根伸筋"), "ecrb": ("Extensor carpi radialis brevis", "短橈側手根伸筋"), "edc": ("Extensor digitorum communis", "総指伸筋")}


def add_wrist_extensors(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    k = np.array([1.0 if side == "L" else -1.0, 1, 1])
    c = np.asarray(lm.get(f"trochlear_notch_{side}"))
    humerus, radius = meshes[f"humerus_{side}"], meshes[f"radius_{side}"]
    for key, (origin, rows, digit) in MUSCLES.items():
        en, ja = NAMES[key]
        p0, w0, h0 = origin
        near, _, tri = trimesh.proximity.closest_point(humerus, [c + np.array(p0, float) * k])
        pts = [(near[0] + humerus.face_normals[tri[0]] * h0 * 0.7, w0, h0)]
        for up, (deg, gap, w, h) in zip(LEVELS, rows):
            v = radius.section([0, 1, 0], c + np.array([0, up, 0])).vertices
            mid = (v.min(0) + v.max(0)) / 2
            a = np.radians(deg)
            out = np.array([np.cos(a), 0, -np.sin(a)]) * k
            pts.append((mid + out * (((v - mid) @ out).max() + gap + h), w, h))
        m = meshes[f"metacarpal{digit}_{side}"].vertices
        base = m[m[:, 1] > m[:, 1].max() - 9]
        back = base[np.argmin(base[:, 2])]
        pts.append((back + np.array([0, 0, -1.0]), 2.4, 0.9))
        for i, (p, w, h) in enumerate(pts, 1):
            lm.add(f"{key}{i}_{side}", f"{'humerus' if i == 1 else 'radius' if i < 10 else f'metacarpal{digit}'}_{side}", f"{en}, point {i}", f"{ja}の通り道 {i}", p, w=w, h=h)
