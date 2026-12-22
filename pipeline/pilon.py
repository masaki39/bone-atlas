"""ピロン骨折の、足関節をまたぐ創外固定 (デルタ型) のピンと、脛骨遠位の 2 枚のプレート。

ピンの組み方 (脛骨に 2 本、踵骨を貫く 1 本) は PMC10392439。高さ・向き・プレートの形は推定。
座標は fracture.ts の limbAxes("tibia") と同じ (外側・近位・前。原点は膝の中心)。関節面は -357 mm 付近。
"""

from __future__ import annotations

import numpy as np
import trimesh

from femur import _exit

# プレートの点: (高さ, 向き: 外側を 0 度、前を 90 度)。5 番目から上が骨幹のスクリュー
PLATES = {
    "anterolateral": ((-347, 62), (-338, 60), (-328, 56), (-314, 48), (-299, 42), (-283, 38), (-267, 35)),
    "medial": ((-352, 165), (-342, 162), (-330, 158), (-315, 152), (-300, 148), (-284, 146), (-268, 145)),
}
RAFT = (-9.0, 0.0, 9.0)  # 前外側プレートの頭から、関節面のすぐ上へ並べるスクリューの間隔
PINS = (-222.0, -182.0)  # 骨折から離した脛骨のピン


def add_pilon(lm, tibia: trimesh.Trimesh, calcaneus: trimesh.Trimesh, side: str) -> None:
    k = 1.0 if side == "L" else -1.0
    get = lambda x: np.asarray(lm.get(f"{x}_{side}"), dtype=float)
    knee, ankle = get("knee_center"), get("ankle_center")
    up = (knee - ankle) / np.linalg.norm(knee - ankle)
    w = get("tibial_plateau_lateral") - get("tibial_plateau_medial")
    lat = w - up * (w @ up)
    lat /= np.linalg.norm(lat)
    ant = np.cross(lat, up) * k
    turn = lambda deg: lat * np.cos(np.radians(deg)) + ant * np.sin(np.radians(deg))
    t = f"tibia_{side}"

    def mid(u: float) -> np.ndarray:
        v = tibia.section(up, knee + up * u).vertices - knee
        a = np.stack([v @ lat, v @ ant])
        lo, hi = a.min(1), a.max(1)
        if u < -335:  # 内果を除いた天蓋の中央
            lo[0] = -14
        c = (lo + hi) / 2
        return knee + up * u + lat * c[0] + ant * c[1]

    for face, pts in PLATES.items():
        ja = {"anterolateral": "前外側", "medial": "内側"}[face]
        for i, (u, deg) in enumerate(pts, 1):
            d = turn(deg)
            o = mid(u)
            lm.add(f"pilon_{face}{i}_{side}", t, f"Pilon {face} plate, point {i}", f"ピロン骨折の{ja}プレートの位置 {i}", _exit(tibia, o, d), nx=d[0], ny=d[1], nz=d[2])
            if i >= 5:
                lm.add(f"pilon_{face}{i}_tip_{side}", t, f"Pilon {face} plate, screw {i} tip", f"ピロン骨折の{ja}プレートのスクリュー {i} の先", _exit(tibia, o, -d))
    d = turn(62)
    side_way = np.cross(up, d)
    for i, s in enumerate(RAFT, 1):
        o = mid(-347) + side_way * s
        lm.add(f"pilon_raft{i}_entry_{side}", t, f"Pilon subchondral screw {i} entry", f"ピロン骨折の関節面を支えるスクリュー {i} の入口", _exit(tibia, o, d))
        lm.add(f"pilon_raft{i}_tip_{side}", t, f"Pilon subchondral screw {i} tip", f"ピロン骨折の関節面を支えるスクリュー {i} の先", _exit(tibia, o, -d) + d * 3)

    # 創外固定。脛骨は前内側の面から、踵骨は足の長軸に直角に貫く
    d = turn(98)
    for i, u in enumerate(PINS, 1):
        o = mid(u)
        lm.add(f"ankle_fixator_pin{i}_{side}", t, f"Ankle fixator, tibial pin {i}, outer end", f"足関節の創外固定: 脛骨のピン {i} の外の端", _exit(tibia, o, d) + d * 74)
        lm.add(f"ankle_fixator_pin{i}_tip_{side}", t, f"Ankle fixator, tibial pin {i}, tip", f"足関節の創外固定: 脛骨のピン {i} の先", _exit(tibia, o, -d) - d)
    heel = get("calcaneal_tuberosity")
    fore = get("calcaneal_ant_process") - heel
    fore -= up * (fore @ up)
    fore /= np.linalg.norm(fore)
    across = np.cross(up, fore) * k
    across *= np.sign(across @ lat)
    v = calcaneus.vertices
    back = v[np.argmin(v @ fore)]
    low = v[np.argmin(v @ up)]
    o = calcaneus.centroid.copy()
    o += fore * ((back - o) @ fore + 17) + up * ((low - o) @ up + 19)
    c = (_exit(calcaneus, o, across) + _exit(calcaneus, o, -across)) / 2
    for name, s in (("lateral", 1), ("medial", -1)):
        lm.add(f"ankle_fixator_heel_{name}_{side}", f"calcaneus_{side}", f"Ankle fixator, calcaneal pin, {name} end", f"足関節の創外固定: 踵骨のピンの{'外側' if s > 0 else '内側'}の端", c + across * s * (92 if s > 0 else 76))
