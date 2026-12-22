"""上腕骨顆上骨折: 上腕骨の前面に沿った線 (anterior humeral line) と、外側から入れる 3 本の鋼線。

位置は内外の上顆の中点から (外側・上・前 mm)。大きさは成人の骨に合わせた推定。
"""

from __future__ import annotations

import numpy as np
import trimesh

# 骨折の面 (packages/core/src/fracture.ts の SUPRACONDYLAR と同じ): n・p = K
N, K = np.array([0, 0.94, 0.342]), 16.9
CROSS = (17.0, 9.0, -2.0)  # 鋼線が骨折の面を通る所 (外側 mm)。広く離すほど回旋に強い
REACH = (34.0, 52.0, 32.0)  # 先端が反対の皮質へ抜ける高さの下限 (mm)。真ん中の 1 本は高い所へ抜いて、扇形に散らす


def add_supracondylar(lm, mesh: trimesh.Trimesh, side: str) -> None:
    k = np.array([1.0 if side == "L" else -1.0, 1, 1])
    b = f"humerus_{side}"
    mid = (lm.get(f"humeral_epicondyle_medial_{side}") + lm.get(f"humeral_epicondyle_lateral_{side}")) / 2
    local = trimesh.Trimesh((mesh.vertices - mid) * k, mesh.faces if side == "L" else mesh.faces[:, ::-1], process=False)
    world = lambda p: mid + np.asarray(p, float) * k

    for i, y in enumerate((80, 45), 1):
        v = np.asarray(local.section(plane_origin=[0, y, 0], plane_normal=[0, 1, 0]).vertices)
        lm.add(f"humeral_front{i}_{side}", b, f"Anterior cortex of the distal humeral shaft, point {i}", f"上腕骨遠位の前面 {i}", world(v[np.argmax(v[:, 2])]))

    query = trimesh.proximity.ProximityQuery(local)
    for i, x in enumerate(CROSS, 1):
        cands, probes = [], []
        for z in np.arange(-10, 4, 2.0):
            c = np.array([x, (K - N[2] * z) / N[1], z])
            for lean in np.arange(12, 66, 4):
                for tilt in np.arange(-16, 25, 4):
                    d = np.array([-np.sin(np.radians(lean)), np.cos(np.radians(lean)), np.sin(np.radians(tilt)) * np.cos(np.radians(lean))])
                    d /= np.linalg.norm(d)
                    cands.append((c, d))
        c, d = (np.array([q[j] for q in cands]) for j in (0, 1))
        inside = local.contains(c)
        c, d = c[inside], d[inside]
        ends = []
        for s in (-1, 1):
            loc, ray, _ = local.ray.intersects_location(c, d * s)
            t = np.full(len(c), np.inf)
            np.minimum.at(t, ray, np.linalg.norm(loc - c[ray], axis=1))
            ends.append(t)
        entry, tip = c - d * ends[0][:, None], c + d * ends[1][:, None]
        ok = np.isfinite(ends[0]) & np.isfinite(ends[1]) & (entry[:, 0] > 19) & (entry[:, 1] > -12) & (entry[:, 1] < 4) & (tip[:, 1] > REACH[i - 1])
        c, d, entry, tip = c[ok], d[ok], entry[ok], tip[ok]
        # 骨に入った所と出る所の 6 mm を除いて、軸から骨の面までのいちばん短い距離
        s = np.linspace(0, 1, 13)[:, None, None]
        length = np.linalg.norm(tip - entry, axis=1)[:, None]
        pts = entry + d * (6 + s * (length - 12))
        gap = query.signed_distance(pts.reshape(-1, 3)).reshape(13, -1).min(0)
        j = int(np.argmax(gap))
        m = {"clearance": round(float(gap[j]), 2)}
        lm.add(f"supracondylar_pin{i}_{side}", b, f"Supracondylar pin {i} entry", f"顆上骨折の鋼線 {i} の刺入点", world(entry[j]), **m)
        lm.add(f"supracondylar_pin{i}_tip_{side}", b, f"Supracondylar pin {i} tip", f"顆上骨折の鋼線 {i} の先端", world(tip[j] + d[j] * 2), **m)
