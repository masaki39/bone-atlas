"""棘上筋と肩甲下筋の通り道と、腱板修復術のアンカーの位置 (推定)。

座標は関節窩の向きで書く (l: 外側、u: 上、a: 前。原点は関節窩の中央)。
棘上筋の筋腹は棘上窩の底、腱は骨頭と大結節の面の上に置き、厚さの半分だけ浮かせる。
肩甲下筋は肩甲骨の前の面と骨頭の前を通って小結節に付く。付着部の高さは文献の 25〜40 mm (PMC6334875) の下のほうに合わせた。
"""

from __future__ import annotations

import numpy as np
import trimesh

from femur import _exit

# l、a、前後の半径、厚さの半分 (mm)。l < 5 は肩甲骨、それより外側は上腕骨の面に載せる
PATH = (
    (-84.0, -12.0, 5.0, 4.0),
    (-68.0, -12.0, 9.0, 7.5),
    (-50.0, -11.0, 11.0, 9.0),
    (-32.0, -7.0, 11.0, 8.5),
    (-15.0, -6.0, 9.5, 5.5),
    (0.0, -4.0, 8.5, 3.0),
    (12.0, -2.0, 8.0, 2.3),
    (22.0, 0.0, 8.0, 2.2),
    (31.0, 1.0, 8.0, 2.1),
    (40.0, 2.0, 7.5, 1.2),
)
# 肩甲下筋: l、u、上下の半径、厚さの半分 (mm)
SUBSCAPULARIS = (
    (-96.0, -32.0, 29.0, 3.0),
    (-74.0, -28.0, 33.0, 5.5),
    (-50.0, -22.0, 30.0, 7.0),
    (-30.0, -16.0, 24.0, 7.0),
    (-13.0, -10.0, 17.0, 5.5),
    (2.0, -5.0, 14.0, 3.5),
    (13.0, -4.0, 13.0, 2.5),
    (24.0, -4.0, 12.5, 2.2),
    (32.0, -4.0, 12.5, 2.0),
    (38.0, -4.0, 12.0, 1.2),
)
SUBSCAPULARIS_ANCHORS = ((35.0, 2.5), (35.0, -8.5))  # 小結節の 2 本 (l, u)
ROWS = (-3.5, 6.5)  # 前後 2 列のアンカーの a
ANCHOR = 14.0  # アンカーの長さ


def add_cuff(lm, scapula: trimesh.Trimesh, humerus: trimesh.Trimesh, side: str) -> None:
    k = 1.0 if side == "L" else -1.0
    c, ball, peg = (np.asarray(lm.get(f"{x}_{side}")) for x in ("glenoid_center", "glenosphere_center", "glenosphere_peg_tip"))
    n = (ball - peg) / np.linalg.norm(ball - peg)
    u = np.array([0, 1.0, 0]) - n * n[1]
    u /= np.linalg.norm(u)
    f = np.cross(n, u) * k
    sb, hb = f"scapula_{side}", f"humerus_{side}"

    def world(l: float, h: float, a: float) -> np.ndarray:
        return c + n * l + u * h + f * a

    def top(mesh: trimesh.Trimesh, l: float, a: float, start: float) -> float:
        """上から下ろした線が骨に当たる高さ"""
        o = world(l, start, a)
        hit, _, _ = mesh.ray.intersects_location([o], [-u])
        return start - float(((o - hit) @ u).min())

    line = []
    for i, (l, a, w, h) in enumerate(PATH, 1):
        # 棘上窩は幅のあるくぼみなので、筋の幅の中でいちばん高い底に合わせる
        at = [top(scapula if l < 5 else humerus, l, a + d, 45 if l < -5 else 26) for d in ((0,) if l > 5 else (-w * 0.4, 0, w * 0.4))]
        p = world(l, max(at) + h + 0.3, a)
        line.append(p)
        lm.add(f"supraspinatus{i}_{side}", sb, f"Supraspinatus, point {i}", f"棘上筋の通り道 {i}", p, w=w, h=h)

    head = np.asarray(lm.get(f"humeral_head_center_{side}")) - c
    hl, hu = float(head @ n), float(head @ u)
    for i, a in enumerate(ROWS, 1):
        medial = world(31.0, top(humerus, 31.0, a, 26), a)
        d = -(u * 0.9 + n * 0.44)
        edge_dir = (n * 0.8 + u * 0.6)
        edge = _exit(humerus, world(hl, hu, a), edge_dir) + edge_dir * 0.8
        lateral = _exit(humerus, world(hl, hu - 2, a), n)
        for name, en, ja, p, tip in (
            ("medial", "medial row", "内側列", medial, medial + d * ANCHOR),
            ("lateral", "lateral row", "外側列", lateral, lateral - n * ANCHOR),
        ):
            lm.add(f"cuff_{name}{i}_{side}", hb, f"Cuff anchor, {en} {i}", f"腱板のアンカー ({ja}) {i}", p)
            lm.add(f"cuff_{name}{i}_tip_{side}", hb, f"Cuff anchor tip, {en} {i}", f"腱板のアンカーの先端 ({ja}) {i}", tip)
        lm.add(f"cuff_edge{i}_{side}", hb, f"Suture over the greater tuberosity {i}", f"大結節の角を越える糸の位置 {i}", edge)

    def front(mesh: trimesh.Trimesh, l: float, h: float) -> float | None:
        """前から後ろへ進む線が骨に当たる位置 (a)"""
        hit = mesh.ray.intersects_location([world(l, h, 70)], [-f])[0]
        return float(((hit - c) @ f).max()) if len(hit) else None

    for i, (l, h, w, t) in enumerate(SUBSCAPULARIS, 1):
        # 筋の幅の中でいちばん前に出ている面に合わせる。関節窩の近くでは骨頭と肩甲骨の両方を避ける
        bones = [b for b, use in ((scapula, l < 5), (humerus, l > -5)) if use]
        at = [x for b in bones for d in (-0.6, -0.3, 0, 0.3, 0.6) if (x := front(b, l, h + d * w)) is not None]
        lm.add(f"subscapularis{i}_{side}", sb, f"Subscapularis, point {i}", f"肩甲下筋の通り道 {i}", world(l, h, max(at) + t + 0.3), w=w, h=t)
    into = -(f * 0.86 + n * 0.5)
    for i, (l, h) in enumerate(SUBSCAPULARIS_ANCHORS, 1):
        p = world(l, h, front(humerus, l, h))
        lm.add(f"subscapularis_anchor{i}_{side}", hb, f"Subscapularis anchor {i}", f"肩甲下筋腱のアンカー {i}", p)
        lm.add(f"subscapularis_anchor{i}_tip_{side}", hb, f"Subscapularis anchor tip {i}", f"肩甲下筋腱のアンカーの先端 {i}", p + into * ANCHOR)
