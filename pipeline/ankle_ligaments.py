"""足関節の外側靱帯 (前距腓靱帯 ATFL・踵腓靱帯 CFL) の縁の線と、修復術のアンカー。

付着部は足関節の中心から (外側・上・前 mm) で書いた点にいちばん近い骨の面 (踵骨は真横から当てた面)。文献の位置をこのモデルに当てた推定。
靱帯は、骨の面に沿って張った線 (mpfl._taut) にする。
"""

from __future__ import annotations

import numpy as np
import trimesh

from mpfl import N, _taut

# 靱帯ごとの上縁と下縁: (腓骨側, 相手側)
ATFL = (((22, -16, 8), (17, -14, 16.5)), ((24, -24, 6), (18, -21, 14)))
CFL = (((24, -29, 0), (34, -46, -14)), ((24, -33, -8), (34, -49, -21)))
ANCHOR = 14.0


def _room(bone: trimesh.Trimesh, p: np.ndarray, d: np.ndarray) -> float:
    """p から d の向きへ打ったアンカーのまわりの骨の厚さ (入り口の近くを除く)"""
    return float(trimesh.proximity.signed_distance(bone, p + d * np.linspace(5, ANCHOR, 5)[:, None]).min())


def add_ankle_ligaments(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    k = np.array([1.0 if side == "L" else -1.0, 1, 1])
    c = np.asarray(lm.get(f"ankle_center_{side}"))
    fibula = meshes[f"fibula_{side}"]

    def seat(bone: trimesh.Trimesh, q) -> np.ndarray:
        return trimesh.proximity.closest_point(bone, [c + np.array(q, float) * k])[0][0]

    def beside(bone: trimesh.Trimesh, q) -> np.ndarray:
        """外側から見える面の点"""
        hit = bone.ray.intersects_location([c + np.array([60.0, q[1], q[2]]) * k], [[-k[0], 0, 0]])[0]
        return hit[np.argmax(hit[:, 0] * k[0])]

    for key, other, edges, out, name, ja in (
        ("atfl", "talus", ATFL, (1, 0, 0.7), "Anterior talofibular ligament", "前距腓靱帯"),
        ("cfl", "calcaneus", CFL, (1, 0, 0), "Calcaneofibular ligament", "踵腓靱帯"),
    ):
        bone = meshes[f"{other}_{side}"]
        both = trimesh.util.concatenate([fibula, meshes[f"talus_{side}"], meshes[f"calcaneus_{side}"]])
        starts = []
        for edge, (p, q) in zip(("upper", "lower"), edges):
            a, b = seat(fibula, p), (beside(bone, q) if key == "cfl" else seat(bone, q))
            starts.append(a)
            label = ("upper border", "上縁") if edge == "upper" else ("lower border", "下縁")
            for i, x in enumerate(_taut(both, a, b, np.array(out, float) * k), 1):
                lm.add(f"{key}_{edge}{i}_{side}", f"{other if i == N else 'fibula'}_{side}", f"{name}, {label[0]} {i}", f"{ja}の{label[1]} {i}", x)
        entry = seat(fibula, (np.mean(starts, axis=0) - c) * k)
        d = max((np.array([x, y, z]) * k / np.linalg.norm([x, y, z]) for x in (-0.3, -0.15, 0, 0.15) for y in (0.5, 0.8) for z in (-0.9, -0.7, -0.5)), key=lambda q: _room(fibula, entry, q))
        lm.add(f"{key}_anchor_{side}", f"fibula_{side}", f"{name}, repair anchor", f"{ja}の修復のアンカー", entry)
        lm.add(f"{key}_anchor_tip_{side}", f"fibula_{side}", f"{name}, repair anchor tip", f"{ja}の修復のアンカーの先端", entry + d * ANCHOR)
