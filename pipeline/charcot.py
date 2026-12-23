"""シャルコー足の再建: 足の内側と外側の柱を縦に貫く 2 本のボルト (beaming)。

内側は第1中足骨頭 → 内側楔状骨 → 舟状骨 → 距骨、外側は第4中足骨の基部 → 立方骨 → 踵骨。
柱がまっすぐになるように、中足骨から先を足根中足関節で RAISE 度だけ背屈させた形で (このモデルの足は土踏まずが高い)、骨の中を通る直線を探す。
座標は packages/core/src/fracture.ts の "heel" (l: 外側, u: 上, a: 足の前)。RAISE と PIVOT は同じファイルの charcotFoot と同じ値にする。
ボルトの位置と太さは推定。
"""

from __future__ import annotations

import numpy as np
import trimesh
from scipy.optimize import differential_evolution

RAISE = 7.0
PIVOT = np.array([0.0, -14.0, 62.0])
CHAINS = {"medial": ("metatarsal1", "cuneiform1", "navicular", "talus"), "lateral": ("metatarsal4", "cuboid", "calcaneus")}
DEEP = {"medial": 30.0, "lateral": 26.0}  # 最後の骨に入る深さ


def _frame(lm, side: str) -> tuple[np.ndarray, np.ndarray]:
    get = lambda x: np.asarray(lm.get(f"{x}_{side}"))
    up = get("knee_center") - get("ankle_center")
    up /= np.linalg.norm(up)
    ant, facet, tub = (get(f"calcaneal_{x}") for x in ("ant_process", "facet", "tuberosity"))
    w = ant - tub
    fwd = w - up * (up @ w)
    fwd /= np.linalg.norm(fwd)
    left = np.cross(up, fwd) * (1.0 if side == "L" else -1.0)
    return facet, np.array([left, up, fwd])


def beam(bones: list[trimesh.Trimesh], deep: float) -> tuple[float, np.ndarray, np.ndarray]:
    """bones は遠位から近位の順。いちばん余裕のある直線の (余裕, 遠位端, 近位端)。余裕は、直線が骨に入っている区間のまん中半分で測る。"""
    near = [trimesh.proximity.ProximityQuery(b) for b in bones]
    z0, z1 = bones[-1].bounds[1][2] - deep, bones[0].bounds[1][2] - 6
    zs = np.linspace(z0, z1, 45)
    points = lambda x: np.array([x[0], x[1], z0]) + np.outer(zs - z0, [x[2], x[3], 1])

    def depth(x) -> float:
        pts, out = points(x), []
        for b, q in zip(bones, near):
            d = q.signed_distance(pts[(pts[:, 2] > b.bounds[0][2] - 5) & (pts[:, 2] < b.bounds[1][2] + 5)])
            inside = d[d > 0]
            n = len(inside)
            out.append(inside[n // 4 : n - n // 4].min() if n > 3 else d.max() - 3)
        return min(out)

    c = bones[-1].vertices.mean(0)
    x = differential_evolution(lambda x: -depth(x), [(c[0] - 15, c[0] + 15), (c[1] - 15, c[1] + 15), (-0.7, 0.5), (-0.6, 0.3)], maxiter=40, popsize=10, seed=1, tol=1e-3).x
    # 遠位の端は、中足骨から出る面のすぐ内側
    far = np.arange(bones[0].bounds[0][2], bones[0].bounds[1][2], 0.5)
    line = np.array([x[0], x[1], z0]) + np.outer(far - z0, [x[2], x[3], 1])
    end = far[near[0].signed_distance(line) > 0].max() - 1
    at = lambda z: np.array([x[0] + x[2] * (z - z0), x[1] + x[3] * (z - z0), z])
    return depth(x), at(end), at(z0)


def add_charcot(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    o, f = _frame(lm, side)
    r = trimesh.transformations.rotation_matrix(np.radians(-RAISE), [1, 0, 0])[:3, :3]
    for name, chain in CHAINS.items():
        bones = []
        for i, b in enumerate(chain):
            m = meshes[f"{b}_{side}"]
            v = (m.vertices - o) @ f.T
            if i == 0:
                v = (v - PIVOT) @ r.T + PIVOT
            bones.append(trimesh.Trimesh(v, m.faces if side == "L" else m.faces[:, ::-1]))
        d, head, tip = beam(bones, DEEP[name])
        # 動かない骨 (最後の骨) に付ける
        for key, p, en, ja in (("", head, "distal end", "遠位の端"), ("_tip", tip, "proximal end", "近位の端")):
            lm.add(f"charcot_{name}{key}_{side}", f"{chain[-1]}_{side}", f"{name.capitalize()} column beam, {en}", f"{'内側' if name == 'medial' else '外側'}柱のボルトの{ja}", o + p @ f, clearance=round(float(d), 2))
