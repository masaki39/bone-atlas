"""ランドマーク確認用の図を pipeline/.cache/debug/ に出力する。

    uvx --with trimesh --with numpy --with matplotlib python3 pipeline/debug_plot.py
"""

import json
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402
import numpy as np  # noqa: E402
import trimesh  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "assets"
OUT = ROOT / "pipeline" / ".cache" / "debug"


def load():
    m = json.loads((ASSETS / "manifest.json").read_text())
    meshes = {b["id"]: trimesh.load(ASSETS / b["file"], force="mesh") for b in m["bones"]}
    return m, meshes


def sagittal(m, meshes, ids, x0, name, ylim=None):
    fig, ax = plt.subplots(figsize=(9, 12))
    for bid in ids:
        mesh = meshes[bid]
        sec = mesh.section(plane_origin=[x0, 0, 0], plane_normal=[1, 0, 0])
        if sec is None:
            continue
        for seg in sec.discrete:
            ax.plot(seg[:, 2], seg[:, 1], "k-", lw=0.7)
    for l in m["landmarks"]:
        if l["bone"] in ids and abs(l["position"][0] - x0) < 40:
            p = l["position"]
            ax.plot(p[2], p[1], "ro", ms=3)
            ax.annotate(l["id"], (p[2], p[1]), fontsize=6, color="r")
    ax.set_aspect("equal")
    ax.set_xlabel("Z (anterior +)")
    ax.set_ylabel("Y (superior +)")
    if ylim:
        ax.set_ylim(*ylim)
    ax.grid(alpha=0.3)
    fig.savefig(OUT / f"{name}.png", dpi=110, bbox_inches="tight")
    plt.close(fig)


def projection(m, meshes, ids, axes, name):
    """頂点を投影した点群 + ランドマーク。axes=(横軸, 縦軸) のインデックス。"""
    fig, ax = plt.subplots(figsize=(10, 10))
    for bid in ids:
        v = meshes[bid].vertices
        ax.plot(v[:, axes[0]], v[:, axes[1]], ",", color="0.6")
    for l in m["landmarks"]:
        if l["bone"] in ids:
            p = l["position"]
            ax.plot(p[axes[0]], p[axes[1]], "ro", ms=4)
            ax.annotate(l["id"], (p[axes[0]], p[axes[1]]), fontsize=7, color="r")
    ax.set_aspect("equal")
    ax.grid(alpha=0.3)
    fig.savefig(OUT / f"{name}.png", dpi=100, bbox_inches="tight")
    plt.close(fig)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    m, meshes = load()
    lumbar = ["L1", "L2", "L3", "L4", "L5", "sacrum"]
    sagittal(m, meshes, lumbar, 0.0, "sag_lumbar")
    sagittal(m, meshes, [f"T{i}" for i in range(1, 13)], 0.0, "sag_thoracic")
    sagittal(m, meshes, [f"C{i}" for i in range(1, 8)], 0.0, "sag_cervical")
    pelvis = ["hip_R", "hip_L", "sacrum", "femur_R", "femur_L"]
    projection(m, meshes, pelvis, (0, 1), "pelvis_front")  # X-Y
    projection(m, meshes, ["hip_R", "femur_R"], (2, 1), "pelvis_right_lateral")  # Z-Y
    projection(m, meshes, ["hip_R", "hip_L", "sacrum"], (0, 2), "pelvis_top")  # X-Z


if __name__ == "__main__":
    main()
