"""リスフラン関節 (足根中足関節) の固定: 内側楔状骨から第2中足骨へのスクリュー、第2・3列の背側プレート、第4・5列の鋼線。

局所座標 (外側・上・前) は packages/core/src/fracture.ts の limbAxes の "heel" と同じ。位置と寸法は推定で、
スクリューの軌道は骨の中での余裕がいちばん大きいものを選ぶ。
"""

from __future__ import annotations

import numpy as np
import trimesh

from femur import _exit

# 背側プレート: 楔状骨の穴 2 つ・関節の上・中足骨の穴 2 つの前後の位置。3 以外がスクリュー
PLATE = (59.0, 67.0, 76.0, 85.0, 94.0)


def add_lisfranc(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    k = 1.0 if side == "L" else -1.0
    get = lambda i: lm.get(f"{i}_{side}")
    bone = lambda n: meshes[f"{n}_{side}"]
    o = get("calcaneal_facet")
    up = get("knee_center") - get("ankle_center")
    up /= np.linalg.norm(up)
    fwd = get("calcaneal_ant_process") - get("calcaneal_tuberosity")
    fwd -= up * (fwd @ up)
    fwd /= np.linalg.norm(fwd)
    lat = np.cross(up, fwd) * k

    def add(i: str, b: str, en: str, ja: str, p, **meta) -> None:
        lm.add(f"{i}_{side}", f"{b}_{side}", en, ja, p, **meta)

    def middle(b: str, a: float) -> np.ndarray:
        p = np.vstack(bone(b).section(plane_origin=o + fwd * a, plane_normal=fwd).discrete)
        q = p @ np.array([lat, up, fwd]).T
        return ((q.min(0) + q.max(0)) / 2) @ np.array([lat, up, fwd])

    # リスフランスクリュー: 内側楔状骨の内側面から、第2中足骨の基部の外側の皮質まで
    c1, mt2 = bone("cuneiform1"), bone("metatarsal2")

    def gap(m: trimesh.Trimesh, a: np.ndarray, b: np.ndarray) -> float:
        """骨の中を通る a〜b の軸から骨の面までの距離 (皮質を貫く両端の 4 mm は除く)"""
        d = (b - a) / np.linalg.norm(b - a) * 4
        return float(trimesh.proximity.closest_point(m, np.linspace(a + d, b - d, 9))[1].min())

    best = None
    for a1 in (60.0, 64.0, 68.0):
        for h in (-3.0, 0.0, 3.0):
            p = middle("cuneiform1", a1) + up * h
            for a2 in (76.0, 79.0, 82.0):
                q = middle("metatarsal2", a2)
                d = (q - p) / np.linalg.norm(q - p)
                entry, tip = _exit(c1, p, -d), _exit(mt2, q, d)
                clear = min(gap(c1, entry, _exit(c1, p, d)), gap(mt2, _exit(mt2, q, -d), tip))
                if best is None or clear > best[0]:
                    best = (clear, entry, tip)
    clear, entry, tip = best
    add("lisfranc_screw_entry", "cuneiform1", "Lisfranc screw entry", "リスフランスクリューの刺入点", entry, clearance=round(clear, 1))
    add("lisfranc_screw_tip", "metatarsal2", "Lisfranc screw tip", "リスフランスクリューの先端", tip)

    # まっすぐな板が、楔状骨と中足骨の背側の高い所に載る。向きは、通り道の骨の面の平均
    for r in (2, 3):
        ids = [f"cuneiform{r}" if i < 2 else f"metatarsal{r}" for i in range(len(PLATE))]
        c = [middle(b, a) for b, a in zip(ids, PLATE)]
        line = lambda a: c[0] + (c[-1] - c[0]) * (a - PLATE[0]) / (PLATE[-1] - PLATE[0])
        ax = (c[-1] - c[0]) / np.linalg.norm(c[-1] - c[0])
        n = np.zeros(3)
        for b, a in zip(ids, PLATE):
            m = bone(b)
            near = (np.linalg.norm(m.triangles_center - _exit(m, middle(b, a), up), axis=1) < 6) & (m.face_normals @ up > 0.5)
            n += (m.face_normals[near] * m.area_faces[near][:, None]).sum(0) / m.area_faces[near].sum()
        n -= ax * (n @ ax)
        n /= np.linalg.norm(n)
        wide = np.cross(n, ax)
        for i, (b, a) in enumerate(zip(ids, PLATE), 1):
            m = bone(b)
            o_ = line(a) + n * ((c[i - 1] - line(a)) @ n)
            hits = m.ray.intersects_location([o_ + wide * w + ax * t for w in (-3, -1.5, 0, 1.5, 3) for t in (-3, 0, 3)], np.tile(n, (15, 1)))[0]
            top = o_ + n * ((hits - o_) @ n).max()
            add(f"tmt{r}_plate{i}", b, f"Dorsal plate of ray {r}, point {i}", f"第{r}列の背側プレートの位置 {i}", top, **{f"n{x}": round(float(v), 3) for x, v in zip("xyz", n)})
            if i != 3:
                add(f"tmt{r}_plate{i}_tip", b, f"Dorsal plate of ray {r}, screw {i} tip", f"第{r}列の背側プレートのスクリュー {i} の先端", _exit(m, o_, -n) + n * 2)

    for r in (4, 5):
        # 基部の中央から立方骨へ向かう。第5列は足の外側から入れる
        base = middle(f"metatarsal{r}", 72.0 if r == 4 else 68.0) + up * (0 if r == 4 else 2)
        target = middle("cuboid", 52.0) - up * (0 if r == 4 else 4)
        d = (target - base) / np.linalg.norm(target - base)
        start = _exit(bone(f"metatarsal{r}"), base, -d)
        add(f"tmt{r}_wire_entry", f"metatarsal{r}", f"Kirschner wire of ray {r}, entry", f"第{r}列の鋼線の刺入点", start)
        add(f"tmt{r}_wire_tip", "cuboid", f"Kirschner wire of ray {r}, tip", f"第{r}列の鋼線の先端", target + d * 6)
