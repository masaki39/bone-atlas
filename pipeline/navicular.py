"""足の舟状骨の疲労骨折: 外側から内側へ、中央 1/3 の骨折の面を横切る 2 本のスクリュー。

座標は下腿の座標系 (外側 l, 近位 u, 前 a mm。原点は膝の中心)。骨折の面の向き ACROSS は fracture.ts の NAVICULAR_STRESS と同じ (推定)。
"""

from __future__ import annotations

import numpy as np
import trimesh

ACROSS = np.array([0.94, 0.0, -0.34]) / np.hypot(0.94, 0.34)  # 骨の長い向き (内側から外側へ)
GAP = 7.5  # 2 本の間隔
INSET = 1.0
OSSICLE_OFFSET = 5.4  # 外脛骨の中心の、舟状骨の面からの距離 (軟骨 1.4 mm + 骨の厚さの半分 4 mm)


def add_navicular(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    k = 1.0 if side == "L" else -1.0
    knee, ankle, med, lat = (np.asarray(lm.get(f"{x}_{side}")) for x in ("knee_center", "ankle_center", "tibial_plateau_medial", "tibial_plateau_lateral"))
    up = (knee - ankle) / np.linalg.norm(knee - ankle)
    left = (lat - med) - ((lat - med) @ up) * up
    left /= np.linalg.norm(left)
    frame = np.array([left, up, np.cross(left, up) * k])
    m = meshes[f"navicular_{side}"]
    bone = trimesh.Trimesh((m.vertices - knee) @ frame.T, m.faces if side == "L" else m.faces[:, ::-1], process=False)
    around = [trimesh.Trimesh((meshes[f"{n}_{side}"].vertices - knee) @ frame.T, meshes[f"{n}_{side}"].faces if side == "L" else meshes[f"{n}_{side}"].faces[:, ::-1], process=False) for n in ("talus", "calcaneus", "cuboid") if f"{n}_{side}" in meshes]
    near = [trimesh.proximity.ProximityQuery(x) for x in around]
    q = trimesh.proximity.ProximityQuery(bone)

    face, _ = trimesh.sample.sample_surface(bone, 5000, seed=1)
    s = face @ ACROSS
    start = face[(s > np.quantile(s, 0.86)) & (face[:, 1] > np.median(face[:, 1]))][:160]
    end = face[s < np.quantile(s, 0.14)][:120]
    a, b = np.repeat(start, len(end), 0), np.tile(end, (len(start), 1))
    w = b - a
    w /= np.linalg.norm(w, axis=1)[:, None]
    ok = (-(w @ ACROSS) > 0.88) & (w[:, 1] < 0)  # 骨折の面をほぼ垂直に横切り、背側から足底側へ
    a, b, w = a[ok], b[ok], w[ok]
    t = np.linspace(0.12, 0.88, 9)[:, None, None]
    depth = q.signed_distance((a + t * (b - a)).reshape(-1, 3)).reshape(9, -1).min(0)
    order = np.argsort(-depth)
    order = order[depth[order] > 1.6][:4000]
    # 平行に近い 2 本の組のうち、浅いほうの余裕がいちばん大きいもの
    best, pair = -1.0, None
    for i in order[:400]:
        gap = np.linalg.norm(np.cross(a[order] - a[i], w[i]), axis=1)
        good = order[(w[order] @ w[i] > 0.985) & (abs(gap - GAP) < 1.0)]
        if len(good) and min(depth[i], depth[good[0]]) > best:
            best, pair = min(depth[i], depth[good[0]]), (i, good[0])
    for n, i in enumerate(sorted(pair, key=lambda i: -a[i][1]), 1):
        p, r = a[i] + w[i] * INSET, b[i] - w[i] * 2.5
        hit = max(float(x.signed_distance([a[i] - w[i] * 6])[0]) for x in near)
        lm.add(f"navicular_screw{n}_entry_{side}", f"navicular_{side}", f"Navicular screw {n}, entry", f"舟状骨のスクリュー {n} の刺入点", knee + p @ frame)
        lm.add(f"navicular_screw{n}_tip_{side}", f"navicular_{side}", f"Navicular screw {n}, tip", f"舟状骨のスクリュー {n} の先端", knee + r @ frame, clearance=round(float(depth[i]), 2), outside=round(-hit, 1))


def add_accessory_navicular(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    """外脛骨 (II 型): 舟状骨結節の後内側に軟骨でつながる小さな骨の中心と、切除後に腱を縫い付けるアンカー。大きさは推定。"""
    navicular, talus = meshes[f"navicular_{side}"], meshes[f"talus_{side}"]
    tendon = np.asarray(lm.get(f"tibialis_posterior7_{side}"))
    on = trimesh.proximity.closest_point(navicular, [tendon])[0][0]
    n = (tendon - on) / np.linalg.norm(tendon - on)
    c = on + n * OSSICLE_OFFSET
    q = trimesh.proximity.closest_point(talus, [c])[1][0]
    lm.add(f"accessory_navicular1_{side}", f"navicular_{side}", "Accessory navicular (type II), centre", "外脛骨 (II 型) の中心", c, nx=round(float(n[0]), 4), ny=round(float(n[1]), 4), nz=round(float(n[2]), 4), w=2.4, h=1.8, talus=round(float(q), 1))
    lm.add(f"accessory_navicular_anchor_{side}", f"navicular_{side}", "Anchor for the posterior tibial tendon", "後脛骨筋腱を縫い付けるアンカーの位置", on)
    lm.add(f"accessory_navicular_anchor_tip_{side}", f"navicular_{side}", "Anchor for the posterior tibial tendon, tip", "後脛骨筋腱を縫い付けるアンカーの先", on - n * 11)
