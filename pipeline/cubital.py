"""肘部管: 尺骨神経と、その上を覆う Osborne 靱帯、前へ移した神経の通り道。

神経は内側上顆の後ろの溝を通り、尺側手根屈筋の 2 つの頭の間から前腕の前へ出る (PMC12768107)。
Osborne 靱帯は内側上顆と肘頭を結ぶ。通り道は推定で、骨に当たる所は面から離す。神経の太さは断面積 7.1 mm2 (PMC10382899) に合わせた。
座標は滑車切痕の底から (外側, 上, 前) mm。
"""

from __future__ import annotations

import numpy as np
import trimesh
from scipy.interpolate import CubicSpline

from mpfl import N, _taut

W, H = 1.65, 1.35  # 神経の半分の幅と厚み (断面積 約 7 mm2)
GROOVE = ((-9, 112, -3), (-12, 82, -5), (-15, 52, -7), (-17, 28, -7), (-17.5, 12, -5.5), (-16, 3, -5), (-14.5, -7, -2), (-14, -20, 2.5), (-11, -36, 6), (-7, -60, 9), (-5, -92, 11))
FRONT = ((-9, 112, -3), (-14, 82, -3), (-20, 52, 3), (-24, 30, 13), (-22, 12, 20), (-19, 0, 21), (-17, -11, 20), (-15, -23, 17), (-12, -38, 13), (-7, -60, 10), (-5, -92, 11))
OSBORNE = {"upper": ((-26, 9, -0.5), (-7, 8, -11)), "lower": ((-25, 0, 3), (-8, -9, -9))}  # 内側上顆と肘頭の側の点
GAP = 0.8


def add_cubital(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    k = np.array([1.0 if side == "L" else -1.0, 1, 1])
    c = np.asarray(lm.get(f"trochlear_notch_{side}"))
    h, u = f"humerus_{side}", f"ulna_{side}"
    bones = trimesh.util.concatenate([meshes[h], meshes[u], meshes[f"radius_{side}"]])
    r = max(W, H)

    def clear(path) -> np.ndarray:
        p = c + np.array(path, float) * k
        for _ in range(6):
            near, dist, _ = trimesh.proximity.closest_point(bones, p)
            sign = np.where(bones.contains(p), -1.0, 1.0)
            for i in np.flatnonzero(sign * dist < r + GAP):
                p[i] = near[i] + sign[i] * (p[i] - near[i]) / dist[i] * (r + GAP)
        return p

    paths = {"ulnar_nerve": clear(GROOVE), "ulnar_nerve_front": clear(FRONT)}
    for key, p in paths.items():
        front = key.endswith("front")
        for i, q in enumerate(p, 1):
            lm.add(f"{key}{i}_{side}", h if i < 7 else u, f"Ulnar nerve{', moved to the front' if front else ''}, point {i}", f"尺骨神経{' (前へ移したあと)' if front else ''} {i}", q, w=W, h=H)

    # 靱帯: 神経を外から包んで、内側上顆と肘頭の間に張る
    line = CubicSpline(np.arange(len(GROOVE)), paths["ulnar_nerve"])(np.linspace(2, 8, 60))
    tube = trimesh.util.concatenate([trimesh.creation.icosphere(1, r + 0.5).apply_translation(q) for q in line])
    out = np.array([-0.5, 0, -0.85]) * k
    for key, (a, b) in OSBORNE.items():
        a, b = (trimesh.proximity.closest_point(meshes[m], [c + np.array(x) * k])[0][0] for m, x in ((h, a), (u, b)))
        ja = {"upper": "近位の縁", "lower": "遠位の縁"}[key]
        for i, q in enumerate(_taut(tube, a, b, out), 1):
            lm.add(f"osborne_{key}{i}_{side}", u if i == N else h, f"Osborne ligament, {'proximal' if key == 'upper' else 'distal'} edge {i}", f"Osborne 靱帯の{ja} {i}", q)
