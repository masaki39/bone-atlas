"""十字靱帯 (前: ACL、後: PCL) の付着部と、再建術の骨孔。

付着部の中心は文献の割合で決める: 大腿骨は四分割法で深い側から 28.5%・顆間窩の屋根から 35.2%、
脛骨は関節面の前縁から 40%・内側縁から 48%。
後十字靱帯は、大腿骨が屋根の線の前の端から 45.3%・屋根から 22.5%、脛骨が前縁から 84.1%・内側縁から 50.6%
(PMC9627086 の平均)。骨孔の向きは、骨の余裕が大きいものを選ぶ (推定)。
"""

from __future__ import annotations

import numpy as np
import trimesh

from screws import Depth

DEEP, HIGH = 0.285, 0.352
TIBIA_AP, TIBIA_ML = 0.40, 0.48
PCL_DEEP, PCL_HIGH = 1 - 0.453, 0.225
PCL_TIBIA_AP, PCL_TIBIA_ML = 0.841, 0.506
RADIUS = 4.0  # 骨孔 (移植腱) の半径


def _hits(m: trimesh.Trimesh, p, d) -> np.ndarray:
    d = np.asarray(d, float)
    q = m.ray.intersects_location([p], [d])[0]
    return np.unique(((q - p) @ d).round(2)) if len(q) else np.array([])


def _tunnel(bone: Depth, mesh: trimesh.Trimesh, p: np.ndarray, aims: list[np.ndarray], longest: float = 60) -> tuple[np.ndarray, float]:
    """関節側の点 p から骨の中を通って外へ出る点。両端 6 mm を除いて、表面からいちばん遠い向き"""
    best, out = -1.0, p
    for d in aims:
        far = _hits(mesh, p + d * 3, d)
        if not len(far):
            continue
        n = 3 + far[0]
        if not 28 <= n <= longest:
            continue
        room = float(bone(p + d * np.linspace(6, n - 6, 30)[:, None]).min())
        if room > best:
            best, out = room, p + d * n
    return out, best


def _on_femur(femur: trimesh.Trimesh, c: np.ndarray, k: float, wall: float, along_: float, high_: float) -> np.ndarray:
    """顆間窩の壁 (wall: 外側 +1、内側 −1) の上の点。深い側からの割合と、屋根からの割合で決める"""
    # 顆間窩の屋根 (Blumensaat 線): 正中の矢状面で下から当たる高さ
    x = c[0] + 2 * k
    z = np.arange(-12, 8.1, 1.0)
    y = np.array([_hits(femur, np.array([x, c[1], c[2] + a]), [0, 1, 0])[0] for a in z])
    roof = (y < 38) & (y > y.min() + 1) & (z < z[y.argmin()])  # 後ろへ抜けた点と、滑車へ回る手前の丸みを除く
    slope, high = np.polyfit(z[roof], y[roof], 1)
    d = np.array([slope, 1.0]) / np.hypot(slope, 1)  # (上, 前)。浅い側 (前下) が +
    n = np.array([-d[1], d[0]])  # 屋根から顆の先へ
    if n[0] > 0:
        n = -n
    v = femur.vertices - c
    cond = v[(v[:, 0] * k * wall > 8) & (v[:, 1] < 60)][:, 1:]
    h = (cond - [high, 0]) @ n
    along = (cond - [high, 0]) @ d
    line = along[np.abs(h) < 2.0]
    deep, width, tall = line.min(), np.ptp(line), h.max()
    q = np.array([high, 0]) + d * (deep + along_ * width) + n * high_ * tall
    mid = np.array([c[0], c[1] + q[0], c[2] + q[1]])
    return mid + np.array([k * wall, 0, 0]) * _hits(femur, mid, [k * wall, 0, 0])[0]


def _on_tibia(tibia: trimesh.Trimesh, k: float, ap: float, ml: float) -> np.ndarray:
    """関節面の前縁と内側縁からの割合で決めた、脛骨の上の面の点"""
    t = tibia.vertices
    top = t[t[:, 1] > t[:, 1].max() - 24]
    lo, hi = top.min(0), top.max(0)
    med = lo[0] if k > 0 else hi[0]
    p = np.array([med + k * ml * (hi[0] - lo[0]), t[:, 1].max() + 5, hi[2] - ap * (hi[2] - lo[2])])
    p[1] -= _hits(tibia, p, [0, -1, 0])[0]
    return p


def add_acl(lm, femur: trimesh.Trimesh, tibia: trimesh.Trimesh, side: str) -> None:
    k = 1.0 if side == "L" else -1.0  # 外側が +
    c = np.asarray(lm.get(f"knee_center_{side}"))
    f = _on_femur(femur, c, k, 1, DEEP, HIGH)
    lm.add(f"acl_femur_{side}", f"femur_{side}", "ACL femoral footprint, centre", "前十字靱帯の大腿骨付着部の中心", f)

    p = _on_tibia(tibia, k, TIBIA_AP, TIBIA_ML)
    lm.add(f"acl_tibia_{side}", f"tibia_{side}", "ACL tibial footprint, centre", "前十字靱帯の脛骨付着部の中心", p)

    unit = lambda a: np.array(a, float) / np.linalg.norm(a)
    up = [unit([k, u, a]) for u in np.arange(0.7, 1.5, 0.1) for a in np.arange(-0.1, 0.8, 0.1)]
    down = [unit([-k * m, -1, a]) for m in np.arange(0.25, 0.75, 0.05) for a in np.arange(0.2, 0.75, 0.05)]
    for name, en, ja, mesh, bone, at, aims in (
        ("acl_femur_exit", "ACL femoral tunnel, outer opening", "大腿骨の骨孔の外側の口", femur, "femur", f, up),
        ("acl_tibia_entry", "ACL tibial tunnel, outer opening", "脛骨の骨孔の前内側の口", tibia, "tibia", p, down),
    ):
        out, room = _tunnel(Depth([mesh], at - 75, at + 75), mesh, at, aims)
        lm.add(f"{name}_{side}", f"{bone}_{side}", en, ja, out, clearance=round(room, 2))


def add_pcl(lm, femur: trimesh.Trimesh, tibia: trimesh.Trimesh, side: str) -> None:
    k = 1.0 if side == "L" else -1.0
    c = np.asarray(lm.get(f"knee_center_{side}"))
    f = _on_femur(femur, c, k, -1, PCL_DEEP, PCL_HIGH)
    p = _on_tibia(tibia, k, PCL_TIBIA_AP, PCL_TIBIA_ML)
    lm.add(f"pcl_femur_{side}", f"femur_{side}", "PCL femoral footprint, centre", "後十字靱帯の大腿骨付着部の中心", f)
    lm.add(f"pcl_tibia_{side}", f"tibia_{side}", "PCL tibial footprint, centre", "後十字靱帯の脛骨付着部の中心", p)
    unit = lambda a: np.array(a, float) / np.linalg.norm(a)
    up = [unit([-k, u, a]) for u in np.arange(0.2, 1.3, 0.1) for a in np.arange(-0.1, 0.8, 0.1)]
    down = [unit([-k * m, -1, a]) for m in np.arange(0.0, 0.5, 0.05) for a in np.arange(0.6, 1.3, 0.1)]
    for name, en, ja, mesh, bone, at, aims in (
        ("pcl_femur_exit", "PCL femoral tunnel, outer opening", "後十字靱帯の大腿骨の骨孔の内側の口", femur, "femur", f, up),
        ("pcl_tibia_entry", "PCL tibial tunnel, outer opening", "後十字靱帯の脛骨の骨孔の前の口", tibia, "tibia", p, down),
    ):
        out, room = _tunnel(Depth([mesh], at - 95, at + 95), mesh, at, aims, 90)
        lm.add(f"{name}_{side}", f"{bone}_{side}", en, ja, out, clearance=round(room, 2))
