"""手根管: 屈筋腱 9 本、正中神経、屈筋支帯 (横手根靱帯)。

支帯は、舟状骨結節・大菱形骨の稜と、豆状骨・有鉤骨の鉤 (付着部は PMC9839559) を結び、中を通る腱と神経を包む膜として作る。
腱と神経の太さ・並び・手のひらでの通り道は推定 (正中神経の断面積は健常で 6.5〜7 mm2。PMC9839559)。
"""

from __future__ import annotations

import numpy as np
import trimesh

# 名前: (手根管の中の橈側への位置 mm, 骨の面からの高さ mm, 向かう中手骨, 半分の幅, 半分の厚み)。橈側への位置は有頭骨の中心から
TENDONS = {
    "fdp2": (5.4, 2.0, 2, 1.7, 1.3), "fdp3": (1.8, 1.5, 3, 1.7, 1.3), "fdp4": (-1.8, 1.5, 4, 1.7, 1.3), "fdp5": (-5.0, 1.8, 5, 1.5, 1.2),
    "fds2": (4.6, 4.7, 2, 1.6, 1.15), "fds5": (-4.4, 4.5, 5, 1.3, 1.0), "fds3": (1.2, 4.3, 3, 1.6, 1.15), "fds4": (-2.0, 4.3, 4, 1.5, 1.1),
    "fpl": (9.6, 2.6, 1, 1.6, 1.3),
}
NERVE = (3.2, 6.8, 2.1, 1.05)
LEVELS = (13.0, 7.0, 1.0, -5.0)  # 有頭骨の中心からの高さ。手根管の入口から出口まで
RIM = 9  # 支帯の幅の向きの点の数
CARPALS = ("scaphoid", "lunate", "triquetrum", "pisiform", "trapezium", "trapezoid", "capitate", "hamate")


def add_carpal_tunnel(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    k = 1.0 if side == "L" else -1.0
    names = [*CARPALS, "radius", *(f"metacarpal{i}" for i in range(1, 6))]
    m = {b: meshes[f"{b}_{side}"] for b in names}
    o = m["capitate"].vertices.mean(0)
    bones = trimesh.util.concatenate([m[b] for b in names])

    def floor(x: float, y: float, w: float) -> float:
        """(橈側 x, 高さ y) の骨の掌側の面。幅 w の中でいちばん前"""
        xs = np.linspace(-w, w, 5)
        hit = bones.ray.intersects_location([[o[0] + k * (x + d), o[1] + y, o[2] + 60] for d in xs], [[0, 0, -1]] * 5)[0]
        return (hit[:, 2].max() if len(hit) else o[2]) - o[2]

    def point(x: float, y: float, z: float) -> np.ndarray:
        return o + [k * x, y, z]

    def head(i: int, lift: float) -> np.ndarray:
        """中手骨の頭の掌側の面から lift mm"""
        v = m[f"metacarpal{i}"].vertices
        h = v[v[:, 1] < v[:, 1].min() + 12]
        x = k * (h[:, 0].min() + h[:, 0].max()) / 2 - k * o[0]
        y = h[:, 1].mean() - o[1]
        return point(x, y, floor(x, y, 2) + lift)

    def path(x: float, lift: float, w: float, end: np.ndarray) -> list[np.ndarray]:
        q = [point(x * 0.8 + 1, y, max(floor(x * 0.8 + 1, y, w), floor(x * 0.8 + 1, 24, w) - 2) + lift + 1.5) for y in (48.0, 28.0)]
        q += [point(x, y, max(7.6, floor(x, y, w) if abs(x) < 6 else 0) + lift + (0.7 if y == LEVELS[-1] else 0)) for y in LEVELS]
        t = (o[1] - 12.0 - q[-1][1]) / (end[1] - q[-1][1])
        q.append(q[-1] + (end - q[-1]) * t)
        q[-1][2] = o[2] + max(floor(k * (q[-1][0] - o[0]), -12, w + 0.8) + lift, 9 + lift)
        out = q[-1] + (end - q[-1]) * 0.5
        lx, ly = k * (out[0] - o[0]), out[1] - o[1]
        out[2] = max(out[2], o[2] + floor(lx, ly, w) + lift)
        return [*q, out, end]

    paths = {}
    for key, (x, lift, ray, w, h) in TENDONS.items():
        end = head(ray, lift + 0.6)
        paths[key] = path(x, lift, w, end), w, h
        for i, p in enumerate(paths[key][0], 1):
            lm.add(f"carpal_{key}_{i}_{side}", f"capitate_{side}", f"Flexor tendon {key} in the carpal tunnel, point {i}", f"手根管の屈筋腱 {key} {i}", p, w=w, h=h)

    # 正中神経の幹と、手のひらの枝
    x, lift, w, h = NERVE
    trunk = path(x, lift, w, point(x + 1, -18, 0))[:6]
    trunk.append(point(x + 1.2, -14, max(floor(x + 1.2, -14, w) + lift, trunk[-1][2] - o[2])))
    paths["nerve"] = trunk, w, h
    for i, p in enumerate(trunk, 1):
        lm.add(f"median_nerve{i}_{side}", f"capitate_{side}", f"Median nerve, point {i}", f"正中神経 {i}", p, w=w, h=h)
    web = lambda a, b: (head(a, 7.5) + head(b, 7.5)) / 2  # noqa: E731
    mc1 = m["metacarpal1"].vertices
    base = mc1[mc1[:, 2].argmax()]
    ends = {"thumb": head(1, 6), "web23": web(2, 3), "web34": web(3, 4), "motor": trunk[-1] + (base - trunk[-1]) * 0.55 + [0, 6, 3]}
    for key, e in ends.items():
        s = trunk[-1]
        mid = s + (e - s) * 0.5
        near = s * 0.8 + e * 0.2
        if key in ("thumb", "motor"):  # 示指の腱の前をまたぐ
            near[2] = mid[2] = o[2] + 19.5
        mid[2] = max(mid[2], o[2] + floor(k * (mid[0] - o[0]), mid[1] - o[1], 1) + 5)
        for i, p in enumerate((trunk[-2] * 0.45 + s * 0.55, near, mid, e), 1):
            lm.add(f"median_{key}{i}_{side}", f"capitate_{side}", f"Median nerve branch ({key}), point {i}", f"正中神経の枝 ({key}) {i}", p, w=0.7, h=0.6)

    turn = lambda a, b: a[0] * b[1] - a[1] * b[0]  # noqa: E731

    # 支帯: 各高さで、両側の付着部と中身の輪郭を掌側から包む折れ線 (凸包の前の半分)
    def top(b: str, y0: float, y1: float) -> np.ndarray:
        v = m[b].vertices
        q = v[(v[:, 1] > o[1] + y0) & (v[:, 1] < o[1] + y1)]
        return q[q[:, 2].argmax()]

    ulnar = (top("pisiform", 4, 12), top("pisiform", -1, 5), top("hamate", -2, 4), top("hamate", -7, -2))
    radial = (top("scaphoid", 9, 20), top("trapezium", 6, 12), top("trapezium", 1, 6), top("trapezium", -5, 1))
    for r, (y, a, b) in enumerate(zip(LEVELS, ulnar, radial), 1):
        ring = [np.r_[k * (p[0] - o[0]), p[2] - o[2]] for p in (a, b)]
        for key, (q, w, h) in paths.items():
            c = q[1 + r]
            for t in np.linspace(0, np.pi, 9):
                ring.append(np.r_[k * (c[0] - o[0]) + (w + 0.5) * np.cos(t), c[2] - o[2] + (h + 0.6) * np.sin(t)])
        ring = np.array(ring)
        x0, x1 = ring[0][0], ring[1][0]
        ring = ring[(ring[:, 0] >= x0) & (ring[:, 0] <= x1)]
        hull = []
        for p in ring[np.lexsort((ring[:, 1], ring[:, 0]))]:
            while len(hull) > 1 and turn(hull[-1] - hull[-2], p - hull[-2]) >= 0:
                hull.pop()
            hull.append(p)
        hull = np.array(hull)
        s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(hull, axis=0), axis=1))]
        for i, d in enumerate(np.linspace(0, s[-1], RIM)):
            x, z = np.interp(d, s, hull[:, 0]), np.interp(d, s, hull[:, 1])
            t = i / (RIM - 1)
            yy = (a[1] * (1 - t) + b[1] * t - o[1]) * 0.35 + y * 0.65
            lm.add(f"retinaculum{r}_{i + 1}_{side}", f"capitate_{side}", f"Transverse carpal ligament, row {r}, point {i + 1}", f"屈筋支帯 (横手根靱帯) {r}-{i + 1}", point(x, yy, z))
    lm.add(f"carpal_tunnel_{side}", f"capitate_{side}", "Carpal tunnel, level of the hook of hamate", "手根管 (有鉤骨の鉤の高さ)", point(1, -0.5, 13))
