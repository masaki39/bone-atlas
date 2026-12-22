"""上腕骨遠位部骨折の 2 枚のプレートとスクリューの位置 (内側の柱の内側面と、外側の柱の後面)。

位置は内外の上顆の中点から (外側・上・前 mm) で書く。どれもこのモデルの骨に合わせた推定。
"""

from __future__ import annotations

import numpy as np
import trimesh

from femur import _exit

# 骨の中の点。ここから内側 (後ろ) へ出た面をプレートが通る
MEDIAL = ((-15, 2, 3), (-13, 9, 1), (-10, 17, 0), (-6, 26, -3), (-5, 41, -3), (-5, 55, -3), (-5, 69, -2))
LATERAL = ((20, -3, -4), (19, 6, -6), (18, 16, -8), (12, 28, -8), (4, 45, -6), (-1, 62, -5), (-4, 79, -4), (-6, 96, -4))
MEDIAL_SHAFT = (5, 6, 7)
LATERAL_SHAFT = (5, 6, 7, 8)
# 関節の高さのスクリュー (刺入側の点, 向き, 長さ。長さ 0 は反対の皮質の手前まで)
#   1: 滑車を左右に貫いて内外の骨片を合わせる  2: 内側のプレートから外側の柱へ  3・4: 外側のプレートから小頭へ
ARTICULAR = (((20, -7.5, 4.5), (1, 0, 0), 52.0), ((-15, 0.5, 4.5), (-1, 0, 0), 43.0), ((20, -3.5, -4), (0, 0, -1), 0.0), ((19, 6, -6), (0, 0, -1), 0.0))


def add_distal_humerus(lm, mesh: trimesh.Trimesh, side: str) -> None:
    k = np.array([1.0 if side == "L" else -1.0, 1, 1])
    b = f"humerus_{side}"
    mid = (lm.get(f"humeral_epicondyle_medial_{side}") + lm.get(f"humeral_epicondyle_lateral_{side}")) / 2
    world = lambda p: mid + np.array(p, float) * k

    def normal(p: np.ndarray, along: np.ndarray, across: np.ndarray) -> dict[str, float]:
        near = [p] + [p + d * s for d in (along, across) for s in (-4, 4)]
        _, _, tri = trimesh.proximity.closest_point(mesh, near)
        n = mesh.face_normals[tri].mean(0)
        n /= np.linalg.norm(n)
        return {f"n{c}": round(float(v), 3) for c, v in zip("xyz", n)}

    y, x, z = np.array([0, 1.0, 0]), np.array([1.0, 0, 0]), np.array([0, 0, 1.0])
    for name, en, ja, points, shaft, out, across in (
        ("medial", "Medial", "内側", MEDIAL, MEDIAL_SHAFT, -x * k, z),
        ("lateral", "Posterolateral", "後外側", LATERAL, LATERAL_SHAFT, -z, x),
    ):
        for i, q in enumerate(points, 1):
            p = _exit(mesh, world(q), out)
            lm.add(f"dh_{name}_plate{i}_{side}", b, f"{en} distal humeral plate, point {i}", f"上腕骨遠位の{ja}プレートの位置 {i}", p, **normal(p, y, across))
            if i in shaft:
                lm.add(f"dh_{name}_plate{i}_tip_{side}", b, f"{en} distal humeral plate, screw {i} tip", f"上腕骨遠位の{ja}プレートのスクリュー {i} の先端", _exit(mesh, world(q), -out))
    for i, (q, d, length) in enumerate(ARTICULAR, 1):
        d = np.array(d, float) * k
        entry = _exit(mesh, world(q), d)
        tip = entry - d * length if length else _exit(mesh, world(q), -d) + d * 4
        lm.add(f"dh_screw{i}_{side}", b, f"Distal humeral articular screw {i} entry", f"上腕骨遠位の関節部のスクリュー {i} の刺入点", entry)
        lm.add(f"dh_screw{i}_tip_{side}", b, f"Distal humeral articular screw {i} tip", f"上腕骨遠位の関節部のスクリュー {i} の先端", tip)
