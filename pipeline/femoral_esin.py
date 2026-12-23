"""小児の大腿骨骨幹部骨折の、弾性髄内釘 (C 字に曲げた 2 本)。

膝の上の内側と外側から 1 本ずつ入れ、骨折の高さで髄腔の反対側の壁に当たるように弓なりに通す。
髄腔は骨の外形の中心に沿わせ、外形の半径の CANAL 倍とみなす。高さと弓なりの量は推定。
"""

from __future__ import annotations

import numpy as np
import trimesh

from femur import _centroid, _exit

ENTRY = -372.0  # 骨頭中心からの高さ (成長軟骨の約 2.5 cm 上)
FRACTURE = -225.0
CANAL = 0.48
DIAMETER = 3.6
DEPTH = 2.0  # 2 本が交わる所で重ならないように、前後へ離す


def add_femoral_esin(lm, mesh: trimesh.Trimesh, side: str) -> None:
    k = 1.0 if side == "L" else -1.0
    head = np.asarray(lm.get(f"femoral_head_center_{side}"))
    up = np.array([0, 1.0, 0])
    # 釘の進む側から見た中心
    hs = np.array([-330.0, -305, -285, -265, -245, FRACTURE, -200, -170, -140, -110, -85])
    centers = np.array([_centroid(mesh, head + [k * 24, y, 10], up) for y in hs])
    for name, s, en, ja in (("lateral", k, "lateral", "外側"), ("medial", -k, "medial", "内側")):
        out = np.array([s, 0, 0])
        depth = np.array([0, 0, DEPTH if name == "lateral" else -DEPTH])
        base = _centroid(mesh, head + [k * 24, ENTRY, 10], up)
        entry = _exit(mesh, base, out)
        path = [entry + out * 7 + [0, -9, 0], entry]
        for y, c in zip(hs, centers):
            wall = np.linalg.norm(_exit(mesh, c, -out) - c)
            # 膝の上では海綿骨の中を通るので、壁の近くから入ってくる
            r = max(wall * (0.62 if y < -290 else CANAL) - DIAMETER / 2, 0)
            # 入った側 (+1) から、骨折の高さで反対側 (-1)、近位でまた入った側へ
            t = (y - FRACTURE) / (hs[0] - FRACTURE if y < FRACTURE else hs[-1] - FRACTURE)
            path.append(c + out * r * (-np.cos(np.pi * min(t, 1) * 0.95)) + depth * min(1, (1.25 - t) * 3))
        ends = ([k * 5, 22, 0], [k * 11, 42, -2]) if name == "lateral" else ([-k * 5, 24, 0], [-k * 14, 44, 0])
        path += [path[-1] + e for e in ends]
        for i, p in enumerate(path, 1):
            lm.add(f"femoral_esin_{name}{i}_{side}", f"femur_{side}", f"Elastic nail from the {en} side, point {i}", f"{ja}から入れる弾性髄内釘の点 {i}", p)
