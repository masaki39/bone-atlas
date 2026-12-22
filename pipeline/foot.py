"""踵骨のランドマーク (Böhler 角) と、踵骨骨折の外側プレートの位置。

局所座標 (外側・上・前) は packages/core/src/fracture.ts の limbAxes の "heel" と同じで、原点は後距踵関節面の最高点、
前は踵骨隆起から前方突起へ向かう向き (足は体の正面より外を向く)。
"""

from __future__ import annotations

import numpy as np
import trimesh

from femur import _exit

TOE_OUT = 32.0  # ランドマークを探すときのおおよその足の向き (度。モデルから測った値)
# 外側プレート (推定): (高さ, 前後)。3・4 は関節面の下を通る所で、ほかがスクリューの穴
PLATE = ((-23.0, -24.0), (-23.0, -13.0), (-21.0, 1.0), (-19.0, 13.0), (-17.0, 24.0), (-16.0, 33.0))
# 後距踵関節面のすぐ下から載距突起へ向かうスクリュー (推定): 刺入点の (高さ, 前後)
FACET = ((-9.0, -2.0), (-13.0, 6.0))


def add_calcaneus(lm, mesh: trimesh.Trimesh, side: str) -> None:
    k = 1.0 if side == "L" else -1.0
    b = f"calcaneus_{side}"
    v = mesh.vertices

    def add(i: str, en: str, ja: str, p) -> None:
        lm.add(f"{i}_{side}", b, en, ja, p)

    up = lm.get(f"knee_center_{side}") - lm.get(f"ankle_center_{side}")
    up /= np.linalg.norm(up)
    c, s = np.cos(np.radians(TOE_OUT)), np.sin(np.radians(TOE_OUT))
    fwd = np.array([s * k, 0, c])
    fwd -= up * (fwd @ up)
    fwd /= np.linalg.norm(fwd)
    h, f = v @ up, v @ fwd
    lo, hi = f.min(), f.max()
    top = lambda sel: v[sel][np.argmax(h[sel])]
    ant = top(f > hi - 9)
    facet = top((f > lo + 18) & (f < lo + 45))
    tub = top(f < lo + 4)
    add("calcaneal_ant_process", "Highest point of the anterior process of the calcaneus", "踵骨前方突起の最高点", ant)
    add("calcaneal_facet", "Highest point of the posterior facet of the calcaneus", "踵骨の後距踵関節面の最高点", facet)
    add("calcaneal_tuberosity", "Highest point of the calcaneal tuberosity", "踵骨隆起の最高点", tub)

    fwd = ant - tub
    fwd -= up * (fwd @ up)
    fwd /= np.linalg.norm(fwd)
    lat = np.cross(up, fwd) * k
    world = lambda l, u, a: facet + lat * l + up * u + fwd * a
    for i, (u, a) in enumerate(PLATE, 1):
        o = world(-3.0, u, a)
        add(f"calcaneal_plate{i}", f"Calcaneal plate, point {i}", f"踵骨プレートの位置 {i}", _exit(mesh, o, lat))
        if i not in (3, 4):
            add(f"calcaneal_plate{i}_tip", f"Calcaneal plate, screw {i} tip", f"踵骨プレートのスクリュー {i} の先端", _exit(mesh, o, -lat) + lat * 2)
    for i, (u, a) in enumerate(FACET, 1):
        entry = _exit(mesh, world(-3.0, u, a), lat)
        d = world(-23.0, -9.0, 13.0) - entry
        d /= np.linalg.norm(d)
        add(f"calcaneal_facet_screw{i}", f"Calcaneal facet screw {i} entry", f"踵骨の関節面の下のスクリュー {i} の刺入点", entry)
        add(f"calcaneal_facet_screw{i}_tip", f"Calcaneal facet screw {i} tip", f"踵骨の関節面の下のスクリュー {i} の先端", _exit(mesh, entry + d * 6, d) - d * 2)
