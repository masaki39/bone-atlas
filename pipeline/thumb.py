"""母指の中手指節関節 (MP 関節) の座標系と、尺側側副靱帯、修復のアンカー。

座標は関節の中心から (橈側 l, 近位 u, 掌側 a mm)。付着部の中心は文献の値 (PMC5344852 ほか) に合わせ、中手骨では関節面から 6 mm・背側の縁から 4 mm、
基節骨では関節面から 3.5 mm・掌側の縁から 3.5 mm。帯の幅 4〜5 mm は文献の範囲 (4〜8 mm)、アンカーの長さと向きは推定。
"""

from __future__ import annotations

import numpy as np
import trimesh

from mpfl import N, _taut

ORIGIN = (6.0, 4.0, 2.4)  # 関節面から近位へ、背側の縁から、幅の半分
INSERTION = (3.5, 3.5, 2.0)  # 関節面から遠位へ、掌側の縁から、幅の半分
ANCHOR = ((0.92, -0.38, 0.0), 8.0)  # 向き (l, u, a) と長さ


def add_thumb(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    k = 1.0 if side == "L" else -1.0
    mc, mc2 = meshes[f"metacarpal1_{side}"], meshes[f"metacarpal2_{side}"]
    finger = meshes[f"finger1_{side}"]
    pp = max(finger.split(only_watertight=False), key=lambda p: np.ptp(p.vertices, axis=0).sum())

    def axes(m: trimesh.Trimesh) -> np.ndarray:
        e = np.linalg.svd(m.vertices - m.vertices.mean(0), full_matrices=False)[2]
        e[0] *= np.sign(e[0][1])
        return e

    a1, a2 = axes(mc), axes(pp)
    up = a1[0] + a2[0]
    up /= np.linalg.norm(up)
    # 基節骨は橈尺の幅が広い。第2中手骨から離れる側が橈側
    rad = a2[1] - (a2[1] @ up) * up
    rad *= np.sign(rad @ (mc.vertices.mean(0) - mc2.vertices.mean(0))) / np.linalg.norm(rad)
    vol = np.cross(rad, up) * k
    head = mc.vertices[mc.vertices @ up < (mc.vertices @ up).min() + 8].mean(0)
    base = pp.vertices[pp.vertices @ up > (pp.vertices @ up).max() - 6].mean(0)
    mid = (head + base) / 2
    # 関節面の高さ: 骨頭の先と基節骨の底の中央
    level = ((mc.vertices @ up).min() + (pp.vertices @ up).max()) / 2
    c = mid + (level - mid @ up) * up
    frame = np.array([rad, up, vol])

    def at(l: float, u: float, a: float) -> np.ndarray:
        return c + np.array([l, u, a]) @ frame

    def ulnar(m: trimesh.Trimesh, u: float, a: float) -> np.ndarray:
        hit = m.ray.intersects_location([at(-40, u, a)], [rad])[0]
        return hit[np.argmin(hit @ rad)]

    def edges(m: trimesh.Trimesh, u: float) -> tuple[float, float]:
        q = (m.section(up, at(0, u, 0)).vertices - c) @ vol
        return q.min(), q.max()

    m1, f1 = f"metacarpal1_{side}", f"finger1_{side}"
    top = (mc.vertices @ up).min() - c @ up + ORIGIN[0]
    low = (pp.vertices @ up).max() - c @ up - INSERTION[0]
    da, va = edges(mc, top)[0] + ORIGIN[1], edges(pp, low)[1] - INSERTION[1]
    lm.add(f"thumb_mp_{side}", m1, "Metacarpophalangeal joint of the thumb", "母指の中手指節関節", c)
    lm.add(f"thumb_axis_{side}", m1, "Long axis of the thumb, proximal", "母指の長軸 (近位)", at(0, 40, 0))
    lm.add(f"thumb_radial_{side}", m1, "Radial side of the thumb joint", "母指の関節の橈側", at(10, 0, 0))
    both = trimesh.util.concatenate([mc, pp])
    for key, s, en, ja in (("upper", -1, "dorsal border", "背側縁"), ("lower", 1, "volar border", "掌側縁")):
        p, q = ulnar(mc, top, da + s * ORIGIN[2]), ulnar(pp, low, va + s * INSERTION[2])
        for i, x in enumerate(_taut(both, p, q, -rad), 1):
            lm.add(f"thumb_ucl_{key}{i}_{side}", f1 if i == N else m1, f"Ulnar collateral ligament of the thumb, {en} {i}", f"母指の尺側側副靱帯の{ja} {i}", x)
    e = ulnar(pp, low, va)
    d = np.array(ANCHOR[0]) @ frame / np.linalg.norm(ANCHOR[0])
    lm.add(f"thumb_ucl_anchor_{side}", f1, "Suture anchor, base of the proximal phalanx", "基節骨の底のアンカーの刺入点", e)
    lm.add(f"thumb_ucl_anchor_tip_{side}", f1, "Suture anchor, tip", "基節骨の底のアンカーの先端", e + d * ANCHOR[1])
