"""肩甲骨のランドマーク (関節窩・肩峰の下面) と、反転型人工肩関節の球の位置。

関節窩は、上腕骨頭を向いた面 (骨頭の中心から骨頭の半径より少し外) として拾う。
"""

from __future__ import annotations

import numpy as np
import trimesh

from femur import _exit

GLENOSPHERE = 18.0  # 球の半径。packages/core/src/fracture.ts の RSA と同じ (推定)
OVERHANG = 3.5  # 球が関節窩の下縁より下に出る量 (推定)
# 烏口突起移行術 (推定)。関節窩の座標 (外向き・上・前 mm) で、切る面・回す中心・回転 (l, u, a 度)・動き。packages/core/src/fracture.ts の GRAFT と同じ
LATARJET = (((0.577, -0.084, 0.813), 11.9), (5.7, 15.9, 27.9), (72, -35.4, -14), (-12.2, -19.9, -23.4))
SCREW = (8.0, 15.0, 30.0)  # ベースプレートのスクリュー: 中心からの距離、開く角度 (度)、最大の長さ (推定)


def add_scapula(lm, mesh: trimesh.Trimesh, side: str) -> None:
    k = 1.0 if side == "L" else -1.0
    b = f"scapula_{side}"
    c = lm.get(f"humeral_head_center_{side}")
    r = float(np.linalg.norm(lm.get(f"humeral_head_apex_{side}") - c))

    def add(i: str, en: str, ja: str, p) -> None:
        lm.add(f"{i}_{side}", b, en, ja, p)

    t = mesh.triangles_center - c
    d = np.linalg.norm(t, axis=1)
    facing = -(t / d[:, None] * mesh.face_normals).sum(1)
    on = (d < r * 1.5) & (facing > 0.8) & (t[:, 0] * k < -5) & (t[:, 1] < 14)
    q, a = t[on], mesh.area_faces[on]
    n = (mesh.face_normals[on] * a[:, None]).sum(0)
    n /= np.linalg.norm(n)
    u = np.array([0, 1.0, 0]) - n * n[1]
    u /= np.linalg.norm(u)
    g = (q * a[:, None]).sum(0) / a.sum()
    sup, inf = q[(q @ u).argmax()], q[(q @ u).argmin()]
    add("glenoid_center", "Center of glenoid", "関節窩の中央", c + g)
    add("glenoid_superior", "Superior rim of glenoid", "関節窩の上縁", c + sup)
    add("glenoid_inferior", "Inferior rim of glenoid", "関節窩の下縁", c + inf)
    # 肩峰の下面で、骨頭にいちばん近い点
    v = mesh.vertices - c
    dv = np.linalg.norm(v, axis=1)
    ok = (v[:, 1] > r * 0.7) & (np.hypot(v[:, 0], v[:, 2]) < 25) & (-(v / dv[:, None] * mesh.vertex_normals).sum(1) > 0.5)
    add("acromion_inferior", "Underside of acromion (closest to the humeral head)", "肩峰の下面 (骨頭にいちばん近い点)", c + v[ok][dv[ok].argmin()])
    add("shoulder_center", "Center of rotation of the shoulder (native)", "肩関節の回転中心 (もとの骨頭の中心)", c)

    # 反転型人工肩関節: 球の中心は関節窩の面の上。下縁より下に張り出す高さに置く
    base = c + g + u * ((inf @ u) + GLENOSPHERE - OVERHANG - g @ u)
    add("glenosphere_center", "Center of glenosphere", "グレノスフィアの中心", base)
    add("glenosphere_peg_tip", "Tip of the baseplate peg", "ベースプレートの中央の支柱の先端", base - n * 15)
    off, deg, longest = SCREW
    for name, en, ja, s in (("superior", "superior", "上", 1), ("inferior", "inferior", "下", -1)):
        o = base + u * off * s
        w = -n * np.cos(np.radians(deg)) + u * s * np.sin(np.radians(deg))
        e = _exit(mesh, o - n * 3, w)
        add(f"baseplate_screw_{name}", f"Baseplate screw, {en}", f"ベースプレートのスクリュー ({ja})", o)
        add(f"baseplate_screw_{name}_tip", f"Baseplate screw tip, {en}", f"ベースプレートのスクリューの先端 ({ja})", o + w * min(longest, float((e - o) @ w)))
    add_latarjet(add, mesh, c + g, np.c_[n, u, np.cross(n, u) * k])


def add_latarjet(add, mesh: trimesh.Trimesh, g: np.ndarray, axes: np.ndarray) -> None:
    """移した烏口突起の前面から、関節窩の面とほぼ平行に、うしろの皮質まで通す 2 本のスクリュー"""
    (normal, k), pivot, (rl, ru, ra), shift = LATARJET
    q = (mesh.vertices - g) @ axes
    on = (q @ np.array(normal) > k) & (q[:, 2] > 10) & (q[:, 1] > 5)
    x, y, z = (q - pivot).T
    rl, ru, ra = np.radians((rl, ru, ra))
    x, z = x * np.cos(ru) + z * np.sin(ru), z * np.cos(ru) - x * np.sin(ru)
    x, y = x * np.cos(ra) - y * np.sin(ra), x * np.sin(ra) + y * np.cos(ra)
    y, z = y * np.cos(rl) - z * np.sin(rl), y * np.sin(rl) + z * np.cos(rl)
    moved = np.c_[x, y, z] + pivot + shift
    graft = trimesh.Trimesh(moved @ axes.T + g, mesh.faces[on[mesh.faces].all(1)], process=False)
    # 先端ほど内側へ 10 度向けて、関節面から離す
    d = axes @ np.array([-np.sin(np.radians(10)), 0, -np.cos(np.radians(10))])
    for i, h in enumerate((-1.0, -10.0), 1):
        o = g + axes @ np.array([-8.5, h, 11.0])
        far = o - d * 40
        front = far + d * float(((graft.ray.intersects_location([far], [d])[0] - far) @ d).min() + 1.5)  # 頭を骨に少し沈める
        inside = g + axes @ np.array([-10.0, h, 2.0])
        inside = o + d * ((inside - o) @ d)
        add(f"latarjet_screw{i}", f"Latarjet screw {i}, head", f"烏口突起移行術のスクリュー {i} の頭", front)
        add(f"latarjet_screw{i}_tip", f"Latarjet screw {i}, tip", f"烏口突起移行術のスクリュー {i} の先端", _exit(mesh, inside, d) + d)


def add_coracoclavicular(lm, clavicle: trimesh.Trimesh, scapula: trimesh.Trimesh, side: str) -> None:
    """烏口鎖骨間の固定の孔: 鎖骨の外側端から 25 mm 内側で、真下の烏口突起までがいちばん近い所を縦に通す"""
    k = 1.0 if side == "L" else -1.0
    x = k * (float((clavicle.vertices[:, 0] * k).max()) - 25.0)
    v = clavicle.vertices
    z0 = float(v[np.abs(v[:, 0] - x) < 4][:, 2].mean())

    def ys(mesh: trimesh.Trimesh, z: float) -> list[float]:
        h = mesh.ray.intersects_location([[x, mesh.bounds[1][1] + 10, z]], [[0, -1.0, 0]])[0]
        # 面の境目を通ると同じ交点が 2 つ返るので、まとめる
        return sorted({round(float(p[1]), 2) for p in np.reshape(h, (-1, 3))}, reverse=True)

    best = None
    for z in np.arange(z0 - 12.0, z0 + 9.0, 1.0):
        a, b = ys(clavicle, z), ys(scapula, z)
        # 縁をかすめる所は除く (どちらの骨も 6 mm 以上の厚さ)
        if len(a) < 2 or len(b) < 2 or a[0] - a[-1] < 6 or b[0] - b[1] < 6:
            continue
        if best is None or a[-1] - b[0] < best[0]:
            best = (a[-1] - b[0], z, a[0], a[-1], b[0], b[1])
    assert best, f"coracoclavicular tunnel {side}: x={x:.1f} {[(z, ys(clavicle, z), ys(scapula, z)) for z in (z0,)]}"
    _, z, *y = best
    for i, bone, en, ja, h in (
        ("cc_clavicle_top", "clavicle", "Coracoclavicular tunnel, top of clavicle", "烏口鎖骨間の孔 (鎖骨の上面)", y[0]),
        ("cc_clavicle_under", "clavicle", "Coracoclavicular tunnel, underside of clavicle", "烏口鎖骨間の孔 (鎖骨の下面)", y[1]),
        ("cc_coracoid_top", "scapula", "Coracoclavicular tunnel, top of coracoid base", "烏口鎖骨間の孔 (烏口突起の上面)", y[2]),
        ("cc_coracoid_under", "scapula", "Coracoclavicular tunnel, underside of coracoid base", "烏口鎖骨間の孔 (烏口突起の下面)", y[3]),
    ):
        lm.add(f"{i}_{side}", f"{bone}_{side}", en, ja, np.array([x, h, z]))
