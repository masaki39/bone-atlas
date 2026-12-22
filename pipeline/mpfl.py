"""内側膝蓋大腿靱帯 (MPFL) の通り道と、再建の骨孔とアンカー。

大腿骨の付着部は、内転筋結節のすぐ遠位で内側上顆の近位後方 (PMC4570947, PMC7944812)。このモデルの内側上顆の点は
いちばん内側へ出た所で、解剖の上顆より高い。そのため、内側の面の後ろ上の角を内転筋結節とみなし、その前下に置く (推定)。
靱帯は、そこから膝蓋骨の内側の縁まで、大腿骨の面に沿って張った線にする。付着部の幅と膝蓋骨側の高さも推定。
"""

from __future__ import annotations

import numpy as np
import trimesh
from scipy.spatial import ConvexHull

N = 8
FEMUR = (-1.5, -6.0)  # 内側へいちばん出た点から (上, 前)
FEMUR_EDGE = (4.5, 1.5)  # 付着部の中央から上縁まで (上, 前)。下縁は反対側
PATELLA = (12.0, -4.0)  # 膝蓋骨の中心からの高さ (上縁, 下縁)
ANCHORS = (9.0, -1.0)
OFFSET = 1.0  # 骨の面から線までの距離
TUNNEL = 28.0


def _taut(bone: trimesh.Trimesh, a: np.ndarray, b: np.ndarray, out: np.ndarray) -> np.ndarray:
    """a から b へ、bone の外側 (out の側) をまわって張った線。"""
    e1 = (b - a) / np.linalg.norm(b - a)
    e2 = out - e1 * (out @ e1)
    e2 /= np.linalg.norm(e2)
    section = bone.section(np.cross(e1, e2), a)
    p = np.concatenate(section.discrete) - a
    q = np.c_[p @ e1, p @ e2 + OFFSET]
    length = np.linalg.norm(b - a)
    q = q[(q[:, 0] > 0.5) & (q[:, 0] < length - 0.5) & (q[:, 1] > 0)]
    q = np.vstack([[0, 0], [length, 0], q, [length / 2, -1]])
    hull = q[ConvexHull(q).vertices]
    top = hull[hull[:, 1] >= 0]
    top = top[np.argsort(top[:, 0])]
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(top, axis=0), axis=1))]
    at = np.linspace(0, s[-1], N)
    return a + np.outer(np.interp(at, s, top[:, 0]), e1) + np.outer(np.interp(at, s, top[:, 1]), e2)


def add_mpfl(lm, femur: trimesh.Trimesh, patella: trimesh.Trimesh, side: str) -> None:
    k = 1.0 if side == "L" else -1.0
    med = np.array([-k, 0, 0])
    epi = np.asarray(lm.get(f"medial_epicondyle_{side}"))
    center = np.asarray(lm.get(f"patella_center_{side}"))
    f, p = f"femur_{side}", f"patella_{side}"

    def on_femur(up: float, ant: float) -> np.ndarray:
        o = epi + np.array([-k * 30, up, ant])
        hit = femur.ray.intersects_location([o], [-med])[0]
        return hit[np.argmax(hit @ med)]

    def on_patella(up: float) -> np.ndarray:
        """その高さでいちばん内側の点"""
        s = np.concatenate(patella.section([0, 1, 0], center + [0, up, 0]).discrete)
        return s[np.argmax(s @ med)]

    out = np.array([-k, 0, 0.8])
    base = on_femur(*FEMUR)
    lines = {
        "upper": (on_femur(FEMUR[0] + FEMUR_EDGE[0], FEMUR[1] + FEMUR_EDGE[1]), on_patella(PATELLA[0])),
        "lower": (on_femur(FEMUR[0] - FEMUR_EDGE[0], FEMUR[1] - FEMUR_EDGE[1]), on_patella(PATELLA[1])),
        "graft1_": (base, on_patella(ANCHORS[0])),
        "graft2_": (base, on_patella(ANCHORS[1])),
    }
    names = {"upper": ("upper border", "上縁"), "lower": ("lower border", "下縁"), "graft1_": ("graft limb 1", "移植腱 1"), "graft2_": ("graft limb 2", "移植腱 2")}
    for key, (a, b) in lines.items():
        for i, q in enumerate(_taut(femur, a, b, out), 1):
            lm.add(f"mpfl_{key}{i}_{side}", p if i == N else f, f"Medial patellofemoral ligament, {names[key][0]} {i}", f"内側膝蓋大腿靱帯の{names[key][1]} {i}", q)
    d = np.array([k, 0.0, 0.4])  # 後ろの骨の縁から離すため前へ向ける
    d /= np.linalg.norm(d)
    lm.add(f"mpfl_tunnel_tip_{side}", f, "MPFL femoral tunnel, end", "内側膝蓋大腿靱帯の大腿骨の骨孔の底", base + d * TUNNEL)
    for i, up in enumerate(ANCHORS, 1):
        o = on_patella(up)
        # 前と後ろの面の間の中央へ向ける
        t = o + np.array([k * 15.0, 0, 0])
        z = patella.ray.intersects_location([[t[0], t[1], t[2] + 60]], [[0, 0, -1.0]])[0][:, 2]
        t[2] = (z.min() + z.max()) / 2
        lm.add(f"mpfl_anchor{i}_tip_{side}", p, f"MPFL patellar anchor {i}, tip", f"内側膝蓋大腿靱帯の膝蓋骨のアンカー {i} の先端", t)
