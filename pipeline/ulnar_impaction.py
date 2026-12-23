"""尺骨突き上げ症候群: 尺骨短縮骨切りのプレート。"""

from __future__ import annotations

import numpy as np
import trimesh

from arm import _shaft_plates

LEVEL = {"ulna": 20.0}  # 骨切りの高さ (前腕の局所座標 u、mm)。尺骨の遠位 1/3。推定
FACE = {"ulna": (90.0, 40)}  # 掌側に当てる


def add_ulnar_impaction(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    get = lambda k: np.array(lm.get(f"{k}_{side}"))
    dist = get("radial_shaft_dist")
    up = get("radial_shaft_prox") - dist
    up /= np.linalg.norm(up)
    lat = get("radial_shaft_lateral") - dist
    lat -= up * (lat @ up)
    lat /= np.linalg.norm(lat)
    ant = np.cross(lat, up) * (1.0 if side == "L" else -1.0)
    T = np.array([lat, up, ant])
    _shaft_plates(lm, {"ulna": meshes[f"ulna_{side}"]}, T, lambda l, u, a: dist + T.T @ np.array([l, u, a]), side, LEVEL, FACE, {"ulna": "ulnar_shortening_plate"})
