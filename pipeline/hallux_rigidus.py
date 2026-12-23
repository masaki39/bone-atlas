"""強剛母趾: MTP 関節固定術の背側プレート・引き寄せスクリュー。

座標は第1中足骨の骨頭の中心から (外側 l, 背側 u, 遠位 a mm)。packages/core/src/fracture.ts の座標系 "mtp1" と同じ。
骨を切る面と、固定した母趾の位置も fracture.ts の halluxRigidus と同じ値にする。プレートとスクリューの位置・向きは推定。
"""

from __future__ import annotations

import numpy as np
import trimesh

CENTER = np.array([0.5, 0, -1.0])  # 母趾が反る中心
HEAD_CUT = ((0, 0.982, 0.19), 5.5)  # 骨頭の背側 (約 1/4) を切る面
TOE_CUT = ((0, 0.986, -0.164), 7.0)  # 基節骨の背側の縁 (a が 18 mm まで)
FUSED = {"dorsiflexion": 6.0, "valgus": -5.0, "close": 2.5}
PLATE = (-21, -14.5, -7.5, 2.5, 10.5, 16, 21)  # 4 番目は関節の上で、スクリューを入れない
SHIFT = (0, 0, 0, 0.4, 1.4, 2.6, 3.6)  # プレートを外側へ寄せる量


def _turn(deg: float, axis: int) -> np.ndarray:
    return trimesh.transformations.rotation_matrix(np.radians(deg), np.eye(3)[axis])[:3, :3]


def add_hallux_rigidus(lm, mt1: trimesh.Trimesh, toe1: trimesh.Trimesh, side: str) -> None:
    k = 1.0 if side == "L" else -1.0
    base, o = (np.asarray(lm.get(f"metatarsal1_{x}_{side}")) for x in ("base", "head"))
    a = (o - base) / np.linalg.norm(o - base)
    left = np.array([1.0, 0, 0]) - a * a[0]
    left /= np.linalg.norm(left)
    frame = np.array([left * k, np.cross(a, left), a])
    world = lambda p: o + np.asarray(p, float) @ frame

    def local(m: trimesh.Trimesh) -> trimesh.Trimesh:
        v = (m.vertices - o) @ frame.T
        f = m.faces if k > 0 else m.faces[:, ::-1]
        out = trimesh.Trimesh(v, f, process=True)
        return out

    mt, toe = local(mt1), local(toe1)
    # 骨棘と関節面を取り、母趾を固定する位置へ動かした骨
    n, h = np.array(HEAD_CUT[0], float), HEAD_CUT[1]
    flat = lambda z: (h - n[2] * z) / n[1] if z > -16 else np.inf  # 切った面の高さ
    c, e = np.array(TOE_CUT[0]), TOE_CUT[1]
    lip = (toe.vertices[:, 2] < 18) & (toe.vertices @ c > e)
    toe.vertices[lip] -= np.outer(toe.vertices[lip] @ c - e, c)  # 切った面へ押し下げる (高さを測るだけなので、これで足りる)
    # fracture.ts と同じ順 (u, l, a の軸) に回す
    r = _turn(-FUSED["dorsiflexion"], 0) @ _turn(FUSED["valgus"], 1)
    toe.vertices = (toe.vertices - CENTER) @ r.T + CENTER - [0, 0, FUSED["close"]]
    highest = lambda m, x, z: max((q[1] for q in m.ray.intersects_location([[x, 60, z]], [[0, -1.0, 0]])[0]), default=-np.inf)
    top = []
    for x, z in zip(SHIFT, PLATE):
        # プレートの幅の中でいちばん高い所に乗せる
        ys = [max(min(highest(mt, x + w, z), flat(z)), highest(toe, x + w, z)) for w in (-2.5, 0, 2.5)]
        top.append([x, max(ys), z])
    top = np.array(top)
    normals = []
    for i in range(len(top)):
        t = top[min(i + 1, len(top) - 1)] - top[max(i - 1, 0)]
        m = np.cross(t, [1.0, 0, 0])
        normals.append(m / np.linalg.norm(m))
    lines = []
    b = f"metatarsal1_{side}"
    for i, (p, m) in enumerate(zip(top, normals), 1):
        w = m @ frame
        lm.add(f"mtp1_plate{i}_{side}", b, f"First MTP fusion plate, point {i}", f"母趾 MTP 関節固定のプレートの位置 {i}", world(p), nx=round(float(w[0]), 4), ny=round(float(w[1]), 4), nz=round(float(w[2]), 4))
        if i == 4:
            continue
        bone = mt if i < 4 else toe
        hits = bone.ray.intersects_location([p - m * 1.0], [-m])[0]
        depth = max(((p - q) @ m for q in hits if (p - q) @ m < 22), default=8.0)
        tip = p - m * (depth - 0.5)
        lines.append((p, tip))
        lm.add(f"mtp1_plate{i}_tip_{side}", b, f"First MTP fusion plate, screw {i} tip", f"母趾 MTP 関節固定のプレートのスクリュー {i} の先端", world(tip))

    # 引き寄せスクリュー: 基節骨の内側から、関節をななめに通って中足骨頭の外側へ
    q = [trimesh.proximity.ProximityQuery(m) for m in (mt, toe)]
    best = None
    for l in (-2, 0, 2, 4):
        for u in (-5, -3.5, -2, -0.5):
            for yaw in (28, 34, 40, 46):
                for pitch in (-12, 0, 12):
                    d = np.array([-np.sin(np.radians(yaw)), np.sin(np.radians(pitch)), np.cos(np.radians(yaw))])
                    d /= np.linalg.norm(d)
                    j = np.array([l, u, 7.0])
                    hits = toe.ray.intersects_location([j + d * 2], [d])[0]
                    hits = [x for x in hits if 5 < (x - j) @ d < 26]
                    if not hits:
                        continue
                    entry = min(hits, key=lambda x: (x - j) @ d)
                    tip = j - d * 15
                    line = tip + np.linspace(0, 1, 24)[:, None] * (entry - d * 3 - tip)
                    room = np.max([x.signed_distance(line) for x in q], axis=0)
                    room[np.abs((line - j) @ d) < 3] = 9
                    apart = min(np.linalg.norm(line[:, None] - (p + np.linspace(0, 1, 20)[:, None] * (t - p)), axis=-1).min() for p, t in lines)
                    score = min(float(room.min()), 3.0) + min(apart - 3.4, 0) * 2
                    if best is None or score > best[0]:
                        best = (score, entry, tip, float(room.min()), float(apart))
    score, entry, tip, room, apart = best
    lm.add(f"mtp1_lag_entry_{side}", b, "First MTP fusion lag screw entry", "母趾 MTP 関節固定の引き寄せスクリューの刺入点", world(entry))
    lm.add(f"mtp1_lag_tip_{side}", b, "First MTP fusion lag screw tip", "母趾 MTP 関節固定の引き寄せスクリューの先端", world(tip), clearance=round(min(room, apart - 1.4), 2))
