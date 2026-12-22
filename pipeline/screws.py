"""スクリューの軌道を、軸が骨の中にいちばん収まるように選び直す。

骨を格子で埋めて表面までの距離 (骨の中が +) を引けるようにし、はじめの軌道のまわりで
刺入側と先端側の点を動かして、軸の全長でいちばん薄い所の余裕が大きい軌道を選ぶ。
教材用の近似で、術前計画に使える精度ではない。
"""

from __future__ import annotations

import itertools
from concurrent.futures import ProcessPoolExecutor

import numpy as np
import trimesh
from scipy.ndimage import binary_closing, distance_transform_edt, map_coordinates

STEP = 0.6  # 格子の間隔 (mm)


class Depth:
    """メッシュの表面からの深さ (mm。中が +、外が −)。gap を渡すと、骨どうしのその幅までのすきま (関節) は骨とみなす。"""

    def __init__(self, meshes: list[trimesh.Trimesh], lo: np.ndarray, hi: np.ndarray, gap: float = 0):
        self.lo = lo
        n = np.ceil((hi - lo) / STEP).astype(int) + 1
        solid = np.zeros(n, bool)
        for mesh in meshes:
            solid |= self._fill(mesh, n)
        if gap:
            r = int(np.ceil(gap / 2 / STEP))
            ball = np.linalg.norm(np.mgrid[-r : r + 1, -r : r + 1, -r : r + 1], axis=0) <= r
            solid |= binary_closing(solid, ball)
        self.grid = (distance_transform_edt(solid) - distance_transform_edt(~solid)) * STEP

    def _fill(self, mesh: trimesh.Trimesh, n: np.ndarray) -> np.ndarray:
        # z 方向の各列で、表面を横切るたびに中と外が入れ替わる
        flip = np.zeros((n[0], n[1], n[2] + 1), int)
        tri = (mesh.triangles - self.lo) / STEP + [1.3e-4, 0.9e-4, 0]  # 格子点が辺に当たらないようにずらす
        for a, b, c in tri:
            x0, y0 = np.maximum(np.ceil(np.minimum(np.minimum(a, b), c)[:2]), 0).astype(int)
            x1, y1 = np.minimum(np.floor(np.maximum(np.maximum(a, b), c)[:2]), n[:2] - 1).astype(int)
            det = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
            if x1 < x0 or y1 < y0 or det == 0:
                continue
            x, y = np.mgrid[x0 : x1 + 1, y0 : y1 + 1]
            v = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / det
            w = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / det
            hit = (v >= 0) & (w >= 0) & (v + w <= 1)
            z = np.clip(np.ceil(a[2] + v * (b[2] - a[2]) + w * (c[2] - a[2])), 0, n[2]).astype(int)
            np.add.at(flip, (x[hit], y[hit], z[hit]), 1)
        return np.cumsum(flip, axis=2)[:, :, :-1] % 2 == 1

    def __call__(self, p: np.ndarray) -> np.ndarray:
        q = np.moveaxis((p - self.lo) / STEP, -1, 0)
        return map_coordinates(self.grid, q, order=1, mode="nearest")


def best_pair(
    meshes: dict[str, list[trimesh.Trimesh]],
    entry: dict[str, np.ndarray],
    tip: dict[str, np.ndarray],
    radius: float,
    reach: tuple[float, float] = (6, 8),
    share: float = 0.8,
    length: float | None = None,
    gap: float = 0,
    skip: float = 5,
    medial: tuple[dict[str, np.ndarray], np.ndarray, float, float] | None = None,
) -> dict[str, tuple[np.ndarray, np.ndarray, float]]:
    """左右で鏡映の軌道を選び、側ごとの (刺入点, 先端, 軸のまわりの余裕) を返す。

    reach: 刺入側と先端側の点を動かす範囲 (mm)。share: 前の皮質までの長さに対するスクリューの長さ。
    length: 長さの上限 (mm)。skip: 刺入部の浅い所は、もともと皮質を破って入るので余裕に数えない。
    medial: (側ごとの内側の向き, 前の向き, 内側へ傾けてよい角度の上限, 頭尾側へ傾けてよい角度の上限 (度))。
    """
    sides = {s: _Side(meshes[s], entry[s], tip[s], 1 if s == "L" else -1, max(reach), gap) for s in entry}
    limit = np.array([reach[0], reach[0], reach[1], reach[1]])
    best = np.zeros(4)
    for scale in (1.0, 0.35, 0.12):
        grid = [np.linspace(-r, r, 7) * scale for r in limit]
        # はじめの範囲の外へは出ない
        moves = np.clip(best + np.array(list(itertools.product(*grid))), -limit, limit)
        found = {s: side.score(moves, share, length, skip, (medial[0][s], *medial[1:]) if medial else None) for s, side in sides.items()}
        clear = np.min([f[0] for f in found.values()], 0)
        # 刺入点が元の後面から深く (浅く) 離れるとロッドがそろわないので、5 mm を超えた分を引く
        off = np.max([f[3] for f in found.values()], 0)
        cost = 0.03 * np.linalg.norm(moves, axis=1) + 0.2 * np.maximum(off - 5, 0)
        i = int(np.argmax(np.minimum(clear, radius + 0.7) - cost))
        best = moves[i]
    return {s: (e[i], t[i], float(c[i])) for s, (c, e, t, _) in found.items()}


def solve(jobs: dict[str, tuple[tuple, dict]]) -> dict[str, dict[str, tuple[np.ndarray, np.ndarray, float]]]:
    """best_pair(*args, **kwargs) を並列に解く。"""
    with ProcessPoolExecutor() as pool:
        found = {k: pool.submit(best_pair, *args, **kw) for k, (args, kw) in jobs.items()}
        return {k: f.result() for k, f in found.items()}


class _Side:
    def __init__(self, meshes: list[trimesh.Trimesh], entry: np.ndarray, tip: np.ndarray, sign: int, reach: float, gap: float):
        pts = np.array([entry, tip])
        self.depth = Depth(meshes, pts.min(0) - reach - 25, pts.max(0) + reach + 25, gap)
        self.span = np.linalg.norm(tip - entry)
        d = (tip - entry) / self.span
        # 外側と上 (左右で鏡映)
        self.up = np.array([0, 1, 0]) - d[1] * d
        self.up /= np.linalg.norm(self.up)
        self.out = np.cross(self.up, d) * sign
        self.arm = min(12, self.span * 0.3)  # 刺入側の点は、椎弓根に入る手前の深さで動かす
        self.near, self.tip = entry + d * self.arm, tip

    def score(self, moves: np.ndarray, share: float, length: float | None, skip: float, medial: tuple[np.ndarray, np.ndarray, float, float] | None = None):
        p = self.near + moves[:, :1] * self.out + moves[:, 1:2] * self.up
        q = self.tip + moves[:, 2:3] * self.out + moves[:, 3:4] * self.up
        d = (q - p) / np.linalg.norm(q - p, axis=1, keepdims=True)
        base = p - d * self.arm
        t = np.arange(-15, self.span * 1.35 + 5, 0.75)
        s = self.depth(base[:, None] + t[None, :, None] * d[:, None])
        inside = s > 0
        # near を通る骨の区間の入口と出口
        mid = int(np.argmin(abs(t - self.arm)))
        back, front = inside[:, : mid + 1][:, ::-1], inside[:, mid:]
        i0 = mid + 1 - np.where(back.all(1), mid + 1, np.argmin(back, 1))
        i1 = mid - 1 + np.where(front.all(1), front.shape[1], np.argmin(front, 1))
        t0, t1 = t[np.clip(i0, 0, len(t) - 1)], t[np.clip(i1, 0, len(t) - 1)]
        end = t0 + share * (t1 - t0)
        if length is not None:
            end = np.minimum(end, t0 + length)
        use = (t[None] >= (t0 + skip)[:, None]) & (t[None] <= end[:, None])
        clear = np.where(use, s, np.inf).min(1)
        # 椎弓根を外れたもの、短すぎるものは選ばない
        clear[~inside[:, mid] | (end - t0 < 0.8 * min(self.span, length or self.span))] = -np.inf
        if medial:
            inward, ant, limit, tilt = medial
            x, z = d @ inward, d @ ant
            out = np.sqrt(np.maximum(1 - x**2 - z**2, 0))
            clear[(np.degrees(np.arctan2(x, z)) > limit) | (np.degrees(np.arcsin(np.minimum(out, 1))) > tilt)] = -np.inf
        return clear, base + t0[:, None] * d, base + end[:, None] * d, abs(t0)
