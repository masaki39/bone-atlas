"""距骨下関節症: 後方の関節面の目印と、距骨下関節固定術の 2 本のスクリュー (踵の後ろ下から距骨の体部と頸部へ)。

スクリューは、2 つの骨の中に軸が深く収まる組を探す (打つ向きと位置は推定)。
"""

from __future__ import annotations

import itertools

import numpy as np
import trimesh

SPACE = 9.0


def add_subtalar(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    calcaneus, talus = meshes[f"calcaneus_{side}"], meshes[f"talus_{side}"]
    up = np.asarray(lm.get(f"knee_center_{side}")) - np.asarray(lm.get(f"ankle_center_{side}"))
    up /= np.linalg.norm(up)
    # 後方の関節面: 距骨と踵骨が 4 mm 以内で向かい合う所のうち、いちばん広いまとまり
    p, f = trimesh.sample.sample_surface_even(calcaneus, 12000, seed=1)
    q, d, tri = trimesh.proximity.closest_point(talus, p)
    face = (d < 4) & (calcaneus.face_normals[f] @ up > 0.3)
    mid = np.median(p[face], axis=0)
    back = face & (p[:, 2] < mid[2] + 2)
    c = np.median(p[back], axis=0)
    i = np.flatnonzero(face)[np.argmin(np.linalg.norm(p[face] - c, axis=1))]
    lm.add(f"subtalar_wear_calcaneus_{side}", f"calcaneus_{side}", "Worn posterior facet of the calcaneus", "踵骨の傷んだ後関節面", p[i])
    lm.add(f"subtalar_wear_talus_{side}", f"talus_{side}", "Worn posterior facet of the talus", "距骨の傷んだ後関節面", q[i])

    heel = calcaneus  # モデルの関節のすき間は 0.5 mm ほどなので、寄せない
    inside = [trimesh.proximity.ProximityQuery(m) for m in (heel, talus)]
    v, _ = trimesh.sample.sample_surface_even(heel, 1500, seed=2)
    lo, hi = heel.bounds
    # 刺入点は踵の後ろの面の下寄り。荷重のかかる底は避ける
    entry = v[(v[:, 2] < lo[2] + 9) & (v[:, 1] > lo[1] + 11) & (v[:, 1] < lo[1] + 30)]
    a, b = talus.bounds
    grid = np.array(list(itertools.product(*[np.linspace(a[k] + 3, b[k] - 3, 9) for k in range(3)])))
    tips = grid[trimesh.proximity.ProximityQuery(talus).signed_distance(grid) > 5]
    pairs = np.array([(e, t) for e in entry for t in tips])
    e, t = pairs[:, 0], pairs[:, 1]
    w = t - e
    n = np.linalg.norm(w, axis=1)
    ok = (n > 60) & (n < 100) & ((w @ up) / n > 0.4)
    e, t = e[ok], t[ok]
    pick = np.random.default_rng(3).permutation(len(e))[:4000]
    e, t = e[pick], t[pick]
    s = np.linspace(0.1, 1, 16)[:, None, None]
    line = e + s * (t - e)
    depth = np.array([x.signed_distance(line.reshape(-1, 3)).reshape(16, -1) for x in inside])
    crosses = (depth[1] > 0).sum(0) >= 4
    best = depth.max(0)
    # 関節のすき間の 2 点までは骨の外でもよい
    room = np.sort(best, axis=0)[2]
    room[~crosses] = -9
    room = np.minimum(room, 5)
    top = np.argsort(-room)[:260]
    u = np.linspace(0, 1, 25)[:, None]
    lines = e[top, None] + u * (t[top] - e[top])[:, None]
    gap = np.array([[np.linalg.norm(x[:, None] - y, axis=-1).min() for y in lines] for x in lines])
    # 1 本目は頸部寄り (前)、2 本目は体部寄り (後ろ)
    score = np.minimum(room[top][:, None], room[top][None]) + np.minimum(gap - SPACE, 0) * 2 + np.minimum(t[top][:, None, 2] - t[top][None, :, 2] - 14, 0) * 0.3
    m = np.unravel_index(np.argmax(score), score.shape)
    for k, i in enumerate((top[m[0]], top[m[1]]), 1):
        # 頭は骨の面に置く
        lm.add(f"subtalar_screw{k}_entry_{side}", f"talus_{side}", f"Subtalar fusion screw {k}, entry", f"距骨下関節固定術のスクリュー {k} の刺入点", e[i])
        lm.add(f"subtalar_screw{k}_tip_{side}", f"talus_{side}", f"Subtalar fusion screw {k}, tip", f"距骨下関節固定術のスクリュー {k} の先端", t[i], clearance=round(float(room[i]), 2))
