"""変形性肘関節症の骨棘と遊離体の置き場所。

座標は肘 (fracture.ts の "elbow"。滑車切痕の底から外側・上・前 mm)。場所は、骨の面でその点にいちばん近い所。場所は推定。
"""

from __future__ import annotations

import numpy as np
import trimesh

# (外側, 上, 前)
SPURS = {
    "olecranon": ("ulna", (0.5, 12.5, 3.0), "Olecranon tip osteophyte", "肘頭の先の骨棘"),
    "coronoid": ("ulna", (1.0, -5.0, 22.0), "Coronoid tip osteophyte", "鉤状突起の先の骨棘"),
    "olecranon_fossa": ("humerus", (0.0, 22.0, 2.0), "Olecranon fossa osteophyte", "肘頭窩の骨棘"),
    "coronoid_fossa": ("humerus", (0.0, 20.0, 13.0), "Coronoid fossa osteophyte", "鉤突窩の骨棘"),
}
LOOSE = ((5.0, 16.0, 20.5), (-5.0, 11.0, 23.5), (11.0, 9.0, 23.0))  # 関節の前の空間の遊離体


def add_elbow_osteoarthritis(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    k = np.array([1.0 if side == "L" else -1.0, 1, 1])
    o = np.asarray(lm.get(f"trochlear_notch_{side}"), dtype=float)
    for name, (bone, at, en, ja) in SPURS.items():
        mesh = meshes[f"{bone}_{side}"]
        p, _, face = trimesh.proximity.closest_point(mesh, [o + np.array(at) * k])
        n = mesh.face_normals[face[0]]
        lm.add(f"elbow_spur_{name}_{side}", f"{bone}_{side}", en, ja, p[0], nx=n[0], ny=n[1], nz=n[2])
    for i, at in enumerate(LOOSE, 1):
        lm.add(f"elbow_loose_body{i}_{side}", f"humerus_{side}", f"Elbow loose body {i}", f"肘の遊離体 {i}", o + np.array(at) * k)
