"""人工膝関節の単顆置換 (内側) の、脛骨の部品の輪郭。

内側の関節面を CUT の高さで後ろへ SLOPE 度下がるように切り、前十字靱帯の付着部のすぐ内側を縦に切った断面から、
骨の縁より INSET mm 小さい D 字の輪郭を作る (fracture.ts の UKA_TIBIA と同じ値。どれも推定)。
"""

from __future__ import annotations

import numpy as np
import trimesh
from shapely.geometry import Polygon, box

CUT, SLOPE, SIDE = -5.5, 5.0, -12.0
INSET, POINTS = 1.2, 24


def add_uka(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    k = 1.0 if side == "L" else -1.0
    knee, ankle, med, lat = (np.asarray(lm.get(f"{x}_{side}")) for x in ("knee_center", "ankle_center", "tibial_plateau_medial", "tibial_plateau_lateral"))
    up = (knee - ankle) / np.linalg.norm(knee - ankle)
    left = (lat - med) - ((lat - med) @ up) * up
    left /= np.linalg.norm(left)
    ant = np.cross(left, up) * k
    s = np.radians(SLOPE)
    normal, front = up * np.cos(s) - ant * np.sin(s), ant * np.cos(s) + up * np.sin(s)
    o = knee + normal * CUT
    lines = meshes[f"tibia_{side}"].section(plane_origin=o, plane_normal=normal)
    rings = [Polygon(np.c_[(p - o) @ left, (p - o) @ front]).buffer(0) for p in lines.discrete]
    ring = max(rings, key=lambda r: r.area)
    part = ring.buffer(-INSET).intersection(box(-99, -99, SIDE - 0.4, 99)).buffer(-3).buffer(3)
    part = max(getattr(part, "geoms", [part]), key=lambda r: r.area)
    edge = part.exterior
    for i in range(POINTS):
        x, a = edge.interpolate(i / POINTS, normalized=True).coords[0]
        lm.add(f"uka_tray{i + 1}_{side}", f"tibia_{side}", f"Partial knee replacement, tibial component outline {i + 1}", f"単顆置換の脛骨の部品の輪郭 {i + 1}", o + left * x + front * a)
