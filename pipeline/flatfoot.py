"""成人の扁平足: 後脛骨筋腱と長趾屈筋腱の通り道、舟状骨の骨孔、踵骨の内側移動骨切りのスクリュー。

座標は踵骨の座標系 (原点は後距踵関節面。外側 l, 近位 u, 足の前 a。fracture.ts の heel と同じ) の mm。
腱の通り道と太さは推定で、骨の中に入る点は面の外へ押し出す。骨切りの面は fracture.ts の HEEL_SLIDE と同じ。
"""

from __future__ import annotations

import itertools

import numpy as np
import trimesh

from femur import _exit

SLIDE = 9.0  # かかとを内側へずらす量
CUT = (np.array([0, -0.649, -0.761]), 18.1)
PTT = ((-14, 140, -4), (-20, 95, -4), (-27, 55, -3), (-34, 32, 0), (-39, 14, 5), (-41, 4, 16), (-46, -1, 29))
FDL = ((-10, 140, -9), (-16, 95, -10), (-23, 55, -9), (-30, 32, -7), (-35, 11, -2), (-36, -5, 12))
# 足の裏へ (もとの通り道) と、舟状骨へ (移したあと)
SOLE = ((-37, -14, 28), (-34, -20, 46), (-30, -25, 66), (-28, -30, 84))
PTT_BONES = ("tibia",) * 5 + ("talus", "navicular", "navicular")
FDL_BONES = ("tibia",) * 5 + ("calcaneus",)
SOLE_BONES = ("navicular", "navicular", "cuneiform2", "metatarsal2")


def add_flatfoot(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    k = 1.0 if side == "L" else -1.0
    get = lambda x: np.asarray(lm.get(f"{x}_{side}"))
    knee, ankle = get("knee_center"), get("ankle_center")
    up = (knee - ankle) / np.linalg.norm(knee - ankle)
    fwd = get("calcaneal_ant_process") - get("calcaneal_tuberosity")
    fwd -= (fwd @ up) * up
    fwd /= np.linalg.norm(fwd)
    frame = np.array([np.cross(up, fwd) * k, up, fwd])
    o = get("calcaneal_facet")
    world = lambda p: o + np.asarray(p, float) @ frame
    local = lambda p: (np.asarray(p) - o) @ frame.T

    nav = meshes[f"navicular_{side}"]
    v = local(nav.vertices)
    tub = v[np.argmin(v[:, 0])]
    bones = trimesh.util.concatenate([meshes[f"{x}_{side}"] for x in ("tibia", "talus", "calcaneus", "navicular", "cuneiform1", "cuneiform2", "metatarsal1", "metatarsal2")])

    def push(points, room: float) -> np.ndarray:
        p = world(points)
        for _ in range(8):
            q, dist, _ = trimesh.proximity.closest_point(bones, p)
            sign = np.where(bones.contains(p), -1.0, 1.0)
            for i in np.flatnonzero(sign * dist < room):
                p[i] = q[i] + sign[i] * (p[i] - q[i]) / dist[i] * room
        return p

    def path(name: str, points, on, en: str, ja: str, w: float, h: float, start: int = 1) -> None:
        for i, (p, b) in enumerate(zip(points, on), start):
            lm.add(f"{name}{i}_{side}", f"{b}_{side}", f"{en}, point {i}", f"{ja} {i}", p, w=w, h=h)

    path("tibialis_posterior", [*push(PTT, 2.6), world(tub + [-1.2, 0, 0])], PTT_BONES, "Posterior tibial tendon", "後脛骨筋腱", 2.6, 1.9)
    # 骨孔: 舟状骨の内側寄りを足の裏から甲へ貫く
    c = tub + np.array([8.5, 0, 1.5])
    top, bottom = _exit(nav, world(c), up), _exit(nav, world(c), -up)
    path("flexor_digitorum", push(FDL, 2.1), FDL_BONES, "Flexor digitorum longus tendon", "長趾屈筋腱", 2.0, 1.5)
    path("flexor_digitorum_sole", push(SOLE, 2.1), SOLE_BONES, "Flexor digitorum longus tendon in the sole", "足の裏の長趾屈筋腱", 2.0, 1.5)
    path("flexor_digitorum_navicular", [bottom - up * 3, bottom + up, (top + bottom) / 2, top + up * 0.8], ("navicular",) * 4, "Transferred flexor digitorum longus tendon", "移した長趾屈筋腱", 1.8, 1.5)

    # スクリュー: かかとの後ろから前へ。ずらしたあとに両方の骨片に収まるものを選ぶ (位置はかかと側の骨片に合わせて書く)
    heel = meshes[f"calcaneus_{side}"]
    query = trimesh.proximity.ProximityQuery(heel)
    best = None
    for e in itertools.product((-12, -8, -4), (-38, -33, -28), (-22,)):
        for t in itertools.product((-6, 0, 4), (-22, -17, -12), (14, 22)):
            tip = np.array(t) + [SLIDE, 0, 0]
            w = (np.array(e) - tip) / np.linalg.norm(np.array(e) - tip)
            line = tip - w * -np.linspace(0, np.linalg.norm(np.array(e) - tip), 16)[:, None]
            behind = line @ CUT[0] > CUT[1]
            at = line - np.where(behind[:, None], 0, [SLIDE, 0, 0])
            room = float(query.signed_distance(world(at)).min())
            if best is None or room > best[0]:
                best = (room, np.array(e), tip, w)
    room, e, tip, w = best
    entry = _exit(heel, world(e), w @ frame)
    lm.add(f"heel_slide_screw_entry_{side}", f"calcaneus_{side}", "Calcaneal osteotomy screw entry", "踵骨骨切りのスクリューの刺入点", entry, clearance=round(room, 2))
    lm.add(f"heel_slide_screw_tip_{side}", f"calcaneus_{side}", "Calcaneal osteotomy screw tip", "踵骨骨切りのスクリューの先端", world(tip))
