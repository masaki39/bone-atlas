"""舟状月状骨靱帯 (背側の部分) と、舟状骨・月状骨の軸、修復の鋼線とアンカー。

座標は前腕の座標系 (原点は橈骨の遠位端から 5 cm。橈側 l, 近位 u, 掌側 a mm)。軸は骨の主軸から決め、靱帯は背側から当てた骨の面に置く。
靱帯の付着部・鋼線とアンカーの位置と向きは推定。
"""

from __future__ import annotations

import numpy as np
import trimesh

from mpfl import N, _taut

LEVELS = {"upper": -50.5, "lower": -54.0}
SCAPHOID_L, LUNATE_L = -11.0, -18.5
ANCHOR = ((0.55, -0.2, 0.8), 7.0)
WIRES = (((-6, -55.5, 7), (-23, -52.5, 9)), ((0, -57, 10), (-14, -61, 6)))  # 舟状骨の中の点と、先端 (月状骨, 有頭骨)
LUNOTRIQUETRAL = ((-30, -60, 9), (-19, -52, 8))  # 三角骨の中の点と、月状骨の中の先端
OUTSIDE = 9.0  # 舟状骨の外に出しておく長さ


def add_scapholunate(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    k = 1.0 if side == "L" else -1.0
    prox, o, lat = (np.asarray(lm.get(f"radial_shaft_{x}_{side}")) for x in ("prox", "dist", "lateral"))
    up = (prox - o) / np.linalg.norm(prox - o)
    rad = (lat - o) - ((lat - o) @ up) * up
    rad /= np.linalg.norm(rad)
    frame = np.array([rad, up, np.cross(rad, up) * k])
    sc, lu = meshes[f"scaphoid_{side}"], meshes[f"lunate_{side}"]
    s, m = f"scaphoid_{side}", f"lunate_{side}"

    def at(*p: float) -> np.ndarray:
        return o + np.array(p) @ frame

    def dorsal(bone: trimesh.Trimesh, l: float, u: float) -> np.ndarray:
        hit = bone.ray.intersects_location([at(l, u, -40)], [frame[2]])[0]
        return hit[np.argmin(hit @ frame[2])]

    # 舟状骨の長軸 (近位極から遠位極へ) と、月状骨の前後の角を結ぶ線に垂直な軸
    c = sc.vertices.mean(0)
    d = np.linalg.svd(sc.vertices - c, full_matrices=False)[2][0]
    d *= np.sign(d @ rad)
    lm.add(f"scaphoid_axis_prox_{side}", s, "Long axis of the scaphoid, proximal", "舟状骨の長軸 (近位)", c - d * 9)
    lm.add(f"scaphoid_axis_dist_{side}", s, "Long axis of the scaphoid, distal", "舟状骨の長軸 (遠位)", c + d * 9)
    c = lu.vertices.mean(0)
    horn = np.linalg.svd(lu.vertices - c, full_matrices=False)[2][0]
    horn *= np.sign(horn @ frame[2])
    d = np.cross(rad, horn) * k
    d *= -np.sign(d @ up) / np.linalg.norm(d)
    lm.add(f"lunate_axis_prox_{side}", m, "Axis of the lunate, proximal", "月状骨の軸 (近位)", c - d * 6)
    lm.add(f"lunate_axis_dist_{side}", m, "Axis of the lunate, distal", "月状骨の軸 (遠位)", c + d * 6)
    # 向かい合う面の中ほどで、いちばん近い 2 点
    near, dist, _ = trimesh.proximity.closest_point(lu, sc.vertices)
    i = np.argmin(dist + 0.1 * np.abs((sc.vertices - o) @ frame[2] - 5))
    lm.add(f"sl_gap_scaphoid_{side}", s, "Scapholunate gap, scaphoid side", "舟状月状骨間のすき間 (舟状骨側)", sc.vertices[i])
    lm.add(f"sl_gap_lunate_{side}", m, "Scapholunate gap, lunate side", "舟状月状骨間のすき間 (月状骨側)", near[i])

    both = trimesh.util.concatenate([sc, lu])
    for key, u in LEVELS.items():
        ja = "近位縁" if key == "upper" else "遠位縁"
        for i, x in enumerate(_taut(both, dorsal(sc, SCAPHOID_L, u), dorsal(lu, LUNATE_L, u), -frame[2]), 1):
            lm.add(f"sl_ligament_{key}{i}_{side}", m if i == N else s, f"Dorsal scapholunate ligament, {'proximal' if key == 'upper' else 'distal'} border {i}", f"舟状月状骨靱帯 (背側) の{ja} {i}", x)
    e = dorsal(sc, SCAPHOID_L, sum(LEVELS.values()) / 2)
    v = np.array(ANCHOR[0]) @ frame / np.linalg.norm(ANCHOR[0])
    lm.add(f"sl_anchor_{side}", s, "Suture anchor, scaphoid", "舟状骨のアンカーの刺入点", e)
    lm.add(f"sl_anchor_tip_{side}", s, "Suture anchor, tip", "舟状骨のアンカーの先端", e + v * ANCHOR[1])

    def outer(bone: trimesh.Trimesh, p: np.ndarray, q: np.ndarray) -> np.ndarray:
        """q から p へ向かう線が骨を出て、さらに OUTSIDE だけ先の点"""
        w = (p - q) / np.linalg.norm(p - q)
        hit = bone.ray.intersects_location([p + w * 60], [-w])[0]
        return hit[np.argmax(hit @ w)] + w * OUTSIDE

    for i, (p, q) in enumerate(WIRES, 1):
        name = ("lunate", "月状骨") if i == 1 else ("capitate", "有頭骨")
        lm.add(f"sl_wire{i}_{side}", s, f"Wire from scaphoid to {name[0]}, outer end", f"舟状骨から{name[1]}への鋼線の外の端", outer(sc, at(*p), at(*q)))
        lm.add(f"sl_wire{i}_tip_{side}", s, f"Wire from scaphoid to {name[0]}, tip", f"舟状骨から{name[1]}への鋼線の先端", at(*q))
    p, q = LUNOTRIQUETRAL
    t = f"triquetrum_{side}"
    lm.add(f"lt_wire1_{side}", t, "Wire from triquetrum to lunate, outer end", "三角骨から月状骨への鋼線の外の端", outer(meshes[t], at(*p), at(*q)))
    lm.add(f"lt_wire1_tip_{side}", t, "Wire from triquetrum to lunate, tip", "三角骨から月状骨への鋼線の先端", at(*q))
