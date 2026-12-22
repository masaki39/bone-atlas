"""腸骨スクリューの軌道。

上後腸骨棘のうしろの縁ではなく、内側・尾側の、腸骨の内側の面から入れる。ヘッドは仙骨の後面に当たる深さまで
沈め、腸骨のうしろの縁より後ろへ出さない (報告は上後腸骨棘から 1.5 cm 尾側・1.0 cm 内側。PMC13046568)。
"""

from __future__ import annotations

from itertools import product

import numpy as np
import trimesh

from screws import Depth

CAUDAL = 12.0  # 上後腸骨棘から尾側へ (mm)。腸骨がまだ最も後ろに出ている高さで、ヘッドを仙骨まで沈められる所 (推定)
LENGTH = 85.0
RADIUS = 4.0
HEAD = (-1.0, 10.0)  # ヘッドの範囲 (刺入点から後ろへ mm)。packages/core/src/three/implants.ts の addScrew に合わせる
HEAD_RADIUS = 5.2
SKIP = 16.0  # 内側の面から斜めに入る間は、余裕に数えない (ヘッドを沈めるために骨を削る所。推定)


class _Side:
    def __init__(self, sacrum: trimesh.Trimesh, hip: trimesh.Trimesh, psis: np.ndarray, aiis: np.ndarray, k: float):
        lo, hi = np.minimum(psis, aiis) - 30, np.maximum(psis, aiis) + 30
        self.hip, self.psis, self.aiis, self.k = hip, psis, aiis, k
        self.bone, self.sacrum = Depth([hip], lo, hi), Depth([sacrum], lo, hi)
        self.entries: dict[tuple[float, float], np.ndarray | None] = {}

    def entry(self, down: float, deep: float) -> np.ndarray | None:
        """上後腸骨棘から down 尾側・deep 前方の、腸骨の内側の面。"""
        if (down, deep) not in self.entries:
            o = np.array([self.psis[0] - self.k * 45, self.psis[1] - down, self.psis[2] + deep])
            hits = self.hip.ray.intersects_location([o], [[self.k, 0, 0]])[0]
            self.entries[down, deep] = hits[np.argmin(np.abs(hits[:, 0] - o[0]))] if len(hits) else None
        return self.entries[down, deep]

    def score(self, move: tuple[float, ...]) -> tuple[float, float, np.ndarray, np.ndarray] | None:
        """(余裕, ヘッドの位置の悪さ, 刺入点, 先端)"""
        down, deep, out, up = move
        e = self.entry(down, deep) if down <= CAUDAL else None
        if e is None:
            return None
        d = self.aiis + [self.k * out, up, 0] - e
        d /= np.linalg.norm(d)
        clear = float(self.bone(e + d * np.arange(SKIP, LENGTH, 1.0)[:, None]).min())
        touch = -float(self.sacrum(e - d * np.arange(*HEAD, 1.0)[:, None]).max()) - HEAD_RADIUS  # ヘッドから仙骨までのすき間
        crest = self.hip.vertices[np.abs(self.hip.vertices[:, 1] - e[1]) < 6][:, 2].min()
        proud = crest + 1 - (e - d * HEAD[1])[2]  # うしろの縁より後ろへ出る量
        return clear, 0.5 * abs(touch - 0.3) + 3 * max(0.0, -touch) + max(0.0, proud), e, e + d * LENGTH


def trajectories(sacrum: trimesh.Trimesh, hips: dict[str, trimesh.Trimesh], psis: dict[str, np.ndarray], aiis: dict[str, np.ndarray]) -> dict[str, tuple[np.ndarray, np.ndarray, float]]:
    """左右で鏡映の (尾側への距離, 深さ, 先端のずれ) を選び、側ごとの (刺入点, 先端, 余裕) を返す。"""
    sides = {s: _Side(sacrum, hip, psis[s], aiis[s], 1.0 if s == "L" else -1.0) for s, hip in hips.items()}

    def value(move: tuple[float, ...]) -> float:
        found = [s.score(move) for s in sides.values()]
        if any(f is None for f in found):
            return -np.inf
        # 太さは左右の狭いほうで決まる
        return 2 * min(min(f[0] for f in found), RADIUS + 0.8) - max(f[1] for f in found) - 0.2 * abs(move[0] - CAUDAL)

    best = max(product(np.arange(CAUDAL - 6, CAUDAL + 1, 3.0), np.arange(8.0, 28.0, 3.0), np.arange(-20, 21, 5.0), np.arange(-16, 17, 4.0)), key=value)
    for step in (1.5, 0.75):
        best = max(product(*(b + np.array([-1, 0, 1]) * step * w for b, w in zip(best, (1, 1, 2, 2)))), key=value)
        best = max(product(*(b + np.array([-1, 0, 1]) * step * w for b, w in zip(best, (1, 1, 2, 2)))), key=value)
    out = {n: s.score(best) for n, s in sides.items()}
    return {n: (e, t, round(c, 2)) for n, (c, _, e, t) in out.items()}
