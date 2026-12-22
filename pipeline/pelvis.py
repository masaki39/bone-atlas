"""骨盤輪の固定のランドマーク: 腸骨仙骨スクリュー (S1) と、恥骨結合の上面のプレート。

スクリューは、仙骨と腸骨 (仙腸関節のすきまは骨とみなす) の中で、軸から骨の表面までの余裕が
もっとも大きい通り道を総当たりで選んだ位置。教材用の近似で、術前計画に使える精度ではない。
"""

from __future__ import annotations

import numpy as np
import trimesh

from femur import _exit
from screws import Depth

# S1 の上縁の前後の中点から見た、先端 (外側・上・前) と、そこから刺入点へ向かう向き (左。右は鏡映)
TIP = np.array([-1.4, -7.7, -3.9])
AXIS = np.array([70.6, -4.0, -25.0])
# 恥骨結合のプレートの点: 正中から外側への距離と、恥骨体の上面の前後の位置 (大腿骨頭中心から前へ)。0 は結合の上
PLATE = ((28.0, 42.0), (19.0, 47.0), (10.0, 48.0))


def add_pelvis(lm, meshes: dict[str, trimesh.Trimesh]) -> None:
    sac = meshes["sacrum"]
    s1 = (lm.get("S1_sup_ant") + lm.get("S1_sup_post")) / 2
    heads = {s: lm.get(f"femoral_head_center_{s}") for s in ("L", "R")}
    mid = (heads["L"] + heads["R"]) / 2
    for side, k in (("L", 1.0), ("R", -1.0)):
        hip = meshes[f"hip_{side}"]
        flip = np.array([k, 1, 1])
        tip, d = s1 + TIP * flip, AXIS * flip / np.linalg.norm(AXIS)
        entry = _exit(hip, tip, d)
        depth = Depth([sac, hip], np.minimum(tip, entry) - 25, np.maximum(tip, entry) + 25, gap=6)
        path = tip + d * np.arange(0, np.linalg.norm(entry - tip) - 6, 0.5)[:, None]
        clear = float(depth(path).min())
        ja = "左" if side == "L" else "右"
        lm.add(f"iliosacral_screw_entry_{side}", f"hip_{side}", f"Iliosacral screw entry, {side}", f"腸骨仙骨スクリュー刺入点({ja})", entry, clearance=round(clear, 2))
        lm.add(f"iliosacral_screw_tip_{side}", "sacrum", f"Iliosacral screw tip, {side}", f"腸骨仙骨スクリュー先端({ja})", tip)

        # 恥骨体は下ほど後ろへ傾くので、スクリューもそれに沿わせる
        down = np.array([0, -0.82, -0.57])
        for i, (x, z) in enumerate(PLATE, 1):
            top = _exit(hip, np.array([mid[0] + k * x, mid[1] - 15, mid[2] + z]), np.array([0, 1.0, 0]))
            # 骨の表面までの距離が、スクリューの半径 (1.75 mm) と余裕を割る手前で止める
            along = np.arange(6.0, 40.5, 0.5)
            near = trimesh.proximity.closest_point(hip, top + down * along[:, None])[1] < 2.4
            end = top + down * (along[max(int(np.argmax(near)) - 1, 0)] if near.any() else along[-1])
            n = i if side == "L" else 8 - i
            lm.add(f"symphysis_plate{n}", f"hip_{side}", f"Symphyseal plate, point {n}", f"恥骨結合プレートの位置 {n}", top)
            lm.add(f"symphysis_plate{n}_tip", f"hip_{side}", f"Symphyseal plate, screw {n} tip", f"恥骨結合プレートのスクリュー {n} の先端", end)
    a, b = lm.get("symphysis_plate3"), lm.get("symphysis_plate5")
    lm.add("symphysis_plate4", "hip_R", "Symphyseal plate, over the symphysis", "恥骨結合プレートの中央", (a + b) / 2)

    # S1・S2 の椎体を通って左右の腸骨を貫くスクリュー (左右に水平)。仙骨の中の余裕がもっとも大きい高さと前後位置を探す
    xs = np.arange(-28.0, 28.1, 2.0)
    for n, level, dy, dz in (("", "S1", (-14, -2), (-22, -2)), ("2", "S2", (-30, -18), (-40, -26))):
        grid = [(y, z) for y in np.arange(s1[1] + dy[0], s1[1] + dy[1], 1.0) for z in np.arange(s1[2] + dz[0], s1[2] + dz[1], 1.0)]
        inside = np.concatenate([trimesh.proximity.signed_distance(sac, np.array([[mid[0] + x, y, z] for x in xs])) for y, z in grid])
        clear = inside.reshape(len(grid), -1).min(axis=1)
        y, z = grid[int(np.argmax(clear))]
        for side, k in (("L", 1.0), ("R", -1.0)):
            entry = _exit(meshes[f"hip_{side}"], np.array([mid[0], y, z]), np.array([k, 0, 0]))
            ja = "左" if side == "L" else "右"
            lm.add(f"transsacral_screw{n}_{side}", f"hip_{side}", f"Transiliac-transsacral screw at {level}, {side} end", f"左右の腸骨を貫く仙骨スクリュー ({level}) の端({ja})", entry, clearance=round(float(clear.max()), 2))


# ---------------------------------------------------------------- 寛骨臼の後壁

# 寛骨臼の開く向き (外側・上・前) と、それに直角な後ろ・上の向き。packages/core/src/fracture.ts の WALL_* と同じ
OPENING = np.array([0.720, -0.620, 0.312])
BEHIND = np.array([0.236, -0.203, -0.950])
ABOVE = np.array([0.652, 0.758, 0.0])
# 後壁のプレートの点: 後ろから上への角度 (度) と、開く向きの深さ (mm)。坐骨から後壁を越えて腸骨へ (推定)
WALL_PLATE = ((-48.0, -11.0), (-39.0, -12.5), (-30.0, -14.0), (-17.0, -15.0), (10.0, -15.0), (36.0, -17.0), (56.0, -22.0), (70.0, -30.0))
WALL_SCREWS = (1, 3, 7, 8)
# 骨片を留めるラグスクリューの角度 (度) と深さ (mm)
WALL_LAGS = ((0.0, -11.5), (28.0, -11.5))
# 骨頭と軟骨に触れないように、軸が離れていなければならない骨頭中心からの距離 (mm)
JOINT = 27.5


class HipBone:
    """寛骨の面に置くプレートの位置と、骨の中を通るスクリューの先端を探す。"""

    def __init__(self, hip: trimesh.Trimesh, center: np.ndarray):
        self.hip, self.center = hip, center
        self.cloud, face = trimesh.sample.sample_surface(hip, 60000, seed=0)
        self.facing = hip.face_normals[face]

    def drill(self, p: np.ndarray, aims: list[np.ndarray], most: float, thin: float = 4.0) -> np.ndarray:
        """p から骨の中を、表面と関節から離れたまま、いちばん長く進める先端 (同じ長さなら aims の前のもの)。thin: 表面に近くてよい、はじめの長さ"""
        best, tip = -1.0, p
        for d in aims:
            d = d / np.linalg.norm(d)
            q = p + d * np.arange(4.0, most + 0.5, 1.0)[:, None]
            near = trimesh.proximity.signed_distance(self.hip, q) < np.where(np.arange(len(q)) + 4 < thin, 0.3, 2.0)
            near |= np.linalg.norm(q - self.center, axis=1) < JOINT
            n = int(np.argmax(near)) if near.any() else len(q)
            if n > best:
                best, tip = n, q[max(n - 1, 0)]
        return tip

    def seat(self, p: np.ndarray, d: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
        """幅 10 mm のプレートが骨に埋もれないように置く位置と、その面の向き"""
        near = (np.linalg.norm(self.cloud - p, axis=1) < 8) & (self.facing @ d > 0.2)
        n = self.facing[near].mean(axis=0)
        n /= np.linalg.norm(n)
        q = self.cloud[near] - p
        flat = np.linalg.norm(q - np.outer(q @ n, n), axis=1) < 6
        return p + n * max(0.0, float((q[flat] @ n).max())), n


def add_posterior_wall(lm, hip: trimesh.Trimesh, side: str) -> None:
    k = 1.0 if side == "L" else -1.0
    flip = np.array([k, 1, 1])
    c = np.asarray(lm.get(f"femoral_head_center_{side}"))
    b = f"hip_{side}"
    o, r, s = OPENING * flip, BEHIND * flip, ABOVE * flip

    def surface(deg: float, depth: float) -> tuple[np.ndarray, np.ndarray]:
        t = np.radians(deg)
        d = np.cos(t) * r + np.sin(t) * s
        # 関節面から外へ出て、はじめの外側の面 (その先の別の部分は拾わない)
        at = np.sort((hip.ray.intersects_location([c + o * depth], [d])[0] - c - o * depth) @ d)
        at = at[at > 21]
        return c + o * depth + d * at[0 if len(at) % 2 else 1], d

    bone = HipBone(hip, c)
    grid = sorted(((x, y) for x in np.arange(-0.9, 0.91, 0.3) for y in np.arange(-0.9, 0.91, 0.3)), key=lambda q: np.hypot(*q))
    for i, (deg, depth) in enumerate(WALL_PLATE, 1):
        p, d = surface(deg, depth)
        p, n = bone.seat(p, d)
        lm.add(f"wall_plate{i}_{side}", b, f"Posterior wall plate, point {i}", f"後壁プレートの位置 {i}", p, nx=n[0], ny=n[1], nz=n[2])
        if i in WALL_SCREWS:
            u, w = o, np.cross(n, o)
            lm.add(f"wall_plate{i}_tip_{side}", b, f"Posterior wall plate, screw {i} tip", f"後壁プレートのスクリュー {i} の先端", bone.drill(p, [-n + u * x + w * y for x, y in grid], 38))
    for i, (deg, depth) in enumerate(WALL_LAGS, 1):
        p, d = surface(deg, depth)
        w = np.cross(d, o)
        aims = [-o + d * x + w * y for x in np.arange(-0.6, 0.31, 0.1) for y in np.arange(-0.4, 0.41, 0.1)]
        lm.add(f"wall_lag{i}_{side}", b, f"Posterior wall lag screw {i}, entry", f"後壁のラグスクリュー {i} の刺入点", p)
        lm.add(f"wall_lag{i}_tip_{side}", b, f"Posterior wall lag screw {i}, tip", f"後壁のラグスクリュー {i} の先端", bone.drill(p, aims, 38, 14))
