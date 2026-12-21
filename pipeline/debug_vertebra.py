"""椎骨ごとの上面像 (X-Z) と側面像 (Z-Y) にランドマークとスクリュー軌道を重ねた図を出す。

    pnpm assets:debug-vertebra L5 L3 T8 C5
"""

import json
import sys
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402
import trimesh  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "pipeline" / ".cache" / "debug"


def main(ids):
    OUT.mkdir(parents=True, exist_ok=True)
    m = json.loads((ROOT / "assets/manifest.json").read_text())
    lms = {l["id"]: l["position"] for l in m["landmarks"]}
    fig, axes = plt.subplots(2, len(ids), figsize=(5 * len(ids), 10))
    for col, vid in enumerate(ids):
        bone = "sacrum" if vid == "S1" else vid
        mesh = trimesh.load(ROOT / f"assets/models/{bone}.glb", force="mesh")
        v = mesh.vertices
        for row, (a, b, name) in enumerate([(0, 2, "top (X-Z)"), (2, 1, "right lateral (Z-Y)")]):
            ax = axes[row][col]
            ax.plot(v[:, a], v[:, b], ",", color="0.6")
            for lid, p in lms.items():
                if lid.startswith(vid + "_"):
                    ax.plot(p[a], p[b], "r.", ms=5)
                    ax.annotate(lid[len(vid) + 1 :], (p[a], p[b]), fontsize=6, color="r")
            for s in "LR":
                for e, t in ((f"{vid}_screw_entry_{s}", f"{vid}_screw_tip_{s}"), (f"{vid}_lateral_mass_{s}", f"{vid}_lms_tip_{s}")):
                    if e in lms and t in lms:
                        ax.plot([lms[e][a], lms[t][a]], [lms[e][b], lms[t][b]], "b-", lw=2)
            ax.set_title(f"{vid} {name}")
            ax.set_aspect("equal")
    fig.savefig(OUT / f"vertebra_{'_'.join(ids)}.png", dpi=90, bbox_inches="tight")


if __name__ == "__main__":
    main(sys.argv[1:] or ["L5", "L3", "T8", "C5"])
