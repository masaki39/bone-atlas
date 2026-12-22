"""内側・外側半月板の外縁の線 (推定)。脛骨の関節面の上に、だ円の弧で置く。

各点は半月板の外縁が骨に接する所。meta: w 幅、h 外縁の高さ、nx・nz 内側 (弧の中心) への向き、
dy 内縁の下の面の高さの差 (骨が上の面から出ないように決める)、s バケツ柄状断裂で裂けた部分が
外側 (顆間) へずれる量、ds そこでの骨の高さの差 (mm)。前角と後角の端は細くする。
"""

from __future__ import annotations

import numpy as np
import trimesh

N = 11
# 膝の中心から見た弧の中心 (外側, 前)、半径 (左右, 前, 後ろ)、角度の範囲 (外側 0°・前 90°)、幅 (前, 中, 後ろ)、高さ (前, 中, 後ろ)
ARCS = {
    "medial": ((-12.5, 2.0), (20.5, 20.5, 20.0), (72.0, 280.0), (8.0, 8.5, 11.0), (5.0, 5.0, 6.0)),
    "lateral": ((21.0, 1.0), (13.0, 16.5, 16.0), (146.0, -146.0), (9.5, 9.5, 10.0), (4.5, 4.5, 5.0)),
}
SPLIT = 0.36  # 裂ける位置 (幅のうち外縁からの割合)
SHIFT = 13.0  # 断裂した部分が顆間へずれる量の最大


def add_menisci(lm, tibia: trimesh.Trimesh, side: str) -> None:
    k = 1.0 if side == "L" else -1.0
    c = np.asarray(lm.get(f"knee_center_{side}"))
    # 関節面の前後の位置は左右で少し違うので、関節面の中央に合わせる
    v = tibia.vertices
    top = v[v[:, 1] > v[:, 1].max() - 14]
    mid = (top[:, 2].min() + top[:, 2].max()) / 2 - 1.5

    def height(x: float, z: float) -> float:
        hit, _, _ = tibia.ray.intersects_location([[x, c[1] + 40, z]], [[0, -1.0, 0]])
        if not len(hit):
            raise ValueError(f"meniscus {side}: 脛骨の面の外 ({x:.1f}, {z:.1f})")
        return float(hit[:, 1].max())

    for name, ((cl, cf), (rl, ra, rp), (a0, a1), widths, heights) in ARCS.items():
        b = f"tibia_{side}"
        for i in range(N):
            t = i / (N - 1)
            q = np.radians(a0 + (a1 - a0) * t)
            rf = ra if np.sin(q) > 0 else rp
            x = c[0] + k * (cl + rl * np.cos(q))
            z = mid + cf + rf * np.sin(q)
            n = np.array([-np.cos(q) / rl * k, -np.sin(q) / rf])
            n /= np.linalg.norm(n)
            taper = float(np.interp(t, (0, 0.17, 0.83, 1), (0.5, 1, 1, 0.5)))
            w, h = (taper * float(np.interp(t, (0, 0.5, 1), vals)) for vals in (widths, heights))
            y = height(x, z)
            dy = height(x + n[0] * w, z + n[1] * w) - y
            for f in np.linspace(0.2, 1, 9):
                thick = 0.5 + (h - 0.5) * (1 - f) ** 1.15
                dy = max(dy, (height(x + n[0] * w * f, z + n[1] * w * f) - y - thick + 0.6) / f)
            meta = {"w": round(w, 2), "h": round(h, 2), "nx": round(float(n[0]), 4), "nz": round(float(n[1]), 4), "dy": round(dy, 2)}
            if name == "medial":
                s = SHIFT * float(np.sin(np.pi * np.clip((i - 1.5) / (N - 5), 0, 1)))
                xs = [x + n[0] * w * f + k * s for f in (SPLIT, 0.7, 1)]
                zs = [z + n[1] * w * f for f in (SPLIT, 0.7, 1)]
                meta |= {"s": round(s, 2), "ds": round(max(height(*q) for q in zip(xs, zs)) - y, 2)}
            lm.add(f"meniscus_{name}{i + 1}_{side}", b, f"{name.capitalize()} meniscus, outer edge {i + 1}", f"{'内側' if name == 'medial' else '外側'}半月板の外縁 {i + 1}", [x, y, z], **meta)
