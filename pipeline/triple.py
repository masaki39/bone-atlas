"""三関節固定術: 距舟関節 (2 本) と踵立方関節 (1 本) を留めるスクリュー。距骨下関節は subtalar.py のものを使う。

舟状骨の内側遠位から距骨の頸部・体部へ、踵骨の前方外側から立方骨へ。2 つの骨の中に軸が深く収まる組を探す (打つ向きと位置は推定)。
"""

from __future__ import annotations

import numpy as np
import trimesh

GAP = 7.5  # ほかのスクリューとの軸の間


def _depth(mesh: trimesh.Trimesh, p: np.ndarray) -> np.ndarray:
    return trimesh.proximity.ProximityQuery(mesh).signed_distance(p.reshape(-1, 3)).reshape(p.shape[:-1])


def _search(a, b, entry, tips, length, others, up_limit):
    """a の面の入口から b の中の先端へ。関節のすき間を除く軸の深さがいちばん大きい組"""
    rng = np.random.default_rng(5)
    e, t = (x[rng.integers(len(x), size=1500)] for x in (entry, tips))
    best = (-99.0, e[0], t[0])
    # 粗く探してから、よい組のまわりを細かく探す
    for spread in (0, 3.0, 1.2):
        if spread:
            e = entry[np.argsort(np.linalg.norm(entry - best[1], axis=1))[:40]][rng.integers(min(40, len(entry)), size=600)]
            t = best[2] + rng.normal(0, spread, (600, 3))
        n = np.linalg.norm(t - e, axis=1)
        ok = (n > length[0]) & (n < length[1]) & (np.abs((t - e)[:, 1]) / n < up_limit)
        e, t = e[ok], t[ok]
        s = np.linspace(0.14, 1, 12)[:, None, None]
        line = e + s * (t - e)
        da, db = _depth(a, line), _depth(b, line)
        room = np.minimum(np.sort(np.maximum(da, db), axis=0)[1], 5)
        room[((da > 0).sum(0) < 3) | ((db > 0).sum(0) < 4)] = -9
        u = np.linspace(0, 1, 22)[:, None]
        for x, y in others:
            q = x + u * (y - x)
            for i in np.flatnonzero(room > 0):
                gap = np.linalg.norm((e[i] + u * (t[i] - e[i]))[:, None] - q, axis=-1).min()
                room[i] += min(gap - GAP, 0) * 2
        i = int(np.argmax(room))
        if room[i] > best[0]:
            best = (float(room[i]), e[i], t[i])
    return best[1], best[2], best[0]


def add_triple(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    talus, navicular, calcaneus, cuboid = (meshes[f"{b}_{side}"] for b in ("talus", "navicular", "calcaneus", "cuboid"))
    out = 1 if side == "L" else -1
    inner = lambda m, d: (lambda g: g[trimesh.proximity.ProximityQuery(m).signed_distance(g) > d])(trimesh.sample.volume_mesh(m, 2500) if m.is_watertight else np.random.default_rng(1).uniform(*m.bounds, (2500, 3)))
    others = [tuple(np.asarray(lm.get(f"subtalar_screw{k}_{x}_{side}"), float) for x in ("entry", "tip")) for k in (1, 2)]

    def surface(m, blocked, clear, keep):
        p, f = trimesh.sample.sample_surface_even(m, 1600, seed=4)
        away = np.min([np.linalg.norm(p - trimesh.proximity.closest_point(b, p)[0], axis=1) for b in blocked], axis=0)
        return p[(away > clear) & keep(p, m.face_normals[f])]

    # 舟状骨: 楔状骨との関節面を避けた、内側と背側の縁
    nav = surface(navicular, [meshes[f"{b}_{side}"] for b in ("cuneiform1", "cuneiform2", "cuneiform3", "talus")], 2.2, lambda p, n: (n[:, 0] * out < 0.5) & (n[:, 1] > -0.4))
    tips = inner(talus, 5)
    tips = tips[tips[:, 2] < np.quantile(tips[:, 2], 0.7)]
    for k in (1, 2):
        e, t, r = _search(navicular, talus, nav, tips, (32, 60), others, 0.6)
        others.append((e, t))
        _add(lm, f"talonavicular_screw{k}", side, f"talus_{side}", f"Talonavicular screw {k}", f"距舟関節のスクリュー {k}", e, t, r)
    # 踵骨の前方の外側から立方骨へ
    front = calcaneus.bounds[1][2]
    cal = surface(calcaneus, [cuboid, talus], 5, lambda p, n: (p[:, 2] > front - 30) & (n[:, 0] * out > 0.2) & (n[:, 1] > -0.3))
    e, t, r = _search(calcaneus, cuboid, cal, inner(cuboid, 4), (28, 50), others, 0.6)
    _add(lm, "calcaneocuboid_screw", side, f"calcaneus_{side}", "Calcaneocuboid screw", "踵立方関節のスクリュー", e, t, r)


def _add(lm, name, side, bone, en, ja, e, t, room):
    lm.add(f"{name}_entry_{side}", bone, f"{en}, entry", f"{ja} の刺入点", e)
    lm.add(f"{name}_tip_{side}", bone, f"{en}, tip", f"{ja} の先端", t, clearance=round(room, 2))
    print(name, side, "len", round(float(np.linalg.norm(t - e)), 1), "room", round(room, 2))
