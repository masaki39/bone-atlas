"""三角線維軟骨複合体 (TFCC) の円板と、小窩への縫い付け (尺骨の骨孔) のランドマーク。

座標は前腕の座標系 (l 橈側, u 近位, a 掌側 mm。原点は橈骨の骨軸の遠位の点)。円板は、橈骨の尺側の縁 (尺骨切痕の遠位) を底辺、
尺骨の茎状突起の付け根の小窩を頂点とする三角形とした。掌側と背側の縁の線を 8 点ずつ置き、尺骨頭の丸みに触れないように遠位へ逃がす。
円板の形・骨孔の位置と向きは推定。
"""

from __future__ import annotations

import numpy as np
import trimesh

N = 8
DORSAL = ((-14.5, 0.5), (-27.5, 5.5))  # (l, a)。橈骨の縁から小窩へ
VOLAR = ((-14.5, 13.0), (-27.5, 10.0))
EDGE_U = -45.0  # 橈骨の縁での高さ
CLEAR = 0.5  # 尺骨頭の面から線までの距離
TUNNEL = ((-40.0, -26.0, 7.0), (-27.0, 7.7))  # 骨孔の尺側の入口のほうにある点 (l, u, a) と、小窩の出口 (l, a)


def add_tfcc(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    k = 1.0 if side == "L" else -1.0
    ulna, radius = meshes[f"ulna_{side}"], f"radius_{side}"
    prox, o, lat = (np.asarray(lm.get(f"radial_shaft_{x}_{side}")) for x in ("prox", "dist", "lateral"))
    up = (prox - o) / np.linalg.norm(prox - o)
    rad = (lat - o) - ((lat - o) @ up) * up
    rad /= np.linalg.norm(rad)
    frame = np.array([rad, up, np.cross(rad, up) * k])

    def at(l: float, u: float, a: float) -> np.ndarray:
        return o + np.array([l, u, a]) @ frame

    def dome(l: float, a: float) -> float | None:
        """尺骨の遠位の面の高さ"""
        hit = ulna.ray.intersects_location([at(l, -70, a)], [up])[0]
        us = (hit - o) @ up
        return float(us.min()) if len(us) and us.min() < -30 else None

    # 掌側と背側の線の間で、尺骨頭がいちばん遠位へ出ている高さに合わせる
    for name, en, ja, ((l0, a0), (l1, a1)) in (("upper", "dorsal", "背側", DORSAL), ("lower", "volar", "掌側", VOLAR)):
        (_, d0), (_, d1) = DORSAL
        (_, v0), (_, v1) = VOLAR
        for i in range(N):
            t = i / (N - 1)
            l = l0 + (l1 - l0) * t
            across = [dome(l, a) for a in np.linspace(d0 + (d1 - d0) * t, v0 + (v1 - v0) * t, 7)]
            tops = [x for x in across if x is not None]
            flat = EDGE_U + (dome(TUNNEL[1][0], TUNNEL[1][1]) - CLEAR - EDGE_U) * t
            u = min([flat, *(x - CLEAR for x in tops)])
            lm.add(f"tfcc_{name}{i + 1}_{side}", radius if i < N - 1 else f"ulna_{side}", f"Triangular fibrocartilage, {en} edge, point {i + 1}", f"三角線維軟骨の{ja}の縁 {i + 1}", at(l, u, a0 + (a1 - a0) * t))
    start, (l, a) = TUNNEL
    fovea = at(l, dome(l, a), a)
    s = at(*start)
    d = (fovea - s) / np.linalg.norm(fovea - s)
    hit = ulna.ray.intersects_location([s], [d])[0]
    lm.add(f"tfcc_tunnel_{side}", f"ulna_{side}", "Ulnar bone tunnel, outer opening", "尺骨の骨孔の入口", hit[np.argmin((hit - s) @ d)])
    lm.add(f"tfcc_tunnel_tip_{side}", f"ulna_{side}", "Ulnar bone tunnel, opening at the fovea", "尺骨の骨孔の小窩側の出口", fovea)
