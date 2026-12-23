"""下部僧帽筋 (T4〜T12 の棘突起から肩甲棘の内側寄り) と、移行術で縫い合わせるアキレス腱の移植腱の通り道 (推定)。

どの点も、膜の 1 本の横線の中央・横の向き (meta.ax, ay, az)・半分の幅 (w)・半分の厚さ (h) を持つ。
肋骨は骨格に無いので、筋は肩甲骨のうしろの面だけを避ける。
移植腱は棘下筋のうしろを通り、骨頭のうしろから上へ回って大結節に載る。
"""

from __future__ import annotations

import numpy as np
import trimesh

from cuff import INFRASPINATUS

ROWS = 9
# 肩甲棘の付着部 (下の縁・上の縁。関節窩の中央から内側への距離 mm。T12 からの線維が外側、T4 からの線維が内側の端に付く) と、移したあとの腱の端の下の縁・上の縁 (外側, 上)
SPINE = (-37.0, -65.0)
MOVED = ((-29.0, -26.0), (-24.0, -8.0))
# 移植腱: 肩甲骨のうしろを通る部分は (外側, 上, 半分の幅)、骨頭に載る部分は骨頭の中心からの向き (外側, 上, 前) と半分の幅
GRAFT_BACK = ((-50.0, -22.5, 5.5), (-40.0, -19.0, 6.0), (-26.0, -14.0, 6.5), (-12.0, -7.0, 7.0), (1.0, -1.0, 7.5))
GRAFT_HEAD = ((-0.05, 0.45, -0.89, 8.0), (0.12, 0.84, -0.48, 9.0), (0.36, 0.92, 0.0, 9.5), (0.62, 0.77, 0.14, 9.0))
GRAFT_HALF = 2.0


def add_trapezius(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    k = 1.0 if side == "L" else -1.0
    scapula, humerus = meshes[f"scapula_{side}"], meshes[f"humerus_{side}"]
    c = np.asarray(lm.get(f"glenoid_center_{side}"))
    head = np.asarray(lm.get(f"humeral_head_center_{side}"))

    def back(mesh: trimesh.Trimesh, x: float, y: float) -> float | None:
        """うしろから前へ進む線が骨に当たる z"""
        hit = mesh.ray.intersects_location([[x, y, c[2] - 200]], [[0, 0, 1.0]])[0]
        return float(hit[:, 2].min()) if len(hit) else None

    def ridge(dx: float) -> np.ndarray:
        """肩甲棘のうしろの縁"""
        ys = np.arange(c[1] - 10, c[1] + 30, 1.0)
        z = [(b if (b := back(scapula, c[0] + k * dx, y)) is not None else np.inf) for y in ys]
        i = int(np.argmin(z))
        return np.array([c[0] + k * dx, ys[i], z[i]])

    def add(name: str, i: int, en: str, ja: str, p, across, w: float, h: float) -> None:
        a = across / np.linalg.norm(across)
        lm.add(f"{name}{i}_{side}", f"scapula_{side}", f"{en}, point {i}", f"{ja} {i}", p, w=w, h=h, ax=float(a[0]), ay=float(a[1]), az=float(a[2]))

    # 棘下筋のうしろの面 (移植腱はその上に載る)
    pts = np.array([np.asarray(lm.get(f"infraspinatus{i}_{side}")) for i in range(1, 7)])
    half = np.array([h for *_, h in INFRASPINATUS[:6]])
    order = np.argsort(pts[:, 0] * k)

    def over_infraspinatus(x: float) -> float:
        return float(np.interp(x * k, pts[order, 0] * k, pts[order, 2] - half[order]))

    graft = []
    for dx, dy, w in GRAFT_BACK:
        x, y = c[0] + k * dx, c[1] + dy
        bone = [b for mesh in (scapula, humerus) for d in (-0.8, 0, 0.8) if (b := back(mesh, x, y + d * w)) is not None]
        z = min([over_infraspinatus(x), *bone]) - GRAFT_HALF - 0.4
        graft.append((np.array([x, y, z]), np.array([0, 1.0, 0]), w))
    for l, u, a, w in GRAFT_HEAD:
        d = np.array([k * l, u, a])
        d /= np.linalg.norm(d)
        hit = humerus.ray.intersects_location([head], [d])[0]
        r = float(((hit - head) @ d).max())
        graft.append((head + d * (r + GRAFT_HALF + 0.3), None, w))
    line = np.array([g[0] for g in graft])
    for i, (p, across, w) in enumerate(graft, 1):
        t = line[min(i, len(line) - 1)] - line[max(i - 2, 0)]
        t /= np.linalg.norm(t)
        # 骨頭の上では、面の向き (骨頭の中心から外へ) と進む向きに直交する向きが横
        a = across if across is not None else np.cross(p - head, t) * -k
        a = a - t * float(a @ t)
        add("trapezius_graft", i, "Lower trapezius graft", "下部僧帽筋の移行の移植腱", p, a, w, 1.2 if i == len(graft) else GRAFT_HALF)

    top, bottom = (np.asarray(lm.get(f"T{n}_spinous")) for n in (4, 12))
    spine_low, spine_high = (ridge(dx) for dx in SPINE)
    moved_low, moved_high = (np.array([c[0] + k * dx, c[1] + dy, 0.0]) for dx, dy in MOVED)
    mz = lambda x: float(np.interp(x * k, line[:5, 0] * k, line[:5, 2])) - GRAFT_HALF - 1.6  # 移植腱のうしろ
    moved_low[2], moved_high[2] = mz(moved_low[0]), mz(moved_high[0])
    for name, en, ja, low, high in (
        ("lower_trapezius", "Lower trapezius", "下部僧帽筋", spine_low, spine_high),
        ("trapezius_moved", "Transferred lower trapezius", "移した下部僧帽筋", moved_low, moved_high),
    ):
        rows, needs = [], []
        for i in range(ROWS):
            s = i / (ROWS - 1)
            a, b = top + (high - top) * s, bottom + (low - bottom) * s
            h = float(np.interp(s, (0, 0.15, 0.5, 0.75, 1), (1.0, 2.8, 3.6, 2.2, 1.3)))
            mid, across = (a + b) / 2, (a - b) / 2
            w = float(np.linalg.norm(across)) * (1 - 0.1 * np.sin(np.pi * s))
            across /= np.linalg.norm(across)
            # 横線の上のどこでも、肩甲骨 (と移植腱) よりうしろへ出す
            need = 0.0
            for d in np.linspace(-0.95, 0.95, 15):
                q = mid + across * w * d
                bone = back(scapula, q[0], q[1])
                limit = [bone] if bone is not None else []
                if pts[order[0], 0] * k - 6 < q[0] * k and abs(q[1] - np.interp(q[0] * k, pts[order, 0] * k, pts[order, 1])) < 22:
                    limit.append(over_infraspinatus(q[0]))
                if name == "trapezius_moved" and k * (q[0] - line[0][0]) > -9 and abs(q[1] - np.interp(q[0] * k, line[:5, 0] * k, line[:5, 1])) < 8:
                    limit.append(mz(q[0]) + 1.6)
                if limit:
                    need = max(need, q[2] + h * np.sqrt(1 - d * d) + 1.2 - min(limit))
            bulge = 5.0 * np.sin(np.pi * min(1.0, s * 1.15))  # 肋骨の丸みの分 (推定)
            rows.append((mid, across, w, h))
            needs.append(max(need, bulge))
        for i, (mid, across, w, h) in enumerate(rows):
            # となりの横線との差をならして、筋の面に段を作らない
            z = max(n - 4.0 * abs(i - j) for j, n in enumerate(needs))
            add(name, i + 1, en, ja, mid - np.array([0, 0, z]), across, w, h)
