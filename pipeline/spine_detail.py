"""椎骨の詳細ランドマーク (終板の左右端・脊柱管・椎弓根・スクリュー軌道) と椎間関節の回転中心。

build_atlas.py から、原点移動の前 (BodyParts3D を回転しただけの座標) に呼ばれる。
すべて教材用の近似で、術前計画に使える精度ではない。
"""

from __future__ import annotations

from typing import TYPE_CHECKING

import numpy as np
import trimesh
from shapely.geometry import LineString, Point, Polygon

from bones import VERTEBRA_IDS
from iliac import trajectories
from screws import solve

if TYPE_CHECKING:
    from build_atlas import Landmarks

SIDES = {"L": 1.0, "R": -1.0}  # +X = 患者の左


def _unit(v: np.ndarray) -> np.ndarray:
    return v / np.linalg.norm(v)


def _loops(mesh: trimesh.Trimesh, origin, normal, axes: tuple[int, int]) -> list[Polygon]:
    sec = mesh.section(plane_origin=origin, plane_normal=normal)
    if sec is None:
        return []
    out = []
    for seg in sec.discrete:
        if len(seg) >= 4:
            p = Polygon(seg[:, list(axes)])
            if p.is_valid and p.area > 10:
                out.append(p)
    return out


def _mid(lm: Landmarks, a: str, b: str) -> np.ndarray | None:
    pa, pb = lm.get(a), lm.get(b)
    if pa is None or pb is None:
        return None
    return (pa + pb) / 2


class Frame:
    """椎体の局所座標系。left (+X 側), up (頭側), ant (前方)。"""

    def __init__(self, origin: np.ndarray, up: np.ndarray, ant_hint: np.ndarray):
        self.origin = origin
        self.up = _unit(up)
        ant = ant_hint - (ant_hint @ self.up) * self.up
        self.ant = _unit(ant)
        self.left = np.cross(self.up, self.ant)


def _frame(lm: Landmarks, vid: str, center: np.ndarray) -> Frame:
    sup = _mid(lm, f"{vid}_sup_ant", f"{vid}_sup_post")
    inf = _mid(lm, f"{vid}_inf_ant", f"{vid}_inf_post")
    if sup is not None and inf is not None:
        up = sup - inf
        ant = (lm.get(f"{vid}_sup_ant") + lm.get(f"{vid}_inf_ant")) / 2 - (lm.get(f"{vid}_sup_post") + lm.get(f"{vid}_inf_post")) / 2
    elif inf is not None:
        up = center - inf
        ant = lm.get(f"{vid}_inf_ant") - lm.get(f"{vid}_inf_post")
    else:
        up, ant = np.array([0, 1.0, 0]), np.array([0, 0, 1.0])
    return Frame(center, up, ant)


def _hits(mesh: trimesh.Trimesh, origin: np.ndarray, direction: np.ndarray) -> np.ndarray:
    """origin から direction への光線と表面の交点までの距離 (昇順)。"""
    locs, _, _ = mesh.ray.intersects_location([origin], [direction])
    if len(locs) == 0:
        return np.array([])
    d = np.sort((locs - origin) @ direction)
    d = d[d > 0.05]
    # 近接した重複交点をまとめる
    if len(d) > 1:
        keep = np.r_[True, np.diff(d) > 0.3]
        d = d[keep]
    return d


# ---------------------------------------------------------------- 椎体


def body_and_coronal(lm: Landmarks, meshes: dict[str, trimesh.Trimesh]) -> None:
    for vid in VERTEBRA_IDS:
        mesh = meshes[vid]
        corners = [lm.get(f"{vid}_{k}") for k in ("sup_ant", "sup_post", "inf_ant", "inf_post")]
        corners = [c for c in corners if c is not None]
        if not corners:
            c = mesh.vertices.mean(0)
            lm.add(f"{vid}_body_center", vid, f"{vid} center", f"{vid}中心", c)
            continue
        center = np.mean(corners, axis=0)
        lm.add(f"{vid}_body_center", vid, f"{vid} vertebral body center", f"{vid}椎体中心", center)

        loops = _loops(mesh, [0, 0, center[2]], [0, 0, 1], (0, 1))  # (x, y)
        if not loops:
            continue
        pt = Point(center[0], center[1])
        inside = [p for p in loops if p.contains(pt)]
        body = inside[0] if inside else min(loops, key=lambda p: p.centroid.distance(pt))
        pts = np.asarray(body.exterior.coords)[:-1]
        rect = np.asarray(body.minimum_rotated_rectangle.exterior.coords)[:-1]
        rc = rect.mean(0)
        f = _frame(lm, vid, center)
        up2 = _unit(np.array([f.up[0], f.up[1]]))
        if vid == "C2":  # 上へ歯突起が続き、四角形では角を取れない。下縁のすぐ上での幅を使う
            y = _mid(lm, "C2_inf_ant", "C2_inf_post")[1] + 2
            x0, _, x1, _ = body.intersection(LineString([(-60, y), (60, y)])).bounds
            rect = np.array([[x0, y], [x1, y]])
            up2 = np.array([0, 1.0])
            rc = np.array([(x0 + x1) / 2, y + 1])
        for c in rect:
            d = c - rc
            pos = "sup" if d @ up2 > 0 else "inf"
            side = "L" if d[0] > 0 else "R"
            if vid == "C2" and pos == "sup":
                continue
            x, y = pts[np.argmin(np.linalg.norm(pts - c, axis=1))]
            lm.add(
                f"{vid}_{pos}_{side}",
                vid,
                f"{vid} {'superior' if pos == 'sup' else 'inferior'} endplate, {'left' if side == 'L' else 'right'}",
                f"{vid}{'上縁' if pos == 'sup' else '下縁'}{'左端' if side == 'L' else '右端'}",
                [x, y, center[2]],
            )


def sacral_endplate_width(lm: Landmarks) -> None:
    """S1 上終板の左右端: L5 下終板の幅を S1 終板中点に移す (仙骨翼と連続していて断面から取れないため)。"""
    mid = _mid(lm, "S1_sup_ant", "S1_sup_post")
    l, r = lm.get("L5_inf_L"), lm.get("L5_inf_R")
    if mid is None or l is None or r is None:
        return
    half = (l[0] - r[0]) / 2 * 1.05
    lm.add("S1_sup_L", "sacrum", "S1 superior endplate, left", "S1上縁左端", mid + [half, 0, 0])
    lm.add("S1_sup_R", "sacrum", "S1 superior endplate, right", "S1上縁右端", mid - [half, 0, 0])


# ---------------------------------------------------------------- 脊柱管


def canal(lm: Landmarks, meshes: dict[str, trimesh.Trimesh]) -> None:
    for vid in VERTEBRA_IDS:
        if vid == "C1":
            continue
        c = lm.get(f"{vid}_body_center")
        if c is None:
            continue
        loops = _loops(meshes[vid], [c[0], 0, 0], [1, 0, 0], (2, 1))  # (z, y)
        if len(loops) < 2:
            continue
        body = max(loops, key=lambda p: p.centroid.x)
        line = LineString([(c[2] - 80, c[1]), (c[2] + 80, c[1])])
        inter = body.exterior.intersection(line)
        zs = [g.x for g in getattr(inter, "geoms", [inter]) if hasattr(g, "x")]
        if not zs:
            continue
        ant = np.array([c[0], c[1], min(zs)])
        rest = np.vstack([np.asarray(p.exterior.coords) for p in loops if p is not body])
        rest = rest[np.abs(rest[:, 1] - c[1]) < 22]
        if len(rest) == 0:
            continue
        z, y = rest[np.argmax(rest[:, 0])]
        post = np.array([c[0], y, z])
        lm.add(f"{vid}_canal_ant", vid, f"{vid} spinal canal, anterior wall", f"{vid}脊柱管前壁", ant)
        lm.add(f"{vid}_canal_post", vid, f"{vid} spinal canal, posterior wall (lamina)", f"{vid}脊柱管後壁(椎弓)", post)


# ---------------------------------------------------------------- 椎弓根とスクリュー


# 下位腰椎のスクリューを内側へ傾ける角度: はじめの向きと上限 (度)。椎弓根の水平面での角度の報告 (L3 12–19°・L4 16–20°・L5 23–32°、
# PMC9121163) に合わせる。骨の余裕だけで選ぶと 40° 近くまで寝て、左右の先端が正中で交差するため。
# 頭尾側へは終板と平行から 3° まで (隣とロッドがそろうように。推定)
CONVERGENCE = {"L3": (15, 19), "L4": (18, 20), "L5": (25, 30)}


def pedicles(lm: Landmarks, meshes: dict[str, trimesh.Trimesh]) -> None:
    jobs: dict[str, tuple[tuple, dict]] = {}
    for vid in VERTEBRA_IDS:
        if vid == "C1":
            continue
        mesh = meshes[vid]
        ca, cp, bc = lm.get(f"{vid}_canal_ant"), lm.get(f"{vid}_canal_post"), lm.get(f"{vid}_body_center")
        if ca is None or cp is None or bc is None:
            continue
        f = _frame(lm, vid, bc)
        sup = _mid(lm, f"{vid}_sup_ant", f"{vid}_sup_post")
        inf = _mid(lm, f"{vid}_inf_ant", f"{vid}_inf_post")
        h = np.linalg.norm(sup - inf) if sup is not None and inf is not None else 15.0
        ap = max((ca - cp) @ f.ant, 8.0)
        c0 = (ca + cp) / 2 + f.ant * (0.3 * ap)
        entries: dict[str, np.ndarray] = {}
        tips: dict[str, np.ndarray] = {}
        for side, sgn in SIDES.items():
            d = f.left * sgn
            runs: list[list[tuple[float, np.ndarray, float]]] = [[]]
            for s in np.arange(-0.2 * h, 0.5 * h, 1.0):
                o = c0 + f.up * s
                hits = _hits(mesh, o, d)
                ok = len(hits) >= 2 and 1.5 < hits[0] < 18 and 2.5 < hits[1] - hits[0] < 45
                if ok:
                    # L5 などは椎弓根が横突起と連続するので、幅は 20 mm で頭打ちにする
                    w = min(hits[1] - hits[0], 20.0)
                    runs[-1].append((s, o + d * (hits[0] + w / 2), w))
                elif runs[-1]:
                    runs.append([])
            run = max(runs, key=len)
            if len(run) < 3:
                continue
            mid = run[len(run) // 2]
            center, width = mid[1], min(r[2] for r in run)
            lm.add(f"{vid}_pedicle_{side}", vid, f"{vid} pedicle center, {'left' if side == 'L' else 'right'}", f"{vid}椎弓根中心({'左' if side == 'L' else '右'})", center, width=width)

            # 椎弓根軸: 椎弓根中心から椎体前方 (正中寄り) へ
            body_w = np.linalg.norm(lm.get(f"{vid}_sup_L") - lm.get(f"{vid}_sup_R")) if lm.has(f"{vid}_sup_L") and lm.has(f"{vid}_sup_R") else 40.0
            depth = np.linalg.norm(lm.get(f"{vid}_inf_ant") - lm.get(f"{vid}_inf_post")) if lm.has(f"{vid}_inf_ant") else 30.0
            # 終板と平行 (椎弓根中心と同じ高さ) に、やや内側へ向ける
            aim = bc + f.up * ((center - bc) @ f.up) + f.ant * (0.25 * depth) + f.left * sgn * (0.08 * body_w)
            fwd = _unit(aim - center)
            if vid in CONVERGENCE:
                a = np.radians(CONVERGENCE[vid][0])
                fwd = _unit(f.ant * np.cos(a) - f.left * sgn * np.sin(a))
            back = _hits(mesh, center, -fwd)
            front = _hits(mesh, center, fwd)
            if len(back) == 0 or len(front) == 0:
                continue
            entry = center - fwd * back[0]
            # 椎弓根中心が横突孔にかかると手前で骨を出るので、そのときは狙った点を先端にする
            ant_cortex = center + fwd * max(front[0], np.linalg.norm(aim - center))
            entries[side], tips[side] = entry, entry + fwd * 0.8 * np.linalg.norm(ant_cortex - entry)
        radius = 1.75 if vid[0] == "C" else 3.25 if vid[0] == "L" or vid in ("T11", "T12") else 2.75
        if len(entries) == 2:
            jobs[vid] = (({s: [mesh] for s in SIDES}, entries, tips, radius), {"medial": ({s: -f.left * sgn for s, sgn in SIDES.items()}, f.ant, CONVERGENCE[vid][1], 3)} if vid in CONVERGENCE else {})
    for vid, found in solve(jobs).items():
        add_screws(lm, vid, {s: vid for s in SIDES}, "pedicle", "椎弓根", found)


def add_screws(lm: Landmarks, prefix: str, tip_bone: dict[str, str], en: str, ja: str, found: dict[str, tuple[np.ndarray, np.ndarray, float]], entry_bone: dict[str, str] | None = None) -> None:
    """刺入点と先端。clearance は軸から骨の表面までのいちばん短い距離 (mm)。"""
    stem = prefix if prefix == "S2AI" else f"{prefix}_screw"
    for side, (entry, tip, clear) in found.items():
        jside = "左" if side == "L" else "右"
        name = prefix if prefix[0] in "CTL" else ""
        lm.add(f"{stem}_entry_{side}", (entry_bone or tip_bone)[side], f"{name} {en} screw entry, {side}".strip(), f"{name}{ja}スクリュー刺入点({jside})", entry, clearance=clear)
        lm.add(f"{stem}_tip_{side}", tip_bone[side], f"{name} {en} screw tip, {side}".strip(), f"{name}{ja}スクリュー先端({jside})", tip)

def lateral_masses(lm: Landmarks, meshes: dict[str, trimesh.Trimesh]) -> None:
    """C3–C6 の外側塊 (Magerl 法の刺入点と先端)。"""
    for vid in ("C3", "C4", "C5", "C6"):
        v = meshes[vid].vertices
        bc, cp = lm.get(f"{vid}_body_center"), lm.get(f"{vid}_canal_post")
        if bc is None or cp is None:
            continue
        f = _frame(lm, vid, bc)
        rel = v - bc
        u, a, l = rel @ f.up, (v - cp) @ f.ant, rel @ f.left
        for side, sgn in SIDES.items():
            sel = (u > -9) & (u < 9) & (a > -14) & (a < 6) & (sgn * l > 11) & (sgn * l < 28)
            if sel.sum() < 3:
                continue
            cand = v[sel]
            # 外側塊の後面中央: 候補の中で最も後方の点群の重心
            ca = (cand - cp) @ f.ant
            back = cand[ca < np.percentile(ca, 25)]
            center = back.mean(0)
            entry = center - f.left * sgn * 1.0
            d = _unit(f.ant + f.left * sgn * np.tan(np.radians(25)) + f.up * np.tan(np.radians(40)))
            lm.add(f"{vid}_lateral_mass_{side}", vid, f"{vid} lateral mass screw entry (Magerl), {side}", f"{vid}外側塊スクリュー刺入点({'左' if side == 'L' else '右'})", entry)
            lm.add(f"{vid}_lms_tip_{side}", vid, f"{vid} lateral mass screw tip, {side}", f"{vid}外側塊スクリュー先端({'左' if side == 'L' else '右'})", entry + d * 14)
        # 片側しか見つからないときは、椎骨の正中面で鏡映して補う
        for side, other in (("L", "R"), ("R", "L")):
            if lm.has(f"{vid}_lateral_mass_{side}") or not lm.has(f"{vid}_lateral_mass_{other}"):
                continue
            for key, en, ja in (("lateral_mass", "lateral mass screw entry (Magerl)", "外側塊スクリュー刺入点"), ("lms_tip", "lateral mass screw tip", "外側塊スクリュー先端")):
                q = lm.get(f"{vid}_{key}_{other}")
                m = q - 2 * f.left * ((q - bc) @ f.left)
                lm.add(f"{vid}_{key}_{side}", vid, f"{vid} {en}, {side} (mirrored)", f"{vid}{ja}({'左' if side == 'L' else '右'})", m)


def _iliac_aim(hip: trimesh.Trimesh, lm: Landmarks, side: str) -> np.ndarray | None:
    """S2AI・腸骨スクリューの狙い: 下前腸骨棘の上、上前腸骨棘との間の前縁。下前腸骨棘そのもの (約 24 mm 下) へ向けると、寛骨臼に近づく"""
    asis, head = lm.get(f"ASIS_{side}"), lm.get(f"femoral_head_center_{side}")
    if asis is None or head is None:
        return None
    v = hip.vertices
    band = v[(v[:, 1] > head[1] + 22) & (v[:, 1] < asis[1] - 18)]
    return band[np.argmax(band[:, 2])]


def sacropelvic(lm: Landmarks, meshes: dict[str, trimesh.Trimesh]) -> None:
    sac = meshes["sacrum"]
    v = sac.vertices
    ant, post = lm.get("S1_sup_ant"), lm.get("S1_sup_post")
    mid = (ant + post) / 2
    along = _unit(ant - post)  # 終板に沿って前方
    normal = _unit(np.array([0, along[2], -along[1]]))  # 終板の法線 (上向き)
    if normal[1] < 0:
        normal = -normal
    s1: tuple[dict, dict] = ({}, {})
    s2ai: tuple[dict, dict] = ({}, {})
    aims = {s: _iliac_aim(meshes[f"hip_{s}"], lm, s) for s in SIDES}
    for side, sgn in SIDES.items():
        # S1 椎弓根スクリュー: 岬角の少し後下方へ、内側に 32° 傾けて刺入 (報告は 23–35°・長さ 37–51 mm)
        tip = ant - along * 8 - normal * 6.5 + np.array([sgn * 6.5, 0, 0])
        back = _unit(-along * np.cos(np.radians(32)) + np.array([sgn * np.sin(np.radians(32)), 0, 0]))
        hits = _hits(sac, tip, back)
        hits = hits[hits < 60]
        if len(hits):
            s1[0][side], s1[1][side] = tip + back * hits[-1], tip

        psis, aim = lm.get(f"PSIS_{side}"), aims[side]
        if psis is None or aim is None:
            continue
        # S2AI: S1 と S2 の後仙骨孔の間 (S1 終板の後縁から約 43 mm 下、正中から約 25 mm 外側の後面) から下前腸骨棘の上へ
        sel = (np.abs(v[:, 0] - mid[0] - sgn * 25) < 3) & (np.abs(v[:, 1] - (post[1] - 43)) < 5)
        if sel.sum():
            entry = v[sel][np.argmin(v[sel][:, 2])]
            s2ai[0][side], s2ai[1][side] = entry, entry + _unit(aim - entry) * 85
    hips = {s: f"hip_{s}" for s in SIDES}
    jobs: dict[str, tuple[tuple, dict]] = {}
    if len(s1[0]) == 2:
        # 内側へは 35° まで。骨の余裕だけで選ぶと 40° を超え、先端が正中を越えるため
        jobs["S1"] = (({s: [sac] for s in SIDES}, *s1, 3.5), {"reach": (4, 4), "share": 0.9, "length": 45, "medial": ({s: np.array([-sgn, 0, 0]) for s, sgn in SIDES.items()}, along, 35, 8)})
    if len(s2ai[0]) == 2:
        # gap: 仙腸関節のすきまを越える
        jobs["S2AI"] = (({s: [sac, meshes[hips[s]]] for s in SIDES}, *s2ai, 4.0), {"reach": (5, 14), "share": 0.95, "length": 85, "gap": 5})
    sacrum = {s: "sacrum" for s in SIDES}
    names = {"S1": (sacrum, "S1 pedicle", "S1", sacrum), "S2AI": (hips, "S2-alar-iliac", "S2AI", sacrum), "iliac": (hips, "Iliac", "腸骨", hips)}
    solved = solve(jobs)
    spines = {"PSIS": {s: lm.get(f"PSIS_{s}") for s in SIDES}, "aim": aims}
    if all(p is not None for ends in spines.values() for p in ends.values()):
        solved["iliac"] = trajectories(sac, {s: meshes[hips[s]] for s in SIDES}, spines["PSIS"], spines["aim"])
    for key, found in solved.items():
        tip_bone, en, ja, entry_bone = names[key]
        add_screws(lm, key, tip_bone, en, ja, found, entry_bone)


# ---------------------------------------------------------------- 椎間関節


def joints(lm: Landmarks, meshes: dict[str, trimesh.Trimesh]) -> list[dict]:
    out = []
    order = VERTEBRA_IDS + ["sacrum"]
    for i, upper in enumerate(VERTEBRA_IDS):
        lower = order[i + 1]
        lower_key = "S1" if lower == "sacrum" else lower
        pts = [lm.get(f"{upper}_inf_ant"), lm.get(f"{upper}_inf_post"), lm.get(f"{lower_key}_sup_ant"), lm.get(f"{lower_key}_sup_post")]
        if all(p is not None for p in pts):
            pivot = np.mean(pts, axis=0)
        else:  # C1/C2: 環軸関節
            c1 = meshes["C1"].vertices
            c2 = lm.get("C2_body_center")
            pivot = np.array([c2[0], c1[:, 1].min() + 4, c2[2]])
        out.append({"id": upper, "upper": upper, "lower": lower, "pivot": pivot.tolist()})
    return out


def add_details(lm: Landmarks, meshes: dict[str, trimesh.Trimesh]) -> list[dict]:
    body_and_coronal(lm, meshes)
    sacral_endplate_width(lm)
    canal(lm, meshes)
    pedicles(lm, meshes)
    lateral_masses(lm, meshes)
    sacropelvic(lm, meshes)
    return joints(lm, meshes)
