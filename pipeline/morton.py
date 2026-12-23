"""モートン病: 第3・4 中足骨頭のあいだを通る底側の趾神経と、その上 (背側) に張る深横中足靱帯。

神経は靱帯の足底側を通り、骨頭を過ぎた所で 2 本に分かれる。通り道・太さ・靱帯の大きさはすべて推定。
"""

from __future__ import annotations

import numpy as np
import trimesh


def add_morton(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    def head(ray: int) -> tuple[np.ndarray, float]:
        v = meshes[f"metatarsal{ray}_{side}"].vertices
        top = v[v[:, 2] > v[:, 2].max() - 12]
        return (top.min(0) + top.max(0)) / 2, top[:, 1].min()

    b = f"metatarsal3_{side}"
    heads = {r: head(r) for r in range(1, 6)}
    mid = (heads[3][0] + heads[4][0]) / 2
    low = min(heads[3][1], heads[4][1])
    along = (heads[3][0] + heads[4][0]) / 2 - sum((lambda v: (v[v[:, 2] < v[:, 2].min() + 12].mean(0)))(meshes[f"metatarsal{r}_{side}"].vertices) for r in (3, 4)) / 2
    along[1] = 0
    along /= np.linalg.norm(along)
    across = heads[4][0] - heads[3][0]
    across[1] = 0
    across /= np.linalg.norm(across)
    add = lambda key, en, ja, p, **meta: lm.add(f"{key}_{side}", b, en, ja, np.asarray(p, float), **meta)
    base = np.array([mid[0], low + 2.6, mid[2]])
    # 神経の幹。骨頭のあいだを通り、少し先で分かれる
    for i, (d, up) in enumerate(((-52, 9), (-38, 6.5), (-24, 3.6), (-12, 1.2), (-3, 0.2), (6, 0), (12, 0.2)), 1):
        add(f"morton_nerve{i}", f"Common plantar digital nerve, point {i}", f"総底側趾神経 {i}", base + along * d + np.array([0, up, 0]), w=1.0, h=0.9)
    fork = base + along * 12 + np.array([0, 0.2, 0])
    # 枝は、第3趾の外側と第4趾の内側に沿う
    for name, ray, s in (("a", 3, 1), ("b", 4, -1)):
        toe = meshes[f"toe{ray}_{side}"]
        pts = [fork]
        for d in (9, 17, 26):
            v = toe.section(along, fork + along * d).vertices
            v = v[np.abs((v - v.mean(0)) @ across) < 12]
            edge = v[np.argmax((v @ across) * s)]
            pts.append(np.array([0, v[:, 1].min() + 2.0, 0]) + (edge + across * (s * 1.2)) * np.array([1, 0, 1]))
        pts.insert(1, pts[0] * 0.55 + pts[1] * 0.45)
        for i, p in enumerate(pts, 1):
            add(f"morton_branch_{name}{i}", f"Proper digital nerve {name}, point {i}", f"固有底側趾神経 {name} {i}", p, w=0.7, h=0.6)
    # 深横中足靱帯: 隣り合う骨頭の、足底側の縁どうしを結ぶ
    for ray in range(1, 5):
        p, q = heads[ray], heads[ray + 1]
        for name, (c, y) in (("a", p), ("b", q)):
            add(f"transverse_metatarsal{ray}_{name}", f"Deep transverse metatarsal ligament {ray}, {name}", f"深横中足靱帯 {ray} {name}", [c[0], y + 6.0, c[2] - 1])
