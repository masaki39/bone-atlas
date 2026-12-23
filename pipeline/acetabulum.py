"""寛骨臼の外側の縁と、寛骨臼周囲骨切り術のスクリューのランドマーク。"""

from __future__ import annotations

import numpy as np
import trimesh
from scipy.spatial import cKDTree

# スクリューの先端の候補 (骨頭中心から: 外側, 前。mm)。高さは関節の上の骨の中 (推定)
TIP_HEIGHT = 34.0
TIPS = [(float(l), float(a)) for l in range(-14, 13, 4) for a in range(-6, 23, 4)]
# 刺入点どうし・先端どうしの間隔 (mm)
APART = (11.0, 7.0)
DYSPLASIA = 20.0  # scenarios/hip.ts と同じ (度)


def bend(q: np.ndarray, deg: float) -> np.ndarray:
    """形成不全の変形。q は骨頭の中心からの (外側, 上, 前)。中心からの距離が変わらないので、-deg で元に戻る"""
    w = np.clip((72 - np.linalg.norm(q, axis=-1)) / 38, 0, 1)
    r = np.radians(deg) * w * w * (3 - 2 * w)
    c, s = np.cos(r), np.sin(r)
    return np.stack([q[..., 0] * c - q[..., 1] * s, q[..., 0] * s + q[..., 1] * c, q[..., 2]], -1)


def add_acetabulum(lm, hip: trimesh.Trimesh, side: str) -> None:
    b = f"hip_{side}"
    k = 1.0 if side == "L" else -1.0  # 外側が +
    c = np.asarray(lm.get(f"femoral_head_center_{side}"))

    def ray(o, d):
        return hip.ray.intersects_location([o], [d])[0]

    # 骨頭中心を通る前額面で、関節面 (骨頭中心から 31 mm まで) がいちばん外側で終わる所
    edge = None
    for deg in range(0, 61):
        t = np.radians(deg)
        hits = ray(c, np.array([k * np.sin(t), np.cos(t), 0]))
        if len(hits):
            d = np.linalg.norm(hits - c, axis=1)
            if d.min() < 31:
                edge = hits[np.argmin(d)]
    lm.add(f"acetabular_edge_{side}", b, "Lateral edge of the acetabulum", "寛骨臼の外側縁", edge)

    # スクリューは、形成不全の形 (fracture.ts の acetabularDysplasia の turn と同じ) にした骨で決める
    hip = trimesh.Trimesh(bend((hip.vertices - c) * [k, 1, 1], DYSPLASIA) * [k, 1, 1] + c, hip.faces, process=False)

    # 腸骨稜の前方から骨片へ。骨の中をいちばん余裕をもって通る向きを探す
    np.random.seed(0)
    tree = cKDTree(trimesh.sample.sample_surface(hip, 60000, seed=0)[0])
    dirs = [np.array([k * l, 1.0, a]) for l in np.arange(-0.1, 1.01, 0.05) for a in np.arange(-0.4, 0.91, 0.05)]
    found = []
    for l, a in TIPS:
        tip = c + np.array([k * l, TIP_HEIGHT, a])
        for d in dirs:
            d = d / np.linalg.norm(d)
            hits = ray(tip, d)
            if len(hits) != 1:  # 途中で骨の外へ出るもの
                continue
            entry = hits[0]
            length = (entry - tip) @ d
            # 腸骨稜の前半分から入れる (腸骨の外側の面ではなく、上に骨がない所)
            if entry[1] < c[1] + 84 or entry[2] < c[2] or len(ray(entry + [0, 3.0, 0], np.array([0, 1.0, 0]))):
                continue
            path = tip + d * np.arange(0, length - 6, 3)[:, None]
            found.append((tree.query(path)[0].min(), entry, tip))
    found.sort(key=lambda x: -x[0])
    used: list = []
    for x in found:
        if all(np.linalg.norm(x[1] - y[1]) > APART[0] and np.linalg.norm(x[2] - y[2]) > APART[1] for y in used):
            used.append(x)
        if len(used) == 3:
            break
    assert len(used) == 3 and used[2][0] > 2, f"寛骨臼のスクリューの通り道が足りない {[round(x[0], 1) for x in used]}"
    # 描くときに形成不全の変形がもう一度かかるので、変形を戻した位置で書く
    rest = lambda p: bend((p - c) * [k, 1, 1], -DYSPLASIA) * [k, 1, 1] + c
    for i, (clear, entry, tip) in enumerate(used, 1):
        entry, tip = rest(entry), rest(tip)
        meta = {"clearance": round(float(clear), 1)}
        lm.add(f"pao_screw{i}_entry_{side}", b, f"Periacetabular osteotomy screw {i} entry", f"寛骨臼周囲骨切り術のスクリュー {i} の刺入点", entry, **meta)
        lm.add(f"pao_screw{i}_tip_{side}", b, f"Periacetabular osteotomy screw {i} tip", f"寛骨臼周囲骨切り術のスクリュー {i} の先端", tip)
