"""烏口突起の基部の骨折 (Ogawa I 型) と肩鎖関節脱臼の固定: 基部を貫くスクリューと、肩峰から鎖骨へ通す仮止めの鋼線。

点は関節窩の座標系 (l: 外側, u: 上, a: 前。packages/core/src/fracture.ts の "glenoid" と同じ) で決める。
骨の面までの余裕がいちばん大きい線を格子から選ぶ。範囲・長さ・本数は推定。
"""

from __future__ import annotations

import itertools

import numpy as np
import trimesh


def add_coracoid(lm, scapula: trimesh.Trimesh, clavicle: trimesh.Trimesh, side: str) -> None:
    c, ball, peg = (np.array(lm.get(f"{x}_{side}")) for x in ("glenoid_center", "glenosphere_center", "glenosphere_peg_tip"))
    left = (ball - peg) / np.linalg.norm(ball - peg)
    up = np.array([0, 1.0, 0]) - left * left[1]
    up /= np.linalg.norm(up)
    ant = np.cross(left, up) * (1 if side == "L" else -1)
    frame = np.stack([left, up, ant])
    at = lambda q: c + np.asarray(q, float) @ frame  # noqa: E731
    depth = lambda mesh, p: trimesh.proximity.signed_distance(mesh, p.reshape(-1, 3)).reshape(p.shape[:-1])  # noqa: E731

    # スクリュー: 烏口突起の上の面 (烏口鎖骨靱帯の付着部の前) から、うしろ下へ頸部の中へ
    lines = []
    for l, a in itertools.product((-16, -13, -10, -7), (15, 18, 21, 24)):
        o = at((l, 60, a))
        hits = scapula.ray.intersects_location([o], [-up])[0]
        if len(hits):
            entry = hits[np.argmin(np.linalg.norm(hits - o, axis=1))]
            lines += [(entry, at(t)) for t in itertools.product((-26, -22, -18, -14), (-8, -3, 2), (-6, -3, 0, 3))]
    e, t = (np.array(x) for x in zip(*lines))
    s = np.linspace(0.12, 1, 12)[None, :, None]
    d = depth(scapula, e[:, None] * (1 - s) + t[:, None] * s).min(axis=1)
    i = int(np.argmax(d))
    meta = {"clearance": round(float(d[i]), 1)}
    lm.add(f"coracoid_screw_{side}", f"scapula_{side}", "Coracoid base screw, entry", "烏口突起の基部のスクリューの刺入点", e[i], **meta)
    lm.add(f"coracoid_screw_tip_{side}", f"scapula_{side}", "Coracoid base screw, tip", "烏口突起の基部のスクリューの先端", t[i])

    # 鋼線: 肩峰の外側縁から、肩鎖関節を通って鎖骨の中へ
    mid = (np.array(lm.get(f"cc_clavicle_top_{side}")) + np.array(lm.get(f"cc_clavicle_under_{side}"))) / 2
    best = None
    for dl, du, da, vl, vu, va in itertools.product((-6, 0), (-2, 0, 2), (-3, 0, 3), (10, 14), (28, 31, 34), (-10, -7, -4)):
        tip, via = mid + np.array([dl, du, da]) @ frame, at((vl, vu, va))
        w = (via - tip) / np.linalg.norm(via - tip)
        hits = scapula.ray.intersects_location([tip], [w])[0]
        if len(hits) < 2:
            continue
        r = np.sort((hits - tip) @ w)
        clav = clavicle.ray.intersects_location([tip], [w])[0]
        if not len(clav) or r[-1] - r[0] < 12 or r[-1] > 70:
            continue
        end = ((clav - tip) @ w).min()
        q = np.concatenate([depth(clavicle, tip + w * np.linspace(0, max(end - 3, 1), 6)[:, None]), depth(scapula, tip + w * np.linspace(r[0] + 3, r[-1] - 3, 6)[:, None])]).min()
        if best is None or q > best[0]:
            best = (q, tip, tip + w * (r[-1] + 4))
    q, tip, entry = best
    lm.add(f"ac_wire_{side}", f"scapula_{side}", "Acromioclavicular wire, entry", "肩鎖関節の鋼線の刺入点", entry, clearance=round(float(q), 1))
    lm.add(f"ac_wire_tip_{side}", f"scapula_{side}", "Acromioclavicular wire, tip", "肩鎖関節の鋼線の先端", tip)
