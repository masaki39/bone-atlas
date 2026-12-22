"""モンテジア骨折とガレアッツィ骨折: 尺骨の近位と橈骨の遠位寄りのプレートと、上腕骨小頭の中心。"""

from __future__ import annotations

import numpy as np
import trimesh

from arm import _shaft_plates

# 骨折の高さ (前腕の局所座標 u、mm) と、プレートを当てる面の向き (外側 0°・掌側 90°・背側 270°) と探す幅。推定。
# 尺骨は鉤状突起から 7.3 cm 以内で折れると橈骨頭が外れやすい (PMC12637151)
LEVEL = {"ulna": 112.0, "radius": 24.0}
FACE = {"ulna": (270.0, 30), "radius": (90.0, 30)}
PREFIX = {"ulna": "monteggia_plate", "radius": "galeazzi_plate"}


def add_forearm_dislocation(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    get = lambda k: np.array(lm.get(f"{k}_{side}"))
    dist = get("radial_shaft_dist")
    up = get("radial_shaft_prox") - dist
    up /= np.linalg.norm(up)
    lat = get("radial_shaft_lateral") - dist
    lat -= up * (lat @ up)
    lat /= np.linalg.norm(lat)
    ant = np.cross(lat, up) * (1.0 if side == "L" else -1.0)
    T = np.array([lat, up, ant])
    _shaft_plates(lm, {k: meshes[f"{k}_{side}"] for k in LEVEL}, T, lambda l, u, a: dist + T.T @ np.array([l, u, a]), side, LEVEL, FACE, PREFIX)

    # 小頭: 橈骨頭に向き合う丸い面に球を当てる
    humerus = meshes[f"humerus_{side}"]
    head = get("radial_head_center")
    axis = head - get("radial_neck_axis")
    axis /= np.linalg.norm(axis)
    p = humerus.triangles_center
    near = (np.linalg.norm(p - (head + axis * 6), axis=1) < 11) & (humerus.face_normals @ axis < -0.2)
    q = p[near]
    sol = np.linalg.lstsq(np.c_[2 * q, np.ones(len(q))], (q**2).sum(1), rcond=None)[0]
    c = sol[:3]
    r = float(np.sqrt(sol[3] + c @ c))
    lm.add(f"capitellum_center_{side}", f"humerus_{side}", "Center of the capitellum", "上腕骨小頭の中心", c, radius=round(r, 1))
