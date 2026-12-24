"""示指の屈筋腱 (深指屈筋腱 FDP・浅指屈筋腱 FDS) の通り道と、輪状滑車。

位置は骨ごとの座標 (長軸に沿った割合 t、橈側 x mm、掌側の骨の面からの高さ mm)。滑車の長さは示指の平均 (A1 9.7、A2 15.7、A3 3.3、A4 7.3 mm。
PMC11161822)。A5 は示指の半分ほどにしかなく、描かない。腱の太さ、骨からの高さ、手首と手のひらでの通り道、滑車の幅と高さは推定。
"""

from __future__ import annotations

import numpy as np
import trimesh

FDP = ((0, 0.86, 3.6, 0), (1, 0.10, 2.4, 0), (1, 0.32, 2.6, 0), (1, 0.55, 2.7, 0), (1, 0.74, 2.6, 0), (1, 0.92, 2.6, 0), (2, 0.24, 2.4, 0), (2, 0.5, 2.5, 0), (2, 0.9, 2.2, 0), (3, 0.16, 1.6, 0), (3, 0.36, 0.8, 0))
FDS = ((0, 0.86, 6.4, 0), (1, 0.10, 5.2, 0), (1, 0.28, 5.2, 0), (1, 0.40, 4.6, 0))  # 分かれるまで
SLIP = ((1, 0.28, 5.2, 0.7), (1, 0.41, 4.5, 1.3), (1, 0.56, 3.0, 3.0), (1, 0.74, 1.8, 3.7), (1, 0.92, 1.4, 3.8), (2, 0.24, 1.0, 3.2), (2, 0.46, 0.4, 2.0))  # 分かれた後 (橈側)
PULLEYS = {"A1": 9.7, "A2": 15.7, "A3": 3.3, "A4": 7.3}


def index_chain(meshes: dict[str, trimesh.Trimesh], side: str, finger: int = 2) -> list[tuple]:
    """中手骨と指 (既定は示指) の指骨 3 つの (メッシュ, 重心, 指先の向き, 橈側, 掌側, 近位の端, 長さ)"""
    k = 1.0 if side == "L" else -1.0
    parts = sorted(meshes[f"finger{finger}_{side}"].split(only_watertight=False), key=lambda p: -p.area)[:3]  # 指骨 3 つ
    frames = []
    for m in [meshes[f"metacarpal{finger}_{side}"], *sorted(parts, key=lambda p: -p.vertices[:, 1].mean())]:
        v = m.vertices
        c = v.mean(0)
        d = np.linalg.svd(v - c, full_matrices=False)[2][0]
        d = d * np.sign(-d[1])  # 指先の向き
        rad = np.array([k, 0, 0]) - d * (d[0] * k)
        rad /= np.linalg.norm(rad)
        vol = np.cross(d, rad)
        vol *= np.sign(vol[2])
        y = (v - c) @ d
        frames.append((m, c, d, rad, vol, y.min(), np.ptp(y)))
    return frames


def on_phalanx(frame: tuple, t: float, h: float, x: float = 0.0, volar: bool = True) -> np.ndarray:
    """長軸に沿った割合 t の、掌側 (volar でなければ背側) の骨の面から h mm、橈側へ x mm の点"""
    m, c, d, rad, vol, y0, size = frame
    face = vol if volar else -vol
    o = c + d * (y0 + t * size)
    w = (m.section(d, o).vertices - c) @ rad
    o = o + rad * (w.min() + w.max()) / 2
    top = max(((q - o) @ face).max() for q in (m.ray.intersects_location([o + rad * s + face * 40], [-face])[0] for s in (-2, 0, 2)) if len(q))
    return o + rad * x + face * (top + h)


def add_flexor(lm, meshes: dict[str, trimesh.Trimesh], side: str, finger: int = 2) -> None:
    """finger=4 で薬指 (ID の頭に ring_ が付く。比率と滑車の長さは示指の値を使う。推定)"""
    frames = index_chain(meshes, side, finger)
    names = [f"metacarpal{finger}_{side}"] + [f"finger{finger}_{side}"] * 3
    pre, en_f, ja_f = ("", "index", "示指") if finger == 2 else ("ring_", "ring finger", "薬指")

    def at(b: int, t: float, h: float, x: float = 0.0) -> np.ndarray:
        return on_phalanx(frames[b], t, h, x)

    def front(b: str) -> np.ndarray:
        """手根骨の掌側の面のまん中"""
        v = meshes[f"{b}_{side}"].vertices
        return np.r_[v.mean(0)[:2], v[:, 2].max()]

    def add(key: str, i: int, bone: str, p, en: str, ja: str, w: float, h: float) -> None:
        lm.add(f"{pre}{key}{i}_{side}", bone, f"{en}, point {i}", f"{ja} {i}", p, w=w, h=h)

    palm = {}
    for key, table, lift in (("fdp", FDP, 3.5), ("fds", FDS, 6.5)):
        first = at(*table[0][:3])
        path = [front("lunate") + [0, 8, lift], front("capitate") + [0, 0, lift + 1]]
        path.append(path[-1] * 0.5 + first * 0.5 + [0, 0, 1.5])
        palm[key] = path
        path = path + [at(*q) for q in table]
        owner = [f"lunate_{side}", f"capitate_{side}", names[0]] + [names[q[0]] for q in table]
        en, ja = (f"Flexor digitorum profundus tendon, {en_f}", f"{ja_f}の深指屈筋腱") if key == "fdp" else (f"Flexor digitorum superficialis tendon, {en_f}", f"{ja_f}の浅指屈筋腱")
        for i, (p, o) in enumerate(zip(path, owner), 1):
            last = i > len(path) - 2 and key == "fdp"
            add(key, i, o, p, en, ja, 2.6 if last else 2.0, 0.8 if last else 1.35 if key == "fdp" else 1.1)
    for key, sign, en, ja in (("fds_radial", 1, "radial slip", "橈側"), ("fds_ulnar", -1, "ulnar slip", "尺側")):
        for i, (b, t, h, x) in enumerate(SLIP, 1):
            add(key, i, names[b], at(b, t, h, x * sign), f"Flexor digitorum superficialis tendon, {en_f}, {en}", f"{ja_f}の浅指屈筋腱の{ja}の束", 1.1, 0.75)

    # 滑車: 両端の骨の面の点と、幅の半分・高さ。関節をまたぐ A1 と A3 は、両側の骨の点をつなぐ
    size = [f[6] for f in frames]
    a2 = 0.15
    spans = {
        "A1": ((0, 0.93 - 5.0 / size[0]), (1, 0.09), 5.6, 8.6),
        "A2": ((1, a2), (1, a2 + PULLEYS["A2"] / size[1]), 5.2, 7.4),
        "A3": ((1, 0.90), (2, 0.18), 5.0, 6.0),
        "A4": ((2, 0.55 - PULLEYS["A4"] / 2 / size[2]), (2, 0.55 + PULLEYS["A4"] / 2 / size[2]), 4.2, 4.8),
    }
    for key, (a, b, w, h) in spans.items():
        p, q = at(a[0], a[1], 0), at(b[0], b[1], 0)
        mid, half = (p + q) / 2, (q - p) / np.linalg.norm(q - p) * PULLEYS[key] / 2
        vol = frames[a[0]][4] + frames[b[0]][4]
        vol = vol - half * (vol @ half) / (half @ half)
        for name, x in (("a", mid - half), ("b", mid + half), ("top", mid + vol / np.linalg.norm(vol) * h)):
            lm.add(f"{pre}flexor_{key}_{name}_{side}", names[b[0]], f"Flexor pulley {key}, {en_f}, {name}", f"{ja_f}の{key}滑車 ({name})", x, w=w, h=h)
    if finger == 4:
        # 裂離した深指屈筋腱を付け直すアンカー: 付着部から、近位の背側へ斜めに入れる (位置・長さは推定)
        _, _, d, _, vol, _, _ = frames[3]
        p = at(3, 0.27, 0)
        lm.add(f"ring_fdp_anchor_{side}", names[3], "Suture anchor for the FDP, ring finger", "薬指の深指屈筋腱のアンカー", p)
        lm.add(f"ring_fdp_anchor_tip_{side}", names[3], "Suture anchor for the FDP, ring finger, tip", "薬指の深指屈筋腱のアンカーの先", p - (vol * 0.8 + d * 0.6) * 3.8)
