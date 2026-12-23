"""踵舟状骨癒合: 踵骨の前方突起と舟状骨がいちばん近づく所を、骨の橋の両端にする。橋の太さは推定で、描画側で決める。"""

from __future__ import annotations

import numpy as np
import trimesh


def add_tarsal_coalition(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    calcaneus, navicular = meshes[f"calcaneus_{side}"], meshes[f"navicular_{side}"]
    p = trimesh.sample.sample_surface_even(calcaneus, 12000, seed=1)[0]
    q, d, _ = trimesh.proximity.closest_point(navicular, p)
    near = d < d.min() + 2
    lm.add(f"calcaneonavicular_a_{side}", f"calcaneus_{side}", "Calcaneonavicular gap, calcaneal side", "踵舟状骨間の踵骨側", p[near].mean(0))
    lm.add(f"calcaneonavicular_b_{side}", f"navicular_{side}", "Calcaneonavicular gap, navicular side", "踵舟状骨間の舟状骨側", q[near].mean(0))
