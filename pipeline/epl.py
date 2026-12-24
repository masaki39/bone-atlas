"""長母指伸筋腱 (EPL) と示指伸筋腱 (EIP) の通り道。EPL は橈骨の背側でリスター結節の尺側を回り、母指の末節骨へ向かう。
EIP は総指伸筋の深くを通って示指の MP 関節へ向かい、移行術 (moved) では手首の手前で引き抜いて母指の中手骨の上まで通す。

位置は橈骨茎状突起の先端から (外側, 上, 前) mm。骨から離れすぎず近づきすぎないように、骨の面からの距離をそろえる。通り道・太さは推定。
"""

from __future__ import annotations

import numpy as np
import trimesh

EPL = ((-31, 82, -32), (-26.5, 56, -26), (-21, 35, -21.5), (-17.5, 21, -18.5), (-17, 10, -17), (-14, 1, -14), (-6, -8, -9), (3.5, -17.5, -1), (13.5, -27, 7.5), (22, -34.5, 14.5), (27.5, -39.2, 19), (31.5, -43, 23.5), (36, -54, 29), (41, -66.5, 36), (43, -72.5, 40))
EIP = ((-34, 80, -31), (-30, 56, -26), (-25, 34, -21), (-22, 15, -15), (-18, 0, -13), (-13.5, -18, -9.5), (-4.5, -38, -3), (2, -58, 2), (7, -77, 9))
MOVED = ((-34, 80, -31), (-30, 56, -26), (-25, 34, -21.5), (-19, 17, -20), (-10, 2, -17), (0, -11, -7), (9.5, -21.5, 2.5), (18, -30, 9.5))
SIZE = {"epl": (1.7, 1.0), "eip": (1.5, 0.9), "eip_moved": (1.5, 0.9)}
BONES = ("radius", "scaphoid", "lunate", "capitate", "trapezium", "trapezoid", "metacarpal1", "metacarpal2", "metacarpal3", "finger1", "finger2")


def add_epl(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    k = np.array([1.0 if side == "L" else -1.0, 1, 1])
    o = np.asarray(lm.get(f"radial_styloid_{side}"))
    bones = trimesh.util.concatenate([meshes[f"{x}_{side}"] for x in BONES if f"{x}_{side}" in meshes])
    for key, pts, en, ja in (("epl", EPL, "Extensor pollicis longus tendon", "長母指伸筋腱"), ("eip", EIP, "Extensor indicis proprius tendon", "示指伸筋腱"), ("eip_moved", MOVED, "Extensor indicis proprius tendon rerouted to the thumb", "母指へ移した示指伸筋腱")):
        w, h = SIZE[key]
        room = h + 0.4
        p = o + np.array(pts, float) * k
        for _ in range(8):
            q, dist, _ = trimesh.proximity.closest_point(bones, p)
            sign = np.where(bones.contains(p), -1.0, 1.0)
            for i in np.flatnonzero(sign * dist < room):
                p[i] = q[i] + sign[i] * (p[i] - q[i]) / max(dist[i], 1e-6) * room
            for i in np.flatnonzero(dist > room + 1.6):
                if i > 0:  # 近位の端は筋腹へ続くので動かさない
                    p[i] = q[i] + (p[i] - q[i]) / dist[i] * (room + 1.6)
        for i, x in enumerate(p, 1):
            on = f"finger1_{side}" if key == "epl" and i >= 13 else f"radius_{side}"
            lm.add(f"{key}{i}_{side}", on, f"{en}, point {i}", f"{ja} {i}", x, w=w, h=h)
