"""大腿骨の軸 (頸部・骨幹) と、髄内釘の位置のランドマーク。

頸部の軸は、骨頭中心から頸部のいちばん細い所の断面の重心へ引く。骨幹の軸は断面の重心に当てはめる。
髄内釘 (短いもの) は推定: 大転子の頂部から入れ、近位で外へ曲がる。ラグスクリューは頸部の軸に沿って骨頭の中心を通す。
"""

from __future__ import annotations

import numpy as np
import trimesh

TIP_TO_APEX = 10.0  # ラグスクリューの先端から骨頭の頂点まで (mm)。正面・側面とも中央なので TAD はこの 2 倍


# 頸部骨折のスクリュー 3 本 (逆三角形)。頸部の軸からのずれ (上, 前) mm と、先端から骨頭の面までの距離
NECK_SCREWS = {1: (-9.0, 0.0), 2: (8.0, -6.5), 3: (8.0, 6.5)}
SUBCHONDRAL = 7.0


def _centroid(mesh: trimesh.Trimesh, o: np.ndarray, n: np.ndarray) -> np.ndarray:
    """平面 (o, n) の断面のうち、o にいちばん近い輪の重心。"""
    x = np.cross(n, [0, 0, 1.0])
    x /= np.linalg.norm(x)
    y = np.cross(n, x)
    best, dist = None, np.inf
    for loop in mesh.section(plane_origin=o, plane_normal=n).discrete:
        p = np.c_[(loop - o) @ x, (loop - o) @ y]
        a, b = p[:-1], p[1:]
        cr = a[:, 0] * b[:, 1] - b[:, 0] * a[:, 1]
        area = cr.sum() / 2
        if abs(area) < 50:
            continue
        c = ((a + b) * cr[:, None]).sum(0) / (6 * area)
        if np.linalg.norm(c) < dist:
            best, dist = o + x * c[0] + y * c[1], np.linalg.norm(c)
    return best


def _exit(mesh: trimesh.Trimesh, o: np.ndarray, d: np.ndarray) -> np.ndarray:
    """骨の中の点 o から d の向きに進んで、最後に骨の外へ出る点。"""
    hits = mesh.ray.intersects_location([o], [d])[0]
    return hits[np.argmax((hits - o) @ d)]


def add_femur(lm, mesh: trimesh.Trimesh, side: str) -> None:
    b = f"femur_{side}"
    k = 1.0 if side == "L" else -1.0
    head = lm.get(f"femoral_head_center_{side}")
    down = np.array([0, 1.0, 0])

    def canal(y: float) -> np.ndarray:
        o = head + [k * 20, y, 8]
        return _centroid(mesh, o, down)

    # 骨幹の軸 (小転子の下から骨幹の中ほど)
    pts = np.array([canal(y) for y in np.arange(-300, -119, 20.0)])
    c = pts.mean(0)
    axis = np.linalg.svd(pts - c)[2][0]
    axis *= np.sign(axis[1])
    prox, dist = (c + axis * (head[1] + y - c[1]) / axis[1] for y in (-120, -300))

    # 頸部の軸
    d = np.array([k * 0.6, -0.75, -0.1])
    d /= np.linalg.norm(d)
    for _ in range(40):
        q = np.mean([_centroid(mesh, head + d * t, d) for t in (26, 29, 32, 35)], 0)
        d = d + (q - head) / np.linalg.norm(q - head)
        d /= np.linalg.norm(d)
    neck = head + d * 29
    apex = _exit(mesh, head, -d)

    v = mesh.vertices[(mesh.vertices[:, 1] < head[1] - 50) & (mesh.vertices[:, 1] > head[1] - 80)]
    lt = v[np.argmax(v @ [-0.6 * k, 0, -0.8])]

    add = lambda i, en, ja, p: lm.add(f"{i}_{side}", b, en, ja, p)
    add("femoral_neck_center", "Center of femoral neck", "大腿骨頸部の中心", neck)
    add("femoral_shaft_prox", "Femoral shaft axis (proximal)", "大腿骨骨幹の軸 (近位)", prox)
    add("femoral_shaft_dist", "Femoral shaft axis (distal)", "大腿骨骨幹の軸 (遠位)", dist)
    add("femoral_head_apex", "Apex of femoral head", "大腿骨頭の頂点", apex)
    add("lesser_trochanter", "Lesser trochanter", "小転子", lt)

    # Klein 線: 正面から見た頸部の上縁のいちばんくびれた点を通り、頸部の軸に平行
    side_up = np.array([k * abs(d[1]), abs(d[0]), 0]) / np.hypot(d[0], d[1])
    rel = mesh.vertices - head
    waist = []
    for t in np.arange(16, 31, 2.0):
        w = rel[(np.abs(rel @ d - t) < 2) & (np.linalg.norm(rel - np.outer(rel @ d, d), axis=1) < 24)] @ side_up
        waist.append((w.max(), t))
    h, t = min(waist)
    for i, s in ((1, 0.0), (2, 12.0)):
        add(f"klein{i}", f"Superior border of the femoral neck (Klein line), point {i}", f"大腿骨頸部の上縁 (Klein 線) {i}", head + d * (t + s) + side_up * h)

    # 頸部の軸に平行なスクリュー
    v_up = axis - d * (axis @ d)
    v_up /= np.linalg.norm(v_up)
    v_ant = np.cross(d, v_up)
    v_ant *= np.sign(v_ant[2])
    for i, (u, a) in NECK_SCREWS.items():
        o = neck + v_up * u + v_ant * a
        add(f"femoral_neck_screw{i}_entry", f"Femoral neck screw {i} entry", f"頸部のスクリュー {i} の刺入点", _exit(mesh, o, d))
        add(f"femoral_neck_screw{i}_tip", f"Femoral neck screw {i} tip", f"頸部のスクリュー {i} の先端", _exit(mesh, o, -d) + d * SUBCHONDRAL)

    # 骨頭壊死の圧迫除去: 大転子の下の外側の皮質の近い所から、壊死部 (上・前・外側) へ 3 本を扇形に広げる。深さは骨頭の面の 5 mm 手前 (位置は推定)
    o = np.array([k * 30, -32.0, 0]) + head
    start = _exit(mesh, o, np.array([k * 0.94, -0.34, 0]))
    for i, (x, z) in enumerate(((-7.0, 6.0), (0.0, 7.0), (2.0, -2.0)), 1):
        s = start + [0, 0, (-4, 4, 0)[i - 1]] + [0, (0, 0, -5)[i - 1], 0]
        w = head + [k * x, 13, z] - s
        w /= np.linalg.norm(w)
        s = _exit(mesh, s + w * 12, -w)
        add(f"core_drill{i}", f"Core decompression, drill hole {i} entry", f"圧迫除去の孔 {i} の入口", s)
        add(f"core_drill{i}_tip", f"Core decompression, drill hole {i} end", f"圧迫除去の孔 {i} の先", _exit(mesh, s + w * 20, w) - w * 5)

    # 髄内釘: ラグスクリューと交わる点を通す
    bend, end = canal(-80), canal(-175)
    cross = head + d * 53
    up = (cross - bend) / np.linalg.norm(cross - bend)
    add("femoral_nail_top", "Top of the intramedullary nail", "髄内釘の近位端", bend + up * (head[1] + 3 - bend[1]) / up[1])
    add("femoral_nail_bend", "Bend of the intramedullary nail", "髄内釘の曲がり", bend)
    add("femoral_nail_end", "End of the intramedullary nail", "髄内釘の遠位端", end)
    add("femoral_lag_entry", "Lag screw entry", "ラグスクリューの刺入点", _exit(mesh, cross, d))
    add("femoral_lag_tip", "Lag screw tip", "ラグスクリューの先端", apex + d * TIP_TO_APEX)
    lock = bend + (end - bend) * 0.85
    lat = np.array([k, 0, 0]) - axis * axis[0] * k
    lat /= np.linalg.norm(lat)
    add("femoral_lock_entry", "Distal locking screw entry", "遠位横止めスクリューの刺入点", _exit(mesh, lock, lat))
    add("femoral_lock_tip", "Distal locking screw tip", "遠位横止めスクリューの先端", _exit(mesh, lock, -lat))

    # 骨幹部骨折の長い髄内釘 (推定)。弯曲した髄腔の中心を通り、近位と遠位で横止めする
    for i, y in enumerate((-160, -230, -300, -372), 1):
        add(f"femoral_canal{i}", f"Center of the femoral shaft {i}", f"大腿骨骨幹の中心 {i}", canal(y))
    oblique = np.array([k * 0.75, 0.66, 0.0])  # 近位は外側から小転子へ向けて斜めに入れる
    for i, (o, n) in {1: (canal(-66), oblique), 2: (canal(-336), lat), 3: (canal(-360), lat)}.items():
        n = n / np.linalg.norm(n)
        add(f"femoral_shaft_lock{i}_entry", f"Shaft nail locking screw {i} entry", f"骨幹の髄内釘の横止め {i} の刺入点", _exit(mesh, o, n))
        add(f"femoral_shaft_lock{i}_tip", f"Shaft nail locking screw {i} tip", f"骨幹の髄内釘の横止め {i} の先端", _exit(mesh, o, -n))


# ---------------------------------------------------------------- 遠位部骨折の外側プレート

# 高さ (膝の中心から上へ) と前後の位置 (mm)。1 が外側顆、7〜10 が骨幹のスクリューの穴 (推定)
DISTAL_PLATE = ((29.0, 5.0), (43.0, 7.0), (57.0, 10.0), (73.0, 14.0), (91.0, 17.0), (109.0, 18.0), (127.0, 18.0), (145.0, 18.0), (163.0, 18.0), (181.0, 18.0))
# 顆部のロッキングスクリュー。プレートの幅の中に並べる
CONDYLE = ((31.0, -1.0), (31.0, 10.0), (42.0, 2.0), (42.0, 13.0), (54.0, 10.0))


def add_distal_plate(lm, mesh: trimesh.Trimesh, side: str) -> None:
    b, k = f"femur_{side}", 1.0 if side == "L" else -1.0
    epi = (lm.get(f"lateral_epicondyle_{side}") + lm.get(f"medial_epicondyle_{side}")) / 2
    base = np.array([epi[0], lm.get(f"knee_center_{side}")[1], epi[2] + 3.5])
    lat = np.array([k, 0, 0])
    for i, (h, a) in enumerate(DISTAL_PLATE, 1):
        o = _centroid(mesh, base + [0, h, 0], np.array([0, 1.0, 0]))
        o[2] = base[2] + a
        p = _exit(mesh, o, lat)
        _, _, tri = trimesh.proximity.closest_point(mesh, [p, p + [0, 5, 0], p - [0, 5, 0], p + [0, 0, 4], p - [0, 0, 4]])
        n = mesh.face_normals[tri].mean(0)
        n /= np.linalg.norm(n)
        lm.add(f"distal_plate{i}_{side}", b, f"Distal femoral plate, point {i}", f"大腿骨遠位プレートの位置 {i}", p, **{f"n{c}": round(float(v), 3) for c, v in zip("xyz", n)})
        if i > 6:
            lm.add(f"distal_plate{i}_tip_{side}", b, f"Distal femoral plate, screw {i} tip", f"大腿骨遠位プレートのスクリュー {i} の先端", _exit(mesh, o, -lat))
    for i, (h, a) in enumerate(CONDYLE, 1):
        o = base + [k * 25, h, a]
        entry = _exit(mesh, o, lat)
        hits = mesh.ray.intersects_location([o], [-lat])[0]
        tip = hits[np.argmin((hits - o) @ -lat)] + lat * 5  # 内側の皮質の手前で止める
        lm.add(f"condyle_screw{i}_{side}", b, f"Condylar locking screw {i} entry", f"顆部のロッキングスクリュー {i} の刺入点", entry)
        lm.add(f"condyle_screw{i}_tip_{side}", b, f"Condylar locking screw {i} tip", f"顆部のロッキングスクリュー {i} の先端", tip)
