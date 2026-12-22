"""上腕骨のランドマークと、近位端骨折のロッキングプレートの位置。

骨頭の中心は、関節面に球を当てはめて求める。局所座標 (外側・近位・前) は packages/core/src/fracture.ts の
limbAxes と同じで、原点は骨頭の中心、外側は骨頭の中心から骨幹の軸へ向かう向き (骨頭の後捻の分だけ体の正面から回る)。
"""

from __future__ import annotations

import numpy as np
import trimesh

from femur import _centroid, _exit

# プレート: 上端は大結節の先端の 15〜20 mm 下 (docs/sources.md)。ほかの位置とスクリューは推定
BELOW_TIP = 17.0
PLATE = (0.0, -14.0, -30.0, -48.0, -62.0, -76.0)  # 上端からの高さ。4〜6 が骨幹のスクリューの穴
# 骨頭へのスクリュー: 刺入点 (上端からの高さ, 前) と、先端の向き (骨頭の中心から 外側・近位・前)。5・6 は内側の頸部 (calcar) に沿わせる
HEAD_SCREWS = (
    ((-4.0, 4.5), (-0.35, 0.85, 0.35)),
    ((-4.0, -4.5), (-0.35, 0.85, -0.35)),
    ((-12.0, 4.5), (-0.85, 0.35, 0.35)),
    ((-12.0, -4.5), (-0.85, 0.35, -0.35)),
    ((-27.0, 3.5), (-0.88, -0.42, 0.2)),
    ((-27.0, -3.5), (-0.88, -0.42, -0.2)),
)
SUBCHONDRAL = 6.0


def _head(mesh: trimesh.Trimesh, start: np.ndarray, k: float) -> tuple[np.ndarray, float]:
    v = mesh.vertices
    c, r = start, 23.0
    for _ in range(60):
        d = v - c
        near = (np.abs(np.linalg.norm(d, axis=1) - r) < 2) & (d[:, 0] * k < 6)
        x = np.linalg.lstsq(np.c_[2 * v[near], np.ones(near.sum())], (v[near] ** 2).sum(1), rcond=None)[0]
        c, r = x[:3], float(np.sqrt(x[3] + x[:3] @ x[:3]))
    return c, r


def add_humerus(lm, mesh: trimesh.Trimesh, side: str) -> None:
    k = 1.0 if side == "L" else -1.0
    b = f"humerus_{side}"
    v = mesh.vertices
    top, low = v[:, 1].max(), v[:, 1].min()
    y = np.array([0, 1.0, 0])

    def add(i: str, en: str, ja: str, p, **meta) -> None:
        lm.add(f"{i}_{side}", b, en, ja, p, **meta)

    def level(h: float) -> np.ndarray:
        return _centroid(mesh, v[np.abs(v[:, 1] - top + h) < 15].mean(0) * [1, 0, 1] + [0, top - h, 0], y)

    prox, dist = level(90), level(220)
    up = (prox - dist) / np.linalg.norm(prox - dist)
    c, r = _head(mesh, np.array([(v[v[:, 1] > top - 45][:, 0] * k).min() * k + k * 22, top - 24, level(24)[2]]), k)
    lat = prox - c
    lat -= up * (lat @ up)
    lat /= np.linalg.norm(lat)
    ant = np.cross(lat, up) * k
    T = np.array([lat, up, ant])
    world = lambda *p: c + np.array(p) @ T

    add("humeral_head_center", "Center of humeral head", "上腕骨頭中心", c, radius=round(r, 1))
    add("humeral_shaft_prox", "Humeral shaft axis, proximal", "上腕骨骨幹の軸 (近位)", prox)
    add("humeral_shaft_dist", "Humeral shaft axis, distal", "上腕骨骨幹の軸 (遠位)", dist)
    # 骨頭の向き: 球に乗っている関節面の面積の中心へ向かう向き
    d = mesh.triangles_center - c
    n = np.linalg.norm(d, axis=1)
    on = (np.abs(n - r) < 1.2) & (d @ lat < 14)
    axis = ((d / n[:, None])[on] * mesh.area_faces[on, None]).sum(0)
    add("humeral_head_apex", "Apex of humeral head", "上腕骨頭の頂点", c + axis / np.linalg.norm(axis) * r)
    q = (v - c) @ T.T
    gt = q[:, 0] > 17
    tip = v[gt][np.argmax(q[gt][:, 1])]
    add("greater_tuberosity", "Tip of greater tuberosity", "大結節の先端", tip)
    ep = v[v[:, 1] < low + 30]
    add("humeral_epicondyle_medial", "Medial epicondyle", "上腕骨内側上顆", ep[np.argmin(ep[:, 0] * k)])
    add("humeral_epicondyle_lateral", "Lateral epicondyle", "上腕骨外側上顆", ep[np.argmax(ep[:, 0] * k)])

    start = (tip - c) @ up - BELOW_TIP
    shaft = (prox - c) @ T.T
    for i, h in enumerate(PLATE, 1):
        o = world(shaft[0] - 2, start + h, 1.0)
        add(f"humeral_plate{i}", f"Humeral plate, point {i}", f"上腕骨プレートの位置 {i}", _exit(mesh, o, lat))
        if i > 3:
            add(f"humeral_plate{i}_tip", f"Humeral plate, shaft screw {i} tip", f"上腕骨プレートの骨幹のスクリュー {i} の先端", _exit(mesh, o, -lat))
    for i, ((h, a), n) in enumerate(HEAD_SCREWS, 1):
        n = np.array(n) / np.linalg.norm(n)
        add(f"humeral_head_screw{i}", f"Humeral head screw {i} entry", f"骨頭へのスクリュー {i} の刺入点", _exit(mesh, world(shaft[0] - 2, start + h, a), lat))
        add(f"humeral_head_screw{i}_tip", f"Humeral head screw {i} tip", f"骨頭へのスクリュー {i} の先端", world(*(n * (r - SUBCHONDRAL))))
