"""膝蓋骨と肘頭の、引き寄せ締結法 (2 本のピンと 8 の字の鋼線) の位置。

ピンは骨の中の余裕がもっとも大きくなる向きを探す。鋼線は骨の表面に沿わせた点の列 (閉じた輪) で持つ。
骨折の面は packages/core/src/fracture.ts の patellaFracture / olecranonFracture に合わせる。寸法は推定。
"""

from __future__ import annotations

from itertools import product

import numpy as np
import trimesh

from femur import _exit

LIFT = 0.7  # 鋼線の中心を骨の面から浮かせる量 (半径 0.6 mm)
DIAGONAL = 8  # 斜めの 1 本に置く点の数
HOLE = 36.0  # 尺骨の鋼線を通す穴。滑車切痕の底から遠位へ (mm)


def _pins(bone: trimesh.Trimesh, starts: list[np.ndarray], dirs: list[np.ndarray], skip: float) -> tuple[float, np.ndarray, np.ndarray]:
    """平行な 2 本の候補から、両端の skip mm を除いた所の余裕が最大のものを選ぶ。戻り値は (余裕, 端, もう一方の端)。"""
    starts = [s for s in starts if trimesh.proximity.signed_distance(bone, np.array(s)).min() > 1.0]
    pairs = list(product(starts, dirs))
    o = np.array([p for pair, _ in pairs for p in pair])
    d = np.array([d for _, d in pairs for _ in range(2)])

    def leave(sign: float) -> np.ndarray:
        """線ごとに、骨の外へ最後に出る所までの距離。"""
        hits, ray, _ = bone.ray.intersects_location(o, d * sign)
        far = np.zeros(len(o))
        np.maximum.at(far, ray, ((hits - o[ray]) * d[ray] * sign).sum(1))
        return far

    back, fwd = leave(-1), leave(1)
    long = back + fwd > 2 * skip + 6
    lines = [np.arange(skip - b, f - skip, 1.5) if ok else np.zeros(1) for b, f, ok in zip(back, fwd, long)]
    depth = trimesh.proximity.signed_distance(bone, np.vstack([o[i] + d[i] * t[:, None] for i, t in enumerate(lines)]))
    clear = np.array([c.min() if ok else -np.inf for c, ok in zip(np.split(depth, np.cumsum([len(t) for t in lines])[:-1]), long)]).reshape(-1, 2).min(1)
    n = int(np.argmax(clear))
    a = slice(2 * n, 2 * n + 2)
    return float(clear[n]), o[a] - d[a] * back[a][:, None], o[a] + d[a] * fwd[a][:, None]


def _over(bone: trimesh.Trimesh, a: np.ndarray, b: np.ndarray, front: float) -> list[np.ndarray]:
    """a から b へ、骨の前 (front = +1) か後ろ (-1) の面に沿う点。端は含まない。"""
    out = []
    for t in np.arange(1, DIAGONAL + 1) / (DIAGONAL + 1):
        p = a + (b - a) * t
        hits = bone.ray.intersects_location([[p[0], p[1], p[2] + front * 60]], [[0, 0, -front]])[0]
        q = hits[np.argmax(front * hits[:, 2])] if len(hits) else p
        _, _, tri = trimesh.proximity.closest_point(bone, [q])
        out.append(q + bone.face_normals[tri[0]] * LIFT)
    return out


def add_tension(lm, patella: trimesh.Trimesh, ulna: trimesh.Trimesh, side: str) -> None:
    k = 1.0 if side == "L" else -1.0
    _patella(lm, patella, side, k)
    _olecranon(lm, ulna, side, k)


def _write(lm, prefix: str, bone: str, side: str, en: str, ja: str, clear: float, top, tip, band) -> None:
    for i, (a, b) in enumerate(zip(top, tip), 1):
        lm.add(f"{prefix}_pin{i}_{side}", bone, f"{en}, pin {i} entry", f"{ja}のピン {i} の刺入点", a, clearance=round(clear, 2))
        lm.add(f"{prefix}_pin{i}_tip_{side}", bone, f"{en}, pin {i} tip", f"{ja}のピン {i} の先端", b)
    for i, p in enumerate(band, 1):
        lm.add(f"{prefix}_band{i}_{side}", bone, f"{en}, wire point {i}", f"{ja}の鋼線の位置 {i}", p)


def _patella(lm, m: trimesh.Trimesh, side: str, k: float) -> None:
    c = m.bounds.mean(0)
    lm.add(f"patella_center_{side}", f"patella_{side}", "Center of the patella", "膝蓋骨の中心", c)
    starts = [[c + [-k * w, 0, z], c + [k * w, 0, z]] for w in (7.0, 8.5, 10.0) for z in np.arange(-6, 7, 1.0)]
    dirs = [np.array([0, -np.cos(t), np.sin(t)]) for t in np.radians(np.arange(-24, 25, 4.0))]
    clear, top, tip = _pins(m, starts, dirs, 5.0)
    d = (tip[0] - top[0]) / np.linalg.norm(tip[0] - top[0])
    side_ = np.array([k, 0, 0])
    # 鋼線はピンの端の外側に掛け、前面で交差させる (1 が内側、2 が外側)
    T = [top[0] - d - side_ * 1.4, top[1] - d + side_ * 1.4]
    B = [tip[0] + d - side_ * 1.4, tip[1] + d + side_ * 1.4]
    band = [T[0], *_over(m, T[0], B[1], 1), B[1], B[0], *_over(m, B[0], T[1], 1), T[1]]
    _write(lm, "patella", f"patella_{side}", side, "Patellar tension band", "膝蓋骨の締結", clear, top, tip, band)


def _olecranon(lm, m: trimesh.Trimesh, side: str, k: float) -> None:
    bone = f"ulna_{side}"
    v = m.vertices
    tip_ = v[np.argmax(v[:, 1])]
    lm.add(f"olecranon_tip_{side}", bone, "Tip of the olecranon", "肘頭の先端", tip_)
    # 滑車切痕の底: 肘頭の幅の中央の矢状断で、前を向いた面のうちいちばん奥 (後ろ)
    near = v[v[:, 1] > tip_[1] - 22]
    x = (near[:, 0].min() + near[:, 0].max()) / 2
    notch = max((_exit(m, np.array([x, tip_[1] - h, near[:, 2].min() + 4]), np.array([0, 0, 1.0])) for h in np.arange(6, 20, 1.0)), key=lambda p: -p[2])
    lm.add(f"trochlear_notch_{side}", bone, "Deepest point of the trochlear notch", "滑車切痕の底", notch)
    starts = [[np.array([x + dx - k * w, notch[1] - 4, notch[2] - z]), np.array([x + dx + k * w, notch[1] - 4, notch[2] - z])] for w in (3.0, 4.0) for dx in (-2.0, 0.0, 2.0) for z in np.arange(3, 13, 1.5)]
    dirs = [np.array([np.sin(s), -np.cos(t), np.sin(t)]) for t in np.radians(np.arange(4, 33, 4.0)) for s in np.radians(k * np.arange(-4, 13, 4.0))]
    clear, top, tip = _pins(m, starts, [d / np.linalg.norm(d) for d in dirs], 4.0)
    d = (tip[0] - top[0]) / np.linalg.norm(tip[0] - top[0])
    side_ = np.array([k, 0, 0])
    T = [top[0] - d - side_ * 1.4, top[1] - d + side_ * 1.4]
    # 遠位は、後ろの縁から 5 mm 前に横の穴をあけて通す
    y = notch[1] - HOLE
    ring = np.vstack(m.section(plane_origin=[0, y, 0], plane_normal=[0, 1, 0]).discrete)
    o = ring[np.argmin(ring[:, 2])] + [0, 0, 5.0]
    B = [_exit(m, o, -side_) - side_ * LIFT, _exit(m, o, side_) + side_ * LIFT]
    band = [T[0], *_over(m, T[0], B[1], -1), B[1], B[0], *_over(m, B[0], T[1], -1), T[1]]
    _write(lm, "olecranon", bone, side, "Olecranon tension band", "肘頭の締結", clear, top, tip, band)
