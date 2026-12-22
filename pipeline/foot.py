"""踵骨のランドマーク (Böhler 角) と踵骨骨折の外側プレート、前足部の軸 (外反母趾角) と第1中足骨のプレートの位置。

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


# 第1中足骨の近位骨切りの内側プレート (推定): 骨切り面から遠位への距離。3 以外がスクリューの穴
OSTEOTOMY = 14.0  # 中足骨の基部の点から骨切り面まで
MT_PLATE = (-10.0, -4.0, 2.0, 9.0, 16.0)


def _middle(mesh: trimesh.Trimesh, axis: np.ndarray, q: float) -> np.ndarray:
    """軸に沿って q の割合の所の断面の中央 (外接する箱の中心)"""
    t = mesh.vertices @ axis
    p = np.vstack(mesh.section(plane_normal=axis, plane_origin=axis * (t.min() + np.ptp(t) * q)).discrete)
    return (p.min(0) + p.max(0)) / 2


def _long_axis(v: np.ndarray, fwd: np.ndarray) -> np.ndarray:
    f = v @ fwd
    d = v[f > f.max() - 12].mean(0) - v[f < f.min() + 8].mean(0)
    return d / np.linalg.norm(d)


def add_forefoot(lm, mt1: trimesh.Trimesh, mt2: trimesh.Trimesh, toe1: trimesh.Trimesh, side: str) -> None:
    """外反母趾角と中足骨間角の軸、第1中足骨の近位骨切りのプレート"""
    get = lambda i: lm.get(f"{i}_{side}")
    up = get("knee_center") - get("ankle_center")
    up /= np.linalg.norm(up)
    fwd = get("calcaneal_ant_process") - get("calcaneal_tuberosity")
    fwd -= up * (fwd @ up)
    fwd /= np.linalg.norm(fwd)
    for i, name, mesh in ((1, "first", mt1), (2, "second", mt2)):
        d = _long_axis(mesh.vertices, fwd)
        for end, en, ja, q in (("base", "Base", "基部", 0.15), ("head", "Head", "骨頭", 0.88)):
            lm.add(f"metatarsal{i}_{end}_{side}", f"metatarsal{i}_{side}", f"{en} of {name} metatarsal (axis)", f"第{i}中足骨の{ja} (軸)", _middle(mesh, d, q))
    # 基節骨: 母趾のメッシュのうち、いちばん後ろの部分
    parts = [p for p in toe1.split(only_watertight=False) if len(p.faces) > 50]
    pp = min(parts, key=lambda p: (p.vertices @ fwd).min())
    d = _long_axis(pp.vertices, fwd)
    lm.add(f"hallux_base_{side}", f"toe1_{side}", "Proximal phalanx of the hallux, base (axis)", "母趾基節骨の基部 (軸)", _middle(pp, d, 0.25))
    lm.add(f"hallux_neck_{side}", f"toe1_{side}", "Proximal phalanx of the hallux, neck (axis)", "母趾基節骨の頸部 (軸)", _middle(pp, d, 0.7))

    base, head = get("metatarsal1_base"), get("metatarsal1_head")
    d = (head - base) / np.linalg.norm(head - base)
    med = -np.cross(up, fwd) * (1.0 if side == "L" else -1.0)
    med -= d * (med @ d)
    med /= np.linalg.norm(med)
    ax = _long_axis(mt1.vertices, fwd)
    lo = base @ ax
    t = mt1.vertices @ ax
    for i, s in enumerate(MT_PLATE, 1):
        o = _middle(mt1, ax, (lo + OSTEOTOMY + s - t.min()) / np.ptp(t))
        lm.add(f"metatarsal1_plate{i}_{side}", f"metatarsal1_{side}", f"First metatarsal plate, point {i}", f"第1中足骨プレートの位置 {i}", _exit(mt1, o, med))
        if i != 3:
            lm.add(f"metatarsal1_plate{i}_tip_{side}", f"metatarsal1_{side}", f"First metatarsal plate, screw {i} tip", f"第1中足骨プレートのスクリュー {i} の先端", _exit(mt1, o, -med) + med)
