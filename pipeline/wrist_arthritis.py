"""SNAC wrist (舟状骨偽関節に続く手根骨の崩れ) で傷む関節の位置と、四隅固定術のスクリュー。

座標は前腕の座標系 (橈側 l, 近位 u, 掌側 a mm。原点は橈骨の遠位端から 5 cm)。傷む範囲、スクリューの位置と向きは推定。
"""

from __future__ import annotations

import numpy as np
import trimesh

# 傷む関節: (描く骨, 向かい合う骨, 候補を選ぶ条件 (l, u, a) -> bool)。掌側から見えるよう、すき間の掌側の縁に置く
WEAR = {
    "styloid": ("radius", "scaphoid", lambda p: p[:, 0] > 4, "Radial styloid, worn joint surface", "橈骨茎状突起の傷んだ関節面"),
    "scaphocapitate": ("capitate", "scaphoid", lambda p: p[:, 1] < -56, "Scaphocapitate joint, worn surface", "舟状有頭骨関節の傷んだ関節面"),
    "capitolunate": ("capitate", "lunate", lambda p: p[:, 1] > -60, "Capitolunate joint, worn surface", "有頭月状骨関節の傷んだ関節面"),
}
# スクリュー: (入れる骨, 先端の骨, 入口の範囲 (l, u, a の下限と上限), 先端の範囲)
SCREWS = {
    "capitolunate": ("capitate", "lunate", ((-18, -73, -5), (-5, -62, 5)), ((-24, -54, 5), (-18, -49, 11))),
    "triquetrocapitate": ("triquetrum", "capitate", ((-37, -65, 1), (-29, -54, 13)), ((-15, -68, 3), (-8, -58, 10))),
}
OUTSIDE = ("trapezium", "trapezoid", "pisiform", "metacarpal2", "metacarpal3", "metacarpal4", "metacarpal5", "radius", "ulna")  # 外から入れるときに避ける骨
REACH = 12.0  # 入口の手前で、ほかの骨に当たらないことを確かめる長さ
INSET = 1.0  # 頭のないスクリューの端を骨に埋める深さ


def add_wrist_arthritis(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    k = 1.0 if side == "L" else -1.0
    prox, o, lat = (np.asarray(lm.get(f"radial_shaft_{x}_{side}")) for x in ("prox", "dist", "lateral"))
    up = (prox - o) / np.linalg.norm(prox - o)
    rad = (lat - o) - ((lat - o) @ up) * up
    rad /= np.linalg.norm(rad)
    frame = np.array([rad, up, np.cross(rad, up) * k])
    names = ("radius", "scaphoid", "lunate", "triquetrum", "capitate", "hamate")
    local = {n: trimesh.Trimesh((meshes[f"{n}_{side}"].vertices - o) @ frame.T, meshes[f"{n}_{side}"].faces if side == "L" else meshes[f"{n}_{side}"].faces[:, ::-1], process=False) for n in names}
    world = lambda p: o + np.asarray(p, float) @ frame

    for key, (bone, other, ok, en, ja) in WEAR.items():
        p, _ = trimesh.sample.sample_surface(local[bone], 6000, seed=1)
        p = p[ok(p)]
        d = trimesh.proximity.closest_point(local[other], p)[1]
        near = p[d < d.min() + 1.2]
        lm.add(f"wrist_wear_{key}_{side}", f"{bone}_{side}", en, ja, world(near[np.argmax(near[:, 2])]))

    around = {n: trimesh.proximity.ProximityQuery(trimesh.Trimesh((meshes[f"{n}_{side}"].vertices - o) @ frame.T, meshes[f"{n}_{side}"].faces if side == "L" else meshes[f"{n}_{side}"].faces[:, ::-1], process=False)) for n in OUTSIDE}
    query = {n: trimesh.proximity.ProximityQuery(local[n]) for n in names[2:]}
    fixed: list[tuple[np.ndarray, np.ndarray]] = []
    for key, (start, end, (a0, a1), (b0, b1)) in SCREWS.items():
        face, _ = trimesh.sample.sample_surface(local[start], 1500, seed=2)
        face = face[np.all((face > a0) & (face < a1), axis=1)][:60]
        grid = np.stack(np.meshgrid(*[np.linspace(x, y, 3) for x, y in zip(b0, b1)]), -1).reshape(-1, 3)
        pairs = np.array([(e, t) for e in face for t in grid])
        w = pairs[:, 1] - pairs[:, 0]
        w /= np.linalg.norm(w, axis=1)[:, None]
        # 入口の外側 (手前) に骨がなく、入ってすぐは入れる骨の中にあるものだけを残す
        out = pairs[:, 0] - np.linspace(1.5, REACH, 6)[:, None, None] * w
        hit = np.max([q.signed_distance(out.reshape(-1, 3)) for q in [*around.values(), *(q for n, q in query.items() if n != start)]], axis=0).reshape(6, -1).max(0)
        own = query[start].signed_distance(out.reshape(-1, 3)).reshape(6, -1).max(0)
        first = query[start].signed_distance((pairs[:, 0] + np.array([2.5, 5])[:, None, None] * w).reshape(-1, 3)).reshape(2, -1).min(0)
        ok = (hit < -1.7) & (own < 0) & (first > 0.8)
        pairs, w = pairs[ok], w[ok]
        entry = pairs[:, 0] + w * INSET
        s = np.linspace(0, 1, 16)[:, None, None]
        pts = entry + s * (pairs[:, 1] - entry)
        # どの骨の中にも入っていない所 (関節のすき間) は許し、入口と先端の側の骨からはみ出さないものを選ぶ
        depth = np.max([q.signed_distance(pts.reshape(-1, 3)) for q in query.values()], axis=0).reshape(16, -1)
        score = np.minimum(depth[3:], 3).mean(0) + np.minimum(depth[-3:].min(0), 3)
        for a, b in fixed:
            line = np.linspace(a, b, 30)
            gap = np.min(np.linalg.norm(pts[:, :, None] - line, axis=-1), axis=(0, 2))
            score[gap < 4] -= 10
        j = int(np.argmax(score))
        fixed.append((entry[j], pairs[j, 1]))
        lm.add(f"four_corner_{key}_entry_{side}", f"{start}_{side}", f"Four-corner fusion, {key} screw entry", f"四隅固定術のスクリュー ({'有頭骨から月状骨' if start == 'capitate' else '三角骨から有頭骨'}) の入口", world(entry[j]))
        lm.add(f"four_corner_{key}_tip_{side}", f"{end}_{side}", f"Four-corner fusion, {key} screw tip", f"四隅固定術のスクリュー ({'有頭骨から月状骨' if start == 'capitate' else '三角骨から有頭骨'}) の先端", world(pairs[j, 1]), clearance=round(float(depth[-3:, j].min()), 2))
