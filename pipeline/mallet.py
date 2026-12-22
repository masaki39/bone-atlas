"""示指の DIP 関節の座標系と、終止伸筋腱、骨性槌指の固定の鋼線。

座標は中節骨の頭の先から (橈側 l, 近位 u, 掌側 a mm)。u は末節骨の長軸。骨片を止める鋼線は、骨片のすぐ近位の背側から中節骨の頭へ 45° で入れる
(PMC8650668, PMC3718447)。関節を留める鋼線は中節骨の軸に沿わせる。鋼線の深さと、腱の太さ・骨からの高さは推定。
"""

from __future__ import annotations

import numpy as np
import trimesh

from flexor import index_chain, on_phalanx

EXTENSOR = ((1, 0.45, 1.2), (1, 0.70, 1.3), (1, 0.94, 1.0), (2, 0.20, 1.0), (2, 0.50, 0.9), (2, 0.80, 0.9), (2, 0.96, 0.8), (3, 0.10, 0.5))
BLOCK = (1.3, -3.6)  # 骨片を止める鋼線が通る点 (u, a)
PIVOT = 2.5  # 関節の回転の中心の高さ
EXTEND = 9.0  # 固定するときに末節骨を伸ばす角度 (シナリオの flexion: -9 と同じ)


def add_mallet(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    bone = f"finger2_{side}"
    frames = index_chain(meshes, side)
    (mp, c, d, _, _, y0, size), (_, _, axis, rad, vol, _, _) = frames[2], frames[3]
    v = mp.vertices
    dip = v[(v - c) @ d > y0 + size - 4].mean(0)
    up = -axis
    for name, p, en, ja in (("", dip, "centre", "中節骨の頭の先"), ("_axis", dip + up * 20, "axis", "末節骨の長軸の向き"), ("_radial", dip + rad * 10, "radial direction", "橈側の向き")):
        lm.add(f"finger2_dip{name}_{side}", bone, f"DIP joint of the index finger, {en}", f"示指の DIP 関節: {ja}", p)
    for i, (b, t, h) in enumerate(EXTENSOR, 1):
        lm.add(f"terminal_extensor{i}_{side}", bone, f"Extensor tendon of the index finger, point {i}", f"示指の伸筋腱の通り道 {i}", on_phalanx(frames[b], t, h, volar=False), w=2.6 if i < 5 else 2.2, h=0.55)
    q = dip + up * BLOCK[0] + vol * BLOCK[1]
    into = (up + vol) / np.sqrt(2)
    # 関節を留める鋼線は、EXTEND 度伸ばした末節骨の先の中央から、関節の中央を通って中節骨へ
    center = dip + up * PIVOT
    w = frames[3][0].vertices
    end = w[(w - dip) @ up < ((w - dip) @ up).min() + 4].mean(0)
    r = end - center
    t = np.radians(EXTEND)
    end = center + rad * (r @ rad) + up * (r @ up * np.cos(t) - r @ vol * np.sin(t)) + vol * (r @ up * np.sin(t) + r @ vol * np.cos(t))
    along = (center - end) / np.linalg.norm(center - end)
    for name, a, b, ja in (("block", q - into * 11, q + into * 6.5, "骨片を止める鋼線"), ("joint", end - along * 5, center + along * 11, "DIP 関節を留める鋼線")):
        lm.add(f"mallet_{name}_{side}", bone, f"Mallet fracture, {name} wire, outer end", f"骨性槌指: {ja}の外の端", a)
        lm.add(f"mallet_{name}_tip_{side}", bone, f"Mallet fracture, {name} wire, tip", f"骨性槌指: {ja}の先", b)
