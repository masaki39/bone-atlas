"""母指の手根中手関節 (CM 関節): 傷んだ関節面の目印、橈側手根屈筋腱 (FCR) の通り道、靱帯再建の骨孔。

座標は橈骨の座標系 (橈側 l, 近位 u, 掌側 a mm。原点は橈骨の軸の遠位の端)。腱の通り道・太さと、骨孔の位置は推定。
骨孔は第1中手骨の基部の関節面から、背橈側の皮質の 1 cm 遠位へ抜ける (PMC8420833)。
"""

from __future__ import annotations

import numpy as np
import trimesh

FCR = ((3, 60, 17), (3, 35, 19), (2, 10, 22), (1, -15, 22), (0, -38, 21), (-1, -56, 21), (0, -68, 20))
HALF = 1.7
EXIT = 10.0  # 骨孔の出口: 関節面から遠位へ mm


def add_thumb_cmc(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    k = 1.0 if side == "L" else -1.0
    prox, o, lat = (np.asarray(lm.get(f"radial_shaft_{x}_{side}")) for x in ("prox", "dist", "lateral"))
    up = (prox - o) / np.linalg.norm(prox - o)
    rad = (lat - o) - ((lat - o) @ up) * up
    rad /= np.linalg.norm(rad)
    vol = np.cross(rad, up) * k
    frame = np.array([rad, up, vol])
    world = lambda p: o + np.asarray(p, float) @ frame
    mc, tz, mc2 = (meshes[f"{b}_{side}"] for b in ("metacarpal1", "trapezium", "metacarpal2"))
    m1 = f"metacarpal1_{side}"

    # 向かい合う関節面の中央
    p, _ = trimesh.sample.sample_surface(tz, 5000, seed=1)
    d = trimesh.proximity.closest_point(mc, p)[1]
    joint = p[d < d.min() + 1.5].mean(0)
    for bone, mesh, en, ja in ((f"trapezium_{side}", tz, "Worn joint surface of the trapezium", "大菱形骨の傷んだ関節面"), (m1, mc, "Worn joint surface of the first metacarpal", "第1中手骨の傷んだ関節面")):
        lm.add(f"wrist_wear_{'trapezium' if mesh is tz else 'metacarpal1'}_{side}", bone, en, ja, trimesh.proximity.closest_point(mesh, [joint])[0][0])
    lm.add(f"trapezium_center_{side}", f"trapezium_{side}", "Centre of the trapezium", "大菱形骨の中心", (tz.vertices.min(0) + tz.vertices.max(0)) / 2)

    axis = np.linalg.svd(mc.vertices - mc.vertices.mean(0), full_matrices=False)[2][0]
    axis *= -np.sign(axis @ up)  # 遠位へ
    entry = trimesh.proximity.closest_point(mc, [joint])[0][0]
    # 背橈側へ向かう線が皮質を抜ける点
    back = rad * 0.75 - vol
    back -= axis * (back @ axis)
    back /= np.linalg.norm(back)
    start = mc.section(axis, entry + axis * EXIT).vertices
    start = (start.min(0) + start.max(0)) / 2
    hit = mc.ray.intersects_location([start], [back])[0]
    out = hit[np.argmax(hit @ back)]
    lm.add(f"cmc_tunnel_entry_{side}", m1, "First metacarpal tunnel, joint side", "第1中手骨の骨孔 (関節側)", entry)
    lm.add(f"cmc_tunnel_exit_{side}", m1, "First metacarpal tunnel, dorsoradial side", "第1中手骨の骨孔 (背橈側)", out + back * 0.4)
    # 出口から基部の橈側を回って関節面へ戻る所
    side_hit = mc.ray.intersects_location([entry + axis * 3], [rad - axis * (rad @ axis)])[0]
    lm.add(f"cmc_wrap_{side}", m1, "Tendon strip around the base of the first metacarpal", "第1中手骨の基部を回る腱", side_hit[np.argmax(side_hit @ rad)] + rad * 1.4)

    bones = trimesh.util.concatenate([meshes[f"{b}_{side}"] for b in ("radius", "scaphoid", "trapezium", "trapezoid", "capitate", "lunate", "metacarpal1", "metacarpal2")])
    # 第2中手骨の基部の掌側に付く
    base = mc2.vertices[mc2.vertices @ up > (mc2.vertices @ up).max() - 9]
    c = base.mean(0)
    hit = mc2.ray.intersects_location([c - up * 2], [vol])[0]
    end = hit[np.argmax(hit @ vol)]
    pts = []
    for q in FCR:
        p = world(q)
        for _ in range(6):
            near, dist, _ = trimesh.proximity.closest_point(bones, [p])
            sign = -1.0 if bones.contains([p])[0] else 1.0
            if sign * dist[0] >= HALF + 0.4:
                break
            p = near[0] + sign * (p - near[0]) / dist[0] * (HALF + 0.4)
        pts.append(p)
    pts.append(end)
    for i, p in enumerate(pts, 1):
        last = i == len(pts)
        lm.add(f"fcr{i}_{side}", f"metacarpal2_{side}" if last else f"radius_{side}", f"Flexor carpi radialis tendon, point {i}", f"橈側手根屈筋腱 {i}", p, w=2.0 if last else 2.6, h=0.9 if last else HALF)
