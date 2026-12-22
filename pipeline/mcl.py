"""膝の内側側副靱帯 (浅層) の通り道と、再建の骨孔。

大腿骨の付着部は内側上顆の近位 3.2 mm・後方 4.8 mm、脛骨の遠位の付着部は関節面の約 6 cm 下 (PMC6129956 ほか)。
このモデルの内側上顆の点は解剖の上顆より高いので、上顆を関節の中心の 27 mm 上・8 mm 後ろとみなす (推定)。
位置は膝の中心から (上, 前 mm) で書き、真横から当てた内側の面に置く。幅は 11〜12 mm、骨孔の深さと向きは推定。
"""

from __future__ import annotations

import numpy as np
import trimesh

from mpfl import N, _taut

LINES = {
    "upper": ((30.5, -7.5), (-58, 13), "anterior border", "前縁"),
    "lower": ((29.5, -18.0), (-58, 2), "posterior border", "後縁"),
    "graft": ((30, -13), (-58, 7.5), "graft", "移植腱"),
}
TUNNELS = {"femur": ((1.0, 0.25, 0.35), 28.0), "tibia": ((1.0, 0.0, -0.25), 20.0)}


def add_mcl(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    k = np.array([1.0 if side == "L" else -1.0, 1, 1])
    c = np.asarray(lm.get(f"knee_center_{side}"))
    bones = {b: meshes[f"{b}_{side}"] for b in ("femur", "tibia")}
    both = trimesh.util.concatenate(list(bones.values()))

    def medial(bone: str, up: float, ant: float) -> np.ndarray:
        hit = bones[bone].ray.intersects_location([c + np.array([-90.0, up, ant]) * k], [[k[0], 0, 0]])[0]
        return hit[np.argmin(hit[:, 0] * k[0])]

    ends = {}
    for key, (p, q, en, ja) in LINES.items():
        line = _taut(both, medial("femur", *p), medial("tibia", *q), np.array([-1.0, 0, 0]) * k)
        ends[key] = line
        for i, x in enumerate(line, 1):
            lm.add(f"mcl_{key}{i}_{side}", f"{'tibia' if i == N else 'femur'}_{side}", f"Medial collateral ligament, {en} {i}", f"内側側副靱帯の{ja} {i}", x)
    for (bone, (d, depth)), start, ja in zip(TUNNELS.items(), (ends["graft"][0], ends["graft"][-1]), ("大腿骨", "脛骨")):
        d = np.array(d) * k / np.linalg.norm(d)
        lm.add(f"mcl_{bone}_tunnel_tip_{side}", f"{bone}_{side}", f"Medial collateral ligament, {bone} tunnel, end", f"内側側副靱帯の再建の{ja}の骨孔の底", start + d * depth)
