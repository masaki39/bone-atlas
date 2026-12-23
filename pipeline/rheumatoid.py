"""示指・中指・小指の MP 関節の座標系 (薬指は dupuytren.py) と、シリコン人工関節の 2 本の軸の先。

軸は中手骨と基節骨の骨髄の中央を通す。長さは推定。
"""

from __future__ import annotations

import numpy as np
import trimesh

from flexor import index_chain

NAMES = {2: ("index", "示指"), 3: ("middle", "中指"), 4: ("ring", "薬指"), 5: ("little", "小指")}
STEM = (0.62, 0.42)  # 軸の先の位置 (中手骨と基節骨の長さの割合)


def add_rheumatoid(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    for k, (en, ja) in NAMES.items():
        frames = index_chain(meshes, side, k)
        mc, fi = f"metacarpal{k}_{side}", f"finger{k}_{side}"

        def end(i: int, size: float) -> np.ndarray:
            m, c, d, _, _, y0, length = frames[i]
            v = m.vertices
            return v[(v - c) @ d > y0 + length - size].mean(0)

        def canal(i: int, t: float) -> np.ndarray:
            m, c, d, _, _, y0, length = frames[i]
            v = m.section(d, c + d * (y0 + t * length)).vertices
            return (v.min(0) + v.max(0)) / 2

        if k != 4:
            d, rad, mp = frames[1][2], frames[1][3], end(0, 9)
            for key, p, e, j in (("mp", mp, "centre of the metacarpal head", "中手骨頭の中心"), ("mp_axis", mp - d * 20, "proximal direction of the proximal phalanx", "基節骨の長軸の近位の向き"), ("mp_radial", mp + rad * 10, "radial direction", "橈側の向き")):
                lm.add(f"finger{k}_{key}_{side}", mc, f"MP joint of the {en} finger, {e}", f"{ja}の MP 関節: {j}", p)
        lm.add(f"mcp_stem{k}_prox_{side}", mc, f"Silicone MCP implant of the {en} finger, tip of the metacarpal stem", f"{ja}の MP 関節のシリコン人工関節: 中手骨側の軸の先", canal(0, STEM[0]))
        lm.add(f"mcp_stem{k}_dist_{side}", fi, f"Silicone MCP implant of the {en} finger, tip of the phalangeal stem", f"{ja}の MP 関節のシリコン人工関節: 基節骨側の軸の先", canal(1, STEM[1]))
