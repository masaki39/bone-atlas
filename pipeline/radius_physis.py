"""小児の橈骨遠位骨端線損傷: 茎状突起から入れて成長軟骨を横切り、反対の皮質へ抜く 2 本の細い鋼線。

位置は前腕の座標系 (limbAxes と同じ。外側・近位・掌側 mm)。成人の骨に合わせた推定。
"""

from __future__ import annotations

import numpy as np
import trimesh

PHYSIS = -36.0  # 成長軟骨の高さ (packages/core/src/fracture.ts の DISTAL_PHYSIS と同じ)
# 成長軟骨を横切る所の外側の範囲、尺側への傾き (近位の向きから。度)、刺入点の高さの範囲、横切る所の掌側の範囲。
# 茎状突起の先から入れるほうを寝かせ、2 本が交差せず、骨折の面で広く離れるようにする。皮膚の外でも触れないよう、1 本目は掌側、2 本目は背側に寄せる
PINS = (((0.0, 5.0), (30, 46), (-54, -47), (4, 9)), ((7.0, 11.0), (14, 30), (-46, -40), (-2, 2)))


def add_radius_physis(lm, mesh: trimesh.Trimesh, side: str) -> None:
    b = f"radius_{side}"
    o, far, lat = (np.asarray(lm.get(f"{x}_{side}"), float) for x in ("radial_shaft_dist", "radial_shaft_prox", "radial_shaft_lateral"))
    up = (far - o) / np.linalg.norm(far - o)
    w = lat - o
    left = w - up * (w @ up)
    left /= np.linalg.norm(left)
    ant = np.cross(left, up) * (-1 if side == "R" else 1)
    frame = np.array([left, up, ant])
    local = trimesh.Trimesh((mesh.vertices - o) @ frame.T, mesh.faces if side == "L" else mesh.faces[:, ::-1], process=False)
    query = trimesh.proximity.ProximityQuery(local)
    for i, ((lo, hi), (a0, a1), (low, high), (z0, z1)) in enumerate(PINS, 1):
        cands = []
        for x in np.arange(lo, hi + 0.1, 1.0):
            for z in np.arange(z0, z1 + 0.1, 1.0):
                for lean in np.radians(np.arange(a0, a1 + 1, 4)):
                    for tilt in np.radians(np.arange(-16, 17, 4)):
                        d = np.array([-np.sin(lean), np.cos(lean), np.sin(tilt)])
                        cands.append(((x, PHYSIS, z), d / np.linalg.norm(d)))
        c, d = (np.array([q[j] for q in cands], float) for j in (0, 1))
        inside = local.contains(c)
        c, d = c[inside], d[inside]
        ends = []
        for s in (-1, 1):
            loc, ray, _ = local.ray.intersects_location(c, d * s)
            t = np.full(len(c), np.inf)
            np.minimum.at(t, ray, np.linalg.norm(loc - c[ray], axis=1))
            ends.append(t)
        entry, tip = c - d * ends[0][:, None], c + d * ends[1][:, None]
        ok = np.isfinite(ends[0]) & np.isfinite(ends[1]) & (entry[:, 0] > 7) & (entry[:, 1] > low) & (entry[:, 1] < high) & (tip[:, 0] < -3)
        d, entry, tip = d[ok], entry[ok], tip[ok]
        s = np.linspace(0, 1, 13)[:, None, None]
        length = np.linalg.norm(tip - entry, axis=1)[:, None]
        pts = entry + d * (5 + s * (length - 10))
        gap = query.signed_distance(pts.reshape(-1, 3)).reshape(13, -1).min(0)
        j = int(np.argmax(gap))
        m = {"clearance": round(float(gap[j]), 2)}
        lm.add(f"radius_physis_pin{i}_{side}", b, f"Distal radial physis pin {i} entry", f"橈骨遠位骨端線の鋼線 {i} の刺入点", o + entry[j] @ frame, **m)
        lm.add(f"radius_physis_pin{i}_tip_{side}", b, f"Distal radial physis pin {i} tip", f"橈骨遠位骨端線の鋼線 {i} の先端", o + (tip[j] + d[j] * 1.5) @ frame, **m)
