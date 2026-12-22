"""距骨頸部骨折のスクリュー。骨頭の縁 (舟状骨との関節面の外) から距骨体の後方へ、内側と外側に 1 本ずつ。

局所座標 (外側・上・前) は packages/core/src/fracture.ts の limbAxes の "heel" と同じ。位置は推定で、
頸部を通る点と向きを変えて、軸から骨の面までの余裕が大きいものを選ぶ。
"""

from __future__ import annotations

import numpy as np
import trimesh

from femur import _exit

# 頸部 (a = 29 の断面) を通る点の外側方向の範囲と、後ろへ進むと外側へ寄る量
SIDES = {"medial": ((-35.0, -23.0), (0.0, 0.15, 0.3, 0.45, 0.6)), "lateral": ((-20.0, -11.0), (-0.15, 0.0, 0.15, 0.3))}
# 2 本の軸の間の距離 (太さ 3.5 mm のねじが触れないように)
APART = 6.0


def add_talus(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    k = 1.0 if side == "L" else -1.0
    get = lambda i: lm.get(f"{i}_{side}")
    talus, nav = meshes[f"talus_{side}"], meshes[f"navicular_{side}"]
    o = get("calcaneal_facet")
    up = get("knee_center") - get("ankle_center")
    up /= np.linalg.norm(up)
    fwd = get("calcaneal_ant_process") - get("calcaneal_tuberosity")
    fwd -= up * (fwd @ up)
    fwd /= np.linalg.norm(fwd)
    axes = np.array([np.cross(up, fwd) * k, up, fwd])

    found = {}
    for name, ((lo, hi), outward) in SIDES.items():
        rows = []
        for l in np.arange(lo, hi + 0.1, 3.0):
            for u in (-3.0, 0.0, 3.0, 6.0, 9.0):
                p = o + np.array([l, u, 29.0]) @ axes
                if not talus.contains([p])[0]:
                    continue
                for x in outward:
                    for y in (-0.3, -0.15, 0.0, 0.15, 0.3):
                        d = np.array([x, y, -1.0]) @ axes
                        d /= np.linalg.norm(d)
                        rows.append((_exit(talus, p, -d), _exit(talus, p, d) - d * 5, d))
        entries, tips = np.array([r[0] for r in rows]), np.array([r[1] for r in rows])
        free = trimesh.proximity.closest_point(nav, entries)[1]
        length = np.linalg.norm(tips - entries, axis=1)
        line = np.concatenate([np.linspace(e + d * 6, t, 9) for e, t, d in rows])
        clear = trimesh.proximity.closest_point(talus, line)[1].reshape(-1, 9).min(1)
        ok = np.flatnonzero((free > 3) & (length > 34))
        order = ok[np.argsort(-clear[ok])][:60]
        found[name] = [(clear[i], entries[i], tips[i]) for i in order]

    def apart(a, b) -> float:
        p, q = (np.linspace(v[1], v[2], 25) for v in (a, b))
        return float(np.linalg.norm(p[:, None] - q[None], axis=2).min())

    pairs = [(min(a[0], b[0]), a[0] + b[0], a, b) for a in found["medial"] for b in found["lateral"] if apart(a, b) > APART]
    best = max(pairs, key=lambda r: r[:2])
    for name, (clear, entry, tip) in zip(SIDES, best[2:]):
        en, ja = ("Medial", "内側") if name == "medial" else ("Lateral", "外側")
        lm.add(f"talar_{name}_screw_entry_{side}", f"talus_{side}", f"{en} talar neck screw entry", f"距骨頸部の{ja}スクリューの刺入点", entry, clearance=round(float(clear), 1))
        lm.add(f"talar_{name}_screw_tip_{side}", f"talus_{side}", f"{en} talar neck screw tip", f"距骨頸部の{ja}スクリューの先端", tip)
