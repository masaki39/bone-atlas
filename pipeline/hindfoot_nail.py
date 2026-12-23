"""脛骨・距骨・踵骨の固定術の髄内釘 (足底から逆行性に入れる)。踵骨の底の入口と、脛骨の髄腔の上端を結ぶまっすぐな軸。

脛骨の中では皮質から、距骨と踵骨の中では面から離れる組を探す。横止めは、踵骨はうしろから前へ、距骨と脛骨は内外へ (位置と長さは推定)。
"""

from __future__ import annotations

import numpy as np
import trimesh

REACH = 125.0  # 足関節から上の釘の長さ
SEAT = 4.0  # 釘の下端を踵骨の底から沈める深さ
TIBIAL_LOCKS = (92.0, 112.0)


def _depth(mesh, p):
    return trimesh.proximity.ProximityQuery(mesh).signed_distance(p.reshape(-1, 3)).reshape(p.shape[:-1])


def add_hindfoot_nail(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    tibia, talus, calcaneus = (meshes[f"{b}_{side}"] for b in ("tibia", "talus", "calcaneus"))
    knee, ankle = (np.asarray(lm.get(f"{x}_center_{side}"), float) for x in ("knee", "ankle"))
    up = (knee - ankle) / np.linalg.norm(knee - ankle)
    mid = np.asarray(tibia.section(plane_origin=ankle + up * REACH, plane_normal=up).vertices)
    mid = (mid.min(0) + mid.max(0)) / 2
    rng = np.random.default_rng(2)
    lo, hi = calcaneus.bounds
    best = None
    for spread in (None, 2.5, 0.8):
        n = 2500 if spread is None else 700
        top = (mid if best is None else best[1]) + rng.normal(0, 2.5 if spread is None else spread, (n, 3)) * (1, 0, 1)
        if best is None:
            low = np.column_stack([rng.uniform(lo[0], hi[0], n), np.full(n, lo[1] - 5), rng.uniform(lo[2] + 12, hi[2] - 12, n)])
        else:
            low = best[2] + rng.normal(0, spread, (n, 3)) * (1, 0, 1)
        s = np.linspace(0, 1, 45)[:, None, None]
        line = low + s * (top - low)
        height = (line - ankle) @ up
        t = np.where(height > 12, _depth(tibia, line), 99).min(0)
        ta = _depth(talus, line)
        ca = _depth(calcaneus, line)
        # 距骨は面から 7 mm、踵骨は 6 mm より深ければ十分とする
        score = np.minimum(t, 9) + np.minimum(ta.max(0), 9) + 1.2 * np.minimum(np.sort(ca, axis=0)[-3], 8)
        i = int(np.argmax(score))
        if best is None or score[i] > best[0]:
            best = (float(score[i]), top[i], low[i], float(t[i]), float(ta[:, i].max()), float(ca[:, i].max()))
    _, top, low, *room = best
    d = (top - low) / np.linalg.norm(top - low)
    hits = calcaneus.ray.intersects_location([low - d * 40], [d])[0]
    entry = hits[np.argmin((hits - low) @ d)] + d * SEAT
    name = f"hindfoot_nail_{{}}_{side}"
    lm.add(name.format("entry"), f"calcaneus_{side}", "Hindfoot nail, lower end just inside the sole of the calcaneus", "後足部の髄内釘の下端 (踵骨の底のすぐ奥)", entry)
    lm.add(name.format("top"), f"tibia_{side}", "Hindfoot nail, upper end", "後足部の髄内釘の上端", top, clearance=round(room[0], 2))
    print("hindfoot nail", side, "len", round(float(np.linalg.norm(top - entry)), 1), "room", [round(x, 1) for x in room], "tilt", round(float(np.degrees(np.arccos(d @ up))), 1), entry.round(0), top.round(0))

    out = np.array([1.0 if side == "L" else -1.0, 0, 0])
    across = out - d * (out @ d)
    across /= np.linalg.norm(across)
    ahead = np.cross(across, d)
    ahead *= np.sign(ahead[2])

    def through(mesh, o, way):
        h = (mesh.ray.intersects_location([o + way * 90], [-way])[0] - o) @ way
        return o + way * h.max(), o + way * h.min()

    def lock(k, bone, mesh, o, way, en, ja, short=0.0):
        a, b = through(mesh, o, way)
        b = b - (b - a) / np.linalg.norm(b - a) * short
        lm.add(name.format(f"{k}_entry"), f"{bone}_{side}", f"Hindfoot nail, {en}, entry", f"後足部の髄内釘の{ja}の刺入点", a)
        lm.add(name.format(f"{k}_tip"), f"{bone}_{side}", f"Hindfoot nail, {en}, tip", f"後足部の髄内釘の{ja}の先端", b)
        print("  ", k, round(float(np.linalg.norm(b - a)), 1))

    level = lambda mesh: (lambda h: entry + d * float(np.median(h)))(((mesh.ray.intersects_location([entry - d * 50], [d])[0]) - entry) @ d)
    # 踵骨は軸が通る部分のまん中あたりで、うしろの面から前へ
    lock("calcaneal", "calcaneus", calcaneus, entry + d * 10, -ahead, "calcaneal locking screw", "踵骨の横止め", 8.0)
    lock("talar", "talus", talus, level(talus), out * 1.0, "talar locking screw", "距骨の横止め", 3.0)
    for i, h in enumerate(TIBIAL_LOCKS, 1):
        o = entry + d * ((ankle + up * h - entry) @ up) / (d @ up)
        lock(f"tibial{i}", "tibia", tibia, o, -across, f"tibial locking screw {i}", f"脛骨の横止め {i}")
