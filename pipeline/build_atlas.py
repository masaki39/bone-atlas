"""assets/raw/*.obj (BodyParts3D) から bone-atlas のアセットを作る。

出力:
  assets/models/<bone>.glb   骨ごとのメッシュ (atlas 座標系, mm)
  assets/manifest.json       骨の一覧と自動推定ランドマーク

    uvx --with trimesh --with numpy --with scipy --with shapely --with networkx --with rtree python3 pipeline/build_atlas.py

atlas 座標系 (右手系, 単位 mm):
  +X = 患者の左, +Y = 上 (頭側), +Z = 前
  原点 = 左右大腿骨頭中心の中点 (股関節軸の中心)
  three.js の既定カメラ (+Z から見る) でそのまま正面像になる。
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

import numpy as np
import trimesh
from shapely.geometry import Polygon

sys.path.insert(0, str(Path(__file__).parent))
from bones import BONES, GROUPS, STRUCTURES, VERTEBRA_IDS, Bone  # noqa: E402
import femoral_esin  # noqa: E402
import femur  # noqa: E402
import acetabulum  # noqa: E402
import arm  # noqa: E402
import clavicle  # noqa: E402
import coracoid  # noqa: E402
import scapular_neck  # noqa: E402
import cuff
import fifth_metatarsal  # noqa: E402
import flatfoot  # noqa: E402
import knee_ocd  # noqa: E402
import pipkin  # noqa: E402
import patellofemoral  # noqa: E402
import uka  # noqa: E402
import peroneal  # noqa: E402
import plantar_fascia  # noqa: E402
import morton  # noqa: E402
import subtalar  # noqa: E402
import triple  # noqa: E402
import hindfoot_nail  # noqa: E402
import tarsal_coalition  # noqa: E402
import first_compartment  # noqa: E402
import epl  # noqa: E402
import hallux_rigidus  # noqa: E402
import dupuytren  # noqa: E402
import perthes  # noqa: E402
import foot  # noqa: E402
import humeral_shaft  # noqa: E402
import humerus  # noqa: E402
import leg  # noqa: E402
import long_head  # noqa: E402
import compartments, cubitus_varus, deltoid, extensor_hood, fai, femoral_physis, forearm_dislocation, guided_growth, lucl, madelung, navicular, pip, radius_malunion, radius_physis, rheumatoid, supracondylar, tibial_physis, tibial_tubercle, transitional, wrist_arthritis, wrist_extensors, wrist_fusion  # noqa: E402
import meniscus  # noqa: E402
import mcl  # noqa: E402
import mpfl  # noqa: E402
import plc  # noqa: E402
import carpal  # noqa: E402
import flexor  # noqa: E402
import mallet  # noqa: E402
import phalanx  # noqa: E402
import lisfranc  # noqa: E402
import talus  # noqa: E402
import achilles  # noqa: E402
import acl  # noqa: E402
import radial_head  # noqa: E402
import salter  # noqa: E402
import labrum  # noqa: E402
import acromioclavicular  # noqa: E402
import elbow_osteoarthritis  # noqa: E402
import cuboid  # noqa: E402
import navicular_plate  # noqa: E402
import metacarpal_shaft  # noqa: E402
import cmc45  # noqa: E402
import pilon  # noqa: E402
import posterior_malleolus  # noqa: E402
import popliteal  # noqa: E402
import ankle_arthritis  # noqa: E402
import ankle_ligaments  # noqa: E402
import patellar_tendon  # noqa: E402
import pelvic_fixator  # noqa: E402
import pelvis  # noqa: E402
import scapula  # noqa: E402
import spine_detail  # noqa: E402
import both_column  # noqa: E402
import cubital  # noqa: E402
import distal_humerus  # noqa: E402
import biceps  # noqa: E402
import lunotriquetral  # noqa: E402
import scapholunate  # noqa: E402
import tfcc  # noqa: E402
import tension  # noqa: E402
import subtrochanteric  # noqa: E402
import thumb  # noqa: E402
import bennett  # noqa: E402
import thumb_cmc  # noqa: E402
import discoid  # noqa: E402
import meniscus_root  # noqa: E402
import charcot  # noqa: E402
import hammertoe  # noqa: E402
import total_elbow  # noqa: E402
import ulnar_impaction  # noqa: E402
import trapezius  # noqa: E402
import ucl  # noqa: E402
import glb  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "assets" / "raw"
OUT_MODELS = ROOT / "assets" / "models"
OUT_MANIFEST = ROOT / "assets" / "manifest.json"

# BodyParts3D: +x = 患者の左, +y = 後, +z = 上  →  atlas: (x, z, -y)
BP3D_TO_ATLAS = np.array([[1, 0, 0], [0, 0, 1], [0, -1, 0]], dtype=float)



def load_mesh(bone: Bone) -> trimesh.Trimesh:
    parts = [load_obj(fj) for fj in bone.fj.split()]
    mesh = parts[0] if len(parts) == 1 else trimesh.util.concatenate(parts)
    # 肩甲骨だけ面が 2.8 万あるので減らす
    return mesh.simplify_quadric_decimation(face_count=8000) if bone.id.startswith("scapula") else mesh


def load_obj(fj: str) -> trimesh.Trimesh:
    mesh = trimesh.load(RAW / f"{fj}.obj", force="mesh", process=True)
    mesh.vertices = mesh.vertices @ BP3D_TO_ATLAS.T
    mesh.fix_normals()
    return mesh


# ---------------------------------------------------------------- landmarks


class Landmarks:
    def __init__(self) -> None:
        self.items: list[dict] = []

    def add(self, lid: str, bone: str, en: str, ja: str, pos, **meta) -> None:
        assert not self.has(lid), f"ランドマーク {lid} が重複"
        item = {
            "id": lid,
            "bone": bone,
            "name_en": en,
            "name_ja": ja,
            "position": [round(float(c), 2) for c in pos],
            "method": "auto",
        }
        if meta:
            item["meta"] = {k: round(float(v), 2) for k, v in meta.items()}
        self.items.append(item)

    def get(self, lid: str) -> np.ndarray | None:
        for it in self.items:
            if it["id"] == lid:
                return np.array(it["position"], dtype=float)
        return None

    def has(self, lid: str) -> bool:
        return any(it["id"] == lid for it in self.items)

    def translate(self, offset: np.ndarray) -> None:
        for it in self.items:
            it["position"] = [round(c - o, 2) for c, o in zip(it["position"], offset)]


def fit_sphere(points: np.ndarray) -> tuple[np.ndarray, float]:
    """代数的最小二乗による球の当てはめ。"""
    a = np.c_[2 * points, np.ones(len(points))]
    b = (points**2).sum(1)
    sol, *_ = np.linalg.lstsq(a, b, rcond=None)
    c = sol[:3]
    r = np.sqrt(sol[3] + c @ c)
    return c, float(r)


def femoral_head(mesh: trimesh.Trimesh, side: str) -> tuple[np.ndarray, float]:
    v = mesh.vertices
    medial = 1.0 if side == "R" else -1.0  # 右大腿骨の内側は +X
    top = v[:, 1].max()
    prox = v[v[:, 1] > top - 70]
    # 骨頭の上内側の点から始めて、球の当てはめを繰り返す
    seed = prox[np.argmax(prox[:, 1] + medial * prox[:, 0])]
    c = seed - np.array([medial * 15, 15, 0])
    r = 22.0
    for _ in range(15):
        d = np.linalg.norm(v - c, axis=1)
        sel = v[d < r * 1.25]
        # 頸部側 (外側下方) の点は除く
        sel = sel[(sel - c) @ np.array([medial, 0.6, 0]) > -r * 0.3]
        c, r = fit_sphere(sel)
    return c, r


def hip_bone_landmarks(lm: Landmarks, mesh: trimesh.Trimesh, side: str, hjc: np.ndarray) -> None:
    b = f"hip_{side}"
    v = mesh.vertices
    lateral = -1.0 if side == "R" else 1.0
    upper = v[v[:, 1] > hjc[1] + 20]
    lower = v[v[:, 1] < hjc[1]]

    asis = upper[np.argmax(upper[:, 2])]
    lm.add(f"ASIS_{side}", b, "Anterior superior iliac spine", "上前腸骨棘", asis)

    psis = upper[np.argmin(upper[:, 2])]
    lm.add(f"PSIS_{side}", b, "Posterior superior iliac spine", "上後腸骨棘", psis)

    crest = v[np.argmax(v[:, 1])]
    lm.add(f"iliac_crest_top_{side}", b, "Highest point of iliac crest", "腸骨稜最高点", crest)

    # 寛骨臼の上の縁のすぐ上の出っ張り。上前腸骨棘の下の斜面のほうが前にあるので、それより下だけで探す
    band = v[(v[:, 1] > hjc[1] + 30) & (v[:, 1] < hjc[1] + 50)]
    aiis = band[np.argmax(band[:, 2])]
    lm.add(f"AIIS_{side}", b, "Anterior inferior iliac spine", "下前腸骨棘", aiis)

    pubic = lower[np.argmax(lower[:, 2])]
    lm.add(f"pubic_tubercle_{side}", b, "Pubic tubercle", "恥骨結節", pubic)

    medial_x = v[np.argmin(lateral * v[:, 0])][0]
    sym = v[np.abs(v[:, 0] - medial_x) < 4]
    sym_top = sym[np.argmax(sym[:, 1])]
    lm.add(f"symphysis_sup_{side}", b, "Superior margin of pubic symphysis", "恥骨結合上縁", sym_top)

    tub = v[np.argmin(v[:, 1])]
    lm.add(f"ischial_tuberosity_{side}", b, "Ischial tuberosity (lowest point)", "坐骨結節", tub)

    post_low = v[(v[:, 2] < hjc[2] - 15) & (v[:, 1] < hjc[1]) & (v[:, 1] > tub[1] + 25)]
    spine = post_low[np.argmin(lateral * post_low[:, 0])]
    lm.add(f"ischial_spine_{side}", b, "Ischial spine", "坐骨棘", spine)


def femur_landmarks(lm: Landmarks, mesh: trimesh.Trimesh, side: str, hjc: np.ndarray, r: float) -> None:
    b = f"femur_{side}"
    v = mesh.vertices
    lateral = -1.0 if side == "R" else 1.0
    lm.add(f"femoral_head_center_{side}", b, "Femoral head center", "大腿骨頭中心", hjc, radius=r)

    prox = v[(v[:, 1] > hjc[1] - 40) & (lateral * (v[:, 0] - hjc[0]) > 35)]
    gt = prox[np.argmax(prox[:, 1])]
    lm.add(f"greater_trochanter_{side}", b, "Tip of greater trochanter", "大転子", gt)

    dist = v[v[:, 1] < v[:, 1].min() + 70]
    lat = dist[np.argmax(lateral * dist[:, 0])]
    med = dist[np.argmin(lateral * dist[:, 0])]
    lm.add(f"lateral_epicondyle_{side}", b, "Lateral epicondyle", "外側上顆", lat)
    lm.add(f"medial_epicondyle_{side}", b, "Medial epicondyle", "内側上顆", med)


def sagittal_loops(mesh: trimesh.Trimesh, x0: float) -> list[Polygon]:
    """x = x0 の矢状断面を (Z, Y) 平面の多角形の一覧で返す。"""
    sec = mesh.section(plane_origin=[x0, 0, 0], plane_normal=[1, 0, 0])
    if sec is None:
        return []
    polys = []
    for seg in sec.discrete:
        if len(seg) >= 4:
            poly = Polygon(seg[:, [2, 1]])
            if poly.is_valid and poly.area > 20:
                polys.append(poly)
    return polys


def body_corners(poly: Polygon, up2: np.ndarray) -> dict[str, np.ndarray]:
    """椎体の矢状断面 (Z, Y) から終板の 4 隅を求める。

    最小外接長方形の各頂点に最も近い輪郭上の点を隅とする。
    """
    pts = np.asarray(poly.exterior.coords)[:-1]
    rect = np.asarray(poly.minimum_rotated_rectangle.exterior.coords)[:-1]
    center = rect.mean(0)
    ant2 = np.array([up2[1], -up2[0]])  # (z, y) 平面で up を -90° 回すと前方 (+Z)
    if ant2[0] < 0:
        ant2 = -ant2
    out = {}
    for c in rect:
        d = c - center
        key = ("sup" if d @ up2 > 0 else "inf") + "_" + ("ant" if d @ ant2 > 0 else "post")
        out[key] = pts[np.argmin(np.linalg.norm(pts - c, axis=1))]
    return out


def vertebra_landmarks(lm: Landmarks, meshes: dict[str, trimesh.Trimesh]) -> None:
    order = VERTEBRA_IDS + ["sacrum"]  # 頭側 → 尾側
    centers = {vid: meshes[vid].vertices.mean(0) for vid in order}
    for i, vid in enumerate(VERTEBRA_IDS):
        v = meshes[vid].vertices
        x_mid = float(np.median(v[:, 0]))
        loops = sagittal_loops(meshes[vid], x_mid)
        if not loops:
            continue
        # 局所的な上方向 = 上下の椎骨の中心を結ぶ向き
        up = centers[order[max(i - 1, 0)]] - centers[order[i + 1]]
        up2 = np.array([up[2], up[1]])
        up2 /= np.linalg.norm(up2)

        if vid != "C1":
            body = max(loops, key=lambda p: p.centroid.x)  # 最も前方の輪郭 = 椎体
            corners = body_corners(body, up2)
            for key, (z, y) in sorted(corners.items()):
                if vid == "C2" and key.startswith("sup"):
                    continue  # 軸椎の上は歯突起
                pos, edge = key.split("_")
                lm.add(
                    f"{vid}_{key}",
                    vid,
                    f"{vid} {'superior' if pos == 'sup' else 'inferior'} endplate, {'anterior' if edge == 'ant' else 'posterior'}",
                    f"{vid}{'上縁' if pos == 'sup' else '下縁'}{'前端' if edge == 'ant' else '後端'}",
                    [x_mid, y, z],
                )

        allpts = np.vstack([np.asarray(p.exterior.coords) for p in loops])
        z, y = allpts[np.argmin(allpts[:, 0])]
        lm.add(f"{vid}_spinous", vid, f"{vid} spinous process tip", f"{vid}棘突起", [x_mid, y, z])


def sacrum_landmarks(lm: Landmarks, mesh: trimesh.Trimesh) -> None:
    x_mid = float(np.median(mesh.vertices[:, 0]))
    loop = max(sagittal_loops(mesh, x_mid), key=lambda p: p.area)
    pts = np.asarray(loop.exterior.coords)[:-1]  # (z, y)
    top = pts[pts[:, 1] > pts[:, 1].max() - 35]
    # 岬角: 上部で「前下方 (仙骨傾斜 ~40°)」に最も突出した点
    t = np.radians(40)
    prom = top[np.argmax(top @ np.array([np.cos(t), -np.sin(t)]))]
    # 後端: 岬角から 38 mm 以内で最も高い点 (終板が後上方へ上る先の稜)
    near = pts[np.linalg.norm(pts - prom, axis=1) < 38]
    post = near[np.argmax(near[:, 1])]
    lm.add("S1_sup_ant", "sacrum", "Sacral promontory (S1 superior endplate, anterior)", "仙骨岬角 (S1上縁前端)", [x_mid, prom[1], prom[0]])
    lm.add("S1_sup_post", "sacrum", "S1 superior endplate, posterior", "S1上縁後端", [x_mid, post[1], post[0]])


# ---------------------------------------------------------------- main


def build_structures(origin) -> list[dict]:
    out = []
    for s in STRUCTURES:
        parts = [load_obj(fj) for fj in s.parts]
        if s.keep < 1:
            parts = [m.simplify_quadric_decimation(face_count=int(len(m.faces) * s.keep)) for m in parts]
        mesh = trimesh.util.concatenate(parts)
        if s.specks:
            whole = trimesh.Trimesh(mesh.vertices, mesh.faces)
            mesh = max(whole.split(only_watertight=False), key=lambda m: len(m.vertices))
        # 色は描画側と glb.finish で付ける。三角形ごとの材料や UV は持たせない
        mesh = trimesh.Trimesh(mesh.vertices - origin, mesh.faces, process=False)
        mesh.export(OUT_MODELS / f"{s.id}.glb")
        glb.finish(OUT_MODELS / f"{s.id}.glb", s.id, s.kind)
        out.append({"id": s.id, "name_en": s.name_en, "name_ja": s.name_ja, "kind": s.kind, "side": s.side, "fma": s.fma, "file": f"models/{s.id}.glb", "vertices": len(mesh.vertices)})
    return out


def structures_only() -> None:
    """骨のまわりの構造だけを作り直す (`--structures`)。骨とランドマークは変えない。全部を作ると約 10 分かかるため"""
    heads = [femoral_head(load_mesh(b), b.side) for b in BONES if b.id in ("femur_R", "femur_L")]
    manifest = json.loads(OUT_MANIFEST.read_text())
    manifest["structures"] = build_structures((heads[0][0] + heads[1][0]) / 2)
    OUT_MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n")
    print(f"wrote {len(STRUCTURES)} structures")


def main() -> None:
    meshes = {b.id: load_mesh(b) for b in BONES}

    heads = {s: femoral_head(meshes[f"femur_{s}"], s) for s in ("R", "L")}
    origin = (heads["R"][0] + heads["L"][0]) / 2

    lm = Landmarks()
    for s in ("R", "L"):
        c, r = heads[s]
        femur_landmarks(lm, meshes[f"femur_{s}"], s, c, r)
        femur.add_femur(lm, meshes[f"femur_{s}"], s)
        femoral_esin.add_femoral_esin(lm, meshes[f"femur_{s}"], s)
        leg.add_leg(lm, meshes[f"tibia_{s}"], meshes[f"fibula_{s}"], s)
        acl.add_acl(lm, meshes[f"femur_{s}"], meshes[f"tibia_{s}"], s)
        acl.add_pcl(lm, meshes[f"femur_{s}"], meshes[f"tibia_{s}"], s)
        popliteal.add_popliteal(lm, meshes[f"femur_{s}"], meshes[f"tibia_{s}"], np.asarray(lm.get(f"knee_center_{s}")), s)
        meniscus.add_menisci(lm, meshes[f"tibia_{s}"], s)
        meniscus_root.add_meniscus_root(lm, meshes[f"tibia_{s}"], s)
        discoid.add_discoid(lm, meshes[f"tibia_{s}"], s)
        femur.add_distal_plate(lm, meshes[f"femur_{s}"], s)
        foot.add_calcaneus(lm, meshes[f"calcaneus_{s}"], s)
        pilon.add_pilon(lm, meshes[f"tibia_{s}"], meshes[f"calcaneus_{s}"], s)
        posterior_malleolus.add_posterior_malleolus(lm, meshes[f"tibia_{s}"], s)
        foot.add_forefoot(lm, meshes[f"metatarsal1_{s}"], meshes[f"metatarsal2_{s}"], meshes[f"toe1_{s}"], s)
        fifth_metatarsal.add_fifth_metatarsal(lm, meshes, s)
        flatfoot.add_flatfoot(lm, meshes, s)
        uka.add_uka(lm, meshes, s)
        lisfranc.add_lisfranc(lm, meshes, s)
        talus.add_talus(lm, meshes, s)
        ankle_ligaments.add_ankle_ligaments(lm, meshes, s)
        ankle_arthritis.add_ankle_arthritis(lm, meshes, s)
        transitional.add_transitional(lm, meshes, s)
        deltoid.add_deltoid(lm, meshes, s)
        peroneal.add_peroneal(lm, meshes, s)
        plantar_fascia.add_plantar_fascia(lm, meshes, s)
        morton.add_morton(lm, meshes, s)
        tarsal_coalition.add_tarsal_coalition(lm, meshes, s)
        cuboid.add_cuboid(lm, meshes[f"cuboid_{s}"], s)
        navicular_plate.add_navicular_plate(lm, meshes[f"navicular_{s}"], s)
        navicular.add_navicular(lm, meshes, s)
        navicular.add_accessory_navicular(lm, meshes, s)
        subtalar.add_subtalar(lm, meshes, s)
        triple.add_triple(lm, meshes, s)
        hindfoot_nail.add_hindfoot_nail(lm, meshes, s)
        hallux_rigidus.add_hallux_rigidus(lm, meshes[f"metatarsal1_{s}"], meshes[f"toe1_{s}"], s)
        hammertoe.add_hammertoe(lm, meshes[f"toe2_{s}"], s)
        charcot.add_charcot(lm, meshes, s)
        femoral_physis.add_femoral_physis(lm, meshes[f"femur_{s}"], s)
        tibial_tubercle.add_tibial_tubercle(lm, meshes[f"tibia_{s}"], s)
        tibial_physis.add_tibial_physis(lm, meshes[f"tibia_{s}"], s)
        guided_growth.add_guided_growth(lm, meshes[f"tibia_{s}"], s)
        achilles.add_achilles(lm, meshes, s)
        mcl.add_mcl(lm, meshes, s)
        plc.add_plc(lm, meshes, s)
        hip_bone_landmarks(lm, meshes[f"hip_{s}"], s, c)
        acetabulum.add_acetabulum(lm, meshes[f"hip_{s}"], s)
        salter.add_salter(lm, meshes[f"hip_{s}"], s)
        fai.add_fai(lm, meshes, s)
        subtrochanteric.add_subtrochanteric(lm, meshes, s)
        perthes.add_perthes(lm, meshes[f"femur_{s}"], s)
        compartments.add_compartments(lm, meshes[f"tibia_{s}"], meshes[f"fibula_{s}"], s)
        arm.add_arm(lm, meshes[f"radius_{s}"], meshes[f"ulna_{s}"], meshes[f"metacarpal3_{s}"], s)
        radius_malunion.add_radius_malunion(lm, meshes[f"radius_{s}"], s)
        tension.add_tension(lm, meshes[f"patella_{s}"], meshes[f"ulna_{s}"], s)
        mpfl.add_mpfl(lm, meshes[f"femur_{s}"], meshes[f"patella_{s}"], s)
        patellar_tendon.add_patellar_tendon(lm, meshes, s)
        patellofemoral.add_patellofemoral(lm, meshes, s)
        knee_ocd.add_knee_ocd(lm, meshes, s)
        pipkin.add_pipkin(lm, meshes, s)
        radial_head.add_radial_head(lm, meshes[f"radius_{s}"], s)
        ucl.add_ucl(lm, meshes, s)
        cubital.add_cubital(lm, meshes, s)
        lucl.add_lucl(lm, meshes, s)
        elbow_osteoarthritis.add_elbow_osteoarthritis(lm, meshes, s)
        forearm_dislocation.add_forearm_dislocation(lm, meshes, s)
        biceps.add_biceps(lm, meshes, s)
        wrist_extensors.add_wrist_extensors(lm, meshes, s)
        first_compartment.add_first_compartment(lm, meshes, s)
        epl.add_epl(lm, meshes, s)
        arm.add_scaphoid(lm, meshes[f"scaphoid_{s}"], s)
        arm.add_metacarpal5(lm, meshes[f"metacarpal5_{s}"], meshes[f"metacarpal2_{s}"], s)
        metacarpal_shaft.add_metacarpal_shaft(lm, meshes[f"metacarpal4_{s}"], meshes[f"metacarpal2_{s}"], s)
        cmc45.add_cmc45(lm, meshes, s)
        thumb.add_thumb(lm, meshes, s)
        thumb_cmc.add_thumb_cmc(lm, meshes, s)
        bennett.add_bennett(lm, meshes, s)
        ulnar_impaction.add_ulnar_impaction(lm, meshes, s)
        total_elbow.add_total_elbow(lm, meshes[f"humerus_{s}"], meshes[f"ulna_{s}"], s)
        flexor.add_flexor(lm, meshes, s)
        flexor.add_flexor(lm, meshes, s, 4)
        dupuytren.add_dupuytren(lm, meshes, s)
        carpal.add_carpal_tunnel(lm, meshes, s)
        mallet.add_mallet(lm, meshes, s)
        pip.add_pip(lm, meshes, s)
        phalanx.add_phalanx(lm, meshes, s)
        scapholunate.add_scapholunate(lm, meshes, s)
        lunotriquetral.add_lunotriquetral(lm, meshes, s)
        wrist_arthritis.add_wrist_arthritis(lm, meshes, s)
        wrist_fusion.add_wrist_fusion(lm, meshes, s)
        tfcc.add_tfcc(lm, meshes, s)
        humerus.add_humerus(lm, meshes[f"humerus_{s}"], s)
        humeral_shaft.add_humeral_shaft(lm, meshes[f"humerus_{s}"], s)
        distal_humerus.add_distal_humerus(lm, meshes[f"humerus_{s}"], s)
        radius_physis.add_radius_physis(lm, meshes[f"radius_{s}"], s)
        madelung.add_madelung(lm, meshes, s)
        rheumatoid.add_rheumatoid(lm, meshes, s)
        extensor_hood.add_extensor_hood(lm, meshes, s)
        supracondylar.add_supracondylar(lm, meshes[f"humerus_{s}"], s)
        cubitus_varus.add_cubitus_varus(lm, meshes[f"humerus_{s}"], s)
        clavicle.add_clavicle(lm, meshes[f"clavicle_{s}"], s)
        acromioclavicular.add_acromioclavicular(lm, meshes[f"clavicle_{s}"], meshes[f"scapula_{s}"], s)
        scapula.add_scapula(lm, meshes[f"scapula_{s}"], s)
        scapular_neck.add_scapular_neck(lm, meshes[f"scapula_{s}"], s)
        labrum.add_labrum(lm, meshes[f"scapula_{s}"], s)
        cuff.add_cuff(lm, meshes[f"scapula_{s}"], meshes[f"humerus_{s}"], s)
        long_head.add_long_head(lm, meshes[f"scapula_{s}"], meshes[f"humerus_{s}"], s)
        scapula.add_coracoclavicular(lm, meshes[f"clavicle_{s}"], meshes[f"scapula_{s}"], s)
        coracoid.add_coracoid(lm, meshes[f"scapula_{s}"], meshes[f"clavicle_{s}"], s)
    sacrum_landmarks(lm, meshes["sacrum"])
    pelvis.add_pelvis(lm, meshes)
    for s in ("R", "L"):
        pelvis.add_posterior_wall(lm, meshes[f"hip_{s}"], s)
        pelvic_fixator.add_pelvic_fixator(lm, meshes[f"hip_{s}"], s)
        both_column.add_both_column(lm, meshes[f"hip_{s}"], s)
    vertebra_landmarks(lm, meshes)
    joints = spine_detail.add_details(lm, meshes)
    for s in ("R", "L"):
        trapezius.add_trapezius(lm, meshes, s)
    lm.translate(origin)
    for j in joints:
        j["pivot"] = [round(float(c - o), 2) for c, o in zip(j["pivot"], origin)]

    OUT_MODELS.mkdir(parents=True, exist_ok=True)
    bones_out = []
    for b in BONES:
        mesh = meshes[b.id].copy()
        mesh.vertices = mesh.vertices - origin
        path = OUT_MODELS / f"{b.id}.glb"
        mesh.export(path)
        glb.finish(path, b.id)
        bones_out.append(
            {
                "id": b.id,
                "name_en": b.name_en,
                "name_ja": b.name_ja,
                "group": b.group,
                "side": b.side,
                "fma": b.fma,
                "file": f"models/{b.id}.glb",
                "vertices": len(mesh.vertices),
            }
        )

    manifest = {
        "version": 2,
        "units": "mm",
        "coordinateSystem": {
            "x": "patient left",
            "y": "superior",
            "z": "anterior",
            "origin": "midpoint of femoral head centers",
        },
        "attribution": "BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International",
        "groups": [{"id": k, "name_en": en, "name_ja": ja} for k, (en, ja) in GROUPS.items()],
        "bones": bones_out,
        "structures": build_structures(origin),
        "landmarks": lm.items,
        "joints": joints,
    }
    OUT_MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n")
    print(f"wrote {len(bones_out)} models, {len(lm.items)} landmarks")


if __name__ == "__main__":
    structures_only() if "--structures" in sys.argv else main()
