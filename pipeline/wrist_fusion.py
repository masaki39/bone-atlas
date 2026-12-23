"""手関節の全固定術: 橈骨の背側から有頭骨を越えて第3中手骨まで渡る 1 枚のプレートとスクリュー。

座標は前腕の座標系 (橈側 l, 近位 u, 掌側 a mm。原点は橈骨の遠位端から 5 cm)。高さ・間隔・スクリューの本数は推定。
"""

from __future__ import annotations

import numpy as np
import trimesh

# 近位から遠位へ: (高さ u, スクリューの入る骨。None は穴を使わない点)
POINTS = ((8.0, "radius"), (-4.0, "radius"), (-16.0, "radius"), (-30.0, None), (-46.0, None), (-58.0, None), (-68.0, "capitate"), (-80.0, None), (-90.0, "metacarpal3"), (-100.0, "metacarpal3"), (-110.0, "metacarpal3"))
BONES = ("radius", "scaphoid", "lunate", "capitate", "metacarpal3")
HALF = 3.5  # プレートの幅の半分のうち、骨に当たる範囲


def add_wrist_fusion(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    k = 1.0 if side == "L" else -1.0
    prox, o, lat = (np.asarray(lm.get(f"radial_shaft_{x}_{side}")) for x in ("prox", "dist", "lateral"))
    up = (prox - o) / np.linalg.norm(prox - o)
    rad = (lat - o) - ((lat - o) @ up) * up
    rad /= np.linalg.norm(rad)
    frame = np.array([rad, up, np.cross(rad, up) * k])
    local = {}
    for n in BONES:
        m = meshes[f"{n}_{side}"]
        local[n] = trimesh.Trimesh((m.vertices - o) @ frame.T, m.faces if side == "L" else m.faces[:, ::-1], process=False)

    def across(n: str, l: float, u: float) -> tuple[float, float] | None:
        """(l, u) を通る背腹の線が骨に入る所と出る所 (a)"""
        hit = local[n].ray.intersects_location([[l, u, -60.0]], [[0.0, 0.0, 1.0]])[0]
        return (hit[:, 2].min(), hit[:, 2].max()) if len(hit) else None

    def center(n: str, u: float) -> float:
        s = local[n].section(plane_origin=[0, u, 0], plane_normal=[0, 1, 0]).vertices
        return (s[:, 0].min() + s[:, 0].max()) / 2

    # 橈骨の骨幹の中央と、第3中手骨の骨幹の中央を結ぶまっすぐな帯
    (u0, l0), (u1, l1) = ((u, center(n, u)) for n, u in (("radius", 8.0), ("metacarpal3", -100.0)))
    us = np.array([u for u, _ in POINTS])
    ls = l0 + (l1 - l0) * (us - u0) / (u1 - u0)
    # 骨のいちばん背側に載せ、へこみはまたぐ (背側へふくらんだ折れ線)
    top = np.array([min((h[0] for n in BONES for d in (-HALF, 0, HALF) if (h := across(n, l + d, u))), default=np.inf) for l, u in zip(ls, us)])
    rest = top.copy()
    for i in range(1, len(us) - 1):
        for a in range(i):
            for b in range(i + 1, len(us)):
                if np.isfinite(top[a]) and np.isfinite(top[b]):
                    rest[i] = min(rest[i], top[a] + (top[b] - top[a]) * (us[i] - us[a]) / (us[b] - us[a]))
    world = lambda p: o + np.asarray(p, float) @ frame
    out = -frame[2]
    for i, ((u, n), l, a) in enumerate(zip(POINTS, ls, rest), 1):
        bone = n or ("radius" if u > -50 else "capitate")
        lm.add(f"wrist_fusion_plate{i}_{side}", f"{bone}_{side}", f"Wrist fusion plate, point {i}", f"手関節固定のプレートの位置 {i}", world([l, u, a]), nx=out[0], ny=out[1], nz=out[2])
        if n:
            far = across(n, l, u)[1]
            # 有頭骨は掌側の皮質の手前 (手根管の中へ出さない)、ほかは反対側の皮質まで
            lm.add(f"wrist_fusion_plate{i}_tip_{side}", f"{bone}_{side}", f"Wrist fusion plate, screw {i} tip", f"手関節固定のプレートのスクリュー {i} の先", world([l, u, far - 2.5 if n == "capitate" else far + 0.7]))
