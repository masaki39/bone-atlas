"""前腕 (橈骨・尺骨) のランドマークと、橈骨遠位端の掌側プレートの位置。

骨幹の軸は、橈骨の遠位端から 50 mm と 155 mm の高さの断面の重心を結ぶ。局所座標 (外側・近位・掌側) は
packages/core/src/fracture.ts の limbAxes と同じで、原点は遠位端から 50 mm の重心。
"""

from __future__ import annotations

import itertools

import numpy as np
import trimesh

from femur import _centroid, _exit

# プレート (推定): 中心線の高さと、遠位の列の外側への位置 (局所座標 mm)
PLATE = (27.0, 14.0, 1.0, -22.0, -36.0)  # 1〜3 は骨幹のスクリューの穴
PEGS = (-10.0, -4.5, 1.0, 6.5)
PEG_LEVEL = -35.0
# 骨幹部骨折のプレート (推定): 骨折の高さ (局所座標 u) と、そこからの距離。4 (骨折部) 以外の 6 つがスクリューの穴
SHAFT_LEVEL = {"radius": 68.0, "ulna": 76.0}
SHAFT_PLATE = (42.0, 30.0, 18.0, 0.0, -18.0, -30.0, -42.0)
SHAFT_SIDE = {"radius": (90.0, 40), "ulna": (225.0, 45)}  # 当てる面の向き (外側 0°・掌側 90°・内側 180°) と探す幅
DORSAL_GAP = 3.0  # 遠位のスクリューの先端から背側の皮質の面まで (伸筋腱に当たらないように手前で止める)


# 第5中手骨のスクリュー: 軌道を決める範囲 (骨頭の中心から近位へ mm) と長さ。文献の長さは 32〜50 mm (PMC5636507)
MC5_SCREW = (6.0, 36.0)
MC5_LENGTH = 40.0


def add_arm(lm, radius: trimesh.Trimesh, ulna: trimesh.Trimesh, metacarpal3: trimesh.Trimesh, side: str) -> None:
    k = 1.0 if side == "L" else -1.0
    r, u = f"radius_{side}", f"ulna_{side}"
    v, w = radius.vertices, ulna.vertices
    low = v[:, 1].min()

    def add(i: str, bone: str, en: str, ja: str, p) -> None:
        lm.add(f"{i}_{side}", bone, en, ja, p)

    y = np.array([0, 1.0, 0])
    near = lambda h: v[np.abs(v[:, 1] - low - h) < 15].mean(0) * [1, 0, 1] + [0, low + h, 0]
    dist, prox = _centroid(radius, near(50), y), _centroid(radius, near(155), y)
    up = (prox - dist) / np.linalg.norm(prox - dist)
    # 外側: 遠位の尺骨から橈骨へ向かう向き
    lat = v[v[:, 1] < low + 17].mean(0) - w[w[:, 1] < low + 17].mean(0)
    lat -= up * (lat @ up)
    lat /= np.linalg.norm(lat)
    ant = np.cross(lat, up) * k
    T = np.array([lat, up, ant])
    local = lambda p: (p - dist) @ T.T
    world = lambda l, h, a: dist + np.array([l, h, a]) @ T

    add("radial_shaft_prox", r, "Radial shaft axis, proximal", "橈骨骨幹の軸 (近位)", prox)
    add("radial_shaft_dist", r, "Radial shaft axis, distal", "橈骨骨幹の軸 (遠位)", dist)
    add("radial_shaft_lateral", r, "Lateral surface of the radial shaft", "橈骨骨幹の外側面", _exit(radius, dist, lat))

    q = local(v)
    add("radial_styloid", r, "Tip of radial styloid", "橈骨茎状突起", v[np.argmin(q[:, 1])])
    # 関節面の縁: 舟状骨と月状骨の境のあたりの矢状断で、掌側の縁と背側の縁。尺側は橈骨の前後の中央の前額断
    cut = lambda n, off: np.vstack(radius.section(plane_origin=dist + T[n] * off, plane_normal=T[n]).discrete)
    p = cut(0, -6.0)
    s = local(p)
    add("radial_volar_rim", r, "Volar rim of the distal radius", "橈骨遠位関節面の掌側縁", p[np.argmax(s[:, 2] * 0.6 - s[:, 1] * 0.8)])
    back = s[:, 2] < 6
    add("radial_dorsal_rim", r, "Dorsal rim of the distal radius", "橈骨遠位関節面の背側縁", p[back][np.argmin(s[back][:, 1])])
    p = cut(2, 7.0)
    s = local(p)
    add("radial_ulnar_corner", r, "Ulnar corner of the distal radius", "橈骨遠位関節面の尺側縁", p[np.argmin(s[:, 0] * 0.6 + s[:, 1] * 0.8)])
    # 尺骨頭: 茎状突起 (背内側) を除いた遠位の面
    s = local(w)
    head = s[:, 0] > -24
    add("ulnar_head", u, "Distal surface of the ulnar head", "尺骨頭の遠位面", w[head][np.argmin(s[head][:, 1])])
    add("ulnar_styloid", u, "Tip of ulnar styloid", "尺骨茎状突起", w[np.argmin(s[:, 1])])

    _shaft_plates(lm, {"radius": radius, "ulna": ulna}, T, world, side)

    m = metacarpal3.vertices
    add("metacarpal3_head", f"metacarpal3_{side}", "Head of third metacarpal", "第3中手骨頭", m[np.argmin(local(m)[:, 1])])

    for i, h in enumerate(PLATE, 1):
        o = world(-1.0 if h < -10 else 0.0, h, 0 if h > -10 else 5.0)
        add(f"volar_plate{i}", r, f"Volar plate, point {i}", f"掌側プレートの位置 {i}", _exit(radius, o, ant))
        if i <= 3:
            add(f"volar_plate{i}_tip", r, f"Volar plate, shaft screw {i} tip", f"掌側プレートの骨幹のスクリュー {i} の先端", _exit(radius, o, -ant))
    # 遠位の列: 関節面の掌側への傾きに合わせて、先を遠位へ向ける
    d = -ant * np.cos(np.radians(11)) - up * np.sin(np.radians(11))
    for i, l in enumerate(PEGS, 1):
        entry = _exit(radius, world(l, PEG_LEVEL, 7.0), ant)
        add(f"volar_peg{i}", r, f"Volar plate, distal screw {i} entry", f"掌側プレートの遠位のスクリュー {i} の刺入点", entry)
        add(f"volar_peg{i}_tip", r, f"Volar plate, distal screw {i} tip", f"掌側プレートの遠位のスクリュー {i} の先端", _exit(radius, entry + d * 3, d) - d * DORSAL_GAP)


def _shaft_plates(lm, bones: dict, T: np.ndarray, world, side: str, level=SHAFT_LEVEL, face=SHAFT_SIDE, prefix={"radius": "radius_plate", "ulna": "ulna_plate"}) -> None:
    """橈骨と尺骨の骨幹のプレート。決めた範囲の向きのうち、骨の面がいちばん平らに当たる向きを選ぶ。"""
    ja = {"radius": "橈骨", "ulna": "尺骨"}
    for name, m in bones.items():
        c = [np.vstack(m.section(plane_origin=world(0, level[name] + h, 0), plane_normal=T[1]).discrete) for h in SHAFT_PLATE]
        c = [(p.min(0) + p.max(0)) / 2 for p in c]
        mid, width = face[name]
        best = None
        for deg in np.arange(mid - width, mid + width + 1, 5.0):
            d = T[0] * np.cos(np.radians(deg)) + T[2] * np.sin(np.radians(deg))
            o = np.array(c)
            at, ray, tri = m.ray.intersects_location(o, np.tile(d, (len(o), 1)))
            far = [max((k for k in range(len(at)) if ray[k] == i), key=lambda k: at[k] @ d) for i in range(len(o))]
            score = float(np.mean(m.face_normals[tri[far]] @ d))
            if best is None or score > best[0]:
                best = (score, deg, d)
        score, deg, d = best
        for i, o in enumerate(c, 1):
            lm.add(f"{prefix[name]}{i}_{side}", f"{name}_{side}", f"{name.capitalize()} shaft plate, point {i}", f"{ja[name]}の骨幹のプレートの位置 {i}", _exit(m, o, d), facing=float(deg), flat=round(score, 2))
            if i != 4:
                lm.add(f"{prefix[name]}{i}_tip_{side}", f"{name}_{side}", f"{name.capitalize()} shaft plate, screw {i} tip", f"{ja[name]}の骨幹のプレートのスクリュー {i} の先端", _exit(m, o, -d))


def add_scaphoid(lm, scaphoid: trimesh.Trimesh, side: str) -> None:
    """舟状骨の長軸を通る、頭のないスクリュー (推定)。骨の中央を通り、両端は関節面の下に埋める。"""
    k = 1.0 if side == "L" else -1.0
    b = f"scaphoid_{side}"
    v = scaphoid.vertices
    axis = np.linalg.svd(v - v.mean(0), full_matrices=False)[2][0]
    axis *= np.sign(axis[0]) * k  # 近位極 (内側) から遠位極 (外側) へ
    t = v @ axis
    lo, hi = t.min(), t.max()
    pts = [np.vstack(scaphoid.section(plane_normal=axis, plane_origin=axis * (lo + (hi - lo) * f)).discrete).mean(0) for f in (0.25, 0.75)]
    n = (pts[1] - pts[0]) / np.linalg.norm(pts[1] - pts[0])
    mid = (pts[0] + pts[1]) / 2
    entry, tip = _exit(scaphoid, mid, n) - n * 2, _exit(scaphoid, mid, -n) + n * 2
    line = np.linspace(entry, tip, 40)
    gap = float(trimesh.proximity.closest_point(scaphoid, line[4:-4])[1].min())
    lm.add(f"scaphoid_screw_entry_{side}", b, "Scaphoid screw, distal end", "舟状骨スクリューの遠位端", entry, clearance=round(gap, 1))
    lm.add(f"scaphoid_screw_tip_{side}", b, "Scaphoid screw, proximal end", "舟状骨スクリューの近位端", tip)


def add_metacarpal5(lm, mc5: trimesh.Trimesh, mc2: trimesh.Trimesh, side: str) -> None:
    """第5中手骨の座標系の 3 点と、骨頭の背側から髄内へ入れる頭のないスクリュー (推定)。"""
    k = 1.0 if side == "L" else -1.0
    b = f"metacarpal5_{side}"
    v = mc5.vertices
    up = np.linalg.svd(v - v.mean(0), full_matrices=False)[2][0]
    up *= np.sign(up[1])
    t = v @ up
    head = v[t < t.min() + 10].mean(0)
    h2 = mc2.vertices[mc2.vertices[:, 1] < mc2.vertices[:, 1].min() + 10].mean(0)
    lat = h2 - head
    lat -= (lat @ up) * up
    lat /= np.linalg.norm(lat)
    ant = np.cross(lat, up) * k
    lm.add(f"metacarpal5_head_{side}", b, "Head of fifth metacarpal, centre", "第5中手骨頭の中心", head)
    lm.add(f"metacarpal5_base_{side}", b, "Long axis of fifth metacarpal, near the base", "第5中手骨の長軸 (底の側)", head + up * 45)
    lm.add(f"metacarpal5_radial_{side}", b, "Radial side of the fifth metacarpal head", "第5中手骨頭の橈側", _exit(mc5, head, lat))
    # 骨幹の断面の中央を通る線のまわりで、いちばん余裕のある軌道を選ぶ
    mids = []
    for u in (MC5_SCREW[0], MC5_SCREW[1] - 2):
        p = np.vstack(mc5.section(plane_origin=head + up * u, plane_normal=up).discrete) - head
        mids.append([(p @ e).min() / 2 + (p @ e).max() / 2 for e in (lat, ant)])
    grid = np.arange(-1.0, 1.01, 0.5)
    best = None
    for dl, da, dl2, da2 in itertools.product(grid, repeat=4):
        p = head + up * MC5_SCREW[0] + lat * (mids[0][0] + dl) + ant * (mids[0][1] + da)
        q = head + up * (MC5_SCREW[1] - 2) + lat * (mids[1][0] + dl2) + ant * (mids[1][1] + da2)
        line = np.linspace(p, q, 9)
        room = float(trimesh.proximity.closest_point(mc5, line)[1].min())
        if best is None or room > best[0]:
            best = (room, p, (q - p) / np.linalg.norm(q - p))
    room, p, d = best
    entry = _exit(mc5, p, -d) + d * 2
    lm.add(f"metacarpal5_screw_entry_{side}", b, "Fifth metacarpal screw, distal end", "第5中手骨スクリューの遠位端", entry, clearance=round(room, 1))
    lm.add(f"metacarpal5_screw_tip_{side}", b, "Fifth metacarpal screw, proximal end", "第5中手骨スクリューの近位端", entry + d * MC5_LENGTH)
