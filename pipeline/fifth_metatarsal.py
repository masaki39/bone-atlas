"""第5中足骨の軸、基部の骨折に入れる髄内スクリュー、短腓骨筋腱の通り道。

スクリューは骨幹の髄腔の中心を通る線のうち、周りの骨がいちばん厚く残るものを選ぶ (頭とドライバーは立方骨から離す)。先端は骨の長さの 64% の所 (推定)。
腱は外果のうしろから下を回り、基部の外側の背側に付く (PMC5251206)。通り道と太さは推定。
"""

from __future__ import annotations

import numpy as np
import trimesh

from femur import _exit
from foot import _long_axis, _middle

DEPTH = 0.64  # スクリューの先端の位置 (骨の長さの割合)
# 腱の通り道: 足関節の中心から (外側, 上, 前) mm。最後は基部の付着部
TENDON = ((27, 45, -20), (27, 22, -23), (26, 0, -25), (25, -20, -26), (25, -34, -20), (28, -42, -9), (33, -48, 3))
W, H, GAP = 2.6, 1.5, 0.6


def add_fifth_metatarsal(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    k = 1.0 if side == "L" else -1.0
    b = f"metatarsal5_{side}"
    mesh = meshes[b]
    v = mesh.vertices
    fwd = lm.get(f"calcaneal_ant_process_{side}") - lm.get(f"calcaneal_tuberosity_{side}")
    d = _long_axis(v, fwd / np.linalg.norm(fwd))
    # 基部は外側と下へ張り出すので、軸は骨幹の 2 か所の中心から取る
    a, c = _middle(mesh, d, 0.42), _middle(mesh, d, 0.72)
    d = (c - a) / np.linalg.norm(c - a)
    t = v @ d
    lat = np.array([k, 0, 0]) - d * d[0] * k
    lat /= np.linalg.norm(lat)
    up = np.array([0, 1.0, 0])
    up -= d * (up @ d) + lat * (up @ lat)
    up /= np.linalg.norm(up)
    on = lambda q: a + d * (t.min() + np.ptp(t) * q - a @ d)
    lm.add(f"metatarsal5_base_{side}", b, "Base of fifth metatarsal (axis)", "第5中足骨の基部 (軸)", on(0.0))
    lm.add(f"metatarsal5_head_{side}", b, "Head of fifth metatarsal (axis)", "第5中足骨の骨頭 (軸)", on(0.9))

    # 向きと位置を少しずつ変えて、先端の側 (基部から 20 mm より先) のまわりの骨の厚さが最大の線を選ぶ
    best = None
    for tip in (on(DEPTH) + lat * x + up * y for x in (-1.8, -1.2, -0.6, 0) for y in (0, 0.7, 1.4)):
        for sx in np.arange(-0.15, -0.05, 0.03):
            for sy in np.arange(0.12, 0.25, 0.03):
                n = d + lat * sx + up * sy
                n /= np.linalg.norm(n)
                room = trimesh.proximity.signed_distance(mesh, tip - n * np.linspace(0, np.ptp(t) * 0.46, 9)[:, None]).min()
                # 頭とドライバーが立方骨に当たらない向きだけを使う
                outside = _exit(mesh, tip, -n) - n * np.array([0, 4, 8, 14])[:, None]
                if room < 2.7 or trimesh.proximity.signed_distance(meshes[f"cuboid_{side}"], outside).max() > -3.6:
                    continue
                if best is None or room > best[0]:
                    best = (float(room), tip, n)
    room, tip, n = best
    entry = _exit(mesh, tip, -n)
    lm.add(f"jones_screw_entry_{side}", b, "Fifth metatarsal intramedullary screw entry", "第5中足骨の髄内スクリューの刺入点", entry, clearance=round(room, 2))
    lm.add(f"jones_screw_tip_{side}", b, "Fifth metatarsal intramedullary screw tip", "第5中足骨の髄内スクリューの先端", tip)

    near = v[t < t.min() + np.ptp(t) * 0.16]
    tub = near[np.argmax(near @ lat + 0.45 * (near @ up))]
    lm.add(f"metatarsal5_tuberosity_{side}", b, "Tuberosity of fifth metatarsal", "第5中足骨粗面", tub)
    bones = trimesh.util.concatenate([meshes[f"{x}_{side}"] for x in ("fibula", "talus", "calcaneus", "cuboid", "metatarsal5")])
    p = np.vstack([lm.get(f"ankle_center_{side}") + np.array(TENDON, float) * [k, 1, 1], tub + up * 1.2 + lat * 0.8 - d * 4, tub + up * 1.2 + lat * 0.8])
    for _ in range(6):
        q, dist, _ = trimesh.proximity.closest_point(bones, p)
        sign = np.where(bones.contains(p), -1.0, 1.0)
        for i in np.flatnonzero(sign * dist < H + GAP):
            if i < len(p) - 1:
                p[i] = q[i] + sign[i] * (p[i] - q[i]) / dist[i] * (H + GAP)
    for i, x in enumerate(p, 1):
        lm.add(f"peroneus_brevis{i}_{side}", f"fibula_{side}" if i < 6 else b, f"Peroneus brevis tendon, point {i}", f"短腓骨筋腱 {i}", x, w=W, h=H if i < len(p) else 1.0)
