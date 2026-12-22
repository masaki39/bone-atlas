"""膝の後外側支持組織 (外側側副靱帯・膝窩筋腱・膝窩腓骨靱帯) の通り道と、再建の骨孔。

外側側副靱帯の付着部は、大腿骨が外側上顆の近位 1.4 mm・後方 3.1 mm、腓骨が茎状突起の先の 28.4 mm 下・骨頭の前縁の 8.2 mm 後ろ
(PMC8419800, PMC4852053)。膝窩筋腱の大腿骨の付着部は、そこから 18.5 mm (PMC4563052)。伸ばした膝で前下 45° に置いたのは推定。
膝窩筋腱の後ろの通り道、筋腹の形、骨孔の向きも推定。位置は膝の中心から (外側, 上, 前 mm)。
"""

from __future__ import annotations

import numpy as np
import trimesh

from mpfl import N, _taut

OFFSET = 2.6  # 骨の面から膝窩筋腱の軸まで
BELLY = ((-20, 0.68, 7, 3.5), (-34, 0.52, 11, 4.5), (-50, 0.40, 11, 4.5), (-66, 0.30, 6, 3))  # 脛骨のうしろの (高さ, 内側の縁から外側の縁までの割合, 半分の幅, 半分の厚み)
SOCKET = 25.0


def add_plc(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    k = np.array([1.0 if side == "L" else -1.0, 1, 1])
    c = np.asarray(lm.get(f"knee_center_{side}"))
    bones = {b: meshes[f"{b}_{side}"] for b in ("femur", "tibia", "fibula")}
    leg = trimesh.util.concatenate([bones["tibia"], bones["fibula"]])

    def cast(bone: str, target, d) -> np.ndarray:
        """target へ向けて d の向きに外から当てたとき、最初に当たる点 (骨の中心からの座標)"""
        d = np.array(d, float) / np.linalg.norm(d)
        hit = bones[bone].ray.intersects_location([c + (np.array(target, float) - d * 90) * k], [d * k])[0]
        hit = (hit - c) * k
        return hit[np.argmin(hit @ d)]

    def add(key: str, i: int, bone: str, p, en: str, ja: str, **meta) -> None:
        lm.add(f"{key}{i}_{side}", f"{bone}_{side}", f"{en} {i}", f"{ja} {i}", c + np.asarray(p) * k, **meta)

    epi = (np.asarray(lm.get(f"lateral_epicondyle_{side}")) - c) * k
    v = (bones["fibula"].vertices - c) * k
    tip = v[np.argmax(v[:, 1])]
    low = tip[1] - 28.4
    front = v[np.abs(v[:, 1] - low) < 3][:, 2].max()
    up, ant = epi[1] + 1.4, epi[2] - 3.1
    ends = {}
    for key, d, en, ja in (("upper", 2.5, "anterior border", "前縁"), ("lower", -2.5, "posterior border", "後縁"), ("graft", 0, "graft", "移植腱")):
        a = cast("femur", (0, up, ant + d), (-1, 0, 0))
        b = cast("fibula", (0, low, front - 8.2 + d), (-1, 0, 0))
        line = _taut(trimesh.util.concatenate(list(bones.values())), c + a * k, c + b * k, np.array([1.0, 0, 0]) * k)
        ends[key] = (a, b)
        for i, x in enumerate(line, 1):
            add(f"fcl_{key}", i, "fibula" if i == N else "femur", (x - c) * k, f"Fibular collateral ligament, {en}", f"外側側副靱帯の{ja}")

    # 膝窩筋腱: 外側側副靱帯の下をくぐり、脛骨の外側の後ろの角をまわって、脛骨のうしろへ下りる
    pop = cast("femur", (0, up - 13.1, ant + 13.1), (-1, 0, 0))
    out = np.array([1.0, 0, 0])
    tendon = [pop, cast("femur", (0, up - 19, ant + 3), out * -1) + out * OFFSET]
    corner = cast("tibia", (20, -4, -10), (-0.6, 0, 1))
    away = np.array([0.6, 0, -1]) / np.hypot(0.6, 1)
    tendon += [np.array([0, 0, 0]), corner + away * 4.0 + [0, 4, 0]]
    tendon[2] = (tendon[1] + tendon[3]) / 2 + np.array([3.5, 0, -3.5])
    back = []
    for y, t, _, h in BELLY:
        x = (bones["tibia"].section([0, 1, 0], c + [0, y, 0]).vertices[:, 0] - c[0]) * k[0]
        back.append(cast("tibia", (x.min() + (x.max() - x.min()) * t, y, 0), (0, 0, 1)) - [0, 0, h + 0.8])
    path = [(p, 3.0, 2.4) for p in tendon] + [(p, w, h) for p, (_, _, w, h) in zip(back, BELLY)]
    for i, (p, w, h) in enumerate(path, 1):
        add("popliteus", i, "femur" if i <= 2 else "tibia", p, "Popliteus tendon and muscle, point", "膝窩筋の腱と筋腹の通り道", w=w, h=h)

    # 骨孔: 腓骨は付着部から後内側の上へ抜ける。脛骨はその 1 cm 内側・1 cm 近位から前の外側へ
    styloid = cast("fibula", (tip[0] - 5, tip[1] - 10, 0), (0, 0, 1))
    behind = cast("tibia", (styloid[0] - 10, styloid[1] + 10, 0), (0, 0, 1))
    ahead = cast("tibia", (22, -20, 0), (0, 0, -1))
    d = np.array([-1.0, 0.25, np.tan(np.radians(35))])
    d /= np.linalg.norm(d)
    a, b = ends["graft"]
    for name, bone, p, ja in (
        ("fcl_socket", "femur", a, "外側側副靱帯の大腿骨の骨孔の入口"), ("fcl_socket_tip", "femur", a + d * SOCKET, "外側側副靱帯の大腿骨の骨孔の底"),
        ("popliteus_socket", "femur", pop, "膝窩筋腱の大腿骨の骨孔の入口"), ("popliteus_socket_tip", "femur", pop + d * SOCKET, "膝窩筋腱の大腿骨の骨孔の底"),
        ("plc_fibula_in", "fibula", b, "腓骨の骨孔の外側の口"), ("plc_fibula_out", "fibula", styloid, "腓骨の骨孔の後内側の口"),
        ("plc_tibia_back", "tibia", behind, "脛骨の骨孔のうしろの口"), ("plc_tibia_front", "tibia", ahead, "脛骨の骨孔の前の口"),
    ):
        lm.add(f"{name}_{side}", f"{bone}_{side}", f"Posterolateral corner reconstruction, {name.replace('_', ' ')}", f"後外側支持組織の再建: {ja}", c + p * k)
