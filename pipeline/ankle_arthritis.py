"""変形性足関節症: すり減った関節面の目印と、足関節固定術の 3 本のスクリュー。

座標は足関節の中心から (外側 l, 近位 u, 前 a mm)。スクリューは、軟骨を取って距骨を LIFT mm 上げた位置で、
脛骨と距骨の中に軸が深く収まり、互いに SPACE mm 以上離れる組を探す (打つ向きと位置は推定)。
"""

from __future__ import annotations

import itertools

import numpy as np
import trimesh

LIFT = 3.0
SPACE = 7.2
# 名前: (関節面を通る点の範囲, 先端の範囲, 関節から入口までの向きの英語名・日本語名)
SCREWS = {
    "medial": (((-9, -1), (-4, -4), (-4, 6)), ((-2, 6), (-26, -20), (-6, 8)), "medial", "内側"),
    "lateral": (((1, 10), (-4, -4), (-2, 9)), ((-14, -4), (-26, -18), (-10, 6)), "anterolateral", "前外側"),
    "posterior": (((-4, 6), (-4, -4), (-8, 0)), ((-14, -2), (-28, -18), (6, 22)), "posterior", "後方"),
}


def _grid(box, n: int) -> np.ndarray:
    return np.array(list(itertools.product(*[np.linspace(a, b, n if a != b else 1) for a, b in box])), float)


def add_ankle_arthritis(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    k = 1.0 if side == "L" else -1.0
    knee, c, med, lat = (np.asarray(lm.get(f"{x}_{side}")) for x in ("knee_center", "ankle_center", "tibial_plateau_medial", "tibial_plateau_lateral"))
    up = (knee - c) / np.linalg.norm(knee - c)
    left = (lat - med) - ((lat - med) @ up) * up
    left /= np.linalg.norm(left)
    frame = np.array([left, up, np.cross(left, up) * k])
    world = lambda p: c + np.asarray(p, float) @ frame
    tibia, talus = meshes[f"tibia_{side}"], meshes[f"talus_{side}"]

    for name, bone, mesh, d, en, ja in (
        ("plafond", f"tibia_{side}", tibia, up, "Worn joint surface of the tibia", "脛骨の傷んだ関節面"),
        ("dome", f"talus_{side}", talus, -up, "Worn joint surface of the talus", "距骨の傷んだ関節面"),
    ):
        hit = mesh.ray.intersects_location([world((-8, -4, 8)) - d * 40], [d])[0]
        lm.add(f"ankle_wear_{name}_{side}", bone, en, ja, hit[np.argmin(np.abs((hit - c) @ up + 4))])

    lifted = talus.copy()
    lifted.apply_translation(up * LIFT)
    inside = [trimesh.proximity.ProximityQuery(m) for m in (tibia, lifted)]
    found = []
    for name, (joint, tips, *_) in SCREWS.items():
        pairs = np.array([(j, t) for j in _grid(joint, 4) for t in _grid(tips, 4)])
        j, t = world(pairs[:, 0].reshape(-1, 3)), world(pairs[:, 1].reshape(-1, 3))
        w = (j - t) / np.linalg.norm(j - t, axis=1)[:, None]
        # 先端から脛骨の皮質 (近位の出口) まで
        loc, ray, _ = tibia.ray.intersects_location(j + w * 3, w)
        entry = np.full_like(j, np.nan)
        far = np.full(len(j), 0.0)
        for p, r in zip(loc, ray):
            s = (p - j[r]) @ w[r]
            if far[r] == 0.0 or s < far[r]:
                far[r], entry[r] = s, p
        ok = (far > (14 if name == "posterior" else 28)) & (far < 46)
        t, w, entry = t[ok], w[ok], entry[ok]
        s = np.linspace(0, 1, 15)[:, None, None]
        line = t + s * (entry - t)
        depth = np.max([q.signed_distance(line.reshape(-1, 3)) for q in inside], axis=0).reshape(15, -1)
        # 入口の近くと、骨どうしの境目は除く
        near = np.abs((line - c) @ up + 3) < 5
        depth[near] = np.inf
        score = np.minimum(depth[:12].min(0), 5)
        # 軸が骨に収まるもの (余裕 3.4 mm 以上) から、まんべんなく選ぶ
        best = np.flatnonzero(score >= 3.4)
        best = best[:: max(1, len(best) // 200)]
        found.append((score[best], entry[best], t[best]))
    # 3 本の組: いちばん余裕の少ないスクリューの余裕が最大で、互いに SPACE 以上離れるもの
    s = np.linspace(0, 1, 25)[:, None]
    lines = [t[:, None] + s * (e - t)[:, None] for _, e, t in found]
    gap = lambda p, q: np.array([[np.linalg.norm(a[:, None] - b, axis=-1).min() for b in q] for a in p])
    g01, g02, g12 = gap(lines[0], lines[1]), gap(lines[0], lines[2]), gap(lines[1], lines[2])
    apart = np.minimum(np.minimum(g01[:, :, None], g02[:, None, :]), g12[None])
    room = np.minimum(np.minimum(found[0][0][:, None, None], found[1][0][None, :, None]), found[2][0][None, None])
    pick = np.unravel_index(np.argmax(room + np.minimum(apart - SPACE, 0) * 4), room.shape)
    for (name, (*_, en, ja)), (score, entry, t), i in zip(SCREWS.items(), found, pick):
        for key, p, e2, j2 in (("entry", entry[i], "entry", "刺入点"), ("tip", t[i], "tip", "先端")):
            lm.add(f"ankle_fusion_{name}_{key}_{side}", f"tibia_{side}", f"Ankle fusion, {en} screw {e2}", f"足関節固定術の{ja}のスクリューの{j2}", p, **({"clearance": round(float(score[i]), 2)} if key == "tip" else {}))
