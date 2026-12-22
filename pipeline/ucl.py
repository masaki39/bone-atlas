"""肘の内側側副靱帯の前斜走線維と、再建 (ドッキング法) の骨孔。

上腕骨内側上顆の下の面から、尺骨の鉤状結節 (sublime tubercle) と、その遠位の稜へ張る (PMC7509733 ほか)。
位置は滑車切痕の底から (上, 前 mm) で書き、真横から当てた内側の面に置く。鉤状結節はこのモデルで (-16, 8) のあたり。
幅 6〜7 mm は文献の値、付着部の位置・骨孔の深さと向きは推定。
"""

from __future__ import annotations

import numpy as np
import trimesh

from mpfl import N, _taut

LINES = {
    "upper": ((0.5, 12), (-25, 10.5), "anterior border", "前縁"),
    "lower": ((0.5, 6.5), (-25, 4), "posterior border", "後縁"),
    "graft1_": ((0.5, 9), (-19, 14), "graft limb 1", "移植腱 1"),
    "graft2_": ((0.5, 9), (-19, 3), "graft limb 2", "移植腱 2"),
}
DEEP = 7.0  # 尺骨の 2 つの孔が出会う深さ
SOCKET = ((0.42, 0.9, -0.1), 15.0)  # 上腕骨の孔の向き (外側, 上, 前) と深さ
EXITS = ((19, 13), (22, 5))  # 糸を出す小さな孔 (上, 前)


def add_ucl(lm, meshes: dict[str, trimesh.Trimesh], side: str) -> None:
    k = np.array([1.0 if side == "L" else -1.0, 1, 1])
    c = np.asarray(lm.get(f"trochlear_notch_{side}"))
    bones = {b: meshes[f"{b}_{side}"] for b in ("humerus", "ulna")}
    both = trimesh.util.concatenate(list(bones.values()))
    h, u = f"humerus_{side}", f"ulna_{side}"

    def medial(bone: str, up: float, ant: float) -> np.ndarray:
        hit = bones[bone].ray.intersects_location([c + np.array([-60.0, up, ant]) * k], [[k[0], 0, 0]])[0]
        return hit[np.argmin(hit[:, 0] * k[0])]

    ends = {}
    for key, (p, q, en, ja) in LINES.items():
        ends[key] = _taut(both, medial("humerus", *p), medial("ulna", *q), np.array([-1.0, 0, 0]) * k)
        for i, x in enumerate(ends[key], 1):
            lm.add(f"elbow_ucl_{key}{i}_{side}", u if i == N else h, f"Ulnar collateral ligament of the elbow, {en} {i}", f"肘の内側側副靱帯の{ja} {i}", x)
    a, b = ends["graft1_"][-1], ends["graft2_"][-1]
    lm.add(f"elbow_ucl_deep_{side}", u, "Ulnar tunnels, meeting point", "尺骨の 2 つの骨孔が出会う点", (a + b) / 2 + np.array([DEEP, 0, 0]) * k)
    d = np.array(SOCKET[0]) * k / np.linalg.norm(SOCKET[0])
    lm.add(f"elbow_ucl_socket_tip_{side}", h, "Humeral socket, end", "上腕骨の骨孔の底", ends["graft1_"][0] + d * SOCKET[1])
    for i, e in enumerate(EXITS, 1):
        lm.add(f"elbow_ucl_exit{i}_{side}", h, f"Suture exit {i}, medial epicondyle", f"内側上顆の糸の出口 {i}", medial("humerus", *e))
