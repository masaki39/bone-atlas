"""大腿骨転子下骨折: 近位の骨片を引く腸腰筋と中殿筋の通り道、骨折部を巻く締結ワイヤーの輪。中殿筋腱を大転子に縫い付けるアンカー。

筋の通り道・幅・厚さは推定 (腸腰筋は腸骨窩から関節の前を通って小転子へ、中殿筋は腸骨の外側の面から大転子へ)。
筋の点は、膜の横線の中央・横の向き (meta.ax, ay, az)・半分の幅 (w)・半分の厚さ (h) を持つ。
"""

from __future__ import annotations

import numpy as np
import trimesh

# 腸腰筋: (外側, 上, 前, 半分の幅, 半分の厚さ)。原点は体の正中で骨頭の中心の高さ
ILIOPSOAS = ((90, 128, 4, 9, 1.5), (88, 116, 8, 17, 4), (86, 95, 14, 19, 7), (86, 65, 30, 15, 8), (88, 36, 44, 12, 7), (88, 10, 42, 10, 6), (88, -18, 30, 8, 5), (87, -42, 6, 6, 4))
# 中殿筋: (上, 前, 半分の幅, 半分の厚さ)。外側の位置は骨の面から決める
GLUTEUS = ((139, -10, 17, 1), (128, -8, 32, 2.5), (110, -7, 37, 4), (86, -7, 34, 6), (60, -8, 27, 7.5), (36, -9, 20, 6.5), (16, -10, 14, 4.5))
WIRE_LEVELS = (-94.0, -108.0)  # ワイヤーの高さ (上)。骨折線の中央をはさむ
WIRE_POINTS = 12
HEAD = 87.5


def add_subtrochanteric(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    k = 1.0 if side == "L" else -1.0
    hip, femur = meshes[f"hip_{side}"], meshes[f"femur_{side}"]
    # 組み立ての途中では原点がまだ決まっていないので、骨頭の中心から逆算する (HEAD は中心までの距離)
    o0 = np.asarray(lm.get(f"femoral_head_center_{side}")) - [k * HEAD, 0, 0]
    bones = trimesh.util.concatenate([hip, femur])

    def clear(p: np.ndarray, room: float) -> np.ndarray:
        for _ in range(6):
            q, dist, _ = trimesh.proximity.closest_point(bones, [p])
            sign = -1.0 if bones.contains([p])[0] else 1.0
            if sign * dist[0] >= room:
                break
            p = q[0] + sign * (p - q[0]) / dist[0] * room
        return p

    def add(key: str, i: int, on: str, en: str, ja: str, p, across, w: float, h: float) -> None:
        a = np.asarray(across, float) / np.linalg.norm(across)
        lm.add(f"{key}{i}_{side}", f"{on}_{side}", f"{en}, point {i}", f"{ja} {i}", p, w=float(w), h=float(h), ax=float(a[0]), ay=float(a[1]), az=float(a[2]))

    names = ("iliopsoas", "Iliopsoas", "腸腰筋")
    for i, (x, y, z, w, h) in enumerate(ILIOPSOAS, 1):
        add(names[0], i, "hip", *names[1:], clear(o0 + [k * x, y, z], h + 0.8), [k, 0, 0.45 if i < 5 else 0], w, h)
    less = np.asarray(lm.get(f"lesser_trochanter_{side}"))
    add(names[0], len(ILIOPSOAS) + 1, "femur", *names[1:], less, [k, 0, 0], 5, 2)

    names = ("gluteus_medius", "Gluteus medius", "中殿筋")
    great = np.asarray(lm.get(f"greater_trochanter_{side}"))
    for i, (y, z, w, h) in enumerate(GLUTEUS, 1):
        rays = np.array([o0 + [k * 250, y, z + f * w * 0.8] for f in (-1, -0.5, 0, 0.5, 1)])
        hit = bones.ray.intersects_location(rays, np.tile([-k, 0, 0], (5, 1)))[0]
        x = float(((hit[:, 0] - o0[0]) * k).max()) if len(hit) else 0.0
        # 大転子へ向けて、まっすぐな線より内側へは入らない
        line = np.interp(y, (great[1] - o0[1], 100, 140), ((great[0] - o0[0]) * k + 4, 138, 118))
        add(names[0], i, "hip", *names[1:], o0 + [k * (max(x, line) + h + 0.5), y, z], [0, 0, 1], w, h)
    hit = femur.ray.intersects_location([[o0[0] + k * 250, great[1] - 8, great[2]]], [[-k, 0, 0]])[0]
    add(names[0], len(GLUTEUS) + 1, "femur", *names[1:], hit[np.argmax(hit[:, 0] * k)] + [k * 0.8, 0, 0], [0, 0, 1], 10, 1.5)

    # 中殿筋腱の断裂の修復: 大転子の外側の面に、前後に並べる 2 本のアンカー (位置・向き・長さは推定)
    for i, z in enumerate((-8.0, 7.0), 1):
        hit = femur.ray.intersects_location([[o0[0] + k * 250, great[1] - 10, great[2] + z]], [[-k, 0, 0]])[0]
        entry = hit[np.argmax(hit[:, 0] * k)]
        lm.add(f"gluteus_anchor{i}_{side}", f"femur_{side}", f"Gluteus medius repair, anchor {i}", f"中殿筋腱のアンカー {i}", entry)
        lm.add(f"gluteus_anchor{i}_tip_{side}", f"femur_{side}", f"Gluteus medius repair, anchor {i} tip", f"中殿筋腱のアンカー {i} の先", entry + np.array([-k * 0.8, -0.6, 0]) * 16)

    axis = np.asarray(lm.get(f"femoral_shaft_prox_{side}")) - np.asarray(lm.get(f"femoral_shaft_dist_{side}"))
    axis /= np.linalg.norm(axis)
    lat = np.array([k, 0, 0]) - axis * axis[0] * k
    lat /= np.linalg.norm(lat)
    front = np.cross(axis, lat) * -k
    prox = np.asarray(lm.get(f"femoral_shaft_prox_{side}"))
    for n, y in enumerate(WIRE_LEVELS, 1):
        o = prox + axis * (o0[1] + y - prox[1]) / axis[1]
        s = femur.section(axis, o).vertices
        mid = (s.min(0) + s.max(0)) / 2
        for j in range(WIRE_POINTS):
            t = 2 * np.pi * j / WIRE_POINTS
            d = front * np.cos(t) + lat * np.sin(t)
            hits = femur.ray.intersects_location([mid], [d])[0]
            p = mid + d * (np.linalg.norm(hits - mid, axis=1).max() + 0.7)
            lm.add(f"femoral_cerclage{n}_{j + 1}_{side}", f"femur_{side}", f"Femoral cerclage wire {n}, point {j + 1}", f"大腿骨の締結ワイヤー {n} の点 {j + 1}", p)
