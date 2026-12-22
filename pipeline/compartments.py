"""下腿の筋区画: 9 つの高さで、脛骨と腓骨の断面の角 (筋膜と骨間膜が付く縁) を取る。区画の形は packages/core/src/compartments.ts が作る。"""

from __future__ import annotations

import numpy as np
import trimesh

LEVELS = 9
SPAN = (0.15, 0.86)  # 脛骨の上端からの割合

# 名前, 骨, 角を探す向き (外側, 前)
CORNERS = [
    ("crest", "tibia", (0.1, 1.0), "Anterior border of the tibia", "脛骨の前縁"),
    ("medial", "tibia", (-0.8, -0.6), "Medial border of the tibia", "脛骨の内側縁"),
    ("lateral", "tibia", (0.85, -0.5), "Interosseous border of the tibia", "脛骨の骨間縁"),
    ("fibula_front", "fibula", (0.3, 1.0), "Anterior border of the fibula", "腓骨の前縁"),
    ("fibula_inner", "fibula", (-1.0, 0.3), "Interosseous border of the fibula", "腓骨の骨間縁"),
    ("fibula_back", "fibula", (0.6, -1.0), "Posterior border of the fibula", "腓骨の後縁"),
]


def add_compartments(lm, tibia: trimesh.Trimesh, fibula: trimesh.Trimesh, side: str) -> None:
    k = 1.0 if side == "L" else -1.0
    low, top = tibia.vertices[:, 1].min(), tibia.vertices[:, 1].max()
    bones = {"tibia": tibia, "fibula": fibula}
    ys = top - np.linspace(*SPAN, LEVELS) * (top - low)
    for name, bone, (a, b), en, ja in CORNERS:
        pts = []
        for y in ys:
            v = np.asarray(bones[bone].section(plane_origin=[0, y, 0], plane_normal=[0, 1, 0]).vertices)
            pts.append(v[np.argmax(v[:, 0] * k * a + v[:, 2] * b)])
        pts = np.array(pts)
        # 面の粗さで角が飛ぶのをならす (端はそのまま)
        pts[1:-1] = (pts[:-2] + 2 * pts[1:-1] + pts[2:]) / 4
        for i, p in enumerate(pts, 1):
            lm.add(f"leg_{name}{i}_{side}", f"{bone}_{side}", f"{en}, level {i}", f"{ja} {i}", p)
    # 輪切りの画角を合わせるための、ふくらはぎの後ろの端 (厚みは compartments.ts と同じ推定)
    m, f = (np.array(lm.get(f"leg_{n}4_{side}")) for n in ("medial", "fibula_back"))
    lm.add(f"calf_back_{side}", f"tibia_{side}", "Back of the calf (estimated)", "ふくらはぎの後ろの端 (推定)", [(m[0] + f[0]) / 2, m[1], min(m[2], f[2]) - 33])
