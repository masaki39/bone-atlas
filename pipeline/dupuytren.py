"""薬指の MP 関節の座標系と、デュピュイトラン拘縮の索 (手掌腱膜の縦の束) の通り道。

索は手のひらの腱膜から薬指の中節骨の付け根へ向かう。点ごとに属する骨の動きに付いて動く。
骨の面からの高さ・幅・厚み・付く場所は推定。
"""

from __future__ import annotations

import numpy as np
import trimesh

from flexor import index_chain, on_phalanx

# (骨: 0 中手骨・1 基節骨・2 中節骨, 長軸の割合, 骨の面からの高さ, 半分の幅, 半分の厚み)。4 番目は結節
CORD = ((0, 0.12, 12, 3.4, 0.9), (0, 0.38, 12, 2.6, 1.3), (0, 0.62, 11.5, 2.4, 1.6), (0, 0.84, 10.5, 3.8, 2.8), (1, 0.18, 7.5, 2.4, 1.8), (1, 0.5, 6, 2.1, 1.6), (1, 0.82, 5.2, 2.0, 1.5), (2, 0.14, 4.0, 1.9, 1.2), (2, 0.36, 1.2, 1.8, 0.7))


def add_dupuytren(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    frames = index_chain(meshes, side, 4)
    names = [f"metacarpal4_{side}"] + [f"finger4_{side}"] * 3

    def end(i: int, size: float) -> np.ndarray:
        m, c, d, _, _, y0, length = frames[i]
        v = m.vertices
        return v[(v - c) @ d > y0 + length - size].mean(0)

    d, rad = frames[1][2], frames[1][3]
    mp, pip = end(0, 9), end(1, 5)
    for key, p, en, ja in (("mp", mp, "centre of the metacarpal head", "中手骨頭の中心"), ("mp_axis", mp - d * 20, "proximal direction of the proximal phalanx", "基節骨の長軸の近位の向き"), ("mp_radial", mp + rad * 10, "radial direction", "橈側の向き")):
        lm.add(f"finger4_{key}_{side}", names[0], f"MP joint of the ring finger, {en}", f"薬指の MP 関節: {ja}", p)
    lm.add(f"finger4_pip_{side}", names[1], "PIP joint of the ring finger, centre of the head of the proximal phalanx", "薬指の PIP 関節: 基節骨頭の中心", pip)
    for i, (b, t, h, w, th) in enumerate(CORD, 1):
        lm.add(f"palmar_cord{i}_{side}", names[b], f"Palmar fascia to the ring finger, point {i}", f"薬指へ向かう手掌腱膜の束 {i}", on_phalanx(frames[b], t, h), w=w, h=th)
