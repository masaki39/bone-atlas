"""示指の指背腱膜: 中央索 (中節骨の基部に付く) と、PIP 関節の両脇を通って末節骨へ向かう 2 本の側索。

骨の背側の面からの高さと、横へのずれで置く (幅・厚み・通り道は推定)。
"""

from __future__ import annotations

import trimesh

from flexor import index_chain, on_phalanx

# (骨: 0 中手骨・1 基節骨・2 中節骨・3 末節骨, 長軸の割合, 骨の背側の面からの高さ, 橈側へのずれ, 半分の幅, 半分の厚み)
CENTRAL = ((0, 0.78, 1.6, 0, 2.6, 0.6), (0, 0.97, 1.6, 0, 2.8, 0.6), (1, 0.18, 1.5, 0, 2.8, 0.6), (1, 0.45, 1.2, 0, 2.6, 0.55), (1, 0.72, 1.2, 0, 2.3, 0.55), (1, 0.93, 1.1, 0, 2.2, 0.55), (2, 0.09, 0.5, 0, 2.2, 0.45))
LATERAL = ((1, 0.40, 0.9, 1.8, 0.9, 0.5), (1, 0.70, -0.6, 4.4, 0.9, 0.55), (1, 0.93, -1.9, 5.7, 0.9, 0.6), (2, 0.16, -1.9, 5.4, 0.9, 0.6), (2, 0.50, 0.2, 2.4, 0.9, 0.5), (2, 0.80, 0.8, 0.7, 0.9, 0.5), (3, 0.10, 0.5, 0.5, 0.9, 0.45))


def add_extensor_hood(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    frames = index_chain(meshes, side)
    names = [f"metacarpal2_{side}"] + [f"finger2_{side}"] * 3
    for key, table, sign, en, ja in (("central_slip", CENTRAL, 1, "Central slip of the index extensor", "示指の伸筋腱の中央索"), ("lateral_band_radial", LATERAL, 1, "Radial lateral band of the index finger", "示指の橈側の側索"), ("lateral_band_ulnar", LATERAL, -1, "Ulnar lateral band of the index finger", "示指の尺側の側索")):
        for i, (b, t, h, x, w, thick) in enumerate(table, 1):
            lm.add(f"{key}{i}_{side}", names[b], f"{en}, point {i}", f"{ja} {i}", on_phalanx(frames[b], t, h, x * sign, volar=False), w=w, h=thick)
