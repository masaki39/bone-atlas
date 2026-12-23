"""肩の関節唇と、バンカート損傷を留めるアンカー。

関節唇は関節窩の縁の点の列で、描画のときに縁へくさび形の断面を沿わせる。角度は上から前へ回る向き (右肩を外から見た時計の向き)。
アンカーは関節窩の面の、縁から 2.5 mm 内側から入れる (PMC3127762 は 3 mm)。本数は 3 本 (PMC12311240)。高さと向きは推定。
"""

from __future__ import annotations

import numpy as np
import trimesh

COUNT = 36
ANCHORS = (95.0, 127.0, 158.0)  # 度
SLAP = (-42.0, -14.0)  # 上方の修復のアンカー。二頭筋腱の付け根 (0°) よりうしろに 2 本 (PMC5754846)。角度と向きは推定
INSET = 2.5
LENGTH = 11.0


def add_labrum(lm, scapula: trimesh.Trimesh, side: str) -> None:
    k = 1.0 if side == "L" else -1.0
    g = lm.get(f"glenoid_center_{side}")
    n = lm.get(f"glenosphere_center_{side}") - lm.get(f"glenosphere_peg_tip_{side}")
    n /= np.linalg.norm(n)
    up = np.array([0, 1.0, 0]) - n * n[1]
    up /= np.linalg.norm(up)
    ant = np.cross(n, up) * k

    radii = np.arange(6.0, 18.0, 0.5)

    def profile(th: float) -> tuple[np.ndarray, np.ndarray]:
        """向き th の面の高さ (面の外向き)。面の外は nan"""
        w = up * np.cos(th) + ant * np.sin(th)
        o = g + w * radii[:, None] + n * 8
        p, ray, _ = scapula.ray.intersects_location(o, np.tile(-n, (len(radii), 1)))
        h = np.full(len(radii), np.nan)
        for x, i in zip((p - g) @ n, ray):
            h[i] = np.nanmax([h[i], x])
        return w, h

    th = np.radians(np.arange(COUNT) * 360 / COUNT)
    dirs, rim, height = [], [], []
    for t in th:
        w, h = profile(t)
        # 面をたどり、0.5 mm で 0.6 mm より急に落ちる手前を縁とする
        i = 0
        while i + 1 < len(h) and not np.isnan(h[i + 1]) and h[i + 1] - h[i] > -0.6:
            i += 1
        dirs.append(w)
        rim.append(radii[i])
        height.append(h[i])
    # 烏口突起の付け根では縁が決まらないので、低い次数の波で滑らかにする
    fit = np.c_[np.ones(COUNT), *[f(m * th) for m in (1, 2, 3) for f in (np.cos, np.sin)]]
    keep = np.array(rim) < 17
    rim, height = (fit @ np.linalg.lstsq(fit[keep], np.array(v)[keep], rcond=None)[0] for v in (rim, height))
    # 骨に埋もれないように、縁の近くの骨の面より上に置く
    for i, t in enumerate(th):
        h = profile(t)[1][(radii > rim[i] - 2.5) & (radii < rim[i] + 1.5)]
        height[i] = np.nanmax([height[i], min(np.nanmax(h, initial=-9), height[i] + 4)])
    height = sum(np.roll(height, d) * w for d, w in ((-1, 0.25), (0, 0.5), (1, 0.25)))
    for i, (w, r, h) in enumerate(zip(dirs, rim, height), 1):
        lm.add(f"labrum{i}_{side}", f"scapula_{side}", f"Glenoid labrum, rim point {i}", f"関節唇が付く関節窩の縁 {i}", g + w * r + n * h)
    repairs = [("labrum", "Bankart repair", "バンカート修復", i, d) for i, d in enumerate(ANCHORS, 1)] + [("slap", "SLAP repair", "上方の関節唇の修復", i, d) for i, d in enumerate(SLAP, 1)]
    for key, en, ja, i, deg in repairs:
        t = np.radians(deg % 360)
        w, h = profile(t)
        r = float(np.interp(t, th, rim, period=2 * np.pi)) - INSET
        p = g + w * r + n * float(np.interp(r, radii, h))
        d = -n * np.cos(np.radians(35)) - w * np.sin(np.radians(35))
        lm.add(f"{key}_anchor{i}_{side}", f"scapula_{side}", f"{en}, anchor {i} entry", f"{ja}: アンカー {i} の入口", p, deg=deg)
        lm.add(f"{key}_anchor{i}_tip_{side}", f"scapula_{side}", f"{en}, anchor {i} tip", f"{ja}: アンカー {i} の先", p + d * LENGTH)
