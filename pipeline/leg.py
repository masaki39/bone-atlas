"""膝・下腿 (脛骨・腓骨) のランドマーク。

膝の中心は脛骨の関節面の左右端の中点、足関節の中心は内果と外果の外側面の中点とする (推定)。
"""

from __future__ import annotations

import numpy as np
import trimesh

from femur import _centroid, _exit

# 高位脛骨骨切り術のプレートを当てる高さ (関節面の縁から下へ mm)
PLATE = {1: 12.0, 2: 21.0, 3: 66.0, 4: 88.0}


def add_leg(lm, tibia: trimesh.Trimesh, fibula: trimesh.Trimesh, side: str) -> None:
    k = 1.0 if side == "L" else -1.0  # 外側が +
    t, f = f"tibia_{side}", f"fibula_{side}"
    v, w = tibia.vertices, fibula.vertices
    top, low = v[:, 1].max(), v[:, 1].min()

    def add(i: str, bone: str, en: str, ja: str, p) -> None:
        lm.add(f"{i}_{side}", bone, en, ja, p)

    def widest(verts: np.ndarray, sign: float) -> np.ndarray:
        return verts[np.argmax(sign * verts[:, 0])]

    rim = v[v[:, 1] > top - 16]
    med, lat = widest(rim, -k), widest(rim, k)
    knee = (med + lat) / 2
    add("tibial_plateau_medial", t, "Medial edge of tibial plateau", "脛骨関節面の内側縁", med)
    add("tibial_plateau_lateral", t, "Lateral edge of tibial plateau", "脛骨関節面の外側縁", lat)
    add("knee_center", t, "Center of the knee (tibial plateau)", "膝の中心 (脛骨関節面)", knee)

    band = v[(v[:, 1] < top - 25) & (v[:, 1] > top - 60)]
    add("tibial_tuberosity", t, "Tibial tuberosity", "脛骨粗面", band[np.argmax(band[:, 2])])

    mm, lm_ = v[np.argmin(v[:, 1])], w[np.argmin(w[:, 1])]
    add("medial_malleolus", t, "Tip of medial malleolus", "内果", mm)
    add("lateral_malleolus", f, "Tip of lateral malleolus", "外果", lm_)
    add("fibular_head", f, "Tip of fibular head", "腓骨頭", w[np.argmax(w[:, 1])])
    inner = widest(v[v[:, 1] < low + 22], -k)
    outer = widest(w[np.abs(w[:, 1] - (low + 10)) < 14], k)
    ankle = (inner + outer) / 2
    ankle[1] = low + 14  # 脛骨の天蓋の高さ
    add("ankle_center", t, "Center of the ankle", "足関節の中心", ankle)

    # プレートは前内側の面に当てる
    d = np.array([-k * 0.94, 0, 0.34])
    d /= np.linalg.norm(d)
    for i, dy in PLATE.items():
        o = _centroid(tibia, np.array([knee[0], knee[1] - dy, 5.0]), np.array([0, 1.0, 0]))
        add(f"tibial_plate{i}", t, f"Medial tibial plate, point {i}", f"脛骨内側プレートの位置 {i}", _exit(tibia, o, d))

    # 髄内釘 (推定)。関節面の前縁のすぐ後ろから入れ、近位で後ろへ曲げて髄腔の中心を通す
    down = np.array([0, 1.0, 0])
    canal = lambda y: _centroid(tibia, np.array([knee[0], top + y, 5.0]), down)
    entry = canal(-60)
    entry[1], entry[2] = top - 13, entry[2] + 9
    for i, p in enumerate((entry, canal(-60), canal(-130), canal(-230), canal(-342)), 1):
        add(f"tibial_nail{i}", t, f"Tibial nail, point {i}", f"脛骨髄内釘の位置 {i}", p)
    across = np.array([-k, 0, 0])
    for i, y in enumerate((-44, -62, -312, -330), 1):
        o = canal(y)
        if y > -60:  # 曲がりの途中なので、釘の通る所に合わせる
            o[2] = entry[2] + (canal(-60)[2] - entry[2]) * (-y - 13) / 47
        add(f"tibial_lock{i}_entry", t, f"Tibial nail locking screw {i} entry", f"脛骨髄内釘の横止め {i} の刺入点", _exit(tibia, o, across))
        add(f"tibial_lock{i}_tip", t, f"Tibial nail locking screw {i} tip", f"脛骨髄内釘の横止め {i} の先端", _exit(tibia, o, -across))

    _plateau_plate(add, tibia, knee, ankle, lat - med, k, t)
    _ankle_fixation(add, tibia, fibula, ankle, k, t, f)


def _ankle_fixation(add, tibia: trimesh.Trimesh, fibula: trimesh.Trimesh, ankle: np.ndarray, k: float, t: str, f: str) -> None:
    """足関節骨折の骨接合 (推定)。骨折の面は packages/core/src/fracture.ts の ankleFracture に合わせる。"""
    down = np.array([0, 1.0, 0])
    level = lambda y: _centroid(fibula, np.array([ankle[0] + k * 19, ankle[1] + y, ankle[2] - 12]), down)
    # プレートは外果の外側 (やや後ろ) に沿わせる。1 が近位
    out = np.array([k * 0.97, 0, -0.24])
    out /= np.linalg.norm(out)
    for i in range(1, 8):
        o = level(58 - 13 * (i - 1))
        add(f"fibular_plate{i}", f, f"Fibular plate, hole {i}", f"腓骨プレートの穴 {i}", _exit(fibula, o, out))
        tip = _exit(fibula, o, -out)
        if i > 5:  # 遠位は関節に出ないように手前で止める
            tip = tip + out * 4
        add(f"fibular_plate{i}_tip", f, f"Fibular plate, screw {i} tip", f"腓骨プレートのスクリュー {i} の先端", tip)
    # ラグスクリュー: 骨折面に直角に、前上方から後下方へ
    n = np.array([0, 0.643, 0.766])
    o = level(5)
    add("fibular_lag_entry", f, "Fibular lag screw entry", "腓骨ラグスクリューの刺入点", _exit(fibula, o, n))
    add("fibular_lag_tip", f, "Fibular lag screw tip", "腓骨ラグスクリューの先端", _exit(fibula, o, -n))
    # 内果: 先端から骨折面に直角に 2 本
    n = np.array([k * 0.35, 0.937, 0])
    n /= np.linalg.norm(n)
    v = tibia.vertices
    mm = v[np.argmin(v[:, 1])]
    for i, z in ((1, -9.0), (2, 0.0)):
        o = np.array([mm[0] - k * 2, ankle[1] - 5, mm[2] + z])
        entry = _exit(tibia, o, -n)
        add(f"medial_malleolar_screw{i}_entry", t, f"Medial malleolar screw {i} entry", f"内果スクリュー {i} の刺入点", entry)
        add(f"medial_malleolar_screw{i}_tip", t, f"Medial malleolar screw {i} tip", f"内果スクリュー {i} の先端", entry + n * 40)


def _plateau_plate(add, tibia: trimesh.Trimesh, knee: np.ndarray, ankle: np.ndarray, width: np.ndarray, k: float, t: str) -> None:
    """脛骨高原骨折の外側プレート (推定)。局所座標 (外側・近位・前) は fracture.ts の limbAxes と同じ。"""
    up = (knee - ankle) / np.linalg.norm(knee - ankle)
    lat = width - up * (width @ up)
    lat /= np.linalg.norm(lat)
    T = np.array([lat, up, np.cross(lat, up) * k])
    world = lambda *p: knee + np.array(p) @ T
    # 腓骨頭より前を通し、下は脛骨の前外側の面に沿わせる。5〜7 が骨幹のスクリューの穴
    for i, (h, a) in enumerate(((-3.0, 4.0), (-8.0, 4.0), (-16.0, 6.0), (-30.0, 10.0), (-48.0, 12.0), (-62.0, 12.0), (-76.0, 12.0)), 1):
        o = world(12.0, h, a)
        add(f"lateral_plate{i}", t, f"Lateral tibial plate, point {i}", f"脛骨外側プレートの位置 {i}", _exit(tibia, o, lat))
        if i > 4:
            add(f"lateral_plate{i}_tip", t, f"Lateral tibial plate, screw {i} tip", f"脛骨外側プレートのスクリュー {i} の先端", _exit(tibia, o, -lat))
    # 関節面のすぐ下に並べて支えるスクリュー (raft)。内側の皮質の手前で止める
    for i, a in enumerate((-7.0, -1.0, 6.0, 13.0), 1):
        o = world(12.0, -3.0, a)
        add(f"raft_screw{i}", t, f"Subchondral raft screw {i} entry", f"関節面を支えるスクリュー {i} の刺入点", _exit(tibia, o, lat))
        add(f"raft_screw{i}_tip", t, f"Subchondral raft screw {i} tip", f"関節面を支えるスクリュー {i} の先端", _exit(tibia, o, -lat) + lat * 6)
