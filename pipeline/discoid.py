"""外側円板状半月の外縁の線 (推定)。脛骨の外側の関節面を丸ごとおおう、閉じただ円。

meta: cx・cz 円板の中心への向きと距離 (mm)、b1〜b6 外縁から中心へ 6 等分した各点での骨の高さの差 (mm)。
"""

from __future__ import annotations

import numpy as np
import trimesh

N = 24
STEPS = 6
CENTER = (20.5, 1.0)  # 膝の中心から (外側, 前)
RADII = (13.5, 11.0, 16.0)  # 外側、内側 (顆間隆起の手前まで)、前後


def add_discoid(lm, tibia: trimesh.Trimesh, side: str) -> None:
    k = 1.0 if side == "L" else -1.0
    c = np.asarray(lm.get(f"knee_center_{side}"))
    # 関節面の前後の中央 (meniscus.py と同じ)
    v = tibia.vertices
    top = v[v[:, 1] > v[:, 1].max() - 14]
    mid = (top[:, 2].min() + top[:, 2].max()) / 2 - 1.5
    mx, mz = c[0] + k * CENTER[0], mid + CENTER[1]

    def height(x: float, z: float) -> float:
        hit, _, _ = tibia.ray.intersects_location([[x, c[1] + 40, z]], [[0, -1.0, 0]])
        if not len(hit):
            raise ValueError(f"discoid {side}: 脛骨の面の外 ({x:.1f}, {z:.1f})")
        return float(hit[:, 1].max())

    for i in range(N):
        q = 2 * np.pi * i / N
        x = mx + k * (RADII[0] if np.cos(q) > 0 else RADII[1]) * np.cos(q)
        z = mz + RADII[2] * np.sin(q)
        y = height(x, z)
        base = {f"b{j}": round(height(x + (mx - x) * j / STEPS, z + (mz - z) * j / STEPS) - y, 2) for j in range(1, STEPS + 1)}
        lm.add(f"discoid_meniscus{i + 1}_{side}", f"tibia_{side}", f"Discoid lateral meniscus, outer edge {i + 1}", f"外側円板状半月の外縁 {i + 1}", [x, y, z], cx=round(mx - x, 2), cz=round(mz - z, 2), **base)
