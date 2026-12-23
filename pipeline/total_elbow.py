"""人工肘関節の位置: 肘の軸 (滑車の溝と小頭の中心を結ぶ線)、上腕骨と尺骨の髄腔の点と、関節リウマチで傷んだ関節面の目印。ステムの長さは推定。"""

from __future__ import annotations

import numpy as np
import trimesh

from femur import _centroid, _exit

HUMERAL = (32.0, 62.0, 100.0)  # 軸からの高さ
ULNAR = (28.0, 50.0, 75.0)  # 軸からの深さ
WEAR = np.array([0, -0.45, 0.89])  # 傷んだ面は前下方を向く


def add_total_elbow(lm, humerus: trimesh.Trimesh, ulna: trimesh.Trimesh, side: str) -> None:
    k = 1.0 if side == "L" else -1.0
    h, u = f"humerus_{side}", f"ulna_{side}"
    notch = np.asarray(lm.get(f"trochlear_notch_{side}"))
    cap = np.asarray(lm.get(f"capitellum_center_{side}"))

    def center(x: float) -> np.ndarray:
        """矢状断の下半分に当てはめた円の中心。"""
        p = np.vstack(humerus.section(plane_origin=[x, 0, 0], plane_normal=[1, 0, 0]).discrete)
        q = p[p[:, 1] < notch[1] + 9][:, 1:]
        r = np.linalg.lstsq(np.c_[2 * q, np.ones(len(q))], (q**2).sum(1), rcond=None)[0]
        return np.array([x, r[0], r[1]])

    groove = np.mean([center(notch[0] + k * d) for d in (-2, 0, 2, 4)], axis=0)
    d = cap - groove
    d /= np.linalg.norm(d)
    mid = groove + d * 4.0
    lm.add(f"elbow_axis_{side}", h, "Elbow flexion axis, center", "肘の軸の中央", mid)
    lm.add(f"elbow_axis_lateral_{side}", h, "Elbow flexion axis, lateral", "肘の軸の外側", mid + d * 11)
    down = np.array([0, 1.0, 0])
    near = mid.copy()
    for i, y in enumerate(HUMERAL, 1):
        near = _centroid(humerus, np.array([near[0], mid[1] + y, near[2]]), down)
        lm.add(f"elbow_canal_humerus{i}_{side}", h, f"Humeral canal above the elbow {i}", f"肘の上の上腕骨の髄腔 {i}", near)
    near = mid.copy()
    for i, y in enumerate(ULNAR, 1):
        near = _centroid(ulna, np.array([near[0], mid[1] - y, near[2]]), down)
        lm.add(f"elbow_canal_ulna{i}_{side}", u, f"Ulnar canal below the elbow {i}", f"肘の下の尺骨の髄腔 {i}", near)
    for name, c, en, ja in (("trochlea", groove, "trochlea", "滑車"), ("capitellum", cap, "capitellum", "小頭")):
        lm.add(f"elbow_wear_{name}_{side}", h, f"Worn joint surface, {en}", f"傷んだ関節面 ({ja})", _exit(humerus, c, WEAR))
