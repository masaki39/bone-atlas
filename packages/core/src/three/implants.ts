import { BONE_DEFECT, LAPIDUS_SCREWS, PIP_WIRE, SLING_END } from "../fracture";
import { type EnnekingStage, ennekingStageSection } from "../ennekingStage";
import { type EnnekingMargin, ennekingSection } from "../ennekingMargin";
import { CALF_X, calfSection, type CalfStage } from "../calfStrain";
import { MOREL_Z, type MorelStage, morelSection } from "../morelLavallee";
import { HEALING_Z, type HealingStage, healingSection } from "../fractureHealing";
import { type LodwickType, lodwickSection } from "../lodwick";
import { type MeniscalTear, type TearPoint, meniscalTearPieces } from "../meniscalTears";
import { CAMPANACCI_Z, type CampanacciGrade, campanacciSection } from "../campanacci";
import { grafSection, type GrafType } from "../graf";
import { FOREARM_COMPARTMENTS, FOREARM_Y, forearmSection, type ForearmStage } from "../forearmCompartments";
import { type BilskyGrade, BILSKY_OFFSET, bilskySection, canalSection, CUFF_Z, discSection, type DiscShape, ellmanSection, FORAMEN_X, foramenSection, supraspinatusSection, SUPRASPINATUS_X, type EllmanType, type GoutallierStage, type LeeGrade, type Point2, type SchizasGrade } from "../crossSection";
import * as THREE from "three";
import { CLAW_ANCHOR, CLAW_FINGERS, clawKnots, clawPulley, type ClawStage, clawTendon } from "../clawHand";
import { type CamptodactylyStage, RELEASED, superficialisPath } from "../camptodactyly";
import { giantFingerSkin, type MacrodactylyStage } from "../macrodactyly";
import { CLEFT_WIRES } from "../cleftHand";
import { CROWN, MENISCAL_SPECKS, TORN_LIGAMENT_GAP, TRANSVERSE_LIGAMENT } from "../crystalDeposits";
import { type FemoralCutaneousStage, INGUINAL_LIGAMENT, LFCN, LFCN_CROSSING, LIGAMENT_CUT } from "../lateralFemoralCutaneous";
import { SCAPULOTHORACIC_BURSA } from "../scapulothoracic";
import { TELESCOPIC_ROD } from "../osteogenesis";
import { faceOutward } from "./outward";
import { COMPARTMENTS, GUSTILO_WOUNDS, type GustiloType, legSection, openWoundSurfaces, type P3, type LegSection, outset, type P2 } from "../compartments";
import { toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";
import { CUP_ANTEVERSION, CUP_INCLINATION, cupOpening, HIP_JOINT_SPACE } from "../hip";
import { Line2 } from "three/addons/lines/Line2.js";
import { LineGeometry } from "three/addons/lines/LineGeometry.js";
import { LineMaterial } from "three/addons/lines/LineMaterial.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { CSS2DObject } from "three/addons/renderers/CSS2DRenderer.js";
import { below, dirFromLocal, discInfo, endplateKey, fromLocal, regionOf, toLocal, type Local, type VertebraFrame, vertebraRange, VERTEBRAE } from "../anatomy";
import { boneClearance, discGap, discImplantParts, rayDistances, type DiscClearance } from "../discfit";
import { TUBE, type CutPlane } from "../deform";
import { ADDUCTUS_WIRES, adductusGraft } from "../fracture";
import { ANTIBIOTIC_BEADS, BRODIE, BUDDY_TAPE, HALLUX_WIRES, PROTRUSIO, SHOULDER_STRAPS } from "../fracture";
import { brachialPlexus, cervicalRib, type GruberType, type OutletPoint, type OutletState, scalene } from "../thoracicOutlet";
import { LONG_THORACIC, LONG_THORACIC_ROOTS, PECTORALIS_TRANSFER } from "../winging";
import { BONE_LESIONS, ONION } from "../boneLesions";
import { HALO_PINS, HALO_RING, HALO_RODS, haloAt, haloPin, vestPanel } from "../haloVest";
import { HUMERAL_NAIL, HUMERAL_NAIL_LOCKS, HUMERAL_NAIL_RADIUS, SHORT_HUMERAL_NAIL, SHORT_HUMERAL_NAIL_LOCKS } from "../humeralNail";
import { alongPath, type FlexorSheathState, SHEATH_SPAN, sheathSac } from "../flexorSheath";
import { FLOATING_SKIN, POLLEX_WIRE } from "../pollicization";
import { bedSuture, glomusSkin, type GlomusStage, glomusTumor, nailPlate } from "../glomusTumor";
import { constrictionLines, type ConstrictionStage, constrictionSkin } from "../constrictionRing";
import { BONE_BRIDGE, incisionLines, raisedFlap, type SkinKind, type SkinMesh, type SyndactylyStage, syndactylySkin } from "../syndactyly";
import { gutterAdhesions, type KneeContracture, patellarTendonPath, POUCH_ADHESION, quadricepsPath, shaftAdhesions } from "../kneeContracture";
import { BURSOSCOPY, prepatellarBursaPoint, type PrepatellarBursaState, prepatellarShape } from "../prepatellarBursa";
import { olecranonBursaPoint, OLECRANON_BURSA, type OlecranonBursaState } from "../olecranonBursa";
import { type TophusState, tophusLobes, tophusRadius } from "../tophus";
import { edemaAt, symphysisPoint, type SymphysisState } from "../symphysis";
import { pouchPoint, type TgctState, tuftHeight, tufts } from "../tgct";
import { CAPSULE_WINDOW, capsulePoint, DRAIN, type HipCapsuleState } from "../hipCapsule";
import { type MusclePoint, nervePath, nerveSize, PINCH, piriformisPath, type PiriformisState, TENDON_FROM, TENDON_STUMP } from "../piriformis";
import { centralizationWire } from "../radialClubHand";
import { type AclRevisionStage, DRILLED, OLD_FEMORAL, widenedRadius } from "../aclRevision";
import { FLEXOR_SLIDE, POLLICIS, POLLICIS_TENDON, PROFUNDUS, PROFUNDUS_SLIPS, type Pulled, slidMuscle } from "../volkmann";
import { heterotopicBone, type BrookerStage } from "../brooker";
import { CHARCOT_PIECES } from "../eichenholtz";
import { aroundHole, insidePatch, PALMER, type PalmerType } from "../palmer";
import { AXILLARY_NERVE, FIBROUS_BANDS, mirrored, PINCH_AT, type QuadrilateralStage } from "../quadrilateralSpace";
import { flexorPath, TOE_SHAPES, type ToePosture } from "../lesserToe";
import { noduleHeight, PULLEYS, pulleyArc, radialNervePath, tendonPath, type TriggerThumb } from "../triggerThumb";
import { type Carrier, carried, EXTENSOR_SLIPS, MP, type Posture, TRANSFER_ORDER, TRANSFERS } from "../radialPalsy";
import { chondromatosisParts, KNEE_POUCH, LOOSE_BODIES, type MilgramStage, type Pebble, SYNOVIAL_NODULES } from "../kneePouch";
import { EXTRA_THUMB, extraThumbPoint, POLYDACTYLY_WIRE, RADIAL_FLAP, THUMB_PARTS, thumbPartTriangles, type WasselType } from "../polydactyly";
import { OMOVERTEBRAL, originShift, TRAPEZIUS } from "../trapeziusPalsy";
import { FIGURE_OF_EIGHT, sideOf, STERNOCLAVICULAR_BANDS } from "../mediastinum";
import { ADDUCTOR_MAGNUS, POSTERIOR_FLAP } from "../amputation";
import { PECTORALIS_RETRACTION, PECTORALIS_TENDON, pectoralisPoint, type PectoralisHead } from "../pectoralis";
import { CLOSING_WEDGE_PLATE, DISTAL_RADIUS_WIRES, DORSAL_BRIDGE_PLATE, PATELLA_PLATES, TIBIAL_FIXATOR, FIBULAR_NAIL, RETROGRADE_NAIL, WRIST_FIXATOR, SCARF_SCREWS, AKIN_SCREW, SHOULDER_FUSION_SCREWS, HILL_SACHS, OLECRANON_PLATE, LATERAL_PLAFOND, MEDIAL_GUTTER, CMC_SPURS, KNEE_SPURS, WIDE_HUMERAL_PHYSIS, LATERAL_GROWTH_SCREWS, EPIPHYSIODESIS_SCREWS, TRABECULAE, trabecula, LESSER_TUBEROSITY_CENTER, LESSER_TUBEROSITY_SCREWS, FEMORAL_METASTASIS, OSTEOID_OSTEOMA, MCP_VOLAR_PLATE, THUMB_VOLAR_PLATE, SYNOSTOSIS, CAVUS_SCREWS, TIBIAL_NONUNION, BONE_CYST, HUMERAL_ELASTIC_NAILS, CPT, ENCHONDROMA, GIANT_CELL_TUMOR, femoralNonunion, ANKLE_TURN, TWA_CARPUS, TWA_RADIUS, METATARSAL_STRESS, CORTICOTOMY, REVERSE_HILL_SACHS, DFR_LEVEL, kneePoint, fractureTree, fragmentIndex, FEMORAL_GROWTH_SCREWS, GROWTH_PLATES, physealBarPlanes, limbAxes, RSA, TSA, RSA_OPENING, TUBEROSITY_CERCLAGE, TAR_TALUS, TAR_TIBIA, UKA_CUT, UKA_SLOPE, TUBERCLE_TONGUE, FOREARM_AXIS, HOFFA_SCREWS, PCL_CHIP_SCREW, SEGOND_SCREW, TIBIOFIBULAR_BUTTON, ANTEROLATERAL_LIGAMENT, RADIAL_ELASTIC_NAIL, ULNAR_ELASTIC_NAIL, SCAPULAR_BODY_PLATES, PIP_STEMS, METATARSAL_WIRES, CALCANEAL_PROCESS_SCREWS, TALAR_PROCESS_SCREWS, TALAR_BODY_SCREWS, RADIAL_STYLOID_SCREWS, HEEL_AVULSION_SCREWS, HIP_FUSION_SCREWS, DIP_FUSION_SCREW, CAPITELLAR_SCREWS, SINUS_TARSI, TRANSFER_SCREWS, DRUJ_SCREWS, SYNDESMOTIC_SCREWS, ROLANDO_PLATE, ISCHIAL_SCREWS, CAPITATE_SCREW, MALLEOLAR_STRESS_SCREWS, ASIS_MUSCLES, ASIS_SCREWS, OLECRANON_STRESS_SCREWS, STT_SPURS, STT_STAPLES, STT_WEAR, PLANTAR_PLATE, PLANTAR_PLATE_TUNNELS, WEIL_SCREW, TRAPEZIUM_SCREWS, TROCHLEAR_TAPES, OS_ACROMIALE_SCREWS, AIIS_SCREWS, DRUJ_PINS, INTEROSSEOUS, INTEROSSEOUS_EDGES, VALGUS_PLATE, HIP_SCREW_PLATE, TRIPLANE_SCREWS, CHEVRON_SCREW, DISTAL_CLAVICLE_PLATE, lesserRayWires, PHALANX_FIXATOR } from "../fracture";
import { FLEXORS, ILIOTIBIAL_BAND, SNAPPING_BAND, PES_ANSERINUS, TRICEPS, TRICEPS_TUNNELS, snapped, MEDIAN_FOREARM, RADIAL_FOREARM, type FlexorPoint } from "../flexors";
import { refineMesh } from "../refine";
import { contourRod } from "../rod";
import { SCREW_DIAMETER, type ApproachKind, type ArrowSpec, type CageType, type ImplantSpec, type JointLigamentSpec } from "../scene";
import type { Side, Vec3 } from "../types";
import { anchorWorld, buildTube, markMaterial, MATERIALS, roundedHex, Strut, type Anchor, type SceneContext } from "./context";
import { cutSolid } from "./solid";
import { OCCIPITAL_ARM, OCCIPITAL_PLATE, OCCIPITAL_SCREW } from "../upperCervical";

const v3 = (p: Vec3) => new THREE.Vector3(...p);

/**
 * プレートの帯: 断面 (幅は halfWidth の 2 倍、厚さ 1.8 mm) を line に沿って掃く。両端は丸める。
 * across: 幅の向きを変える (既定は線と out に直角)
 */
function ribbon(line: THREE.Vector3[], out: THREE.Vector3 | ((p: THREE.Vector3) => THREE.Vector3), halfWidth: (p: THREE.Vector3) => number, across?: (p: THREE.Vector3, wide: THREE.Vector3) => THREE.Vector3): THREE.BufferGeometry {
  const last = line.length - 1;
  const round = 4.5;
  const pos: number[] = [];
  const index: number[] = [];
  line.forEach((p, i) => {
    const along = line[Math.min(last, i + 1)].clone().sub(line[Math.max(0, i - 1)]).normalize();
    let wide = new THREE.Vector3().crossVectors(along, typeof out === "function" ? out(p) : out).normalize();
    if (across) wide = across(p, wide);
    const normal = new THREE.Vector3().crossVectors(wide, along).normalize();
    const end = Math.min(i, last - i) * p.distanceTo(line[i ? i - 1 : 1]);
    const w = halfWidth(p) - (end < round ? Math.min(round - 1, round - Math.sqrt(round ** 2 - (round - end) ** 2)) : 0);
    for (const [x, y] of [[-w, 0.3], [w, 0.3], [w, 2.1], [-w, 2.1]]) pos.push(...p.clone().addScaledVector(wide, x).addScaledVector(normal, y).toArray());
    if (i) for (let j = 0; j < 4; j++) {
      const [a, b] = [(i - 1) * 4 + j, (i - 1) * 4 + ((j + 1) % 4)];
      index.push(a, b, a + 4, b, b + 4, a + 4);
    }
  });
  index.push(0, 2, 1, 0, 3, 2, last * 4, last * 4 + 1, last * 4 + 2, last * 4, last * 4 + 2, last * 4 + 3);
  return toCreasedNormals(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)).setIndex(index), 0.6);
}

/** 局所座標の向き → 骨の座標の向き */
function localBasis(f: VertebraFrame) {
  return new THREE.Matrix4().makeBasis(v3(f.left), v3(f.up), v3(f.ant));
}

/** 点 a → b に沿った円柱 (骨ローカル座標)。 */
function cylinderBetween(a: THREE.Vector3, b: THREE.Vector3, radius: number, material: THREE.Material, radialTop = radius): THREE.Mesh {
  const dir = b.clone().sub(a);
  const len = dir.length();
  const g = new THREE.CylinderGeometry(radialTop, radius, len, 20, 1);
  const m = new THREE.Mesh(g, material);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return m;
}

/** C1 外側塊スクリューの、骨の外に出るネジ山のない軸の長さ (mm)。ヘッドが後弓に当たらない長さにした推定 */
export const C1_SHANK = 10;

/** 同じ材料の部品を 1 つのメッシュにまとめる (長い固定では部品が数百になり、描画の回数が増えるため)。 */
function mergeParts(group: THREE.Group, material: THREE.Material): THREE.Mesh {
  const parts = group.children as THREE.Mesh[];
  const geoms = parts.map((p) => {
    p.updateMatrix();
    return p.geometry.applyMatrix4(p.matrix);
  });
  const mesh = new THREE.Mesh(mergeGeometries(geoms), material);
  // 部品どうしは重なり合うので、水平断の切り口は部品ごとに張る (頂点の番号の範囲)
  let start = 0;
  mesh.userData.shells = geoms.map((g): [number, number] => {
    const from = start;
    start += g.index!.count;
    return [from, start];
  });
  mesh.name = group.name;
  return mesh;
}

interface ScrewInfo {
  side: Side;
  head: Anchor;
  bone: string;
  cervical: boolean;
  /** ヘッドと、そのもとの位置 (ロッドに合わせて動かす) */
  tulip: THREE.Mesh;
  home: THREE.Vector3;
}

/** 手術のアプローチの向き (椎間板中心から術者側へ、局所座標)。 */
export function approachDirection(kind: ApproachKind, side: Side = "L"): { dir: Local; offsets: Local[] } {
  const s = side === "R" ? -1 : 1;
  const d = (x: number) => (x * Math.PI) / 180;
  switch (kind) {
    case "posterior":
      return { dir: [0, 0, -1], offsets: [[0, 0, 0]] };
    case "posteriorBilateral":
      return { dir: [0, 0, -1], offsets: [[10, 0, 0], [-10, 0, 0]] };
    case "posterolateral":
      return { dir: [s * Math.sin(d(35)), 0, -Math.cos(d(35))], offsets: [[s * 6, 0, 0]] };
    case "lateral":
      return { dir: [s, 0, 0], offsets: [[0, 0, 0]] };
    case "oblique":
      return { dir: [s * Math.sin(d(45)), 0, Math.cos(d(45))], offsets: [[0, 0, 0]] };
    case "anterior":
      return { dir: [0, 0, 1], offsets: [[0, 0, 0]] };
    case "transforaminal":
      return { dir: [s * Math.sin(d(55)), 0, -Math.cos(d(55))], offsets: [[s * 10, 0, -6]] };
    case "interlaminar":
      return { dir: [s * TUBE.dir[0], TUBE.dir[1], TUBE.dir[2]], offsets: [[s * TUBE.lateral, 0, 0]] };
  }
}

/** ケージを入れてくる向き */
const CAGE_APPROACH: Record<CageType, ApproachKind> = { PLIF: "posterior", TLIF: "posterolateral", LLIF: "lateral", OLIF: "oblique", ALIF: "anterior", ACDF: "anterior", TDR: "anterior" };

const APPROACH_NAME: Record<"en" | "ja", Record<ApproachKind, string>> = {
  en: {
    posterior: "Posterior approach",
    posteriorBilateral: "Posterior approach (bilateral)",
    posterolateral: "Posterolateral approach",
    lateral: "Lateral transpsoas approach",
    oblique: "Oblique lateral approach",
    anterior: "Anterior approach",
    transforaminal: "Transforaminal approach",
    interlaminar: "Interlaminar approach",
  },
  ja: {
    posterior: "後方進入",
    posteriorBilateral: "後方 (両側) 進入",
    posterolateral: "後外側進入",
    lateral: "側方 (経腰筋) 進入",
    oblique: "斜側方進入",
    anterior: "前方進入",
    transforaminal: "経椎間孔進入",
    interlaminar: "椎弓間進入",
  },
};

/** 椎間板の中心と高さ (下位椎の局所座標、現在の姿勢)。 */
function discSpace(ctx: SceneContext, joint: string) {
  const lower = below(joint);
  const info = discInfo(ctx.atlas, joint);
  if (!lower || !info) return null;
  const f = ctx.frame(lower);
  if (!f) return null;
  const lk = endplateKey(lower);
  const seg = ctx.segmentFor(lower, ctx.local(`${lk}_sup_ant`));
  const toLowerLocal = (bone: string, id: string) => {
    const w = anchorWorld(ctx, { bone, p: ctx.local(id) });
    seg.updateWorldMatrix(true, false);
    const p = ctx.root.localToWorld(w);
    return seg.worldToLocal(p);
  };
  const ua = toLowerLocal(joint, `${joint}_inf_ant`);
  const up = toLowerLocal(joint, `${joint}_inf_post`);
  const la = v3(ctx.local(`${lk}_sup_ant`));
  const lp = v3(ctx.local(`${lk}_sup_post`));
  const top = ua.clone().add(up).multiplyScalar(0.5);
  const bottom = la.clone().add(lp).multiplyScalar(0.5);
  return {
    lower,
    f,
    seg,
    center: top.clone().add(bottom).multiplyScalar(0.5),
    height: top.distanceTo(bottom),
    antHeight: ua.distanceTo(la),
    postHeight: up.distanceTo(lp),
    up: top.clone().sub(bottom).normalize(),
    depth: la.distanceTo(lp),
    /** 終板に沿った椎間の形 (ケージ・人工椎間板の配置用) */
    gap: discGap([ua.x, ua.y, ua.z], [up.x, up.y, up.z], [la.x, la.y, la.z], [lp.x, lp.y, lp.z], f.left),
  };
}

/**
 * 上下の椎骨の実際の面 (下位椎の座標系 = ds.gap と同じ) から椎間の空きを引く。骨の三角形がなければ undefined。
 */
function discClearance(ctx: SceneContext, joint: string, ds: NonNullable<ReturnType<typeof discSpace>>): DiscClearance | undefined {
  const lowerG = ctx.geometry?.(ds.lower);
  const upperG = ctx.geometry?.(joint);
  if (!lowerG || !upperG) return undefined;
  const upperSeg = ctx.segmentFor(joint, ctx.local(`${joint}_inf_ant`));
  ds.seg.updateWorldMatrix(true, false);
  upperSeg.updateWorldMatrix(true, false);
  const m = ds.seg.matrixWorld.clone().invert().multiply(upperSeg.matrixWorld);
  const P = new Float32Array(upperG.positions.length);
  const v = new THREE.Vector3();
  for (let i = 0; i < P.length; i += 3) {
    v.set(upperG.positions[i], upperG.positions[i + 1], upperG.positions[i + 2]).applyMatrix4(m);
    P[i] = v.x;
    P[i + 1] = v.y;
    P[i + 2] = v.z;
  }
  return boneClearance(ds.gap, lowerG, { positions: P, index: upperG.index });
}

/** 骨に付けて一緒に動かすもの */
type HeldSpec = ImplantSpec | JointLigamentSpec;

/** インプラント・進入路の矢印をまとめて作る。 */
/** 内側半月板の縦の断裂の位置 (幅のうち外縁からの割合。pipeline/meniscus.py の SPLIT と同じ) */
const MENISCUS_SPLIT = 0.36;

interface RimPoint {
  p: THREE.Vector3;
  inward: THREE.Vector3;
  w: number;
  h: number;
  dy: number;
  s: number;
  ds: number;
  /** 外側の向き (X の符号) */
  lateral: number;
}

/** 外縁の線の上の、番号 t (小数) の点 */
function rimAt(rim: RimPoint[], t: number): RimPoint {
  const i = Math.min(rim.length - 2, Math.max(0, Math.floor(t)));
  const f = t - i;
  const [a, b, c, d] = [rim[Math.max(0, i - 1)], rim[i], rim[i + 1], rim[Math.min(rim.length - 1, i + 2)]];
  const mix = (g: (r: RimPoint) => number) => g(b) + (g(c) - g(b)) * f;
  const curve = (g: (r: RimPoint) => number) => {
    const [p, q, r, s] = [g(a), g(b), g(c), g(d)];
    return q + 0.5 * f * (r - p + f * (2 * p - 5 * q + 4 * r - s + f * (3 * (q - r) + s - p)));
  };
  return {
    p: new THREE.Vector3(curve((r) => r.p.x), curve((r) => r.p.y), curve((r) => r.p.z)),
    inward: b.inward.clone().lerp(c.inward, f).normalize(),
    w: mix((r) => r.w), h: mix((r) => r.h), dy: mix((r) => r.dy), s: curve((r) => r.s), ds: mix((r) => r.ds), lateral: b.lateral,
  };
}

/** 断面の中の点。f: 外縁 0〜内縁 1、level: 下の面 0〜上の面 1 */
function meniscusPoint(r: RimPoint, f: number, level: number, displaced = false): THREE.Vector3 {
  // ずれた部分は、骨の高さに合わせて外側へ平行に動く
  const moved = displaced ? Math.min(1, r.s / 4) : 0;
  const base = r.dy * f * (1 - moved) + r.ds * moved;
  const thick = 0.5 + (r.h - 0.5) * (1 - f) ** 1.15;
  return r.p.clone().addScaledVector(r.inward, r.w * f).add(new THREE.Vector3(displaced ? r.s * r.lateral : 0, 0.2 + base + thick * level, 0));
}

/** 円板状半月で残す縁の幅 (mm) と、残す範囲 (外側の中央から前後へ、外縁の点 24 個で数えた数。約 140°) */
const DISCOID_RIM = 8;
const DISCOID_ARC = 9.4;

/** 断面の輪 (下の面を外から内へ、上の面を内から外へ) を並べて、両端にふたをした形。joined の側 (s 初め・e 終わり・o 外・i 内) は、となりとつながるので面を張らない */
function solidBand(rings: THREE.Vector3[][], joined = ""): THREE.BufferGeometry {
  const pos: number[] = [];
  const tri = (...q: THREE.Vector3[]) => q.forEach((p) => pos.push(p.x, p.y, p.z));
  const m = rings[0].length;
  for (let k = 0; k + 1 < rings.length; k++) for (let j = 0; j < m; j++) {
    if ((j === m - 1 && joined.includes("o")) || (j === m / 2 - 1 && joined.includes("i"))) continue;
    const [a, b, c, d] = [rings[k][j], rings[k][(j + 1) % m], rings[k + 1][j], rings[k + 1][(j + 1) % m]];
    tri(a, b, c);
    tri(b, d, c);
  }
  for (const [s, side] of [[rings[0], "s"], [rings[rings.length - 1], "e"]] as const) if (!joined.includes(side)) for (let j = 0; j + 1 < m / 2; j++) {
    tri(s[j], s[j + 1], s[m - 1 - j]);
    tri(s[j + 1], s[m - 2 - j], s[m - 1 - j]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  return toCreasedNormals(g, Math.PI / 6);
}

/** 半月板の一部 (幅の f0〜f1、弧の t0〜t1) の形 */
function meniscusWedge(rim: RimPoint[], f0: number, f1: number, t0 = 0, t1 = rim.length - 1, displaced = false): THREE.BufferGeometry {
  const across = 6;
  const n = Math.max(4, Math.round((t1 - t0) * 6));
  // 断面を一周する点: 下の面を外から内へ、上の面を内から外へ
  const ring = [...Array.from({ length: across + 1 }, (_, i) => [f0 + ((f1 - f0) * i) / across, 0]), ...Array.from({ length: across + 1 }, (_, i) => [f1 - ((f1 - f0) * i) / across, 1])];
  const pos: number[] = [];
  const at = Array.from({ length: n + 1 }, (_, k) => {
    const r = rimAt(rim, t0 + ((t1 - t0) * k) / n);
    return ring.map(([f, level]) => meniscusPoint(r, f, level, displaced));
  });
  const tri = (...q: THREE.Vector3[]) => q.forEach((p) => pos.push(p.x, p.y, p.z));
  const m = ring.length;
  for (let k = 0; k < n; k++) for (let j = 0; j < m; j++) {
    const [a, b, c, d] = [at[k][j], at[k][(j + 1) % m], at[k + 1][j], at[k + 1][(j + 1) % m]];
    tri(a, b, c);
    tri(b, d, c);
  }
  for (const s of [at[0], at[n]]) for (let j = 0; j < across; j++) {
    tri(s[j], s[j + 1], s[m - 1 - j]);
    tri(s[j + 1], s[m - 2 - j], s[m - 1 - j]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  // 角 (30° より鋭い所) は立てたまま、面の中はなめらかにする
  return toCreasedNormals(g, Math.PI / 6);
}

/** 点の格子から、厚みのある膜の形を作る。inner と outer は、面の外向き (行 × 列) に沿った 2 つの面の位置 (mm)。closed: 三角形の向きをそろえる (輪切りの切り口を張るのに要る) */
function sheet(rows: THREE.Vector3[][], inner: number, outer: number | ((j: number, i: number) => number), out?: THREE.Vector3, closed = false): THREE.BufferGeometry {
  const [m, n] = [rows.length, rows[0].length];
  const at = (j: number, i: number) => rows[Math.min(m - 1, Math.max(0, j))][Math.min(n - 1, Math.max(0, i))];
  const normal = (j: number, i: number) => at(j, i + 1).clone().sub(at(j, i - 1)).cross(at(j + 1, i).clone().sub(at(j - 1, i))).normalize();
  // 外向きは、弧のふくらむ側 (平らな膜は out で決める)
  const bulge = out ?? at(m >> 1, n >> 1).clone().multiplyScalar(2).sub(at(m >> 1, 0)).sub(at(m >> 1, n - 1));
  const sign = normal(m >> 1, n >> 1).dot(bulge) < 0 ? -1 : 1;
  const layer = (d: number | ((j: number, i: number) => number)) => rows.map((r, j) => r.map((p, i) => p.clone().addScaledVector(normal(j, i), (typeof d === "number" ? d : d(j, i)) * sign)));
  const [lo, hi] = [layer(inner), layer(outer)];
  const pos: number[] = [];
  const quad = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3, back = false) => (closed && back ? [a, c, b, b, c, d] : [a, b, c, b, d, c]).forEach((p) => pos.push(p.x, p.y, p.z));
  for (let j = 0; j < m - 1; j++) for (let i = 0; i < n - 1; i++) for (const l of [lo, hi]) quad(l[j][i], l[j][i + 1], l[j + 1][i], l[j + 1][i + 1], l === lo);
  for (let i = 0; i < n - 1; i++) for (const j of [0, m - 1]) quad(lo[j][i], lo[j][i + 1], hi[j][i], hi[j][i + 1], j > 0);
  for (let j = 0; j < m - 1; j++) for (const i of [0, n - 1]) quad(lo[j][i], lo[j + 1][i], hi[j][i], hi[j + 1][i], i === 0);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  const creased = toCreasedNormals(g, Math.PI / 4);
  return closed ? creased.setIndex(Array.from({ length: pos.length / 3 }, (_, i) => i)) : creased; // 切り口は索引のある形にだけ張る
}

/** 上から並んだ通り道の、高さ y の点 */
function tendonAt(path: BellyPoint[], y: number): BellyPoint {
  const i = Math.max(0, Math.min(path.length - 2, path.findIndex((x) => x.p.y <= y) - 1));
  const [a, b] = [path[i], path[i + 1]];
  const t = (a.p.y - y) / (a.p.y - b.p.y);
  return { p: a.p.clone().lerp(b.p, t), w: a.w + (b.w - a.w) * t, h: a.h + (b.h - a.h) * t };
}

/** 筋や腱の通り道の 1 点。w: across の向きの半分の太さ、h: それに直交する向きの半分の太さ */
interface BellyPoint {
  p: THREE.Vector3;
  w: number;
  h: number;
}

/** 横の向きが点ごとに変わる膜状の筋・腱の 1 点 */
type SheetPoint = BellyPoint & { across: THREE.Vector3 };

/** 扇形の筋や平たい腱。断面は横に長い楕円で、横の向きは進む向きに直交しなくてよい */
function sheetTube(q: SheetPoint[], grow = 1, radial = 32, per = 10): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(q.map((x) => x.p), false, "centripetal");
  const n = (q.length - 1) * per;
  const pos: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= n; i++) {
    const m = Math.min(q.length - 2, Math.floor(i / per));
    const f = i / per - m;
    const p = curve.getPoint(i / n);
    const across = q[m].across.clone().lerp(q[m + 1].across, f).normalize();
    const normal = curve.getTangent(i / n).cross(across).normalize();
    const w = (q[m].w + (q[m + 1].w - q[m].w) * f) * grow;
    const h = (q[m].h + (q[m + 1].h - q[m].h) * f) * grow;
    for (let j = 0; j < radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      const v = p.clone().addScaledVector(across, Math.cos(a) * w).addScaledVector(normal, Math.sin(a) * h);
      pos.push(v.x, v.y, v.z);
      const [b, c] = [i * radial + j, i * radial + ((j + 1) % radial)];
      if (i < n) idx.push(b, c, b + radial, c, c + radial, b + radial);
    }
  }
  for (const [ring, flip] of [[0, true], [n, false]] as const) {
    const center = pos.length / 3;
    const p = curve.getPoint(ring / n);
    pos.push(p.x, p.y, p.z);
    for (let j = 0; j < radial; j++) {
      const [b, c] = [ring * radial + j, ring * radial + ((j + 1) % radial)];
      idx.push(center, flip ? c : b, flip ? b : c);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** 太さの変わる筋・腱の管。曲線に沿って等間隔に取り直し、両端を丸める (end: 端が細くなり始める長さ、div: 点の間の刻み) */
/** ハムストリングの通り道 (大腿骨の局所座標。l・u・a と、半分の幅・半分の厚さ) と、筋腹の始まりと終わりの点。坐骨結節の位置だけを骨に合わせ、ほかは推定 */
const HAMSTRINGS: [string, [number, number, number, number, number][], number, number][] = [
  ["biceps-femoris", [[-59, -9, -62, 6, 3], [-52, -45, -63, 7, 3.5], [-42, -90, -60, 11, 8], [-22, -160, -54, 17, 13], [2, -230, -52, 18, 14], [22, -300, -56, 14, 11], [34, -360, -60, 8, 6], [40, -400, -54, 5, 3], [42, -415, -44, 4, 2]], 1, 6],
  ["semitendinosus", [[-61, -10, -62, 6, 3], [-57, -45, -64, 6, 3.5], [-53, -90, -64, 10, 8], [-46, -160, -66, 14, 11], [-41, -230, -67, 12, 9], [-41, -300, -68, 6, 5], [-43, -370, -68, 3, 3], [-38, -430, -54, 3, 2.5], [-28, -455, -28, 3, 1.5]], 1, 5],
  ["semimembranosus", [[-50, -4, -62, 6, 2.5], [-49, -60, -50, 7, 3], [-45, -130, -42, 10, 5], [-38, -200, -40, 17, 9], [-36, -270, -44, 18, 11], [-36, -330, -54, 13, 9], [-36, -390, -67, 6, 5], [-34, -425, -50, 5, 3]], 1, 6],
];
/** 大腿直筋の通り道 (大腿骨の局所座標。HAMSTRINGS と同じ並び)。両端だけを骨に合わせ、ほかは推定 */
const RECTUS_FEMORIS: [number, number, number, number, number][] = [[-26, 68, 29, 6, 3], [-25, 42, 36, 6, 4], [-22, 5, 38, 9, 7], [-16, -70, 37, 16, 11], [-10, -160, 36, 18, 12], [-3, -250, 34, 14, 9], [3, -320, 29, 9, 4], [6, -362, 24, 9, 3], [8, -384, 20, 9, 2.5]];
/** 坐骨結節からはがれて縮む量 (mm。推定) */
const HAMSTRING_GAP = 45;
/** 坐骨神経。坐骨結節のすぐ外側を通り、大腿二頭筋の深い側を下りる */
const SCIATIC = [[-46, 32, -46], [-32, 5, -58], [-28, -30, -58], [-24, -70, -46], [-14, -130, -32], [-2, -200, -28], [4, -270, -33], [6, -330, -46]] as const;

/** 帯の幅 (-1〜1) のうち a〜b だけの細い帯 */
const bellyStrip = (q: BellyPoint[], across: THREE.Vector3, a: number, b: number): BellyPoint[] =>
  q.map((x) => ({ p: x.p.clone().addScaledVector(across, (x.w * (a + b)) / 2), w: (x.w * (b - a)) / 2, h: x.h }));

/** Kuwada 分類の断端の間隔 (mm)。型の範囲 (3 cm まで、3〜6 cm、6 cm を超える) の中から選んだ値。I 型は幅の 45% だけが切れる (推定) */
export const KUWADA_GAP = { I: 15, II: 25, III: 45, IV: 70 } as const;
/** Lafosse 分類の、上・中・下の 3 分の 1 の腱の端の位置 (10 が付着部、7 が関節窩の前。推定) */
export const LAFOSSE_ENDS: Record<0 | 1 | 2 | 3 | 4 | 5, [number, number, number]> = { 0: [10, 10, 10], 1: [10, 10, 10], 2: [8.3, 10, 10], 3: [7.9, 8.2, 10], 4: [7.2, 7.3, 7.4], 5: [6.6, 6.7, 6.8] };

function bellyTube(q: BellyPoint[], across: THREE.Vector3, end: [number, number], grow = 1, div = 40): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(q.map((x) => x.p), false, "centripetal");
  const len = curve.getLengths((q.length - 1) * div);
  const total = len[len.length - 1];
  const n = Math.ceil(total / 1.2);
  const at = Array.from({ length: n + 1 }, (_, k) => {
    const d = (total * k) / n;
    const f = Math.max(0, len.findIndex((x) => x >= d - 1e-6)) / div;
    const m = Math.min(q.length - 2, Math.floor(f));
    const mix = (a: number, b: number) => a + (b - a) * (f - m);
    const round = Math.min(...[[d, end[0]], [total - d, end[1]]].map(([x, e]) => (x >= e ? 1 : Math.sqrt(Math.max(0.0025, 1 - (1 - x / e) ** 2)))));
    return { p: curve.getPointAt(k / n), w: mix(q[m].w, q[m + 1].w) * grow * Math.sqrt(round), h: mix(q[m].h, q[m + 1].h) * grow * round };
  });
  return buildTube(at.map((x) => x.p), at.map((x) => x.w), 24, 2, { ap: at.map(() => across), widths: at.map((x) => x.h) });
}

/** 大腿骨遠位の腫瘍 (大腿骨の局所座標): 骨の中の病巣と、骨の外のかたまりの、中心と半径 (mm。推定) */
/** 成長ロッドの筒 (磁石で伸びる部分) の半径・長さ (mm) と、上下の固定のあいだでの高さの割合 (推定) */
const ACTUATOR = { radius: 4.5, length: 70, at: 0.55 };
const FEMORAL_TUMOR: [Vec3, Vec3][] = [[[-4, -371, -2], [23, 23, 12]], [[-29, -367, -7], [19, 20, 19]]];

/** 合指症の皮膚の色 (皮弁と植皮は見分けるための色) */
const SKIN_COLORS: Record<SkinKind, number> = { skin: 0xf0c6ac, nail: 0xf7d3c8, raw: 0xb4473c, flap: 0xf0a04b, graft: 0x6fb7a6, bed: 0xe8948c };
const legMaterial = (color: number) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetUnits: 400 }); // 骨にめり込んだ壁の縁が、骨の切り口に線になって出ないように奥へずらす

/** 同じ点の数の輪を順につなぎ、両端をふさいだ立体 */
function loft(rings: THREE.Vector3[][], capped = true): THREE.BufferGeometry {
  const n = rings[0].length;
  const index: number[] = [];
  for (let r = 0; r + 1 < rings.length; r++)
    for (let i = 0; i < n; i++) {
      const [a, b, c, d] = [r * n + i, r * n + ((i + 1) % n), (r + 1) * n + i, (r + 1) * n + ((i + 1) % n)];
      index.push(a, c, b, b, c, d);
    }
  if (capped) for (const r of [0, rings.length - 1]) for (const f of THREE.ShapeUtils.triangulateShape(rings[r].map((p) => new THREE.Vector2(p.x, p.z)), [])) index.push(...f.map((i) => r * n + i));
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(rings.flat().flatMap((p) => p.toArray()), 3));
  geo.setIndex(index);
  geo.computeVertexNormals();
  return geo;
}

/** 端にふたをしない loft */
const loftOpen = (rings: THREE.Vector3[][]) => loft(rings, false);

/** 通り道の、at の近くだけを size mm ふくらませる (腱のこぶ)。dir: 腱の向き */
function knot(q: BellyPoint[], at: THREE.Vector3, dir: THREE.Vector3, size: number): BellyPoint[] {
  const curve = new THREE.CatmullRomCurve3(q.map((x) => x.p), false, "centripetal");
  const n = (q.length - 1) * 12;
  return Array.from({ length: n + 1 }, (_, k) => {
    const [i, f] = [Math.min(q.length - 2, Math.floor(k / 12)), k / 12];
    const t = f - i;
    const p = curve.getPoint(k / n);
    const d = p.clone().sub(at).dot(dir) / 2.6;
    const grow = size * Math.exp(-d * d);
    return { p, w: q[i].w + (q[i + 1].w - q[i].w) * t + grow, h: q[i].h + (q[i + 1].h - q[i].h) * t + grow };
  });
}

/** 上方の関節唇の剥離 (SLAP 損傷): 縁から外へ・面から外へ浮く量 (mm) と、角度 (上が 0°、前が +) ごとの割合。推定 */
const SLAP_MOVE = [2.2, 4.2] as const;
/** バケツ柄状に外れた縁が、関節の中へ動く量 [縁から外へ, 面から外へ] (mm。推定) */
const SLAP_HANDLE = [-8, 2.2] as const;
const slapLift = (deg: number): number => {
  const d = deg > 180 ? deg - 360 : deg;
  return THREE.MathUtils.smoothstep(d, -66, -26) * (1 - THREE.MathUtils.smoothstep(d, 16, 46));
};

/** 手関節の全固定術で骨のすき間に詰める移植骨の位置 (前腕の局所座標。背側の半分) */
const WRIST_FUSION_GRAFT: Vec3[] = [
  [-5, -49.2, 0.9], [-11.5, -47.2, 1.8], [-8, -48.1, 2], [-1.6, -50, 2.1], [-5.1, -47.8, 3.6], [-12.3, -46.1, 4.4], [-7.7, -46.4, 4.7],
  [-16, -47, 1.5], [-19, -46.5, 2.5], [-17.5, -46.5, 5],
  [-15.6, -57.6, 1.6], [-18.2, -56.9, 3.3], [-14.9, -54.9, 3.5], [-17.6, -54.9, 5.6],
  [-11.8, -57.6, 1.9], [-8.8, -58.1, 2.3], [-14.5, -56.2, 2.7], [-5.6, -58.5, 4.4], [-7.3, -56.2, 5.2],
  [-8.7, -73, -1.6], [-14.3, -74.2, -0.6], [-6.2, -71.8, -0.3], [-11.3, -73.4, 0.4], [-13.9, -73.6, 2],
];

/** Graf 分類の模式図の色 */
const GRAF_COLORS = { bone: "#efe6cf", head: "#7f9db5", cartilage: "#a9cfe0", labrum: "#e05a4a", baseline: "#ffffff", alpha: "#ffd24d", beta: "#7ee08a" } as const;

/** Habermeyer 分類の型ごとに、長頭腱が溝から内側へずれる量 (mm。推定) */
const PULLEY_SHIFT = [0, 2.5, 3.5, 8, 9] as const;
const PULLEY_TINT = "#4fb6b0";

export class Implants {
  readonly group = new THREE.Group();
  private readonly attached: THREE.Object3D[] = [];
  private readonly screws: ScrewInfo[] = [];
  private readonly rods: { side: Side; mesh: THREE.Mesh; key: string; radius: number; actuator?: THREE.Mesh }[] = [];
  private readonly struts: Strut[] = [];
  /** 2 つの骨の間に渡り、骨が動くたびに形を作り直す血管 */
  private readonly vessels: ((ctx: SceneContext) => void)[] = [];
  private readonly materials = {
    ti: MATERIALS.titanium(),
    plate: MATERIALS.plate(),
    rod: MATERIALS.rod(),
    peek: MATERIALS.peek(),
    carbon: MATERIALS.carbon(),
    bloodCyst: new THREE.MeshStandardMaterial({ color: 0xb23a3f, roughness: 0.45 }), // 動脈瘤様骨嚢腫の、血のたまった部屋
    onion: new THREE.MeshStandardMaterial({ color: 0xe6d3a3, roughness: 0.85, side: THREE.DoubleSide }), // 骨膜の新しい骨の層
    onionDark: new THREE.MeshStandardMaterial({ color: 0xb8925a, roughness: 0.85, side: THREE.DoubleSide }), // 同じ。重なりが見えるように 1 層おきに濃くする
    vest: new THREE.MeshStandardMaterial({ color: 0xcfdbe6, roughness: 0.8, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false }), // ハローのベスト。中の胸郭が見えるように透かす
    cement: MATERIALS.cement(),
    polyethylene: MATERIALS.polyethylene(),
    tube: MATERIALS.tube(),
    ligament: MATERIALS.ligament(),
    membrane: MATERIALS.membrane(),
    retinaculum: new THREE.MeshStandardMaterial({ color: 0xdfe6ea, roughness: 0.6, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false }), // 中の神経が見えるように透かす
    plantar: MATERIALS.plantar(),
    coalition: MATERIALS.coalition(),
    duraEdge: new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.8 }),
    csf: new THREE.MeshStandardMaterial({ color: 0x9fd3ee, roughness: 0.8 }),
    rootlet: new THREE.MeshStandardMaterial({ color: 0x6f6a78, roughness: 0.8 }),
    thickFlavum: new THREE.MeshStandardMaterial({ color: 0xc47a3a, roughness: 0.8 }),
    // 断面の板。骨の切り口の縁が細い線になって透けないよう、奥行きを手前へずらして描く
    tumorLow: new THREE.MeshStandardMaterial({ color: 0xdcaee0, roughness: 0.75, polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -400 }),
    tumorFlat: new THREE.MeshStandardMaterial({ color: 0x9b4d96, roughness: 0.75, polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -400 }),
    cutLine: new THREE.MeshStandardMaterial({ color: 0xd81e2c, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -600 }),
    reactiveZone: new THREE.MeshStandardMaterial({ color: 0xf0a24a, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -200 }),
    sectionMuscle: new THREE.MeshStandardMaterial({ color: 0xa8615a, roughness: 0.85 }),
    deepMuscle: new THREE.MeshStandardMaterial({ color: 0x7c4a50, roughness: 0.85 }),
    muscleEdema: new THREE.MeshStandardMaterial({ color: 0xf0a860, roughness: 0.8 }),
    muscleBlood: new THREE.MeshStandardMaterial({ color: 0xc8141f, roughness: 0.6 }),
    muscleFiber: new THREE.MeshStandardMaterial({ color: 0xd99a90, roughness: 0.8 }),
    degloveFluid: new THREE.MeshStandardMaterial({ color: 0x7d2328, roughness: 0.5 }),
    pseudocapsule: new THREE.MeshStandardMaterial({ color: 0x8c6bb0, roughness: 0.8 }),
    skinBand: new THREE.MeshStandardMaterial({ color: 0xe8b591, roughness: 0.8 }),
    perforator: new THREE.MeshStandardMaterial({ color: 0xd8202a, roughness: 0.6 }),
    drainTube: new THREE.MeshStandardMaterial({ color: 0x5fb8c9, roughness: 0.4 }),
    hematoma: new THREE.MeshStandardMaterial({ color: 0xa83232, roughness: 0.7 }),
    softCallus: new THREE.MeshStandardMaterial({ color: 0x8fc4e8, roughness: 0.6 }),
    hardCallus: new THREE.MeshStandardMaterial({ color: 0xe0a04c, roughness: 0.85 }),
    cuttingCone: new THREE.MeshStandardMaterial({ color: 0x9b4d96, roughness: 0.7 }),
    corticalBand: new THREE.MeshStandardMaterial({ color: 0xf7f1e2, roughness: 0.8 }),
    nucleus: new THREE.MeshStandardMaterial({ color: 0xd9705a, roughness: 0.8 }),
    bulgingDisc: new THREE.MeshStandardMaterial({ color: 0x7ea6a0, roughness: 0.8 }),
    muscleSection: new THREE.MeshStandardMaterial({ color: 0xa8483f, roughness: 0.8 }),
    fat: MATERIALS.fat(),
    vacuum: MATERIALS.vacuum(),
    pulley: MATERIALS.pulley(),
    thickPulley: MATERIALS.thickPulley(),
    artery: MATERIALS.artery(),
    stillArtery: MATERIALS.stillArtery(),
    synovium: MATERIALS.synovium(),
    sheathPus: new THREE.MeshStandardMaterial({ color: 0xd9c34a, roughness: 0.4, transparent: true, opacity: 0.62, depthWrite: false }),
    irrigation: new THREE.MeshStandardMaterial({ color: 0x4aa3d8, roughness: 0.35 }),
    skinDepth: new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true, side: THREE.DoubleSide }),
    fingerSkin: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, transparent: true, side: THREE.DoubleSide }),
    floatingSkin: new THREE.MeshStandardMaterial({ color: 0xf0c6ac, roughness: 0.7, transparent: true, opacity: 0.72 }),
    skinFlap: new THREE.MeshStandardMaterial({ color: 0xf0a04b, roughness: 0.7, side: THREE.DoubleSide }),
    /** 爪の板 */
    nailPlate: new THREE.MeshStandardMaterial({ color: 0xfbe6df, roughness: 0.3, transparent: true, opacity: 0.42, side: THREE.DoubleSide }),
    /** グロムス腫瘍 (赤から青紫) */
    glomus: new THREE.MeshStandardMaterial({ color: 0x8a2350, roughness: 0.5 }),
    ink: new THREE.MeshStandardMaterial({ color: 0x4a2a8c, roughness: 0.6 }),
    boneBridge: new THREE.MeshStandardMaterial({ color: 0xf2b8a0, roughness: 0.7 }),
    /** 癒着 (かたい線維の膜とすじ) */
    adhesion: new THREE.MeshStandardMaterial({ color: 0xe7a08f, roughness: 0.75 }),
    bursa: new THREE.MeshStandardMaterial({ color: 0xd98a7c, roughness: 0.35, transparent: true, opacity: 0.5, depthWrite: false }),
    bursaFluid: new THREE.MeshStandardMaterial({ color: 0xe6b04e, roughness: 0.4 }),
    crystal: new THREE.MeshStandardMaterial({ color: 0xf08c3c, roughness: 0.85 }),
    tophus: new THREE.MeshStandardMaterial({ color: 0xe8c65a, roughness: 0.8, transparent: true, opacity: 0.6 }), // 下の骨の削れが見えるように透かす
    edema: new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, depthWrite: false, roughness: 0.7 }),
    tgct: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, side: THREE.DoubleSide }),
    drain: new THREE.MeshStandardMaterial({ color: 0x57b6c9, roughness: 0.35 }),
    nerve: MATERIALS.nerve(),
    pressedNerve: MATERIALS.pressedNerve(),
    muscle: MATERIALS.muscle(),
    graft: MATERIALS.graft(),
    /** 骨に付いて見分けにくくなった移植骨 */
    healedGraft: Object.assign(MATERIALS.graft(), { opacity: 0.3, depthWrite: false }),
    spur: new THREE.MeshStandardMaterial({ color: 0xe39a45, roughness: 0.75 }),
    inflamed: new THREE.MeshStandardMaterial({ color: 0xd8482f, roughness: 0.7 }),
    carpalLigament: new THREE.MeshStandardMaterial({ color: 0xdfe9f2, roughness: 0.7, transparent: true, opacity: 0.42, depthWrite: false }),
    cartilageWear: new THREE.MeshStandardMaterial({ color: 0xf2a922, roughness: 0.7 }),
    cartilageWearFar: new THREE.MeshStandardMaterial({ color: 0xffb020, roughness: 0.7, side: THREE.DoubleSide, transparent: true, opacity: 0.34, depthWrite: false }),
    capsule: new THREE.MeshStandardMaterial({ color: 0xd8a184, roughness: 0.6, side: THREE.DoubleSide }),
    frozenCapsule: new THREE.MeshStandardMaterial({ color: 0xcf5a45, roughness: 0.65, side: THREE.DoubleSide }),
    silicone: new THREE.MeshStandardMaterial({ color: 0x6fb7e6, roughness: 0.4 }),
    ossicle: new THREE.MeshStandardMaterial({ color: 0xf0c98a, roughness: 0.8 }),
    paleTendon: new THREE.MeshStandardMaterial({ color: 0xeadfc4, roughness: 0.55 }),
    veiledTendon: new THREE.MeshStandardMaterial({ color: 0xeadfc4, roughness: 0.55, transparent: true, opacity: 0.35, depthWrite: false }),
    // 骨の上に広がる帯。骨と見分けられるように青く透かす
    veiledBand: new THREE.MeshStandardMaterial({ color: 0x5fa3d0, roughness: 0.55, transparent: true, opacity: 0.55, depthWrite: false }),
    sclerosis: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 }), // 病巣のまわりで硬くなった骨
    heat: new THREE.MeshStandardMaterial({ color: 0xff9a3c, roughness: 0.6, transparent: true, opacity: 0.4, depthWrite: false }), // 電極で焼ける範囲
    // うしろの神経と動脈を見せながら、筋そのものも分かる濃さ
    sheerMuscle: new THREE.MeshStandardMaterial({ color: 0xb5524a, roughness: 0.6, transparent: true, opacity: 0.55, depthWrite: false }),
    pus: new THREE.MeshStandardMaterial({ color: 0xd9c34a, roughness: 0.55 }),
    bead: new THREE.MeshStandardMaterial({ color: 0x6fa8c9, roughness: 0.6 }),
    chondral: new THREE.MeshStandardMaterial({ color: 0x7fc4d8, roughness: 0.45 }),
    looseBody: new THREE.MeshStandardMaterial({ color: 0xf2d06b, roughness: 0.55 }),
    extraDigit: new THREE.MeshStandardMaterial({ color: 0xe0b354, roughness: 0.65, side: THREE.DoubleSide }),
    omovertebral: new THREE.MeshStandardMaterial({ color: 0x4fc04f, emissive: 0x1c5a1c, roughness: 0.7 }),
    tape: new THREE.MeshStandardMaterial({ color: 0x7fb7d6, roughness: 0.85, side: THREE.DoubleSide }),
    wastedMuscle: new THREE.MeshStandardMaterial({ color: 0xcfa79c, roughness: 0.7, transparent: true, opacity: 0.2, depthWrite: false }),
    paralysed: new THREE.MeshStandardMaterial({ color: 0xcfa79c, roughness: 0.7 }),
    transfer: new THREE.MeshStandardMaterial({ color: 0x5b86b8, roughness: 0.65 }),
    /** 骨セメントのまわりにできた膜 */
    inducedMembrane: new THREE.MeshStandardMaterial({ color: 0xe0707a, roughness: 0.7, transparent: true, opacity: 0.42, depthWrite: false }),
    /** 腱固定に使う束。指背腱膜の赤と青から見分ける */
    meniscalTunnel: new THREE.MeshStandardMaterial({ color: 0x4a3f38, roughness: 0.9 }),
    meniscalGraft: new THREE.MeshStandardMaterial({ color: 0x7fc47a, roughness: 0.55, side: THREE.DoubleSide }),
    slingTendon: new THREE.MeshStandardMaterial({ color: 0x7fc47a, roughness: 0.55 }),
    transferTendon: new THREE.MeshStandardMaterial({ color: 0xa9c4e0, roughness: 0.55 }),
    cervicalRib: new THREE.MeshStandardMaterial({ color: 0x8fb573, roughness: 0.75 }),
    veiledMuscle: new THREE.MeshStandardMaterial({ color: 0xb5524a, roughness: 0.6, transparent: true, opacity: 0.22, depthWrite: false }),
    // 下腿の区画の塗り分け
    muscleA: legMaterial(0xc8453f),
    muscleB: legMaterial(0xe0913c),
    muscleC: legMaterial(0x94508f),
    muscleD: legMaterial(0xdb8494),
    fascia: legMaterial(0xf0ece2),
    skin: legMaterial(0xe3bd9a),
    clearSkin: new THREE.MeshStandardMaterial({ color: 0xe3bd9a, roughness: 0.75, transparent: true, opacity: 0.45, depthWrite: false }),
    woundEdge: new THREE.MeshStandardMaterial({ color: 0xb3342c, roughness: 0.6 }),
    periosteum: new THREE.MeshStandardMaterial({ color: 0xd98a76, roughness: 0.7, transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false }),
    bruised: new THREE.MeshStandardMaterial({ color: 0x8a3f5c, roughness: 0.75, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false }),
    tendon: MATERIALS.tendon(),
    tether: MATERIALS.tether(),
    meniscus: MATERIALS.meniscus(),
    tumor: new THREE.MeshStandardMaterial({ color: 0x9b4d96, roughness: 0.75 }),
    ganglion: new THREE.MeshStandardMaterial({ color: 0x8fc7d8, roughness: 0.25, transparent: true, opacity: 0.72 }),
    cuffGraft: new THREE.MeshStandardMaterial({ color: 0xe8a24a, roughness: 0.9, transparent: true, opacity: 0.8, side: THREE.DoubleSide }),
    porous: new THREE.MeshStandardMaterial({ color: 0x5f6b78, roughness: 0.95, metalness: 0.3, side: THREE.DoubleSide }),
    exostosis: new THREE.MeshStandardMaterial({ color: 0xe6d9bd, roughness: 0.7 }),
    cartilageCap: new THREE.MeshStandardMaterial({ color: 0x9fc4e0, roughness: 0.45 }),
    cystFluid: new THREE.MeshStandardMaterial({ color: 0xe8c35a, roughness: 0.25, transparent: true, opacity: 0.55, depthWrite: false }),
    cavity: new THREE.MeshStandardMaterial({ color: 0xc9a67c, roughness: 0.9, side: THREE.BackSide }),
    stemMembrane: new THREE.MeshStandardMaterial({ color: 0xd8482f, roughness: 0.8, transparent: true, opacity: 0.42, depthWrite: false }),
    nonunionCallus: new THREE.MeshStandardMaterial({ color: 0xe8b878, roughness: 0.9, transparent: true, opacity: 0.75, side: THREE.DoubleSide }),
    callus: new THREE.MeshStandardMaterial({ color: 0xe8b878, roughness: 0.9, transparent: true, opacity: 0.6 }),
    tornMeniscus: MATERIALS.tornMeniscus(),
  };
  private readonly lineMaterials: LineMaterial[] = [];

  /** 進入路の名前 */
  readonly labels: CSS2DObject[] = [];
  private readonly locale: "en" | "ja";
  /** アキレス腱が切れている側。縫合糸はそれぞれの断端に掛かっただけの形にする */
  private readonly tornTendons: ReadonlySet<Side>;
  /** 上腕二頭筋の遠位腱をボタンで留めた側。腱の端を橈骨の孔の中まで描く */
  private readonly dockedBiceps: ReadonlySet<Side>;
  /** 示指の屈筋腱を縫い合わせた側 */
  private readonly suturedFlexor: ReadonlySet<Side>;
  /** 長頭腱を上腕骨に縫い付けた側 */
  private readonly tenodesed: ReadonlySet<Side>;
  /** 術野の外から入ってくる部品 (`enter`)。dir は親の座標での引き出す向きと距離 */
  private readonly moving: { object: THREE.Object3D; base: THREE.Vector3; out: THREE.Vector3 }[] = [];

  private readonly cements: { mesh: THREE.Mesh; bone: string; fill: number }[] = [];
  /** ふくらみながら現れるセメントと、その体積の割合 */
  private readonly growing = new Set<THREE.Object3D>();
  private growth = 1;

  /** entering に挙げたもの (specs の要素) は `enter(t)` で外から入れて見せられる */
  constructor(ctx: SceneContext, specs: HeldSpec[], arrows: ArrowSpec[] = [], locale: "en" | "ja" = "en", entering: ReadonlySet<HeldSpec> = new Set()) {
    this.locale = locale;
    this.tornTendons = new Set(specs.flatMap((s) => (s.kind === "achilles" && s.torn ? [s.side] : [])));
    this.suturedFlexor = new Set(specs.flatMap((s) => (s.kind === "flexorCoreSuture" ? [s.side] : [])));
    this.tenodesed = new Set(specs.flatMap((s) => (s.kind === "bicepsTenodesisSuture" ? [s.side] : [])));
    this.dockedBiceps = new Set(specs.flatMap((s) => (s.kind === "bicepsButton" ? [s.side] : [])));
    this.group.name = "implants";
    const track = (s: HeldSpec, build: () => void) => {
      const [a, g] = [this.attached.length, this.group.children.length];
      build();
      const made = [...this.attached.slice(a), ...this.group.children.slice(g)];
      // どの部品の形かを、色の説明 (`viewer.drawnColors`) で引けるように残す
      for (const object of made) object.userData.kind = s.kind;
      if (!entering.has(s)) return;
      for (const object of made) this.addMoving(ctx, s, object);
    };
    for (const s of specs) if (s.kind !== "rod") track(s, () => this.add(ctx, s));
    for (const s of specs) if (s.kind === "rod") track(s, () => this.addRod(s.side, s.diameter, s.growing));
    for (const a of arrows) this.addArrow(ctx, a);
    this.update(ctx);
  }

  /** 部品の入ってくる向きを決める。骨に付くものは骨の座標、骨をまたぐもの (プレート・ロッドなど) は atlas 座標。 */
  private addMoving(ctx: SceneContext, s: HeldSpec, object: THREE.Object3D): void {
    const out = new THREE.Vector3();
    const local = (bone: string, d: Local) => {
      const f = ctx.frame(bone);
      return f ? out.set(...dirFromLocal(f, d)) : out;
    };
    const lateral = (side: Side | undefined): Local => [side === "R" ? -1 : 1, 0, 0];
    switch (s.kind) {
      case "screw":
      case "parsScrew":
      case "epiphysisScrew":
      case "femoralNeckScrew":
      case "hipStem":
      case "hipHead":
      case "acetabularCup":
      case "femoralNail":
      case "elasticNail":
      case "femoralShaftNail":
      case "femoralShaftLock":
      case "femoralLag":
      case "femoralLock":
      case "paoScrew":
      case "fibularPlate":
      case "fibularLag":
      case "malleolarScrew":
      case "lateralTibialPlate":
      case "raftScrews":
      case "mtp1Plate":
      case "mtp1LagScrew":
      case "metatarsal1Plate":
      case "calcanealPlate":
      case "calcanealFacetScrews":
      case "metacarpalScrew":
      case "scaphoidScrew":
      case "forearmPlate":
      case "talarScrew":
      case "lisfrancScrew":
      case "tmtPlate":
      case "tmtWire":
      case "glenoidPlate":
      case "scapularBodyPlate":
      case "scapularNeckPlate":
      case "wristProsthesis":
      case "metatarsalCallus":
      case "claviclePlate":
      case "posteriorIliacScrew":
      case "iliosacralScrew":
      case "transsacralScrew":
      case "tensionBand":
      case "brimPlate":
      case "columnScrews":
      case "anteriorColumnScrew":
      case "acl":
      case "aclTunnels":
      case "aclGraft":
      case "pcl":
      case "pclTunnels":
      case "pclGraft":
      case "achilles":
      case "heelBursa":
      case "heelAnchors":
      case "heelSutures":
      case "heelAvulsionScrew":
      case "achillesSuture":
      case "patellarTendon":
      case "quadricepsTendon":
      case "quadricepsSuture":
      case "patellarTunnels":
      case "patellarSuture":
      case "tfcc":
      case "tfccTunnel":
      case "tfccSuture":
      case "scapholunate":
      case "lunotriquetral":
      case "scapholunateWires":
      case "lunotriquetralWire":
      case "scapholunateAnchor":
      case "scapholunateSuture":
      case "thumbUcl":
      case "deltoidAnchor":
      case "deltoidSuture":
      case "thumbUclAnchor":
      case "thumbUclSuture":
      case "distalBiceps":
      case "cavusScrew":
      case "bicepsTunnel":
      case "ringFdpAnchor":
      case "ringFdpSuture":
      case "tricepsTunnels":
      case "tricepsSutures":
      case "bicepsButton":
      case "hipLabrum":
      case "hipLabrumAnchors":
      case "elbowLucl":
      case "hamateScrews":
      case "metacarpalBaseWire":
      case "navicularPlate":
      case "cuboidPlate":
      case "coronoidScrew":
      case "luclAnchor":
      case "elbowUcl":
      case "epicondyleScrew":
      case "uclTunnels":
      case "uclGraft":
      case "terminalExtensor":
      case "supracondylarPin":
      case "lateralCondylePin":
      case "rolandoPlate":
      case "rolandoScrews":
      case "bennettWire":
      case "phalanxWire":
      case "dipFusionScrew":
      case "radialStyloidScrew":
      case "talarBodyScrew":
      case "talarProcessScrew":
      case "calcanealProcessScrew":
      case "metatarsalWire":
      case "halluxPhalanxWire":
      case "buddyTape":
      case "siliconePip":
      case "malletBlockWire":
      case "malletJointWire":
      case "inducedMembrane":
      case "akinScrew":
      case "shoulderFusionScrew":
      case "clavicleNail":
      case "meniscalTunnels":
      case "meniscalPlugs":
      case "meniscalGraftSutures":
      case "olecranonPlate":
      case "kneeFusionNail":
      case "remplissageAnchors":
      case "remplissageSutures":
      case "tendonTransferScrew":
      case "lapidusScrew":
      case "slingAnchor":
      case "centralSlipAnchor":
      case "centralSlipSuture":
      case "pipWire":
      case "radialHeadScrew":
      case "radialHeadProsthesis":
      case "coreDecompression":
      case "shoulderCapsule":
      case "labrum":
      case "labrumAnchors":
      case "labrumSutures":
      case "slapAnchors":
      case "slapSutures":
      case "haloRing":
      case "haloVest":
      case "haloRods":
      case "hipFusionScrews":
      case "resurfacingHead":
      case "boneLesion":
      case "tmtGraft":
      case "closingWedgePlate":
      case "tibialFixatorPins":
      case "tibialFixatorBar":
      case "distalRadiusWires":
      case "patellaPlates":
      case "wristFixatorPins":
      case "wristFixatorBar":
      case "retrogradeFemoralNail":
      case "retrogradeFemoralLocks":
      case "dorsalBridgePlate":
      case "dorsalBridgeScrews":
      case "fibularNail":
      case "fibularNailLocks":
      case "phalanxFixatorPins":
      case "phalanxFixatorBar":
      case "ankleFixatorPins":
      case "ankleFixatorBars":
      case "pilonPlate":
      case "blountWires":
      case "radialElasticNail":
      case "ulnarElasticNail":
      case "humeralElasticNail":
      case "freibergWires":
      case "phalanxGraft":
      case "condylarCement":
      case "antibioticBeads":
      case "tibialCone":
      case "revisionStem":
      case "lesserTuberosityFractureScrews":
      case "lesserTuberosityScrews":
      case "drujPins":
      case "capitellarScrew":
      case "chopartWire":
      case "tripleScrew":
      case "transferScrew":
      case "drujScrew":
      case "syndesmoticScrew":
      case "pclChipScrew":
      case "tibiofibularButton":
      case "segondScrew":
      case "anterolateral":
      case "hoffaScrew":
      case "ischialScrew":
      case "capitateScrew":
      case "malleolarStressScrew":
      case "olecranonStressScrew":
      case "sttSpurs":
      case "cmcSpurs":
      case "kneeSpurs":
      case "sttStaple":
      case "sttFiller":
      case "weilScrew":
      case "plantarPlateSutures":
      case "trapeziumScrew":
      case "trochlearTape":
      case "osAcromialeFixation":
      case "aiisScrew":
      case "asisScrew":
      case "hamstringAnchors":
      case "femoralAugmentationPlate":
      case "tibialRod":
      case "ringFixator":
      case "tibialRegenerate":
      case "kneeFixatorPins":
      case "kneeFixatorBars":
      case "poplitealArtery":
      case "acLigament":
      case "ccLigaments":
      case "sternoclavicular":
      case "thoracicOutlet":
      case "longThoracicNerve":
      case "trapezius":
      case "omovertebralBone":
      case "extraThumb":
      case "thumbRadialFlap":
      case "polydactylyWire":
      case "radialPalsy":
      case "volkmann":
      case "aclRevision":
      case "pectoralisTransfer":
      case "aitfl":
      case "palmarisLongus":
      case "deltoid":
      case "wristExtensors":
      case "elbowFlexors":
      case "medianForearm":
      case "ringFlexor":
      case "triceps":
      case "pesAnserinus":
      case "snappingBand":
      case "iliotibialBand":
      case "radialForearm":
      case "legCompartments":
      case "openWound":
      case "carpalTendons":
      case "ulnarNerve":
      case "radialNerve":
      case "jonesScrew":
      case "hipMuscles":
      case "ankleFusionScrew":
      case "ankleProsthesis":
      case "flexorCarpiRadialis":
      case "cmcTendonStrip":
      case "cmcTendonBall":
      case "femoralCerclage":
      case "peroneusBrevis":
      case "tibialisPosterior":
      case "flexorDigitorum":
      case "palmarCord":
      case "peronealTendons":
      case "posteriorFlap":
      case "adductorMagnus":
      case "pectoralisMajor":
      case "mcpVolarPlate":
      case "thumbVolarPlate":
      case "thumbExtensor":
      case "firstCompartment":
      case "plantarFascia":
      case "plantarPlate":
      case "mortonNerve":
      case "tarsalCoalition":
      case "retinaculumAnchors":
      case "retinaculumSutures":
      case "sinusTarsiImplant":
      case "heelSlideScrew":
      case "humeralShaftPlate":
      case "triplaneScrew":
      case "chevronScrew":
      case "scarfScrews":
      case "distalClaviclePlate":
      case "hipScrewPlate":
      case "valgusOsteotomyPlate":
      case "varusOsteotomyPlate":
      case "osborne":
      case "medianNerve":
      case "flexorRetinaculum":
      case "fingerFlexor":
      case "flexorCoreSuture":
      case "flexorEdgeSuture":
      case "posterolateral":
      case "plcTunnels":
      case "plcGraft":
      case "mcl":
      case "mclTunnels":
      case "mclGraft":
      case "lateralAnkle":
      case "ankleAnchors":
      case "ankleSutures":
      case "mpfl":
      case "mpflAnchors":
      case "mpflGraft":
      case "menisci":
      case "eminenceTunnel":
      case "eminenceSuture":
      case "meniscusSutures":
      case "longBiceps":
      case "bicepsTenodesisAnchor":
      case "bicepsTenodesisSuture":
      case "subscapularis":
      case "subscapularisAnchors":
      case "subscapularisSutures":
      case "infraspinatus":
      case "lowerTrapezius":
      case "trapeziusGraft":
      case "trapeziusGraftSutures":
      case "trapeziusWeave":
      case "capsuleGraft":
      case "capsuleAnchors":
      case "capsuleSutures":
      case "supraspinatus":
      case "tuberosityAnchors":
      case "tuberositySutures":
      case "cuffAnchors":
      case "cuffSutures":
      case "latarjetScrews":
      case "distalHumeralPlate":
      case "distalHumeralScrews":
      case "distalFemoralPlate":
      case "condyleScrews":
      case "symphysealPlate":
      case "posteriorWallPlate":
      case "posteriorWallLag":
      case "glenoidBaseplate":
      case "glenosphere":
      case "anatomicHead":
      case "rootTunnel":
      case "rootSuture":
      case "discoidSutures":
      case "elbowProsthesis":
      case "lesserRayWires":
      case "hammertoeWire":
      case "charcotBeam":
      case "adductusGraft":
      case "adductusWires":
      case "salterGraft":
      case "salterWire":
      case "radiusWedgeGraft":
      case "cubitusPin":
      case "posteriorMalleolarPlate":
      case "metacarpalPlate":
      case "elbowSpur":
      case "ankleSpur":
      case "acSpur":
      case "pelvicFixatorPin":
      case "pelvicFixatorBars":
      case "madelungPin":
      case "vickers":
      case "siliconeMcp":
      case "extensorHood":
      case "superficialisSling":
      case "protrusioGraft":
      case "pectoralisButtons":
      case "radioulnarBridge":
      case "synostosisWires":
      case "trabeculae":
      case "osteoidOsteoma":
      case "ablationNeedle":
      case "ablationElectrode":
      case "femoralMetastasis":
      case "femoralTumor":
      case "calcificNeedle":
      case "glenoidLiner":
      case "tuberosityCerclage":
      case "reverseStem":
      case "humeralPlate":
      case "humeralHeadScrews":
      case "volarPlate":
      case "volarPegs":
      case "tibialPlate":
      case "medialTibialTray":
      case "distalFemoralReplacement":
      case "tibialKeel":
      case "hindfootNail":
      case "hindfootLock":
      case "tibialNail":
      case "tibialLock":
        if (object.userData.axis) out.copy(object.userData.axis as THREE.Vector3);
        break;
      case "cage":
        local(below(s.joint)!, approachDirection(CAGE_APPROACH[s.type], s.side).dir);
        break;
      case "siImplant":
        local("sacrum", lateral(s.side));
        break;
      case "corpectomyCage":
        if (s.approach && s.approach !== "anterior") {
          local(s.above, approachDirection(s.approach, "L").dir);
          break;
        }
        out.set(0, 0, 1);
        break;
      case "plate":
      case "tetherScrew":
        out.copy((object.userData.axis as THREE.Vector3 | undefined) ?? new THREE.Vector3(0, 0, 1));
        break;
      case "occipitalPlate":
      case "rod":
      case "interspinous":
        out.set(0, 0, -1);
        break;
      case "cement":
        this.growing.add(object);
        this.growth = 0;
        return;
      default: // 歯突起スクリュー・レトラクターは動かさず、最後に現れる
        object.visible = false;
        return;
    }
    const cervical = regionOf(s.kind === "cage" || s.kind === "interspinous" ? s.joint : s.kind === "plate" ? s.from : s.kind === "corpectomyCage" ? s.above : s.kind === "screw" ? s.bone : "L4") === "cervical";
    out.multiplyScalar(cervical ? 45 : 70);
    this.moving.push({ object, base: object.position.clone(), out });
  }

  /** 動きに合わせて入ってくる・ふくらむものがあるか */
  get slides(): boolean {
    return this.moving.length + this.growing.size > 0;
  }

  /** 入ってくる途中の位置にする (0 = 術野の外、1 = 置き終わり)。 */
  enter(t: number): void {
    for (const m of this.moving) m.object.position.copy(m.base).addScaledVector(m.out, 1 - t);
    this.growth = t;
  }

  /** 毎回 matrix を書き換える部品を、動かせるように入れ物に入れて加える。 */
  private addHeld(mesh: THREE.Mesh): void {
    const holder = new THREE.Group();
    holder.name = mesh.name;
    holder.add(mesh);
    this.group.add(holder);
  }

  private attach(ctx: SceneContext, bone: string, at: Vec3, obj: THREE.Object3D): void {
    // 手で組んだ形は裏返っていることがあるので、面を外向きにそろえる (three.js の円柱や球などは正しい)
    obj.traverse((o) => {
      if (!(o instanceof THREE.Mesh) || !/^(Buffer|Lathe)Geometry$/.test(o.geometry.type)) return;
      if ([o.material].flat().every((m: THREE.Material) => m.side === THREE.FrontSide)) faceOutward(o.geometry);
    });
    ctx.segmentFor(bone, at).add(obj);
    this.attached.push(obj);
  }

  private add(ctx: SceneContext, spec: Exclude<HeldSpec, { kind: "rod" }>): void {
    switch (spec.kind) {
      case "screw":
        return this.addScrew(ctx, spec);
      case "tetherScrew":
        return this.addTetherScrew(ctx, spec.bone, spec.side);
      case "tether":
        return this.addTether(spec.side);
      case "occipitalPlate":
        return this.addOccipitalPlate(ctx);
      case "odontoidScrew":
        return this.addLagScrew(ctx, "odontoid_screw_entry", "odontoid_screw_tip", spec.diameter ?? SCREW_DIAMETER.odontoid, "screw-odontoid");
      case "parsScrew":
        return this.addLagScrew(ctx, `${spec.bone}_pars_screw_entry_${spec.side}`, `${spec.bone}_pars_screw_tip_${spec.side}`, spec.diameter ?? SCREW_DIAMETER.pars, `screw-pars-${spec.side}`);
      case "cage":
        return this.addCage(ctx, spec);
      case "plate":
        return this.addPlate(ctx, spec.from, spec.to);
      case "corpectomyCage":
        return this.addCorpectomyCage(ctx, spec.above, spec.below);
      case "interspinous":
        return this.addInterspinous(ctx, spec.joint);
      case "epiphysisScrew":
        return this.addEpiphysisScrew(ctx, spec.side, spec.length);
      case "femoralNeckScrew":
        return this.addFemoralScrew(ctx, spec.side, `neck_screw${spec.index}`, 6.5, `femoral_neck_screw${spec.index}_tip_${spec.side}`);
      case "hipStem":
        return spec.long ? this.addLongHipStem(ctx, spec.side) : this.addHipStem(ctx, spec.side, spec.loose, spec.proximal);
      case "hipHead":
        return this.addHipHead(ctx, spec.side, spec.diameter, spec.loose, spec.dual, spec.proximal);
      case "acetabularCup":
        return this.addCup(ctx, spec);
      case "femoralNail":
        return this.addFemoralNail(ctx, spec.side);
      case "telescopicRod":
        return this.addTelescopicRod(ctx, spec.side);
      case "elasticNail":
        return this.addElasticNail(ctx, spec.side, spec.from);
      case "femoralShaftNail":
        return this.addLongNail(ctx, `femur_${spec.side}`, ["nail_top", "nail_bend", "canal1", "canal2", "canal3", "canal4"].map((x) => `femoral_${x}_${spec.side}`), `femoral-shaft-nail-${spec.side}`, 6.5);
      case "humeralNail":
        return this.addHumeralNail(ctx, spec.side, spec.short);
      case "humeralNailLocks":
        return this.addHumeralNailLocks(ctx, spec.side, spec.short);
      case "tibialNail":
        return this.addLongNail(ctx, `tibia_${spec.side}`, [1, 2, 3, 4, 5].map((i) => `tibial_nail${i}_${spec.side}`), `tibial-nail-${spec.side}`, spec.thick ? 6.3 : 5.5, spec.thick ? 6 : 5);
      case "tibialLock":
        return this.addLimbScrew(ctx, `tibia_${spec.side}`, `tibial_lock${spec.index}`, spec.side, 4.5, `tibial_lock${spec.index}_tip_${spec.side}`);
      case "femoralShaftLock":
        return this.addFemoralScrew(ctx, spec.side, `shaft_lock${spec.index}`, 5, `femoral_shaft_lock${spec.index}_tip_${spec.side}`);
      case "femoralLag":
        return this.addFemoralScrew(ctx, spec.side, "lag", 10.5);
      case "femoralLock":
        return this.addFemoralScrew(ctx, spec.side, "lock", 5);
      case "medialTibialTray":
        return this.addMedialTibialTray(ctx, spec.side, spec.part);
      case "protrusioGraft":
        return this.addProtrusioGraft(ctx, spec.side);
      case "pectoralisButtons":
        return this.addPectoralisButtons(ctx, spec.side);
      case "radioulnarBridge":
      case "synostosisWires":
        return this.addSynostosis(ctx, spec.side, spec.kind === "synostosisWires");
      case "trabeculae":
        return this.addTrabeculae(ctx, spec.side, spec.part);
      case "osteoidOsteoma":
      case "ablationNeedle":
      case "ablationElectrode":
        return this.addOsteoidOsteoma(ctx, spec.side, spec.kind);
      case "femoralMetastasis":
        return this.addFemoralTumor(ctx, spec.side, [[FEMORAL_METASTASIS.center, FEMORAL_METASTASIS.size]], "femoral-metastasis");
      case "femoralTumor":
        return this.addFemoralTumor(ctx, spec.side);
      case "distalFemoralReplacement":
        return this.addDistalFemoralReplacement(ctx, spec.side);
      case "tibialKeel":
        return this.addTibialKeel(ctx, spec.side);
      case "paoScrew":
        return this.addLimbScrew(ctx, `hip_${spec.side}`, `pao_screw${spec.index}`, spec.side, 4.5, `pao_screw${spec.index}_entry_${spec.side}`);
      case "fibularPlate":
        return this.addFibularPlate(ctx, spec.side);
      case "fibularLag":
        return this.addLimbScrew(ctx, `fibula_${spec.side}`, "fibular_lag", spec.side, 3.5, `fibular_lag_entry_${spec.side}`);
      case "malleolarScrew":
        return this.addLimbScrew(ctx, `tibia_${spec.side}`, `medial_malleolar_screw${spec.index}`, spec.side, 4, `medial_malleolar_screw${spec.index}_tip_${spec.side}`);
      case "volarPlate":
        return this.addVolarPlate(ctx, spec.side);
      case "volarPegs":
        return this.addPegs(ctx, `radius_${spec.side}`, "volar_peg", spec.side, 4, 1.1, "volar-pegs");
      case "lateralTibialPlate":
        return this.addLateralTibialPlate(ctx, spec.side);
      case "raftScrews":
        return this.addPegs(ctx, `tibia_${spec.side}`, "raft_screw", spec.side, 4, 1.5, "raft-screws");
      case "mtp1Plate":
        return this.addContouredPlate(ctx, { bone: `metatarsal1_${spec.side}`, prefix: "mtp1_plate", side: spec.side, points: 7, screws: [1, 2, 3, 5, 6, 7], ends: [3.5, 3.5], radius: 1.2, name: "mtp1-plate", lift: 0.6 }, () => ({ half: 3.6 }));
      case "mtp1LagScrew":
        return this.addLagScrew(ctx, `mtp1_lag_entry_${spec.side}`, `mtp1_lag_tip_${spec.side}`, 2.7, `mtp1-lag-screw-${spec.side}`);
      case "metatarsal1Plate":
        return this.addContouredPlate(ctx, { bone: `metatarsal1_${spec.side}`, prefix: "metatarsal1_plate", side: spec.side, points: 5, screws: [5, 4, 2, 1], ends: [3.5, 3.5], radius: 1.2, name: "metatarsal1-plate", posed: true }, () => ({ half: 3.2 }));
      case "calcanealPlate":
        return this.addContouredPlate(ctx, { bone: `calcaneus_${spec.side}`, prefix: "calcaneal_plate", side: spec.side, points: 6, screws: [1, 2, 5, 6], ends: [5, 4], radius: 1.6, name: "calcaneal-plate", lift: 2.4 }, () => ({ half: 4.5 }));
      case "calcanealFacetScrews":
        return this.addPegs(ctx, `calcaneus_${spec.side}`, "calcaneal_facet_screw", spec.side, 2, 1.6, "calcaneal-facet-screws");
      case "metacarpalScrew":
        return this.addHeadlessScrew(ctx, `metacarpal5_${spec.side}`, "metacarpal5_screw", spec.side, spec.diameter ?? 3);
      case "scaphoidScrew":
        return this.addHeadlessScrew(ctx, `scaphoid_${spec.side}`, "scaphoid_screw", spec.side, spec.diameter ?? 3);
      case "talarScrew":
        return this.addPin(ctx, `talus_${spec.side}`, `talar_${spec.at}_screw_entry_${spec.side}`, `talar_${spec.at}_screw_tip_${spec.side}`, 1.75, `talar-screw-${spec.at}`);
      case "lisfrancScrew":
        return this.addPin(ctx, `metatarsal2_${spec.side}`, `lisfranc_screw_entry_${spec.side}`, `lisfranc_screw_tip_${spec.side}`, 1.75, "lisfranc-screw");
      case "tmtPlate":
        return this.addContouredPlate(ctx, { bone: `metatarsal${spec.ray}_${spec.side}`, prefix: `tmt${spec.ray}_plate`, side: spec.side, points: 5, screws: [1, 2, 4, 5], ends: [4, 4], radius: 1.2, name: `tmt${spec.ray}-plate`, lift: 1.2 }, () => ({ half: 3 }));
      case "tmtWire":
        return this.addPin(ctx, `metatarsal${spec.ray}_${spec.side}`, `tmt${spec.ray}_wire_entry_${spec.side}`, `tmt${spec.ray}_wire_tip_${spec.side}`, 0.8, `tmt${spec.ray}-wire`, 9);
      case "forearmPlate":
        return this.addContouredPlate(ctx, { bone: `${spec.bone}_${spec.side}`, prefix: `${spec.for === "shortening" ? (spec.bone === "ulna" ? "ulnar_shortening" : "galeazzi") : (spec.for ?? spec.bone)}_plate`, posed: spec.for === "shortening", side: spec.side, points: 7, screws: [1, 2, 3, 5, 6, 7], ends: [5, 5], radius: 1.6, name: `${spec.for ?? spec.bone}-plate`, lift: 0.8 }, () => ({ half: 4.8 }));
      case "glenoidPlate":
        return this.addContouredPlate(ctx, { bone: `scapula_${spec.side}`, prefix: "glenoid_plate", side: spec.side, points: 7, screws: [1, 2, 3, 5, 6, 7], ends: [5, 4], radius: 1.2, name: "glenoid-plate", lift: 1.3 }, () => ({ half: 3.5 }));
      case "coracoidScrew":
        return this.addLagScrew(ctx, `coracoid_screw_${spec.side}`, `coracoid_screw_tip_${spec.side}`, 4, `coracoid-screw-${spec.side}`);
      case "acWire": {
        const [entry, tip] = ["", "_tip"].map((x) => ctx.local(`ac_wire${x}_${spec.side}`));
        const wire = cylinderBetween(v3(entry), v3(tip), 1, this.materials.ti);
        wire.name = `ac-wire-${spec.side}`;
        return this.attach(ctx, `scapula_${spec.side}`, entry, wire);
      }
      case "glenoidLagScrew":
        return this.addLagScrew(ctx, `glenoid_lag_entry_${spec.side}`, `glenoid_lag_tip_${spec.side}`, 3.5, `glenoid-lag-screw-${spec.side}`);
      case "gluteusAnchors":
        return this.addGluteusAnchors(ctx, spec.side);
      case "scapularBodyPlate":
        return this.addScapularBodyPlate(ctx, spec.side, spec.border);
      case "scapularNeckPlate":
        return this.addContouredPlate(ctx, { bone: `scapula_${spec.side}`, prefix: "scapular_plate", side: spec.side, points: 6, screws: [1, 2, 3, 5, 6], ends: [5, 4], radius: 1.35, name: "scapular-neck-plate", lift: 1.3 }, () => ({ half: 4 }));
      case "wristProsthesis":
        return this.addWristProsthesis(ctx, spec.side, spec.part);
      case "metatarsalCallus":
        return this.addMetatarsalCallus(ctx, spec.side);
      case "claviclePlate":
        return this.addContouredPlate(ctx, { bone: `clavicle_${spec.side}`, prefix: "clavicle_plate", side: spec.side, points: 7, screws: [1, 2, 3, 5, 6, 7], ends: [6, 6], radius: 1.75, name: "clavicle-plate", lift: 0.8 }, () => ({ half: 4.5 }));
      case "glenoidBaseplate":
        return this.addBaseplate(ctx, spec.side);
      case "glenosphere":
        return this.addGlenosphere(ctx, spec.side);
      case "rootTunnel":
      case "rootSuture":
        return this.addRootRepair(ctx, spec.side, spec.kind === "rootSuture");
      case "elbowProsthesis":
        return this.addElbowProsthesis(ctx, spec.side, spec.part);
      case "lesserRayWires": {
        const f = limbAxes(ctx.atlas, `heel_${spec.side}`)!;
        lesserRayWires(spec.side).forEach((path, i) => {
          const points = path.map((p) => new THREE.Vector3(...fromLocal(f, p)));
          const at = points[points.length - 1].toArray() as Vec3;
          const wire = new THREE.Mesh(buildTube(points, points.map(() => 0.8), 10), this.materials.ti);
          wire.name = `lesser-ray-wire-${i + 2}`;
          this.attach(ctx, `metatarsal${i + 2}_${spec.side}`, at, wire);
        });
        return;
      }
      case "hammertoeWire":
        return this.addFingerWire(ctx, spec.side, "hammertoe_wire", 0.8);
      case "elbowSpur":
        return this.addElbowSpur(ctx, spec.side, spec.at);
      case "ankleSpur":
        return this.addAnkleSpur(ctx, spec.side, spec.at);
      case "acSpur":
        return this.addSpur(ctx, `ac_spur_${spec.at}_${spec.side}`, [3.4, 3, 6]);
      case "metacarpalPlate":
        return this.addContouredPlate(ctx, { bone: `metacarpal4_${spec.side}`, prefix: "metacarpal4_plate", side: spec.side, points: 6, screws: [6, 5, 4, 3, 2, 1], ends: [3, 3], radius: 1, name: "metacarpal-plate", lift: 0.4 }, () => ({ half: 2.6 }));
      case "posteriorMalleolarPlate":
        return this.addContouredPlate(ctx, { bone: `tibia_${spec.side}`, prefix: "posterior_malleolus_plate", side: spec.side, points: 7, screws: [6, 5, 7, 1], ends: [3, 6], radius: 1.75, name: "posterior-malleolus-plate", lift: 1.3 }, (q, p) => ({ half: 5 + 2 * (1 - THREE.MathUtils.smoothstep(q.distanceTo(p[0]), 5, 18)) }));
      case "cubitusPin":
        return this.addElbowPin(ctx, spec.side, `cubitus_pin${spec.index}`);
      case "adductusGraft":
        return this.addAdductusGraft(ctx, spec.side);
      case "adductusWires":
        return this.addAdductusWires(ctx, spec.side);
      case "radiusWedgeGraft":
        return this.addRadiusWedge(ctx, spec.side);
      case "salterGraft":
        return this.addSalterGraft(ctx, spec.side);
      case "salterWire":
        return this.addFingerWire(ctx, spec.side, `salter_wire${spec.index}`, 1.5);
      case "charcotBeam":
        return this.addLongBolt(ctx, spec.side, `charcot_${spec.column}`, spec.column === "medial" ? 3.25 : 2.75);
      case "discoidSutures":
        return this.addDiscoidSutures(ctx, spec.side);
      case "calcificNeedle":
        return this.addCalcificNeedle(ctx, spec.side);
      case "anatomicHead":
        return this.addAnatomicHead(ctx, spec.side);
      case "glenoidLiner":
        return this.addGlenoidLiner(ctx, spec.side);
      case "tuberosityCerclage":
        return this.addTuberosityCerclage(ctx, spec.side);
      case "reverseStem":
        return this.addReverseStem(ctx, spec.side);
      case "humeralPlate":
        return this.addHumeralPlate(ctx, spec.side);
      case "humeralHeadScrews":
        return this.addPegs(ctx, `humerus_${spec.side}`, "humeral_head_screw", spec.side, 6, 1.6, "humeral-head-screws");
      case "tibialPlate":
        return this.addTibialPlate(ctx, spec.side);
      case "posteriorIliacScrew": {
        const [e, t] = ["entry", "tip"].map((x) => `iliac_screw_${x}_${spec.side}`);
        if (!ctx.atlas.landmarks.has(e) || !ctx.atlas.landmarks.has(t)) return;
        return this.addLagScrewAlong(ctx, `hip_${spec.side}`, v3(ctx.local(e)), v3(ctx.local(t)), 7.3, `posterior-iliac-screw-${spec.side}`, true);
      }
      case "iliosacralScrew":
        return this.addIliosacralScrew(ctx, spec.side, spec.diameter ?? 7.3);
      case "distalFemoralPlate":
        // 骨幹は細く、顆部で広がる
        return this.addContouredPlate(ctx, { bone: `femur_${spec.side}`, prefix: "distal_plate", side: spec.side, points: 10, screws: [10, 9, 7], ends: [7, 7], radius: 2.25, name: "distal-femoral-plate", lift: 0.8, posed: true }, (q, p) => {
          const t = Math.min(1, Math.max(0, (p[4].y - q.y) / (p[4].y - p[1].y)));
          return { half: 6.5 + 4.5 * t * t * (3 - 2 * t) };
        });
      case "brimPlate":
        return this.addContouredPlate(ctx, { bone: `hip_${spec.side}`, prefix: "brim_plate", side: spec.side, points: 9, screws: [1, 2, 8, 9], ends: [5, 5], radius: 1.75, name: "brim-plate", lift: 0.8 }, () => ({ half: 5 }));
      case "acl":
      case "pcl":
        return this.addCruciate(ctx, spec.kind, spec.side, !!spec.torn);
      case "achilles":
        if (spec.kuwada) return this.addKuwada(ctx, spec.side, spec.kuwada);
        if (spec.hemi) return this.addAchillesLengthening(ctx, spec.side, spec.hemi === "slid");
        return this.addAchilles(ctx, spec.side, !!spec.torn || !!spec.released, !!spec.swollen, !!spec.released);
      case "heelBursa":
        return this.addHeelBursa(ctx, spec.side);
      case "heelAnchors":
      case "heelSutures":
        return this.addHeelFixation(ctx, spec.side, spec.kind === "heelSutures");
      case "heelAvulsionScrew": {
        const f = limbAxes(ctx.atlas, `heel_${spec.side}`);
        const [entry, tip] = HEEL_AVULSION_SCREWS[spec.index];
        if (!f) return;
        const [a, b] = [entry, tip].map((x) => v3(fromLocal(f, x)));
        const name = `heel-avulsion-screw${spec.index}-${spec.side}`;
        this.addLagScrewAlong(ctx, `calcaneus_${spec.side}`, a, b, 6.5, name);
        const out = a.clone().sub(b).normalize();
        const washer = new THREE.Group();
        washer.name = `${name}-washer`;
        washer.userData.axis = out;
        washer.add(cylinderBetween(a.clone().addScaledVector(out, 1), a.clone().addScaledVector(out, -0.4), 6.5, this.materials.rod));
        this.attach(ctx, `calcaneus_${spec.side}`, a.toArray() as Vec3, washer);
        return;
      }
      case "achillesSuture":
        return this.addAchillesSuture(ctx, spec.side, this.tornTendons.has(spec.side));
      case "patellarTendon":
        return this.addExtensorTendons(ctx, spec.side, spec.torn ? "patellar" : null, !!spec.swollen && !spec.released, spec.released ? (spec.swollen ? "sick" : "clear") : undefined, !!spec.moved);
      case "quadricepsTendon":
        return this.addExtensorTendons(ctx, spec.side, spec.torn ? "quadriceps" : null);
      case "patellarTunnels":
        return this.addPatellarTunnels(ctx, spec.side);
      case "patellarSuture":
        return this.addPatellarSuture(ctx, spec.side, "patellar");
      case "quadricepsSuture":
        return this.addPatellarSuture(ctx, spec.side, "quadriceps");
      case "charcotPieces":
        return this.addCharcotPieces(ctx, spec.side, spec.eichenholtz ?? 1);
      case "tfcc":
        if (spec.palmer) return this.addPalmer(ctx, spec.side, spec.palmer);
        return this.addSheetLigament(ctx, "tfcc", ["radius", "ulna"], spec.side, spec.torn ? [0.74, 0.88] : null, [0, 1.6], this.forearmDistal(ctx, spec.side));
      case "tfccTunnel":
      case "tfccSuture":
        return this.addTfccRepair(ctx, spec.side, spec.kind === "tfccSuture");
      case "superficialisSling":
        return this.addSuperficialisSling(ctx, spec.side, spec.moved ? "moved" : spec.released ? "released" : "whole");
      case "extensorHood":
        return this.addExtensorHood(ctx, spec.side, !!spec.torn, !!spec.swollen);
      case "vickers":
        return this.addSheetLigament(ctx, "vickers", ["radius", "lunate"], spec.side, null, [0.2, 2]);
      case "lunotriquetral":
        return this.addSheetLigament(ctx, "lt_ligament", ["triquetrum", "lunate"], spec.side, spec.torn ? [0.3, 0.52] : null, [0.2, 1.8]);
      case "scapholunate":
        return this.addSheetLigament(ctx, "sl_ligament", ["scaphoid", "lunate"], spec.side, spec.torn ? [0.14, 0.34] : null, [0.2, 1.8]);
      case "scapholunateWires":
        return this.addCarpalWires(ctx, "scaphoid", "sl_wire", 2, spec.side);
      case "lunotriquetralWire":
        return this.addCarpalWires(ctx, "triquetrum", "lt_wire", 1, spec.side);
      case "scapholunateAnchor":
      case "scapholunateSuture":
        return this.addAnchorRepair(ctx, spec.side, "sl_anchor", "sl_ligament", ["scaphoid", 0], spec.kind === "scapholunateSuture", 2.4);
      case "thumbUcl":
        return this.addSheetLigament(ctx, "thumb_ucl", ["metacarpal1", "finger1"], spec.side, spec.torn ? [0.6, 0.84] : null, [0.2, 1.3]);
      case "deltoidAnchor":
      case "deltoidSuture":
        return this.addAnchorRepair(ctx, spec.side, "deltoid_anchor", "deltoid", ["tibia", 0], spec.kind === "deltoidSuture", 2.9);
      case "thumbUclAnchor":
      case "thumbUclSuture":
        return this.addAnchorRepair(ctx, spec.side, "thumb_ucl_anchor", "thumb_ucl", ["finger1", 1], spec.kind === "thumbUclSuture");
      case "distalBiceps":
        return this.addDistalBiceps(ctx, spec.side, !!spec.torn, this.dockedBiceps.has(spec.side));
      case "cavusScrew":
        return this.addCavusScrew(ctx, spec.side, spec.at);
      case "bicepsTunnel":
      case "bicepsButton":
        return this.addBicepsFixation(ctx, spec.side, spec.kind === "bicepsButton");
      case "hipLabrum":
        return this.addHipLabrum(ctx, spec.side, !!spec.torn);
      case "hipLabrumAnchors":
        return this.addHipLabrumAnchors(ctx, spec.side);
      case "elbowLucl":
        return this.addSheetLigament(ctx, "elbow_lucl", ["humerus", "ulna"], spec.side, spec.torn ? [0.03, 0.2] : null);
      case "hamateScrews":
        return this.addPegs(ctx, `hamate_${spec.side}`, "cmc45_screw", spec.side, 2, 0.75, "hamate-screws");
      case "metacarpalBaseWire": {
        const [a, b] = ["", "tip_"].map((x) => ctx.local(`cmc45_wire1_${x}${spec.side}`));
        const wire = cylinderBetween(v3(a), v3(b), 0.55, this.materials.ti);
        wire.name = `metacarpal-base-wire-${spec.side}`;
        wire.userData.axis = v3(a).sub(v3(b)).normalize();
        this.attach(ctx, `metacarpal5_${spec.side}`, a, wire);
        return;
      }
      case "navicularPlate":
        return this.addContouredPlate(ctx, { bone: `navicular_${spec.side}`, prefix: "navicular_plate", side: spec.side, points: 5, screws: [1, 2, 4, 5], ends: [2.5, 2.5], radius: 1.1, name: "navicular-plate", lift: 1.3 }, () => ({ half: 2.6 }));
      case "cuboidPlate":
        return this.addContouredPlate(ctx, { bone: `cuboid_${spec.side}`, prefix: "cuboid_plate", side: spec.side, points: 5, screws: [1, 2, 4, 5], ends: [2.5, 2.5], radius: 1.1, name: "cuboid-plate", lift: 0.5 }, () => ({ half: 3 }));
      case "coronoidScrew":
        return this.addLimbScrew(ctx, `ulna_${spec.side}`, "coronoid_screw", spec.side, 2.7, `coronoid_screw_entry_${spec.side}`);
      case "luclAnchor":
        return this.addLuclAnchor(ctx, spec.side);
      case "elbowUcl":
        return this.addSheetLigament(ctx, "elbow_ucl", ["humerus", "ulna"], spec.side, spec.torn ? [0.1, 0.3] : null);
      case "epicondyleScrew":
        return this.addEpicondyleScrew(ctx, spec.side);
      case "uclTunnels":
      case "uclGraft":
        return this.addUclReconstruction(ctx, spec.side, spec.kind === "uclGraft");
      case "terminalExtensor":
        return spec.doyle ? this.addDoyleExtensor(ctx, spec.side, spec.doyle) : this.addTerminalExtensor(ctx, spec.side);
      case "supracondylarPin":
        return this.addElbowPin(ctx, spec.side, `supracondylar_pin${spec.index}`);
      case "growthPlate":
        return this.addGrowthPlate(ctx, spec.side, spec.at ?? "radius", spec.crushed, spec.wide);
      case "femoralHeadScrew":
        return this.addHeadlessScrew(ctx, `femur_${spec.side}`, `femoral_head_screw${spec.index}`, spec.side, 3.5);
      case "accessoryNavicular":
        return this.addAccessoryNavicular(ctx, spec.side, !!spec.inflamed);
      case "accessoryNavicularAnchor":
        return this.addAccessoryNavicularAnchor(ctx, spec.side);
      case "navicularScrew":
        return this.addHeadlessScrew(ctx, `navicular_${spec.side}`, `navicular_screw${spec.index}`, spec.side, 3.5);
      case "kneeOcdScrew":
        return this.addHeadlessScrew(ctx, `femur_${spec.side}`, `knee_ocd_screw${spec.index}`, spec.side, 3);
      case "hindfootNail":
        return this.addLongNail(ctx, `tibia_${spec.side}`, ["entry", "top"].map((x) => `hindfoot_nail_${x}_${spec.side}`), `hindfoot-nail-${spec.side}`, 5.5, 5);
      case "hindfootLock":
        return this.addLagScrew(ctx, `hindfoot_nail_${spec.at}_entry_${spec.side}`, `hindfoot_nail_${spec.at}_tip_${spec.side}`, 5, `hindfoot-lock-${spec.at}-${spec.side}`);
      case "chopartWire": {
        const id = spec.at === "calcaneocuboid" ? "calcaneocuboid_screw" : spec.at.replace("talonavicular", "talonavicular_screw");
        return this.addPin(ctx, `${spec.at === "calcaneocuboid" ? "cuboid" : "talus"}_${spec.side}`, `${id}_entry_${spec.side}`, `${id}_tip_${spec.side}`, 0.9, `chopart-wire-${spec.at}-${spec.side}`, 9);
      }
      case "tripleScrew": {
        const name = spec.at === "calcaneocuboid" ? "calcaneocuboid_screw" : `talonavicular_screw${spec.at.slice(-1)}`;
        return this.addLagScrew(ctx, `${name}_entry_${spec.side}`, `${name}_tip_${spec.side}`, 4.5, `${name}-${spec.side}`);
      }
      case "subtalarFusionScrew":
        return this.addLagScrew(ctx, `subtalar_screw${spec.index}_entry_${spec.side}`, `subtalar_screw${spec.index}_tip_${spec.side}`, 6.5, `subtalar-screw-${spec.index}-${spec.side}`);
      case "wornJoint":
        if (spec.at === "impactionLunate" || spec.at === "impactionUlna") return this.addWornJoint(ctx, spec.side, `${spec.at === "impactionUlna" ? "ulnar_head" : "lunate_axis_prox"}_${spec.side}`, 5);
        if (spec.at === "drujUlna" || spec.at === "drujRadius") return this.addWornJoint(ctx, spec.side, `${spec.at === "drujUlna" ? "ulnar_head" : "radial_ulnar_corner"}_${spec.side}`, 6.5, [(spec.side === "L" ? 0.88 : -0.88) * (spec.at === "drujUlna" ? 1 : -1), 0, -0.47]);
        if (spec.at === "sttScaphoid" || spec.at === "sttTrapezium" || spec.at === "sttTrapezoid") {
          const at = spec.at.slice(3) as keyof typeof STT_WEAR;
          const bone = `${at.toLowerCase()}_${spec.side}`;
          const f = limbAxes(ctx.atlas, bone);
          return f ? this.addWornSpot(ctx, bone, fromLocal(f, STT_WEAR[at].p), `stt-${at.toLowerCase()}-${spec.side}`, STT_WEAR[at].r) : undefined;
        }
        if (spec.at === "scaphoidFossa") {
          // 茎状突起の傷みと、月状骨窩の縁の間 (範囲は推定)
          const [a, b] = ["wrist_wear_styloid", "radial_ulnar_corner"].map((id) => ctx.atlas.landmark(`${id}_${spec.side}`)?.position);
          return a && b ? this.addWornSpot(ctx, `radius_${spec.side}`, [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * 0.36) as Vec3, `scaphoid-fossa-${spec.side}`, 7) : undefined;
        }
        if (spec.at === "radiolunate") return this.addWornJoint(ctx, spec.side, `radial_ulnar_corner_${spec.side}`, 8);
        if (spec.at === "acClavicle") return this.addWornJoint(ctx, spec.side, `ac_joint_${spec.side}`, 9, [spec.side === "L" ? 1.1 : -1.1, -0.75, 0]);
        if (spec.at === "glenoid") return this.addWornJoint(ctx, spec.side, `glenoid_center_${spec.side}`, 13, [spec.side === "L" ? 0.85 : -0.85, 0.27, 0.45]);
        if (spec.at === "elbowRadius") return this.addWornJoint(ctx, spec.side, `radial_head_center_${spec.side}`, 11, [0, 0.62, 0]);
        if (spec.at === "elbowTrochlea" || spec.at === "elbowCapitellum") return this.addWornJoint(ctx, spec.side, `elbow_wear_${spec.at.slice(5).toLowerCase()}_${spec.side}`, spec.at === "elbowTrochlea" ? 10 : 8, [0, -0.45, 0.89]);
        if (spec.at === "patella" || spec.at === "trochlea") return this.addWornJoint(ctx, spec.side, `patellofemoral_wear_${spec.at}_${spec.side}`, 10, [0, 0, spec.at === "patella" ? -1 : 1]);
        if (spec.at === "subtalarCalcaneus" || spec.at === "subtalarTalus") return this.addWornJoint(ctx, spec.side, `subtalar_wear_${spec.at.slice(8).toLowerCase()}_${spec.side}`, 16, [0, spec.at === "subtalarTalus" ? -1 : 1, 0]);
        if (spec.at === "malleolusGutter" || spec.at === "talusGutter" || spec.at === "plafondLateral" || spec.at === "domeLateral") {
          const f = limbAxes(ctx.atlas, `tibia_${spec.side}`);
          const lateral = spec.at.endsWith("Lateral");
          const bone = spec.at === "talusGutter" || spec.at === "domeLateral" ? "talus" : "tibia";
          return f ? this.addWornSpot(ctx, `${bone}_${spec.side}`, fromLocal(f, lateral ? LATERAL_PLAFOND : MEDIAL_GUTTER), `${spec.at}-${spec.side}`, lateral ? 10 : 8) : undefined;
        }
        return ["plafond", "dome"].includes(spec.at) ? this.addWornJoint(ctx, spec.side, `ankle_wear_${spec.at}_${spec.side}`, 7) : this.addWornJoint(ctx, spec.side, `wrist_wear_${spec.at}_${spec.side}`);
      case "ankleFusionScrew":
        return this.addLagScrew(ctx, `ankle_fusion_${spec.at}_entry_${spec.side}`, `ankle_fusion_${spec.at}_tip_${spec.side}`, 6.5, `ankle-fusion-${spec.at}-${spec.side}`);
      case "ankleProsthesis":
        return this.addAnkleProsthesis(ctx, spec.side, spec.part);
      case "fourCornerScrew":
        return this.addHeadlessScrew(ctx, `${spec.at === "capitolunate" ? "capitate" : "triquetrum"}_${spec.side}`, `four_corner_${spec.at}`, spec.side, 3);
      case "wristFusionPlate":
        return this.addContouredPlate(ctx, { bone: `radius_${spec.side}`, prefix: "wrist_fusion_plate", side: spec.side, points: 11, screws: [1, 2, 3, 7, 9, 10, 11], ends: [6, 6], radius: 1.45, name: "wrist-fusion-plate", lift: 0.9 }, () => ({ half: 4.6 }));
      case "wristFusionGraft":
        return this.addWristFusionGraft(ctx, spec.side);
      case "lunotriquetralScrew":
        return this.addHeadlessScrew(ctx, `triquetrum_${spec.side}`, `lt_fusion${spec.index}`, spec.side, 2.6);
      case "lunotriquetralGraft":
        return this.addLunotriquetralGraft(ctx, spec.side);
      case "fourCornerGraft":
        return this.addFourCornerGraft(ctx, spec.side);
      case "tubercleScrew":
        return this.addLagScrew(ctx, `tibial_tubercle_screw${spec.index}_${spec.side}`, `tibial_tubercle_screw${spec.index}_tip_${spec.side}`, 4.5, `tubercle-screw-${spec.index}-${spec.side}`);
      case "tibialPhysisPin":
        return this.addElbowPin(ctx, spec.side, `tibial_physis_pin${spec.index}`, "tibia", 10, 1.1);
      case "cleftWires":
        return this.addCleftWires(ctx, spec.side);
      case "pollexWire":
        return this.addPollexWire(ctx, spec.side);
      case "centralizationWire":
        return this.addCentralizationWire(ctx, spec.side);
      case "epiphysiodesisScrews":
        return this.addEpiphysiodesisScrews(ctx, spec.side);
      case "guidedGrowthPlate":
        return this.addGuidedGrowthPlate(ctx, spec.side, spec.bone, spec.lateral);
      case "ringFdpAnchor":
      case "ringFdpSuture":
        return this.addRingFdpRepair(ctx, spec.side, spec.kind === "ringFdpSuture");
      case "tricepsTunnels":
        return this.addTricepsTunnels(ctx, spec.side);
      case "tricepsSutures":
        return this.addTricepsSutures(ctx, spec.side);
      case "canalSection":
        return this.addCanalSection(ctx, spec.grade);
      case "foramenSection":
        return this.addForamenSection(ctx, spec.grade);
      case "bilskySection":
        return this.addBilskySection(ctx, spec.grade);
      case "discSection":
        return this.addDiscSection(ctx, spec.shape);
      case "campanacciSection":
        return this.addCampanacciSection(ctx, spec.grade);
      case "calfSection":
        return this.addCalfSection(ctx, spec.stage);
      case "morelSection":
        return this.addMorelSection(ctx, spec.stage);
      case "healingSection":
        return this.addHealingSection(ctx, spec.stage);
      case "lodwickSection":
        return this.addLodwickSection(ctx, spec.type);
      case "ennekingSection":
        return this.addEnnekingSection(ctx, spec.margin);
      case "ennekingStageSection":
        return this.addEnnekingStageSection(ctx, spec.stage);
      case "grafSection":
        return this.addGrafSection(ctx, spec.type);
      case "tendonSection":
        return this.addTendonSection(ctx, spec.tear);
      case "forearmSection":
        return this.addForearmSection(ctx, spec.stage);
      case "cuffSection":
        return this.addCuffSection(ctx, spec.stage);
      case "physealBar":
        return this.addPhysealBar(ctx, spec.side, !!spec.fat);
      case "metaphysealScrew":
        return this.addLagScrew(ctx, `femoral_metaphyseal_screw${spec.index}_${spec.side}`, `femoral_metaphyseal_screw${spec.index}_tip_${spec.side}`, 6.5, `metaphyseal-screw-${spec.index}-${spec.side}`);
      case "hemiHamateScrew":
        return this.addLagScrew(ctx, `hemi_hamate_screw${spec.index}_${spec.side}`, `hemi_hamate_screw${spec.index}_tip_${spec.side}`, 1.3, `hemi-hamate-screw-${spec.index}-${spec.side}`);
      case "epiphysealScrew":
        return this.addLagScrew(ctx, `epiphyseal_screw_${spec.side}`, `epiphyseal_screw_tip_${spec.side}`, 4, `epiphyseal-screw-${spec.side}`);
      case "siliconeMcp":
        return this.addSiliconeMcp(ctx, spec.side, spec.finger);
      case "madelungPin":
        return this.addElbowPin(ctx, spec.side, `madelung_pin${spec.index}`, "radius", 7, 1.1);
      case "radiusPhysisPin":
        return this.addElbowPin(ctx, spec.side, `radius_physis_pin${spec.index}`, "radius", 7, 0.8);
      case "lateralCondylePin":
        return this.addElbowPin(ctx, spec.side, `lateral_condyle_pin${spec.index}`);
      case "rolandoPlate":
      case "rolandoScrews":
        return this.addRolandoFixation(ctx, spec.side, spec.kind === "rolandoPlate");
      case "polydactylyWire": {
        const f = limbAxes(ctx.atlas, `thumbAxis_${spec.side}`);
        if (!f) return;
        const [a, b] = [POLYDACTYLY_WIRE.tip, POLYDACTYLY_WIRE.end].map((q) => v3(fromLocal(f, q)));
        const wire = cylinderBetween(a, b, POLYDACTYLY_WIRE.radius, this.materials.ti);
        wire.name = `polydactyly-wire-${spec.side}`;
        return this.attach(ctx, `metacarpal1_${spec.side}`, b.toArray(), wire);
      }
      case "bennettWire":
        return this.addFingerWire(ctx, spec.side, `bennett_wire${spec.index}`, 0.5);
      case "phalanxWire":
        return this.addFingerWire(ctx, spec.side, `phalanx_wire${spec.index}`, 0.5);
      case "dipFusionScrew": {
        const f = limbAxes(ctx.atlas, `finger2Dip_${spec.side}`);
        const [entry, tip] = DIP_FUSION_SCREW;
        if (f) this.addHeadlessAlong(ctx, `finger2_${spec.side}`, v3(fromLocal(f, entry)), v3(fromLocal(f, tip)), 2.5, `dip-fusion-screw-${spec.side}`);
        return;
      }
      case "radialStyloidScrew": {
        const f = limbAxes(ctx.atlas, `radius_${spec.side}`);
        const [entry, tip] = RADIAL_STYLOID_SCREWS[spec.index];
        if (f) this.addLagScrewAlong(ctx, `radius_${spec.side}`, v3(fromLocal(f, entry)), v3(fromLocal(f, tip)), 3.5, `radial-styloid-screw${spec.index}-${spec.side}`);
        return;
      }
      case "talarBodyScrew": {
        const f = limbAxes(ctx.atlas, `heel_${spec.side}`);
        const [entry, tip] = TALAR_BODY_SCREWS[spec.index];
        if (f) this.addHeadlessAlong(ctx, `talus_${spec.side}`, v3(fromLocal(f, entry)), v3(fromLocal(f, tip)), 3, `talar-body-screw${spec.index}-${spec.side}`);
        return;
      }
      case "talarProcessScrew": {
        const f = limbAxes(ctx.atlas, `heel_${spec.side}`);
        const [entry, tip] = TALAR_PROCESS_SCREWS[spec.index];
        if (f) this.addLagScrewAlong(ctx, `talus_${spec.side}`, v3(fromLocal(f, entry)), v3(fromLocal(f, tip)), 2.7, `talar-process-screw${spec.index}-${spec.side}`);
        return;
      }
      case "calcanealProcessScrew": {
        const f = limbAxes(ctx.atlas, `heel_${spec.side}`);
        const [entry, tip] = CALCANEAL_PROCESS_SCREWS[spec.index];
        if (f) this.addLagScrewAlong(ctx, `calcaneus_${spec.side}`, v3(fromLocal(f, entry)), v3(fromLocal(f, tip)), 2.7, `calcaneal-process-screw${spec.index}-${spec.side}`);
        return;
      }
      case "halluxPhalanxWire": {
        const f = limbAxes(ctx.atlas, `mtp1_${spec.side}`);
        if (!f) return;
        const [entry, tip] = HALLUX_WIRES[spec.index].map((x) => v3(fromLocal(f, x)));
        const out = entry.clone().addScaledVector(entry.clone().sub(tip).normalize(), 9);
        const g = new THREE.Group();
        g.add(cylinderBetween(out, tip, 0.7, this.materials.ti));
        g.name = `hallux-phalanx-wire${spec.index}-${spec.side}`;
        g.userData.axis = out.clone().sub(tip).normalize();
        this.attach(ctx, `toe1_${spec.side}`, tip.toArray(), g);
        return;
      }
      case "buddyTape":
        return this.addBuddyTape(ctx, spec.side);
      case "metatarsalWire": {
        const f = limbAxes(ctx.atlas, `ray2_${spec.side}`);
        if (!f) return;
        const pts = METATARSAL_WIRES[spec.ray].map((x) => v3(fromLocal(f, x)));
        const g = new THREE.Group();
        g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, "centripetal"), 60, 1, 12), this.materials.ti));
        g.name = `metatarsal-wire${spec.ray}-${spec.side}`;
        g.userData.axis = pts[0].clone().sub(pts[1]).normalize();
        this.attach(ctx, `metatarsal${spec.ray}_${spec.side}`, fromLocal(f, METATARSAL_WIRES[spec.ray][1]), g);
        return;
      }
      case "siliconePip":
        return this.addSiliconePip(ctx, spec.side);
      case "malletBlockWire":
        return this.addFingerWire(ctx, spec.side, "mallet_block", 0.45);
      case "inducedMembrane":
        return this.addInducedMembrane(ctx, spec.side);
      case "akinScrew": {
        const f = limbAxes(ctx.atlas, `heel_${spec.side}`);
        if (f) this.addHeadlessAlong(ctx, `toe1_${spec.side}`, v3(fromLocal(f, AKIN_SCREW[0])), v3(fromLocal(f, AKIN_SCREW[1])), 2.5, `akin-screw-${spec.side}`);
        return;
      }
      case "shoulderFusionScrew": {
        const f = limbAxes(ctx.atlas, `glenoid_${spec.side}`);
        const [entry, tip] = SHOULDER_FUSION_SCREWS[spec.index - 1];
        if (f) this.addLagScrewAlong(ctx, `scapula_${spec.side}`, v3(fromLocal(f, entry)), v3(fromLocal(f, tip)), 6.5, `shoulder-fusion-screw${spec.index}-${spec.side}`);
        return;
      }
      case "clavicleNail":
        return this.addClavicleNail(ctx, spec.side);
      case "meniscalTunnels":
      case "meniscalPlugs":
        return this.addMeniscalPlugs(ctx, spec.side, spec.kind === "meniscalPlugs");
      case "meniscalGraftSutures":
        return this.addMeniscusSutures(ctx, spec.side, 6, true);
      case "olecranonPlate":
        return this.addOlecranonPlate(ctx, spec.side);
      case "kneeFusionNail":
        return this.addKneeFusionNail(ctx, spec.side);
      case "remplissageAnchors":
      case "remplissageSutures":
        return this.addRemplissage(ctx, spec.side, spec.kind === "remplissageSutures");
      case "tendonTransferScrew": {
        const at = [[99, -825, 33.5], [98.6, -838, 32]].map((p) => v3(p as Vec3));
        if (spec.side === "R") for (const p of at) p.x *= -1;
        return this.addHeadlessAlong(ctx, `cuneiform3_${spec.side}`, at[0], at[1], 6, `tendon-transfer-screw-${spec.side}`);
      }
      case "lapidusScrew": {
        const f = limbAxes(ctx.atlas, `heel_${spec.side}`);
        const [entry, tip] = LAPIDUS_SCREWS[spec.index - 1];
        // 中足骨は楔状骨へ寄せてから留めるので、どちらのスクリューも動かない楔状骨に付ける
        if (f) this.addHeadlessAlong(ctx, `cuneiform1_${spec.side}`, v3(fromLocal(f, entry)), v3(fromLocal(f, tip)), 4, `lapidus-screw-${spec.index}-${spec.side}`);
        return;
      }
      case "slingAnchor":
        return this.addSlingAnchor(ctx, spec.side);
      case "centralSlipAnchor":
      case "centralSlipSuture":
      case "pipWire":
        return this.addCentralSlipRepair(ctx, spec.side, spec.kind);
      case "malletJointWire":
        return this.addFingerWire(ctx, spec.side, "mallet_joint", 0.45);
      case "radialHeadScrew":
        return this.addHeadlessScrew(ctx, `radius_${spec.side}`, `radial_head_screw${spec.index}`, spec.side, spec.diameter ?? 2);
      case "radialHeadProsthesis":
        return this.addRadialHead(ctx, spec.side);
      case "coreDecompression":
        return this.addCoreDecompression(ctx, spec.side);
      case "shoulderCapsule":
        return this.addShoulderCapsule(ctx, spec.side, !!spec.swollen, !!spec.released);
      case "labrum":
        return this.addLabrum(ctx, spec.side, !!spec.torn || spec.snyder === 2, !!spec.superior, spec.snyder);
      case "labrumAnchors":
      case "labrumSutures":
        return this.addLabrumRepair(ctx, spec.side, "labrum", 3, spec.kind === "labrumSutures");
      case "slapAnchors":
      case "slapSutures":
        return this.addLabrumRepair(ctx, spec.side, "slap", 2, spec.kind === "slapSutures");
      case "fibularNail":
      case "fibularNailLocks":
        return this.addFibularNail(ctx, spec.side, spec.kind === "fibularNailLocks");
      case "c1RingRod":
        return this.addC1RingRod(ctx);
      case "haloRing":
      case "haloVest":
      case "haloRods":
        return this.addHalo(ctx, spec.kind);
      case "hipFusionScrews": {
        const f = limbAxes(ctx.atlas, `hip_${spec.side}`);
        if (f) HIP_FUSION_SCREWS.forEach((x, i) => {
          const [a, b] = x.map((p) => v3(fromLocal(f, p)));
          this.addLagScrewAlong(ctx, `hip_${spec.side}`, a, b, 6.5, `hip-fusion-screw${i + 1}-${spec.side}`);
        });
        return;
      }
      case "resurfacingHead":
        return this.addResurfacingHead(ctx, spec.side);
      case "boneLesion": {
        const { bone, lumps, specks } = BONE_LESIONS[spec.lesion];
        this.addLumps(ctx, bone, spec.side, lumps, `bone-lesion-${spec.lesion}`, spec.filled ? this.materials[spec.filled] : spec.lesion === "aneurysmal" ? this.materials.bloodCyst : this.materials.tumor);
        const f = limbAxes(ctx.atlas, `${bone}_${spec.side}`);
        if (!f || spec.filled) return;
        const g = new THREE.Group();
        g.name = `bone-lesion-extra-${spec.side}`;
        for (const q of specks ?? []) {
          const dot = new THREE.Mesh(new THREE.IcosahedronGeometry(1.5, 1), this.materials.paleTendon);
          dot.position.copy(v3(fromLocal(f, q)));
          g.add(dot);
        }
        // 骨膜の新しい骨の層。中が見えるように、前の外側を開けた筒にする
        if (spec.lesion === "ewing")
          for (const [r, half, arc] of ONION.layers) {
            const profile = Array.from({ length: 25 }, (_, i) => -1 + i / 12).map((t) => new THREE.Vector2(ONION.shaft + (r - ONION.shaft) * Math.sqrt(1 - t * t), t * half));
            const shell = new THREE.LatheGeometry(profile, 60, (Math.PI * (245 - arc / 2)) / 180, (Math.PI * arc) / 180);
            const p = shell.getAttribute("position");
            for (let i = 0; i < p.count; i++) p.setXYZ(i, ...fromLocal(f, [ONION.center[0] + p.getX(i), ONION.center[1] + p.getY(i), ONION.center[2] + p.getZ(i)]));
            shell.computeVertexNormals();
            g.add(new THREE.Mesh(shell, r === ONION.layers[1][0] ? this.materials.onionDark : this.materials.onion));
          }
        if (g.children.length) this.attach(ctx, `${bone}_${spec.side}`, fromLocal(f, lumps[0][0]), g);
        return;
      }
      case "tmtGraft":
        return this.addTmtGraft(ctx, spec.side);
      case "closingWedgePlate":
        return this.addClosingWedgePlate(ctx, spec.side);
      case "tibialFixatorPins":
      case "tibialFixatorBar":
        return this.addBarFixator(ctx, spec.side, spec.kind === "tibialFixatorPins", TIBIAL_FIXATOR, "tibial-fixator", 2.5);
      case "distalRadiusWires":
        return this.addDistalRadiusWires(ctx, spec.side);
      case "patellaPlates":
        return this.addPatellaPlates(ctx, spec.side);
      case "wristFixatorPins":
      case "wristFixatorBar":
        return this.addBarFixator(ctx, spec.side, spec.kind === "wristFixatorPins", WRIST_FIXATOR, "wrist-fixator", 1.5, 1.25);
      case "retrogradeFemoralNail":
      case "retrogradeFemoralLocks":
        return this.addRetrogradeNail(ctx, spec.side, spec.kind === "retrogradeFemoralLocks");
      case "dorsalBridgePlate":
      case "dorsalBridgeScrews":
        return this.addDorsalBridge(ctx, spec.side, spec.kind === "dorsalBridgeScrews");
      case "phalanxFixatorPins":
      case "phalanxFixatorBar":
        return this.addPhalanxFixator(ctx, spec.side, spec.kind === "phalanxFixatorPins");
      case "ankleFixatorPins":
      case "ankleFixatorBars":
        return this.addAnkleFixator(ctx, spec.side, spec.kind === "ankleFixatorPins");
      case "pilonPlate":
        return this.addPilonPlate(ctx, spec.side, spec.face);
      case "pelvicFixatorPin":
        return this.addPelvicFixatorPin(ctx, spec.side);
      case "pelvicFixatorBars":
        return this.addPelvicFixatorBars(ctx);
      case "blountWires":
        return this.addBlountWires(ctx, spec.side);
      case "radialElasticNail":
        return this.addForearmElasticNail(ctx, "radius", spec.side, RADIAL_ELASTIC_NAIL.points.slice(0, spec.short ? RADIAL_ELASTIC_NAIL.neck : undefined), RADIAL_ELASTIC_NAIL.radius);
      case "ulnarElasticNail":
        return this.addForearmElasticNail(ctx, "ulna", spec.side, ULNAR_ELASTIC_NAIL.points, ULNAR_ELASTIC_NAIL.radius);
      case "humeralElasticNail":
        return this.addHumeralElasticNail(ctx, spec.side, spec.index);
      case "freibergWires":
        return this.addFreibergWires(ctx, spec.side);
      case "phalanxGraft":
        return this.addEnchondroma(ctx, spec.side, "graft");
      case "antibioticBeads":
        return this.addAntibioticBeads(ctx, spec.side);
      case "condylarCement":
        return this.addCondylarLesion(ctx, spec.side, "cement");
      case "tibialCone":
        return this.addTibialCone(ctx, spec.side);
      case "revisionStem":
        return this.addRevisionStem(ctx, spec.side, spec.bone);
      case "lesserTuberosityFractureScrews":
        return this.addLesserTuberosityFractureScrews(ctx, spec.side);
      case "lesserTuberosityScrews":
        return this.addLesserTuberosityScrews(ctx, spec.side);
      case "drujPins":
        return this.addDrujPins(ctx, spec.side);
      case "syndesmoticScrew": {
        const f = limbAxes(ctx.atlas, `tibia_${spec.side}`);
        const [entry, tip] = SYNDESMOTIC_SCREWS[spec.index];
        if (f) this.addLagScrewAlong(ctx, `fibula_${spec.side}`, v3(fromLocal(f, entry)), v3(fromLocal(f, tip)), 3.5, `syndesmotic-screw${spec.index}-${spec.side}`);
        return;
      }
      case "drujScrew": {
        const f = limbAxes(ctx.atlas, `ulna_${spec.side}`);
        if (!f) return;
        const [entry, tip] = DRUJ_SCREWS[spec.index].map((q) => v3(fromLocal(f, q)));
        return this.addLagScrewAlong(ctx, `ulna_${spec.side}`, entry, tip, 3.5, `druj-screw${spec.index}-${spec.side}`);
      }
      case "transferScrew": {
        const f = limbAxes(ctx.atlas, `tibia_${spec.side}`);
        if (!f) return;
        // 粗面の前後の位置は左右の骨で違うので、入口だけ合わせる
        const front = toLocal(f, ctx.local(`tibial_tuberosity_${spec.side}`))[2] - 34;
        const [[l, u, a], tip] = TRANSFER_SCREWS[spec.index];
        const drop = spec.drop ?? 0;
        this.addLagScrewAlong(ctx, `tibia_${spec.side}`, v3(fromLocal(f, [l, u - drop, a + front - drop * 0.12])), v3(fromLocal(f, [tip[0], tip[1] - drop, tip[2]])), 4.5, `transfer-screw${spec.index}-${spec.side}`, true);
        return;
      }
      case "sinusTarsiImplant": {
        const f = limbAxes(ctx.atlas, `heel_${spec.side}`);
        if (f) this.addSinusTarsiImplant(ctx, `calcaneus_${spec.side}`, v3(fromLocal(f, SINUS_TARSI.entry)), v3(fromLocal(f, SINUS_TARSI.tip)), `sinus-tarsi-${spec.side}`);
        return;
      }
      case "capitellarScrew": {
        const f = limbAxes(ctx.atlas, `humerus_${spec.side}`);
        const [entry, tip] = CAPITELLAR_SCREWS[spec.index];
        if (f) this.addHeadlessAlong(ctx, `humerus_${spec.side}`, v3(fromLocal(f, entry)), v3(fromLocal(f, tip)), 3, `capitellar-screw${spec.index}-${spec.side}`);
        return;
      }
      case "tibiofibularButton":
        return this.addTibiofibularButton(ctx, spec.side);
      case "segondScrew":
      case "pclChipScrew": {
        const f = limbAxes(ctx.atlas, `tibia_${spec.side}`);
        const [entry, tip] = spec.kind === "segondScrew" ? SEGOND_SCREW : PCL_CHIP_SCREW;
        if (f) this.addLagScrewAlong(ctx, `tibia_${spec.side}`, v3(fromLocal(f, entry)), v3(fromLocal(f, tip)), 4, `${spec.kind === "segondScrew" ? "segond" : "pcl-chip"}-screw-${spec.side}`);
        return;
      }
      case "anterolateral": {
        const f = limbAxes(ctx.atlas, `tibia_${spec.side}`);
        if (!f) return;
        const [a, b] = ANTEROLATERAL_LIGAMENT.map((q) => fromLocal(f, q));
        const band = new Strut({ a: { bone: `femur_${spec.side}`, p: a }, b: { bone: `tibia_${spec.side}`, p: b }, normal: f.left, width: 7, thickness: 1.8, radius: 0.8, material: this.materials.ligament });
        band.mesh.name = `anterolateral-${spec.side}`;
        this.struts.push(band);
        this.addHeld(band.mesh);
        return;
      }
      case "hoffaScrew": {
        const f = limbAxes(ctx.atlas, `tibia_${spec.side}`);
        const [entry, tip] = HOFFA_SCREWS[spec.index];
        if (f) this.addLagScrewAlong(ctx, `femur_${spec.side}`, v3(fromLocal(f, entry)), v3(fromLocal(f, tip)), 4.5, `hoffa-screw${spec.index}-${spec.side}`);
        return;
      }
      case "asisScrew": {
        const f = limbAxes(ctx.atlas, `hip_${spec.side}`);
        const [entry, tip] = ASIS_SCREWS[spec.index];
        if (f) this.addLagScrewAlong(ctx, `hip_${spec.side}`, v3(fromLocal(f, entry)), v3(fromLocal(f, tip)), 4, `asis-screw${spec.index}-${spec.side}`);
        return;
      }
      case "aiisScrew": {
        const f = limbAxes(ctx.atlas, `hip_${spec.side}`);
        const [entry, tip] = AIIS_SCREWS[spec.index];
        if (f) this.addLagScrewAlong(ctx, `hip_${spec.side}`, v3(fromLocal(f, entry)), v3(fromLocal(f, tip)), 4.5, `aiis-screw${spec.index}-${spec.side}`);
        return;
      }
      case "osAcromialeFixation":
        return this.addOsAcromialeFixation(ctx, spec.side, spec.part);
      case "trochlearTape":
        return this.addTrochlearTape(ctx, spec.side);
      case "trapeziumScrew": {
        const f = limbAxes(ctx.atlas, `trapezium_${spec.side}`);
        const [entry, tip] = TRAPEZIUM_SCREWS[spec.index];
        if (f) this.addHeadlessAlong(ctx, `trapezium_${spec.side}`, v3(fromLocal(f, entry)), v3(fromLocal(f, tip)), 2, `trapezium-screw${spec.index}-${spec.side}`);
        return;
      }
      case "weilScrew": {
        const f = limbAxes(ctx.atlas, `ray2_${spec.side}`);
        const [entry, tip] = WEIL_SCREW;
        if (f) this.addLagScrewAlong(ctx, `metatarsal2_${spec.side}`, v3(fromLocal(f, entry)), v3(fromLocal(f, tip)), 2, `weil-screw-${spec.side}`);
        return;
      }
      case "plantarPlateSutures":
        return this.addPlantarPlateSutures(ctx, spec.side);
      case "kneeSpurs":
        return this.addMarginSpurs(ctx, KNEE_SPURS, "knee", spec.side, spec.size);
      case "cmcSpurs":
        return this.addMarginSpurs(ctx, CMC_SPURS, "cmc", spec.side, spec.size);
      case "sttSpurs":
        return this.addSttSpurs(ctx, spec.side);
      case "sttStaple":
        return this.addSttStaple(ctx, spec.side, spec.at);
      case "sttFiller":
        return this.addSttFiller(ctx, spec.side, !!spec.graft);
      case "olecranonStressScrew": {
        const f = limbAxes(ctx.atlas, `elbow_${spec.side}`);
        const [entry, tip] = OLECRANON_STRESS_SCREWS[spec.index];
        if (f) this.addHeadlessAlong(ctx, `ulna_${spec.side}`, v3(fromLocal(f, entry)), v3(fromLocal(f, tip)), 3.5, `olecranon-stress-screw${spec.index}-${spec.side}`);
        return;
      }
      case "malleolarStressScrew": {
        const f = limbAxes(ctx.atlas, `tibia_${spec.side}`);
        const [entry, tip] = MALLEOLAR_STRESS_SCREWS[spec.index];
        if (f) this.addLagScrewAlong(ctx, `tibia_${spec.side}`, v3(fromLocal(f, entry)), v3(fromLocal(f, tip)), 4, `malleolar-stress-screw${spec.index}-${spec.side}`);
        return;
      }
      case "capitateScrew": {
        const f = limbAxes(ctx.atlas, `capitate_${spec.side}`);
        const [entry, tip] = CAPITATE_SCREW;
        if (f) this.addHeadlessAlong(ctx, `capitate_${spec.side}`, v3(fromLocal(f, entry)), v3(fromLocal(f, tip)), 2.5, `capitate-screw-${spec.side}`);
        return;
      }
      case "ischialScrew": {
        const f = limbAxes(ctx.atlas, `hip_${spec.side}`);
        const [entry, tip] = ISCHIAL_SCREWS[spec.index];
        if (f) this.addLagScrewAlong(ctx, `hip_${spec.side}`, v3(fromLocal(f, entry)), v3(fromLocal(f, tip)), 5, `ischial-screw${spec.index}-${spec.side}`);
        return;
      }
      case "hamstringAnchors":
        return this.addHamstringAnchors(ctx, spec.side);
      case "femoralAugmentationPlate":
        return this.addFemoralAugmentationPlate(ctx, spec.side);
      case "tibialRod":
        return this.addTibialRod(ctx, spec.side);
      case "tibialCuffGraft":
        return this.addTibialCuff(ctx, spec.side, true);
      case "ringFixator":
        return this.addRingFixator(ctx, spec.side, !!spec.transport);
      case "tibialRegenerate":
        return this.addTibialRegenerate(ctx, spec.side, !!spec.mature);
      case "kneeFixatorPins":
      case "kneeFixatorBars":
        return this.addKneeFixator(ctx, spec.side, spec.kind === "kneeFixatorPins");
      case "poplitealArtery":
        return this.addPoplitealArtery(ctx, spec.side, !!spec.torn);
      case "acLigament":
      case "ccLigaments": {
        const f = limbAxes(ctx.atlas, `clavicle_${spec.side}`);
        if (!f) return;
        for (const s of SHOULDER_STRAPS[spec.kind]) this.addBand(ctx, `${spec.kind}-${s.name}`, s.bones, spec.side, spec.torn || spec.partial || (spec.conoidTorn && s.name === "conoid") ? [0.38, 0.6] : null, [s.front, s.back].map((l) => l.map((x) => v3(fromLocal(f, x)))) as [THREE.Vector3[], THREE.Vector3[]], [0.4, 1.8], undefined, false, spec.partial ? s.keep : null);
        return;
      }
      case "trapezius":
        return this.addWholeTrapezius(ctx, !!spec.torn, spec.lowered);
      case "omovertebralBone":
        return this.addOmovertebralBone(ctx);
      case "extraThumb":
        return this.addExtraThumb(ctx, spec.side, spec.wassel ?? 4);
      case "thumbRadialFlap":
        return this.addThumbRadialFlap(ctx, spec.side);
      case "aclRevision":
        return this.addAclRevision(ctx, spec.side, spec.revision ?? "torn");
      case "volkmann":
        return this.addVolkmann(ctx, spec.side, spec.flexors);
      case "radialPalsy":
        return this.addRadialPalsy(ctx, spec.side, !!spec.torn, spec.transfers ?? 0);
      case "longThoracicNerve": {
        const g = new THREE.Group();
        g.name = `long-thoracic-nerve-${spec.side}`;
        for (const [i, q] of [LONG_THORACIC, ...LONG_THORACIC_ROOTS].entries()) {
          const line = new THREE.CatmullRomCurve3(q.map((p) => v3(sideOf(spec.side, p))), false, "centripetal").getSpacedPoints(i ? 20 : 90);
          g.add(new THREE.Mesh(buildTube(line, line.map(() => (i ? 1 : 1.5)), 10, 2), spec.torn && !i ? this.materials.pressedNerve : this.materials.nerve));
        }
        return this.attach(ctx, "T1", LONG_THORACIC[0], g);
      }
      case "pectoralisTransfer": {
        const g = new THREE.Group();
        g.name = `pectoralis-transfer-${spec.side}`;
        for (const [part, material, end] of [["belly", this.materials.muscle, [6, 14]], ["tendon", this.materials.paleTendon, [10, 1]]] as const) {
          const q = PECTORALIS_TRANSFER[part].map((x): BellyPoint => ({ p: v3(sideOf(spec.side, x.p)), w: x.w, h: x.h }));
          g.add(new THREE.Mesh(bellyTube(q, new THREE.Vector3(0, 0.92, part === "belly" ? -0.38 : 0).normalize(), [...end]), material));
        }
        return this.attach(ctx, "T1", LONG_THORACIC[0], g);
      }
      case "thoracicOutlet":
        return this.addThoracicOutlet(ctx, spec.side, spec.released ? "released" : spec.moved ? "girdle" : spec.swollen ? "tight" : "normal", spec.rib);
      case "sternoclavicular":
        // 胸骨と第1肋骨は骨の一覧にない構造物なので、同じ高さの椎骨に付けて一緒に動かす
        for (const b of STERNOCLAVICULAR_BANDS) this.addBand(ctx, `sternoclavicular-${b.name}`, ["clavicle", "T2"], spec.side, spec.torn ? [0.3, 0.72] : null, [b.front, b.back].map((l) => l.map((p) => v3(sideOf(spec.side, p)))) as [THREE.Vector3[], THREE.Vector3[]], [0.7, 0.7]);
        return;
      case "palmarisLongus":
        return this.addPalmarisLongus(ctx, spec.side, spec.moved ? "moved" : spec.released ? "released" : "native");
      case "deltoid":
        return this.addSheetLigament(ctx, "deltoid", ["tibia", "talus"], spec.side, spec.torn ? [0.12, 0.42] : null);
      case "aitfl":
        return this.addSheetLigament(ctx, "aitfl", ["tibia", "fibula"], spec.side, spec.torn ? [0.4, 0.62] : null);
      case "ringFlexor":
        return this.addFingerFlexor(ctx, spec.side, spec.torn || spec.avulsion ? "avulsed" : "whole", false, false, 4, spec.avulsion || 2, spec.avulsion !== undefined);
      case "triceps":
        return this.addTriceps(ctx, spec.side, !!spec.torn);
      case "pesAnserinus":
        return this.addPesAnserinus(ctx, spec.side, !!spec.swollen);
      case "snappingBand":
        return this.addSnappingBand(ctx, spec.side, !!spec.moved, !!spec.swollen, !!spec.released);
      case "iliotibialBand":
        return this.addIliotibialBand(ctx, spec.side, !!spec.moved, !!spec.swollen, !!spec.released);
      case "radialForearm":
        return this.addRadialForearm(ctx, spec.side, spec.swollen ? "pressed" : spec.released ? "released" : "normal");
      case "medianForearm":
        return this.addMedianForearm(ctx, spec.side, spec.swollen ? "pressed" : spec.torn ? "interosseous" : spec.released ? "released" : "normal");
      case "elbowFlexors":
        return this.addElbowFlexors(ctx, spec.side, spec.moved ? "sutured" : spec.released ? "debrided" : spec.torn ? "torn" : "whole");
      case "wristExtensors":
        return this.addWristExtensors(ctx, spec.side, spec.released ? "debrided" : spec.torn ? "torn" : "whole");
      case "openWound":
        return this.addOpenWound(ctx, spec.side, spec.wound);
      case "legCompartments":
        return this.addLegCompartments(ctx, spec.side, !!spec.swollen, !!spec.released);
      case "carpalTendons":
        return this.addCarpalTendons(ctx, spec.side, !!spec.swollen);
      case "triplaneScrew": {
        const f = limbAxes(ctx.atlas, `tibia_${spec.side}`);
        const [entry, tip] = TRIPLANE_SCREWS[spec.at];
        if (f) this.addLagScrewAlong(ctx, `tibia_${spec.side}`, v3(fromLocal(f, entry)), v3(fromLocal(f, tip)), 4, `triplane-screw-${spec.at}-${spec.side}`);
        return;
      }
      case "scarfScrews": {
        const f = limbAxes(ctx.atlas, `heel_${spec.side}`);
        if (f) for (const [i, [entry, tip]] of SCARF_SCREWS.entries()) this.addHeadlessAlong(ctx, `metatarsal1_${spec.side}`, v3(fromLocal(f, entry)), v3(fromLocal(f, tip)), 3, `scarf-screw${i + 1}-${spec.side}`);
        return;
      }
      case "chevronScrew": {
        const f = limbAxes(ctx.atlas, `heel_${spec.side}`);
        const [entry, tip] = CHEVRON_SCREW;
        if (f) this.addHeadlessAlong(ctx, `metatarsal1_${spec.side}`, v3(fromLocal(f, entry)), v3(fromLocal(f, tip)), 3.5, `chevron-screw-${spec.side}`);
        return;
      }
      case "distalClaviclePlate": {
        const { bone, side } = { bone: `clavicle_${spec.side}`, side: spec.side };
        const f = limbAxes(ctx.atlas, bone);
        if (!f) return;
        const { points, tips } = DISTAL_CLAVICLE_PLATE;
        const spots = Object.fromEntries([...points.map((p, i) => [`distal_clavicle_plate${i + 1}_${side}`, fromLocal(f, p)]), ...Object.entries(tips).map(([i, p]) => [`distal_clavicle_plate${i}_tip_${side}`, fromLocal(f, p)])]);
        return this.addContouredPlate(ctx, { bone, prefix: "distal_clavicle_plate", side, points: 7, screws: [1, 2, 3, 5, 6, 7], ends: [3, 5], radius: 1.35, name: "distal-clavicle-plate", lift: 0.8, spots }, (q, p) => ({ half: 4.5 + 3 * (1 - THREE.MathUtils.smoothstep(q.distanceTo(p[0]), 10, 24)) }));
      }
      case "hipScrewPlate": {
        const { bone, side } = { bone: `femur_${spec.side}`, side: spec.side };
        const f = limbAxes(ctx.atlas, bone);
        if (!f || !ctx.atlas.landmarks.has(`femoral_lag_tip_${side}`)) return;
        const { points, tips, barrel } = HIP_SCREW_PLATE;
        const spots = Object.fromEntries([...points.map((p, i) => [`hip_screw_plate${i + 1}_${side}`, fromLocal(f, p)]), ...tips.map((p, i) => [`hip_screw_plate${i + 3}_tip_${side}`, fromLocal(f, p)])]);
        this.addContouredPlate(ctx, { bone, prefix: "hip_screw_plate", side, points: 6, screws: [3, 4, 5, 6], ends: [6, 7], radius: 2.25, name: "hip-screw-plate", lift: 1.5, spots }, () => ({ half: 8.5 }));
        const [entry, tip] = ["entry", "tip"].map((x) => v3(ctx.local(`femoral_lag_${x}_${side}`)));
        const along = tip.clone().sub(entry).normalize();
        const tube = new THREE.Group();
        tube.name = `hip-screw-barrel-${side}`;
        tube.userData.axis = along.clone().negate();
        tube.add(cylinderBetween(entry.clone().addScaledVector(along, -3), entry.clone().addScaledVector(along, barrel), 6.6, this.materials.plate));
        return this.attach(ctx, bone, fromLocal(f, points[3]), tube);
      }
      case "valgusOsteotomyPlate": {
        const f = limbAxes(ctx.atlas, `femur_${spec.side}`);
        const spots = f && Object.fromEntries(VALGUS_PLATE.flatMap(([hole, tip], i) => [[`valgus_plate${i + 1}_${spec.side}`, fromLocal(f, hole)], [`valgus_plate${i + 1}_tip_${spec.side}`, fromLocal(f, tip)]]));
        if (spots) this.addContouredPlate(ctx, { bone: `femur_${spec.side}`, prefix: "valgus_plate", side: spec.side, points: 7, screws: [1, 2, 3, 4, 5, 6, 7], ends: [6, 6], radius: 1.9, name: "valgus-osteotomy-plate", lift: 1, posed: true, spots }, () => ({ half: 6 }));
        return;
      }
      case "varusOsteotomyPlate":
        return this.addContouredPlate(ctx, { bone: `femur_${spec.side}`, prefix: "varus_plate", side: spec.side, points: 7, screws: [1, 2, 3, 5, 6, 7], ends: [6, 6], radius: 1.9, name: "varus-osteotomy-plate", lift: 1, posed: true }, () => ({ half: 6 }));
      case "humeralShaftPlate":
        return this.addContouredPlate(ctx, { bone: `humerus_${spec.side}`, prefix: "humeral_shaft_plate", side: spec.side, points: 10, screws: [1, 2, 3, 4, 7, 8, 9, 10], ends: [6, 6], radius: 1.75, name: "humeral-shaft-plate", lift: 0.8 }, () => ({ half: 5.5 }));
      case "jonesScrew":
        return this.addLagScrew(ctx, `jones_screw_entry_${spec.side}`, `jones_screw_tip_${spec.side}`, 4.5, `jones-screw-${spec.side}`);
      case "femoralCerclage":
        return this.addFemoralCerclage(ctx, spec.side, spec.index);
      case "flexorCarpiRadialis":
        return this.addFcr(ctx, spec.side, !!spec.released);
      case "cmcTendonStrip":
        return this.addCmcStrip(ctx, spec.side);
      case "cmcTendonBall":
        return this.addCmcBall(ctx, spec.side);
      case "synovialChondromatosis":
        return this.addSynovialChondromatosis(ctx, spec.side, spec.stage ?? 2);
      case "kneeEffusion":
        return this.addKneeEffusion(ctx, spec.side, spec.sectioned);
      case "femoralShaftCallus":
        return this.addFemoralShaftCallus(ctx, spec.side, !!spec.torn);
      case "stemMembrane":
        return this.addStemMembrane(ctx, spec.side);
      case "wristGanglion":
        return this.addWristGanglion(ctx, spec.side, !!spec.torn);
      case "tarsalTunnel":
        return this.addTarsalTunnel(ctx, spec.side, !!spec.swollen, !!spec.released);
      case "osTrigonum":
        return this.addOsTrigonum(ctx, spec.side);
      case "halluxSesamoids":
        return this.addHalluxSesamoids(ctx, spec.side, spec.moved ? "sutured" : spec.released ? "excised" : spec.torn ? "broken" : "whole");
      case "bakerCyst":
        return this.addBakerCyst(ctx, spec.side, !!spec.moved);
      case "posteromedialMuscles":
        return this.addPosteromedialMuscles(ctx, spec.side);
      case "tubercleOssicles":
        return this.addTubercleOssicles(ctx, spec.side);
      case "tibialShaftCallus":
        return this.addTibialShaftCallus(ctx, spec.side);
      case "humeralBoneCyst":
        return this.addBoneCyst(ctx, spec.side);
      case "phalangealEnchondroma":
        return this.addEnchondroma(ctx, spec.side, spec.torn ? "cavity" : "tumor");
      case "brodieAbscess":
        return this.addBrodieAbscess(ctx, spec.side, !!spec.torn);
      case "femoralGiantCellTumor":
        return this.addCondylarLesion(ctx, spec.side, spec.torn ? "cavity" : "tumor");
      case "femoralOsteochondroma":
        return this.addOsteochondroma(ctx, spec.side, !!spec.torn);
      case "keelMembrane":
        return this.addKeelMembrane(ctx, spec.side);
      case "tibialHamartoma":
        return this.addTibialCuff(ctx, spec.side, false);
      case "floatingThumb":
        return this.addFloatingThumb(ctx, spec.side);
      case "glomusTumor":
        return this.addGlomusTumor(ctx, spec.side, spec.glomus ?? "tumor");
      case "heterotopicBone":
        return this.addHeterotopicBone(ctx, spec.side, spec.heterotopic ?? 4);
      case "axillaryNerve":
        return this.addAxillaryNerve(ctx, spec.side, spec.axillary ?? "normal");
      case "toeFlexor":
        return this.addToeFlexor(ctx, spec.side, spec.toe ?? TOE_SHAPES.normal, !!spec.torn);
      case "triggerThumb":
        return this.addTriggerThumb(ctx, spec.side, spec.trigger ?? { flexion: 0 });
      case "constrictionRing":
        return this.addConstrictionRing(ctx, spec.side, spec.constriction ?? "ring");
      case "syndactyly":
        return this.addSyndactyly(ctx, spec.side, spec.syndactyly ?? "complete");
      case "kneeContracture":
        return this.addKneeContracture(ctx, spec.side, spec.contracture ?? { angle: 0, stage: "free" });
      case "prepatellarBursa":
        return this.addPrepatellarBursa(ctx, spec.side, spec.prepatellar ?? "normal");
      case "flexorSheath":
        return this.addFlexorSheath(ctx, spec.side, spec.sheath ?? "infected");
      case "olecranonBursa":
        return this.addOlecranonBursa(ctx, spec.side, spec.bursa ?? "normal");
      case "tophus":
        return this.addTophus(ctx, spec.side, spec.tophus ?? "full");
      case "symphysis":
        return this.addSymphysis(ctx, spec.symphysis ?? "normal");
      case "tgct":
        return this.addTgct(ctx, spec.side, spec.tumor ?? "diffuse");
      case "hipCapsule":
        return this.addHipCapsule(ctx, spec.side, spec.capsule ?? "normal");
      case "piriformis":
        return this.addPiriformis(ctx, spec.side, spec.piriformis ?? "normal");
      case "hamstrings":
        return this.addHamstrings(ctx, spec.side, !!spec.torn, !!spec.moved);
      case "asisMuscles":
        return this.addAsisMuscles(ctx, spec.side, !!spec.moved);
      case "rectusFemoris":
        return this.addRectusFemoris(ctx, spec.side, !!spec.moved);
      case "gluteusMedius":
        return this.addGluteusMedius(ctx, spec.side, !!spec.torn);
      case "hipMuscles":
        return this.addHipMuscles(ctx, spec.side);
      case "iliopsoas":
        return this.addHipMuscles(ctx, spec.side, [["iliopsoas", 9]]);
      case "heelSlideScrew":
        return this.addLagScrew(ctx, `heel_slide_screw_entry_${spec.side}`, `heel_slide_screw_tip_${spec.side}`, 6.5, `heel-slide-screw-${spec.side}`);
      case "tarsalCoalition":
        return this.addTarsalCoalition(ctx, spec.side, !!spec.released);
      case "mortonNerve":
        return this.addMortonNerve(ctx, spec.side, !!spec.swollen, !!spec.torn, !!spec.released);
      case "plantarPlate":
        return this.addPlantarPlate(ctx, spec.side, !!spec.torn);
      case "plantarFascia":
        return this.addPlantarFascia(ctx, spec.side, !!spec.swollen, !!spec.released);
      case "posteriorFlap":
        return this.addPosteriorFlap(ctx, spec.side, !!spec.moved);
      case "adductorMagnus":
        return this.addAdductorMagnus(ctx, spec.side, !!spec.moved);
      case "pectoralisMajor":
        return this.addPectoralis(ctx, spec.side, !!spec.torn);
      case "thumbVolarPlate":
        return this.addThumbVolarPlate(ctx, spec.side, spec.moved ? "trapped" : spec.torn ? "draped" : "home");
      case "mcpVolarPlate":
        return this.addMcpVolarPlate(ctx, spec.side, !!spec.moved, !!spec.released);
      case "thumbExtensor":
        return this.addThumbExtensor(ctx, spec.side, spec.moved ? "moved" : spec.torn ? "torn" : "whole");
      case "firstCompartment":
        return this.addFirstCompartment(ctx, spec.side, !!spec.swollen, !!spec.released, !!spec.crossing);
      case "peronealTendons":
        return this.addPeronealTendons(ctx, spec.side, spec.torn ? "out" : spec.released ? "open" : "whole");
      case "retinaculumAnchors":
      case "retinaculumSutures":
        return this.addRetinaculumRepair(ctx, spec.side, spec.kind === "retinaculumSutures");
      case "palmarCord":
        return this.addPalmarCord(ctx, spec.side, spec.released ? "released" : spec.swollen ? "cord" : "band");
      case "tibialisPosterior":
        if (spec.released || spec.moved || spec.superior) return this.addTransferredTibialisPosterior(ctx, spec.side, spec.moved ? "moved" : spec.released ? "released" : "native");
        return this.addMedialAnkleTendon(ctx, spec.side, spec.accessory ? [["tibialis_posterior", 6], ["accessory_navicular", 1]] : [["tibialis_posterior", 8]], spec.swollen ? this.materials.inflamed : this.materials.paleTendon, spec.swollen ? 1.45 : 1, "tibialis-posterior");
      case "flexorDigitorum":
        return this.addMedialAnkleTendon(ctx, spec.side, [["flexor_digitorum", 6], spec.moved ? ["flexor_digitorum_navicular", 4] : ["flexor_digitorum_sole", 4]], this.materials.tendon, 1, "flexor-digitorum");
      case "peroneusBrevis":
        return this.addPeroneusBrevis(ctx, spec.side);
      case "radialNerve":
        return this.addRadialNerve(ctx, spec.side, !!spec.swollen, !!spec.moved);
      case "ulnarNerve":
        return this.addUlnarNerve(ctx, spec.side, !!spec.swollen, !!spec.moved);
      case "osborne":
        return this.addSheetLigament(ctx, "osborne", ["humerus", "ulna"], spec.side, spec.torn ? [0.3, 0.8] : null, [0.1, 1.1], undefined, true);
      case "medianNerve":
        return this.addMedianNerve(ctx, spec.side, !!spec.swollen);
      case "guyonNerve":
        return this.addGuyonNerve(ctx, spec.side, !!spec.swollen);
      case "commonPeronealNerve":
        return this.addCommonPeronealNerve(ctx, spec.side, !!spec.swollen);
      case "peronealTunnel":
        return this.addPeronealTunnel(ctx, spec.side, !!spec.torn);
      case "suprascapularNerve":
        return this.addSuprascapularNerve(ctx, spec.side, !!spec.swollen);
      case "transverseScapularLigament":
        return this.addTransverseScapularLigament(ctx, spec.side, !!spec.torn);
      case "macrodactyly":
        return this.addMacrodactyly(ctx, spec.side, spec.giant ?? "normal");
      case "clawHand":
        return this.addClawHand(ctx, spec.side, spec.claw ?? "normal");
      case "camptodactyly":
        return this.addCamptodactyly(ctx, spec.side, spec.campto ?? "normal");
      case "crownedDens":
        return this.addCrownedDens(ctx, !!spec.calcified, !!spec.torn);
      case "lateralFemoralCutaneous":
        return this.addFemoralCutaneous(ctx, spec.side, spec.lfcn ?? "normal");
      case "bicepsPulley":
        return this.addBicepsPulley(ctx, spec.side, spec.pulley ?? 0);
      case "scapulothoracicBursa":
        return this.addScapulothoracicBursa(ctx, spec.side);
      case "subacromialBursa":
        return this.addSubacromialBursa(ctx, spec.side);
      case "acromialSpur":
        return this.addAcromialSpur(ctx, spec.side);
      case "annularLigament":
        return this.addAnnularLigament(ctx, spec.side, !!spec.moved);
      case "interosseousMembrane":
        return this.addInterosseousMembrane(ctx, spec.side, !!spec.torn);
      case "guyonCanal":
        return this.addGuyonCanal(ctx, spec.side, !!spec.torn);
      case "flexorRetinaculum":
        return this.addRetinaculum(ctx, spec.side, !!spec.torn);
      case "fingerFlexor":
        return this.addFingerFlexor(ctx, spec.side, this.suturedFlexor.has(spec.side) ? "sutured" : spec.torn ? "torn" : "whole", !!spec.swollen, !!spec.released);
      case "flexorCoreSuture":
      case "flexorEdgeSuture":
        return this.addFlexorSuture(ctx, spec.side, spec.kind === "flexorCoreSuture");
      case "posterolateral":
        this.addSheetLigament(ctx, "fcl", ["femur", "fibula"], spec.side, spec.torn ? [0.3, 0.45] : null, [-0.6, 2.4]);
        return this.addPopliteus(ctx, spec.side, Boolean(spec.torn));
      case "plcTunnels":
      case "plcGraft":
        return this.addPlcReconstruction(ctx, spec.side, spec.kind === "plcGraft");
      case "mcl":
        return this.addSheetLigament(ctx, "mcl", ["femur", "tibia"], spec.side, spec.torn ? [0.09, 0.2] : null);
      case "mclTunnels":
      case "mclGraft":
        return this.addMclReconstruction(ctx, spec.side, spec.kind === "mclGraft");
      case "lateralAnkle":
        this.addSheetLigament(ctx, "atfl", ["fibula", "talus"], spec.side, spec.torn ? [0.35, 0.6] : null);
        return this.addSheetLigament(ctx, "cfl", ["fibula", "calcaneus"], spec.side, spec.torn ? [0.25, 0.55] : null);
      case "ankleAnchors":
        return this.addAnkleAnchors(ctx, spec.side);
      case "ankleSutures":
        return this.addAnkleSutures(ctx, spec.side);
      case "mpfl":
        return this.addSheetLigament(ctx, "mpfl", ["femur", "patella"], spec.side, spec.torn ? [0.2, 0.72] : null);
      case "mpflAnchors":
        return this.addMpflAnchors(ctx, spec.side);
      case "mpflGraft":
        return this.addMpflGraft(ctx, spec.side);
      case "menisci":
        if (spec.tear) return this.addMeniscalTear(ctx, spec.side, spec.tear);
        if (spec.watanabe) return this.addWatanabe(ctx, spec.side, spec.watanabe);
        return spec.swollen ? this.addDiscoid(ctx, spec.side, spec.released ? "trimmed" : spec.torn ? "marked" : "whole") : this.addMenisci(ctx, spec.side, !!spec.torn, spec.retracted ? "torn" : spec.moved ? "repaired" : null, !!spec.calcified, spec.graft);
      case "eminenceTunnel":
      case "eminenceSuture":
        return this.addEminenceRepair(ctx, spec.side, spec.kind === "eminenceSuture");
      case "meniscusSutures":
        return this.addMeniscusSutures(ctx, spec.side, spec.count ?? 5);
      case "supraspinatus":
        return this.addCuffMuscle(ctx, "supraspinatus", spec.side, spec.torn ? (spec.patte ? { 1: 9.6, 2: 8, 3: 6 }[spec.patte] : spec.retracted ? 6 : 8) : null, spec.swollen ? (spec.released ? 0.4 : 1) : 0, !!spec.moved);
      case "infraspinatus":
        return this.addCuffMuscle(ctx, "infraspinatus", spec.side, spec.torn ? (spec.retracted ? 6 : 8) : null, 0, false, !!spec.moved, !!spec.clear);
      case "lowerTrapezius":
        return this.addLowerTrapezius(ctx, spec.side, spec.moved ? "moved" : spec.released ? "released" : "native");
      case "trapeziusGraft":
        return this.addTrapeziusGraft(ctx, spec.side);
      case "trapeziusGraftSutures":
        return this.addCuffSutures(ctx, spec.side, ["trapezius_graft8", "trapezius_graft9"], "trapezius-graft-sutures");
      case "trapeziusWeave":
        return this.addTrapeziusWeave(ctx, spec.side);
      case "capsuleGraft":
        return this.addCapsuleGraft(ctx, spec.side);
      case "capsuleAnchors":
        return this.addCapsuleAnchors(ctx, spec.side);
      case "capsuleSutures":
        return this.addCuffSutures(ctx, spec.side, ["capsule_graft6", "capsule_graft7"], "capsule-sutures");
      case "longBiceps":
        return this.addLongBiceps(ctx, spec.side, spec.torn ? "torn" : this.tenodesed.has(spec.side) ? "fixed" : "whole");
      case "bicepsTenodesisAnchor":
      case "bicepsTenodesisSuture":
        return this.addBicepsTenodesis(ctx, spec.side, spec.kind === "bicepsTenodesisSuture");
      case "subscapularis":
        if (spec.lafosse !== undefined) return this.addLafosse(ctx, spec.side, spec.lafosse);
        return this.addCuffMuscle(ctx, "subscapularis", spec.side, spec.torn ? 7 : null, 0, !!spec.moved);
      case "subscapularisAnchors":
        return this.addSubscapularisAnchors(ctx, spec.side);
      case "subscapularisSutures":
        return this.addSubscapularisSutures(ctx, spec.side);
      case "tuberosityAnchors":
      case "tuberositySutures":
        return this.addTuberosityRepair(ctx, spec.side, spec.kind === "tuberositySutures");
      case "cuffAnchors":
        return this.addCuffAnchors(ctx, spec.side);
      case "cuffSutures":
        return this.addCuffSutures(ctx, spec.side);
      case "aclTunnels":
      case "pclTunnels":
        return this.addCruciateTunnels(ctx, spec.kind === "aclTunnels" ? "acl" : "pcl", spec.side);
      case "aclGraft":
      case "pclGraft":
        return this.addCruciateGraft(ctx, spec.kind === "aclGraft" ? "acl" : "pcl", spec.side);
      case "sternoclavicularGraft": {
        const q = FIGURE_OF_EIGHT.map((p) => v3(sideOf(spec.side, p)));
        const line = new THREE.CatmullRomCurve3(q, false, "centripetal").getSpacedPoints(160);
        const mesh = new THREE.Mesh(buildTube(line, line.map(() => 1.9), 14, 6), this.materials.ligament);
        mesh.name = `sternoclavicular-graft-${spec.side}`;
        return this.attach(ctx, "T2", q[0].toArray(), mesh);
      }
      case "ccButtons":
        return this.addCoracoclavicularButtons(ctx, spec.side);
      case "latarjetScrews":
        // 刺入点は移したあとの骨片の上にあるので、動かない肩甲骨の側の先端に付ける
        return this.addPegs(ctx, `scapula_${spec.side}`, "latarjet_screw", spec.side, 2, 2, "latarjet-screw", true);
      case "anteriorColumnScrew":
        return this.addPegs(ctx, `hip_${spec.side}`, "anterior_column_screw", spec.side, 1, 3.25, "anterior-column-screw");
      case "columnScrews":
        return this.addPegs(ctx, `hip_${spec.side}`, "column_screw", spec.side, 2, 3.25, "column-screw");
      case "distalHumeralPlate": {
        const medial = spec.face === "medial";
        return this.addContouredPlate(ctx, { bone: `humerus_${spec.side}`, prefix: `dh_${spec.face}_plate`, side: spec.side, points: medial ? 7 : 8, screws: medial ? [5, 6, 7] : [5, 6, 7, 8], ends: [4, 5], radius: 1.75, name: `distal-humeral-${spec.face}-plate`, lift: 0.6 }, (q, p) => ({
          half: medial ? 4.5 : 6 - 1.2 * THREE.MathUtils.smoothstep(q.distanceTo(p[0]), 18, 36),
        }));
      }
      case "distalHumeralScrews":
        return this.addPegs(ctx, `humerus_${spec.side}`, "dh_screw", spec.side, 4, 1.75, "distal-humeral-screw");
      case "condyleScrews":
        return this.addPegs(ctx, `femur_${spec.side}`, "condyle_screw", spec.side, 5, 2.25, "condyle-screw");
      case "tensionBand":
        return this.addTensionBand(ctx, spec.bone, spec.side);
      case "transsacralScrew":
        return this.addTranssacralScrew(ctx, spec.diameter ?? (spec.level === "S2" ? 6.5 : 7.3), spec.level === "S2" ? "2" : "");
      case "posteriorWallPlate":
        return this.addContouredPlate(ctx, { bone: `hip_${spec.side}`, prefix: "wall_plate", side: spec.side, points: 8, screws: [1, 3, 7, 8], ends: [5, 5], radius: 1.75, name: "posterior-wall-plate", lift: 0.8 }, () => ({ half: 5 }));
      case "posteriorWallLag":
        return this.addPegs(ctx, `hip_${spec.side}`, "wall_lag", spec.side, 2, 1.75, "posterior-wall-lag");
      case "symphysealPlate":
        return this.addContouredPlate(ctx, { bone: "hip_L", prefix: "symphysis_plate", points: 7, screws: [1, 2, 3, 5, 6, 7], ends: [5, 5], radius: 1.75, name: "symphyseal-plate", lift: 0.8 }, () => ({ half: 5 }));
      case "siImplant":
        return this.addSiImplants(ctx, spec.side);
      case "cement":
        return this.addCement(ctx, spec.bone, spec.fill ?? 1);
      case "tube":
        return this.addTube(ctx, spec.joint, spec.approach, spec.side, spec.diameter ?? 16);
    }
  }

  // ------------------------------------------------------------ スクリュー

  private addScrew(ctx: SceneContext, spec: Extract<ImplantSpec, { kind: "screw" }>): void {
    const { bone, side } = spec;
    const region = regionOf(bone);
    const technique = spec.technique ?? (bone === "sacrum" ? "S1" : region === "cervical" && bone !== "C2" && bone !== "C7" ? "lateralMass" : "pedicle");
    const ids: Record<string, [string, string]> = {
      pedicle: [`${bone}_screw_entry_${side}`, `${bone}_screw_tip_${side}`],
      cbt: [`${bone}_cbt_entry_${side}`, `${bone}_cbt_tip_${side}`],
      S1: [`S1_screw_entry_${side}`, `S1_screw_tip_${side}`],
      lateralMass: [`${bone}_lateral_mass_${side}`, `${bone}_lms_tip_${side}`],
      S2AI: [`S2AI_entry_${side}`, `S2AI_tip_${side}`],
      iliac: [`iliac_screw_entry_${side}`, `iliac_screw_tip_${side}`],
    };
    const [eid, tid] = ids[technique];
    if (!ctx.atlas.landmarks.has(eid) || !ctx.atlas.landmarks.has(tid)) return;
    const ownerBone = ctx.atlas.landmark(eid).bone;
    const entry = v3(ctx.local(eid));
    const tip = v3(ctx.local(tid));
    const frame = spec.medialShift ? ctx.frame(ownerBone) : null;
    if (frame) for (const p of [entry, tip]) p.addScaledVector(v3(frame.left), (side === "L" ? -1 : 1) * spec.medialShift!);
    const cervical = region === "cervical";
    const usual =
      technique === "lateralMass" ? SCREW_DIAMETER.lateralMass
        : technique === "cbt" ? SCREW_DIAMETER.cbt
        : technique === "S1" ? SCREW_DIAMETER.S1
        : technique === "S2AI" ? SCREW_DIAMETER.S2AI
        : technique === "iliac" ? SCREW_DIAMETER.iliac
        : cervical ? SCREW_DIAMETER.cervicalPedicle
        : region === "thoracic" ? SCREW_DIAMETER.thoracic
        : SCREW_DIAMETER.lumbar;
    // 椎弓根が細い椎骨では、骨に収まる太さまで細くする (0.5 mm 刻み。ネジ山の分を除く)
    const room = ctx.atlas.landmark(eid).meta?.clearance;
    const fits = room ? Math.floor((room * 4) / 1.18) / 2 : usual;
    const d = spec.diameter ?? Math.min(usual, Math.max(fits, usual * 0.7));
    const dir = tip.clone().sub(entry).normalize();
    const g = new THREE.Group();
    g.name = `screw-${bone}-${side}`;
    // 軸と先端
    const shaftEnd = tip.clone().addScaledVector(dir, -d * 0.8);
    g.add(cylinderBetween(entry, shaftEnd, d / 2, this.materials.ti));
    g.add(cylinderBetween(shaftEnd, tip, d / 2, this.materials.ti, 0.3));
    // ネジ山の代わりの細い輪
    const len = entry.distanceTo(shaftEnd);
    for (let x = 3; x < len - 1; x += 3.5) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(d / 2, d * 0.09, 6, 16), this.materials.ti);
      ring.position.copy(entry).addScaledVector(dir, x);
      ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
      g.add(ring);
    }
    // ヘッド (チューリップ)
    const hr = cervical ? 3.8 : 5.2;
    const hh = cervical ? 8 : 11;
    // C1 外側塊スクリューは後弓の下から入るので、ネジ山のない軸を伸ばしてヘッドを後弓の後ろまで引き出す
    const standoff = bone === "C1" ? C1_SHANK : 0;
    const headCenter = entry.clone().addScaledVector(dir, -hh / 2 + 1 - standoff);
    if (standoff) g.add(cylinderBetween(headCenter, entry, d / 2, this.materials.ti));
    // ヘッドは、なめらかに曲げたロッドに合わせて少し動く (updateRods)。動いても軸が途切れないよう、軸はヘッドの中まで伸ばす
    g.add(cylinderBetween(headCenter.clone().addScaledVector(dir, -1), entry, d / 2, this.materials.ti));
    const tulip = cylinderBetween(headCenter.clone().addScaledVector(dir, hh / 2), headCenter.clone().addScaledVector(dir, -hh / 2), hr, this.materials.ti);
    const body = new THREE.Group();
    body.add(mergeParts(g, this.materials.ti), tulip);
    if (spec.sleeve) {
      const top = headCenter.clone().addScaledVector(dir, -hh / 2);
      const tube = cylinderBetween(top, top.clone().addScaledVector(dir, -60), hr + 1.2, this.materials.tube);
      tube.name = `sleeve-${bone}-${side}`;
      body.add(tube);
    }
    body.userData.axis = dir.clone().negate();
    this.attach(ctx, ownerBone, ctx.local(eid), body);
    const rodPoint = headCenter.clone().addScaledVector(dir, -hh / 2 + 3);
    this.screws.push({ side, bone: ownerBone, head: { bone: ownerBone, p: [rodPoint.x, rodPoint.y, rodPoint.z] }, cervical, tulip, home: tulip.position.clone() });
  }

  /** 椎体テザリングのスクリュー。椎体の中央の高さを、凸側の側面から反対側の皮質まで貫く (直径 6 mm。位置は推定) */
  private addTetherScrew(ctx: SceneContext, bone: string, side: Side): void {
    const f = ctx.frame(bone);
    const geo = ctx.geometry?.(bone);
    if (!f || !geo) return;
    const s = side === "L" ? 1 : -1;
    const [u, a] = [(f.uSup + f.uInf) / 2, (f.aAnt + f.aPost) / 2 + 1];
    // 軌道の線が骨の面を貫く所のうち、左右の端
    let [near, far] = [0, 0];
    const corner = (i: number): Vec3 => {
      const k = geo.index[i] * 3;
      return toLocal(f, [geo.positions[k], geo.positions[k + 1], geo.positions[k + 2]]);
    };
    for (let i = 0; i < geo.index.length; i += 3) {
      const [p, q, r] = [corner(i), corner(i + 1), corner(i + 2)];
      const area = (q[1] - p[1]) * (r[2] - p[2]) - (r[1] - p[1]) * (q[2] - p[2]);
      if (Math.abs(area) < 1e-9) continue;
      const v = ((u - p[1]) * (r[2] - p[2]) - (r[1] - p[1]) * (a - p[2])) / area;
      const w = ((q[1] - p[1]) * (a - p[2]) - (u - p[1]) * (q[2] - p[2])) / area;
      if (v < 0 || w < 0 || v + w > 1) continue;
      const l = s * (p[0] + v * (q[0] - p[0]) + w * (r[0] - p[0]));
      near = Math.max(near, l);
      far = Math.min(far, l);
    }
    if (near - far < 10) return;
    const at = (l: number) => v3(fromLocal(f, [s * l, u, a]));
    const g = new THREE.Group();
    g.name = `tether-screw-${bone}`;
    g.add(cylinderBetween(at(near + 1), at(far + 2), 2.6, this.materials.ti));
    g.add(cylinderBetween(at(far + 2), at(far - 1), 2.6, this.materials.ti, 0.4));
    // 椎体の面に当たる座金と、ひもを通す頭
    g.add(cylinderBetween(at(near + 1.6), at(near - 0.4), 6, this.materials.ti));
    g.add(cylinderBetween(at(near + 9), at(near + 1.5), 4.4, this.materials.ti));
    const body = mergeParts(g, this.materials.ti);
    body.name = g.name;
    body.userData.axis = v3(f.left).multiplyScalar(s);
    this.attach(ctx, bone, f.origin, body);
    this.tetherHeads.push({ side, head: { bone, p: at(near + 6.5).toArray() } });
  }

  private readonly tetherHeads: { side: Side; head: Anchor }[] = [];
  private readonly tethers: { side: Side; mesh: THREE.Mesh; key: string }[] = [];

  private addTether(side: Side): void {
    const mesh = new THREE.Mesh(undefined, this.materials.tether);
    mesh.name = `tether-${side}`;
    mesh.frustumCulled = false;
    this.group.add(mesh);
    this.tethers.push({ side, mesh, key: "" });
  }

  /** ひもは張っているので、頭のあいだをまっすぐ結ぶ。両端は頭から 6 mm 出す */
  private updateTethers(ctx: SceneContext): void {
    for (const t of this.tethers) {
      const pts = this.tetherHeads.filter((h) => h.side === t.side).map((h) => anchorWorld(ctx, h.head)).sort((p, q) => q.y - p.y);
      if (pts.length < 2) continue;
      const key = pts.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)},${p.z.toFixed(2)}`).join("|");
      if (key === t.key) continue;
      t.key = key;
      const ext = (p: THREE.Vector3, q: THREE.Vector3) => p.clone().add(p.clone().sub(q).setLength(6));
      const all = [ext(pts[0], pts[1]), ...pts, ext(pts[pts.length - 1], pts[pts.length - 2])];
      const path = new THREE.CurvePath<THREE.Vector3>();
      for (let i = 1; i < all.length; i++) path.add(new THREE.LineCurve3(all[i - 1], all[i]));
      t.mesh.geometry.dispose();
      t.mesh.geometry = new THREE.TubeGeometry(path, all.length * 12, 2, 12, false);
    }
  }

  /** 後頭骨の正中のプレートとスクリュー、左右のロッドの受け。後頭骨と一緒に (環椎に付けて) 動かす。 */
  private addOccipitalPlate(ctx: SceneContext): void {
    const spots: Record<string, Vec3> = {};
    OCCIPITAL_PLATE.forEach(({ at, out }, i) => {
      spots[`occipital_plate${i + 1}`] = at;
      spots[`occipital_plate${i + 1}_tip`] = at.map((v, k) => v - out[k] * OCCIPITAL_SCREW) as Vec3;
    });
    const screws = OCCIPITAL_PLATE.flatMap((x, i) => (x.screw ? [i + 1] : []));
    this.addContouredPlate(ctx, { bone: "C1", prefix: "occipital_plate", points: OCCIPITAL_PLATE.length, screws, ends: [2, 2], radius: 2, name: "occipital-plate", lift: 1, spots }, () => ({ half: 5 }));
    const { l, u, a, out } = OCCIPITAL_ARM;
    const dir = v3(out).normalize();
    for (const side of ["L", "R"] as const) {
      const foot = new THREE.Vector3(-1 + (side === "L" ? l : -l), u, a);
      const at = (d: number) => foot.clone().addScaledVector(dir, d);
      const g = new THREE.Group();
      g.name = `occipital-arm-${side}`;
      g.userData.axis = dir.clone();
      g.add(cylinderBetween(v3(OCCIPITAL_PLATE[3].at).addScaledVector(dir, 2), at(2.5), 2, this.materials.plate));
      const tulip = cylinderBetween(at(1.5), at(9), 3.8, this.materials.ti);
      g.add(tulip);
      this.attach(ctx, "C1", foot.toArray(), g);
      this.screws.push({ side, bone: "C1", head: { bone: "C1", p: at(6).toArray() }, cervical: true, tulip, home: tulip.position.clone() });
    }
  }

  /** 肩甲骨体部骨折の、外側縁・内側縁のうしろに当てるプレート (点は SCAPULAR_BODY_PLATES) */
  private addScapularBodyPlate(ctx: SceneContext, side: Side, border: "lateral" | "medial"): void {
    const f = limbAxes(ctx.atlas, `glenoid_${side}`);
    if (!f) return;
    const { points, screws, half, radius } = SCAPULAR_BODY_PLATES[border];
    const prefix = `scapular_body_${border}`;
    const spots: Record<string, Vec3> = {};
    points.forEach(([l, u, a, depth], i) => {
      spots[`${prefix}${i + 1}_${side}`] = fromLocal(f, [l, u, a]);
      spots[`${prefix}${i + 1}_tip_${side}`] = fromLocal(f, [l, u, a + depth + 1]);
    });
    this.addContouredPlate(ctx, { bone: `scapula_${side}`, prefix, side, points: points.length, screws: [...screws], ends: [4, 4], radius, name: `scapular-body-plate-${border}`, lift: 1, spots }, () => ({ half }));
  }

  /** 骨折部・分離部を貫いて引き寄せるスクリュー (歯突起・分離部)。ロッドとはつながない。 */
  private addLagScrew(ctx: SceneContext, eid: string, tid: string, d: number, name: string): void {
    if (!ctx.atlas.landmarks.has(eid) || !ctx.atlas.landmarks.has(tid)) return;
    this.addLagScrewAlong(ctx, ctx.atlas.landmark(eid).bone, v3(ctx.local(eid)), v3(ctx.local(tid)), d, name);
  }

  /** 内側上顆の先から、上腕骨の内側の柱へ斜め上に向けるスクリュー (直径 4 mm。向きと長さは推定) */
  private addEpicondyleScrew(ctx: SceneContext, side: Side): void {
    const f = limbAxes(ctx.atlas, `elbow_${side}`);
    if (!f) return;
    this.addLagScrewAlong(ctx, `humerus_${side}`, v3(fromLocal(f, [-29.5, 7.5, 8])), v3(fromLocal(f, [-8.5, 31, 5])), 4, `epicondyle-screw-${side}`);
  }

  private addCavusScrew(ctx: SceneContext, side: Side, at: keyof typeof CAVUS_SCREWS): void {
    const f = limbAxes(ctx.atlas, `heel_${side}`);
    const { bone, entry, tip, d } = CAVUS_SCREWS[at];
    if (f) this.addLagScrewAlong(ctx, `${bone}_${side}`, v3(fromLocal(f, entry)), v3(fromLocal(f, tip)), d, `cavus-screw-${at}-${side}`);
  }

  private addLagScrewAlong(ctx: SceneContext, bone: string, entry: THREE.Vector3, tip: THREE.Vector3, d: number, name: string, /** 先のある骨片に付ける (既定は入口の骨片) */ atTip = false): void {
    const dir = tip.clone().sub(entry).normalize();
    const len = entry.distanceTo(tip);
    const at = (x: number) => entry.clone().addScaledVector(dir, x);
    const g = new THREE.Group();
    g.name = name;
    g.userData.axis = dir.clone().negate();
    g.add(cylinderBetween(at(0), at(len - d * 0.8), d * 0.36, this.materials.ti));
    g.add(cylinderBetween(at(len - d * 0.8), tip, d * 0.36, this.materials.ti, 0.3));
    // ネジ山は先端側だけ (ラグスクリューとして骨折部を引き寄せる)
    for (let x = Math.max(len - 9, len * 0.4); x < len - Math.min(2, d); x += Math.min(1.5, d * 0.6)) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(d * 0.4, d * 0.1, 6, 16), this.materials.ti);
      ring.position.copy(at(x));
      ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
      g.add(ring);
    }
    g.add(cylinderBetween(at(-Math.min(2, d * 0.6)), at(0.5), d * 0.75, this.materials.ti));
    this.attach(ctx, bone, (atTip ? tip : entry).toArray(), g);
  }

  private addRod(side: Side, diameter?: number, growing = false): void {
    const cervical = this.screws.filter((s) => s.side === side).every((s) => s.cervical);
    const mesh = new THREE.Mesh(undefined, this.materials.rod);
    mesh.name = `rod-${side}`;
    mesh.frustumCulled = false;
    this.group.add(mesh);
    let actuator: THREE.Mesh | undefined;
    if (growing) {
      actuator = new THREE.Mesh(new THREE.CylinderGeometry(ACTUATOR.radius, ACTUATOR.radius, ACTUATOR.length, 24), this.materials.ti);
      actuator.name = `rod-actuator-${side}`;
      mesh.add(actuator);
    }
    this.rods.push({ side, mesh, key: "", radius: (diameter ?? (cervical ? 3.5 : 5.5)) / 2, actuator });
  }

  /** 環椎の左右のスクリューの頭を横につなぐロッド。後弓に当たらないよう、真ん中を後ろへ 6 mm たわませる (推定) */
  private addC1RingRod(ctx: SceneContext): void {
    const [l, r] = (["L", "R"] as const).map((side) => this.screws.find((s) => s.bone === "C1" && s.side === side)?.head.p);
    if (!l || !r) return;
    const [a, b] = [v3(l), v3(r)];
    const along = b.clone().sub(a).normalize();
    const back = v3(ctx.frame("C1")!.ant).negate();
    const mid = a.clone().add(b).multiplyScalar(0.5).addScaledVector(back, 12);
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, mid, b), 32, 1.75, 16), this.materials.rod));
    g.add(cylinderBetween(a.clone().addScaledVector(along, -5), a, 1.75, this.materials.rod));
    g.add(cylinderBetween(b, b.clone().addScaledVector(along, 5), 1.75, this.materials.rod));
    const rod = new THREE.Group();
    rod.name = "c1-ring-rod";
    rod.userData.axis = back;
    rod.add(mergeParts(g, this.materials.rod));
    this.attach(ctx, "C1", ctx.frame("C1")!.origin, rod);
  }

  /** 椎弓のうしろの面。成長ロッドが骨に当たらない深さを決めるのに使う (骨ごとに 1 度だけ求める) */
  private readonly archBacks = new Map<string, Vec3 | null>();
  private archBack(ctx: SceneContext, bone: string, side: Side): Vec3 | null {
    const key = `${bone}_${side}`;
    if (!this.archBacks.has(key)) {
      const [f, geo] = [ctx.frame(bone), ctx.geometry?.(bone)];
      let best: Local | null = null;
      if (f && geo) {
        for (let i = 0; i < geo.positions.length; i += 3) {
          const p = toLocal(f, [geo.positions[i], geo.positions[i + 1], geo.positions[i + 2]]);
          if (Math.abs((side === "L" ? 1 : -1) * p[0] - f.halfWidth * 0.9) < 6 && (!best || p[2] < best[2])) best = p;
        }
      }
      this.archBacks.set(key, f && best ? fromLocal(f, best) : null);
    }
    return this.archBacks.get(key)!;
  }

  /** 成長ロッドの通り道: 正面では上下の固定のあいだをまっすぐ、横からは椎弓のうしろに張った糸のように渡す。筒の両端も返す */
  private growingPath(ctx: SceneContext, side: Side, bones: string[], rod: THREE.Vector3[]): { path: THREE.Vector3[]; ends: [THREE.Vector3, THREE.Vector3] } | null {
    const k = bones.findIndex((b, i) => i > 0 && vertebraRange(bones[i - 1], b).length > 2);
    if (k < 1) return null;
    const [top, bottom] = [rod[k - 1], rod[k]];
    const at = (y: number, a: THREE.Vector3, b: THREE.Vector3) => a.clone().lerp(b, (a.y - y) / (a.y - b.y));
    const between = vertebraRange(bones[k - 1], bones[k]).slice(1, -1).flatMap((b) => {
      const p = this.archBack(ctx, b, side);
      if (!p) return [];
      const w = anchorWorld(ctx, { bone: b, p });
      const q = at(w.y, top, bottom);
      return [q.setZ(Math.min(q.z, w.z - ACTUATOR.radius - 2))];
    });
    const hull: THREE.Vector3[] = [];
    for (const p of [top, ...between, bottom]) {
      while (hull.length > 1 && at(hull[hull.length - 1].y, hull[hull.length - 2], p).z <= hull[hull.length - 1].z) hull.pop();
      hull.push(p);
    }
    const on = (y: number) => {
      const i = Math.max(1, hull.findIndex((p) => p.y <= y));
      return at(y, hull[i - 1], hull[i]);
    };
    const mid = top.y + (bottom.y - top.y) * ACTUATOR.at;
    const ends: [THREE.Vector3, THREE.Vector3] = [on(mid + ACTUATOR.length / 2), on(mid - ACTUATOR.length / 2)];
    const inner = hull.slice(1, -1).filter((p) => p.y > ends[0].y + 12 || p.y < ends[1].y - 12);
    const span = [...inner, ...ends].sort((a, b) => b.y - a.y);
    return { path: [...rod.slice(0, k), ...span, ...rod.slice(k)], ends };
  }

  private updateRods(ctx: SceneContext): void {
    for (const r of this.rods) {
      const heads = this.screws.filter((s) => s.side === r.side).map((s) => ({ s, at: anchorWorld(ctx, s.head) }));
      if (heads.length < 2) continue;
      heads.sort((a, b) => b.at.y - a.at.y);
      const pts = heads.map((h) => h.at);
      const key = pts.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)},${p.z.toFixed(2)}`).join("|");
      if (key === r.key) continue;
      r.key = key;
      const ext = (a: THREE.Vector3, b: THREE.Vector3) => a.clone().add(a.clone().sub(b).setLength(7));
      const rod = contourRod(pts.map((p) => p.toArray())).map(v3);
      heads.forEach(({ s, at }, i) => {
        const parent = s.tulip.parent!;
        parent.updateWorldMatrix(true, false);
        s.tulip.position.copy(s.home).add(parent.worldToLocal(rod[i].clone()).sub(parent.worldToLocal(at.clone())));
      });
      const grown = r.actuator ? this.growingPath(ctx, r.side, heads.map((h) => h.s.bone), rod) : null;
      if (grown) {
        const [a, b] = grown.ends;
        r.actuator!.position.copy(a).add(b).multiplyScalar(0.5);
        r.actuator!.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), a.clone().sub(b).normalize());
      }
      const path = grown?.path ?? rod;
      const all = [ext(path[0], path[1]), ...path, ext(path[path.length - 1], path[path.length - 2])];
      const curve = new THREE.CatmullRomCurve3(all, false, "centripetal");
      r.mesh.geometry.dispose();
      r.mesh.geometry = new THREE.TubeGeometry(curve, all.length * 10, r.radius, 12, false);
    }
  }

  // ------------------------------------------------------------ ケージ

  private addCage(ctx: SceneContext, spec: Extract<ImplantSpec, { kind: "cage" }>): void {
    const ds = discSpace(ctx, spec.joint);
    if (!ds) return;
    // 上下の終板のあいだに収める (下面は下位終板、上面は上位終板に沿う)
    const g = ds.gap;
    const basis = new THREE.Matrix4().makeBasis(v3(g.left), v3(g.up), v3(g.ant)).setPosition(v3(g.origin));
    const mat = spec.type === "TDR" ? this.materials.ti : this.materials.peek;
    for (const part of discImplantParts(spec.type, g, ds.f.halfWidth, spec.side, discClearance(ctx, spec.joint, ds))) {
      let mesh: THREE.Mesh;
      if (part.kind === "core") {
        mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), this.materials.cement);
        mesh.scale.set(...part.radii);
        mesh.position.set(...part.center);
        // 上下の終板のなす角の半分だけ傾ける (前が上がるとき +)
        mesh.rotation.x = part.tilt;
        mesh.updateMatrix();
        mesh.applyMatrix4(basis);
      } else {
        const geom = roundedHex(part.corners, part.radius, part.kind === "plate" ? 0.4 : 1);
        geom.applyMatrix4(basis);
        mesh = new THREE.Mesh(geom, mat);
      }
      mesh.name = `cage-${spec.type}-${spec.joint}`;
      ds.seg.add(mesh);
      this.attached.push(mesh);
    }
  }

  // ------------------------------------------------------------ 前方プレート (頸椎)

  private addPlate(ctx: SceneContext, from: string, to: string): void {
    const fa = ctx.frame(from);
    const fb = ctx.frame(to);
    if (!fa || !fb) return;
    const top = fromLocal(fa, [0, fa.uSup * 0.4, fa.aAnt + 0.1]);
    const bottom = fromLocal(fb, [0, fb.uInf * 0.4, fb.aAnt + 0.1]);
    const strut = new Strut({ a: { bone: from, p: top }, b: { bone: to, p: bottom }, normal: fa.ant, width: 16, thickness: 2.4, offset: 1.2, radius: 4, material: this.materials.plate });
    strut.mesh.name = `plate-${from}-${to}`;
    this.struts.push(strut);
    this.addHeld(strut.mesh);
    for (const [bone, f, u] of [[from, fa, fa.uSup * 0.4], [to, fb, fb.uInf * 0.4]] as const) {
      for (const l of [5, -5]) {
        const a = v3(fromLocal(f, [l, u, f.aAnt + 2.6]));
        const b = v3(fromLocal(f, [l * 0.6, u, f.aAnt - 13]));
        const m = cylinderBetween(a, b, 2, this.materials.ti);
        m.userData.axis = v3(f.ant);
        this.attach(ctx, bone, f.origin, m);
      }
    }
  }

  // ------------------------------------------------------------ 椎体置換ケージ

  private addCorpectomyCage(ctx: SceneContext, above: string, belowV: string): void {
    const fa = ctx.frame(above);
    const fb = ctx.frame(belowV);
    if (!fa || !fb) return;
    const bk = endplateKey(belowV);
    const a = ctx.atlas.landmarks.has(`${above}_inf_ant`) ? mid(ctx.local(`${above}_inf_ant`), ctx.local(`${above}_inf_post`)) : fa.origin;
    const b = mid(ctx.local(`${bk}_sup_ant`), ctx.local(`${bk}_sup_post`));
    const cervical = regionOf(above) === "cervical";
    const width = cervical ? 13 : Math.min(24, fb.halfWidth * 1.1);
    const mat = this.materials.ti.clone();
    mat.wireframe = false;
    mat.transparent = true;
    mat.opacity = 0.75;
    const strut = new Strut({ a: { bone: above, p: a }, b: { bone: belowV, p: b }, normal: fa.ant, width, thickness: width, material: mat, round: true });
    strut.mesh.name = "corpectomy-cage";
    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 1, 12, 6, true), new THREE.MeshBasicMaterial({ color: 0x5c6670, wireframe: true }));
    strut.mesh.add(wire);
    this.struts.push(strut);
    this.addHeld(strut.mesh);
  }

  // ------------------------------------------------------------ 棘突起間スペーサー

  /** 上の棘突起の下縁と下の棘突起の上縁のあいだに芯を挟み、左右の羽根で棘突起をまたぐ。 */
  private addInterspinous(ctx: SceneContext, joint: string): void {
    const lower = below(joint);
    const fu = ctx.frame(joint);
    const fl = lower ? ctx.frame(lower) : null;
    const gu = ctx.geometry?.(joint);
    const gl = lower ? ctx.geometry?.(lower) : null;
    if (!lower || !fu || !fl || !gu || !gl) return;
    // 正中付近の骨の縁の高さを、椎弓のすぐ後ろ (棘突起の根元側) で引く
    const edge = (f: VertebraFrame, P: ArrayLike<number>, at: number, sign: 1 | -1) => {
      let u = -Infinity;
      for (let i = 0; i < P.length; i += 3) {
        const q = toLocal(f, [P[i], P[i + 1], P[i + 2]]);
        if (Math.abs(q[0]) < 3 && Math.abs(q[2] - at) < 4) u = Math.max(u, sign * q[1]);
      }
      return Number.isFinite(u) ? fromLocal(f, [0, sign * u, at]) : null;
    };
    const a = edge(fu, gu.positions, fu.aCanalPost - 14, -1);
    const b = edge(fl, gl.positions, fl.aCanalPost - 12, 1);
    if (!a || !b) return;
    const add = (p: Vec3, q: Vec3, width: number, thickness: number) => {
      const s = new Strut({ a: { bone: joint, p }, b: { bone: lower, p: q }, normal: fu.ant, width, thickness, radius: width / 2.5, material: this.materials.ti });
      s.mesh.name = `interspinous-${joint}`;
      this.struts.push(s);
      this.addHeld(s.mesh);
    };
    const shift = (f: VertebraFrame, p: Vec3, l: number, u: number): Vec3 => {
      const q = toLocal(f, p);
      return fromLocal(f, [q[0] + l, q[1] + u, q[2]]);
    };
    add(a, b, 13, 11);
    // 羽根は棘突起の横に 8 mm ずつかかる
    for (const l of [6.5, -6.5]) add(shift(fu, a, l, 8), shift(fl, b, l, -8), 2.2, 13);
  }

  // ------------------------------------------------------------ 大腿骨の髄内釘

  /** 短い髄内釘。寸法は代表的な製品に近い推定 (近位の径 16 mm、遠位の径 11 mm)。 */
  private addTelescopicRod(ctx: SceneContext, side: Side): void {
    const f = limbAxes(ctx.atlas, `femur_${side}`);
    if (!f) return;
    const { path, sleeve, core, thread } = TELESCOPIC_ROD;
    const curve = new THREE.CatmullRomCurve3(path.map((p) => v3(fromLocal(f, p))), false, "centripetal");
    const pts = curve.getSpacedPoints(80);
    const u = pts.map((p) => toLocal(f, [p.x, p.y, p.z])[1]);
    const g = new THREE.Group();
    g.name = `telescopic-rod-${side}`;
    g.userData.axis = pts[0].clone().sub(pts[1]).normalize();
    const outer = pts.filter((_, i) => u[i] >= sleeve.to);
    const inner = pts.filter((_, i) => u[i] <= sleeve.to + 8);
    const tube = (p: THREE.Vector3[], r: number, m: THREE.Material) => g.add(new THREE.Mesh(buildTube(p, p.map(() => r), p.length * 2, 16), m));
    tube(outer, sleeve.radius, this.materials.ti);
    tube(inner, core.radius, this.materials.rod);
    // 両端のねじ山
    for (const [end, r] of [[pts[0], sleeve.radius], [pts[pts.length - 1], core.radius]] as const) {
      const to = end === pts[0] ? pts[1] : pts[pts.length - 2];
      const dir = to.clone().sub(end).normalize();
      for (let k = 0; k < 6; k++) {
        const at = end.clone().addScaledVector(dir, (k / 6) * thread);
        g.add(cylinderBetween(at, at.clone().addScaledVector(dir, 1.1), r + 1.6, end === pts[0] ? this.materials.ti : this.materials.rod));
      }
    }
    this.attach(ctx, `femur_${side}`, ctx.local(`femoral_nail_end_${side}`), g);
  }

  private addFemoralNail(ctx: SceneContext, side: Side): void {
    const ids = ["top", "bend", "end"].map((x) => `femoral_nail_${x}_${side}`);
    if (!ids.every((id) => ctx.atlas.landmarks.has(id))) return;
    const [top, bend, end] = ids.map((id) => v3(ctx.local(id)));
    const g = new THREE.Group();
    // 曲がりの前後をなめらかにつなぐ
    const at = (a: THREE.Vector3, b: THREE.Vector3, mm: number) => a.clone().add(b.clone().sub(a).setLength(mm));
    const curve = new THREE.QuadraticBezierCurve3(at(bend, top, 18), bend.clone(), at(bend, end, 18));
    const pts = [top, ...curve.getPoints(10), at(end, bend, 4)];
    const radii = pts.map((_, i) => (i <= 1 ? 8 : 8 - 2.5 * Math.min(1, (i - 1) / 10)));
    pts.push(end);
    radii.push(3.5);
    pts.slice(1).forEach((p, i) => {
      g.add(cylinderBetween(pts[i], p, radii[i], this.materials.ti, radii[i + 1]));
    });
    const mesh = new THREE.Group();
    mesh.name = `femoral-nail-${side}`;
    mesh.userData.axis = top.clone().sub(bend).normalize();
    mesh.add(mergeParts(g, this.materials.ti));
    this.attach(ctx, `femur_${side}`, ctx.local(ids[2]), mesh);
  }

  /** 腓骨の外側に沿う薄いプレート。骨折を整復した位置で当てる (骨折部にあたる 4・5 番の穴は空けておく) */
  private addFibularPlate(ctx: SceneContext, side: Side): void {
    const ids = [1, 2, 3, 4, 5, 6, 7].map((i) => `fibular_plate${i}`);
    const bone = `fibula_${side}`;
    if (!ids.every((id) => ctx.atlas.landmarks.has(`${id}_${side}`) && ctx.atlas.landmarks.has(`${id}_tip_${side}`))) return;
    const holes = ids.map((id) => v3(ctx.local(`${id}_${side}`)));
    const tips = ids.map((id) => v3(ctx.local(`${id}_tip_${side}`)));
    const out = holes[0].clone().sub(tips[0]).normalize();
    for (const h of holes) h.addScaledVector(out, 1.2); // 骨の面に埋もれないように浮かせる
    const n = holes.length - 1;
    const extend = (a: THREE.Vector3, b: THREE.Vector3) => a.clone().add(a.clone().sub(b).setLength(6));
    const line = new THREE.CatmullRomCurve3([extend(holes[0], holes[1]), ...holes, extend(holes[n], holes[n - 1])]).getSpacedPoints(48);
    const plate = new THREE.Group();
    plate.name = `fibular-plate-${side}`;
    plate.userData.axis = out.clone();
    plate.add(new THREE.Mesh(ribbon(line, out, () => 4.5), this.materials.plate));
    holes.forEach((h, i) => {
      if (i === 3 || i === 4) return;
      plate.add(cylinderBetween(h.clone().addScaledVector(out, 1.5), tips[i], 1.5, this.materials.ti));
      plate.add(cylinderBetween(h.clone().addScaledVector(out, 1.5), h.clone().addScaledVector(out, 3), 2.6, this.materials.ti));
    });
    this.attach(ctx, bone, ctx.local(`fibular_plate1_${side}`), plate);
  }

  /** 脛骨コンポーネントのキール。受け皿と同じ骨片の座標系に置く */
  /** 大腿骨遠位置換の胴とステム。関節の部品 (骨を切った形) の内側から骨幹の切り口まで。寸法は推定 */
  private addDistalFemoralReplacement(ctx: SceneContext, side: Side): void {
    const bone = `femur_${side}`;
    const f = limbAxes(ctx.atlas, bone);
    if (!f) return;
    const at = (l: number, u: number, a: number) => fromLocal(f, kneePoint([l, u, a]));
    const g = new THREE.Group();
    g.name = `distal-femoral-replacement-${side}`;
    g.userData.axis = v3(f.up);
    const [lo, hi] = [15, 54];
    g.add(new THREE.Mesh(roundedHex([at(-25, lo, -13), at(25, lo, -13), at(13, hi, 3), at(-13, hi, 3), at(-25, lo, 10), at(25, lo, 10), at(13, hi, 21), at(-13, hi, 21)] as Vec3[], 3, 0.5), this.materials.ti));
    const [top, cut] = [v3(at(0, hi - 10, 10)), v3(fromLocal(f, [0, DFR_LEVEL, -6.5]))];
    g.add(cylinderBetween(top, cut, 13, this.materials.ti));
    g.add(cylinderBetween(v3(fromLocal(f, [0, DFR_LEVEL - 4, -6.5])), cut, 14.5, this.materials.ti));
    const tip = v3(fromLocal(f, [0, DFR_LEVEL + 115, -1]));
    g.add(cylinderBetween(cut, tip, 5.5, this.materials.ti, 5));
    this.attach(ctx, bone, fromLocal(f, [0, DFR_LEVEL + 20, 0]), g);
  }

  /** 第2中足骨の疲労骨折を囲む、紡錘形の仮骨。線が透けて見える */
  private addMetatarsalCallus(ctx: SceneContext, side: Side): void {
    const f = limbAxes(ctx.atlas, `ray2_${side}`);
    if (!f) return;
    const g = new THREE.SphereGeometry(1, 40, 28);
    const p = g.getAttribute("position");
    const [l, u, a] = METATARSAL_STRESS;
    for (let i = 0; i < p.count; i++) {
      const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
      const r = 1 + 0.05 * Math.sin(5 * z + 3 * x) + 0.04 * Math.sin(4 * x - 5 * y);
      p.setXYZ(i, ...fromLocal(f, [l + x * r * 5.2, u + y * r * 5.1, a + z * 11]));
    }
    if (side === "R") g.setIndex(Array.from(g.index!.array).reverse()); // 座標系が鏡映しなので面の向きを直す
    g.computeVertexNormals();
    const mesh = new THREE.Mesh(g, this.materials.callus);
    mesh.name = `metatarsal-callus-${side}`;
    this.attach(ctx, `metatarsal2_${side}`, ctx.local(`metatarsal2_base_${side}`), mesh);
  }

  /** 大腿骨遠位の骨幹端の腫瘍。骨の中の病巣と、内側のうしろの皮質を破って出たかたまり (位置・大きさ・形は推定) */
  private addFemoralTumor(ctx: SceneContext, side: Side, lumps = FEMORAL_TUMOR, name = "femoral-tumor"): void {
    this.addLumps(ctx, "femur", side, lumps, name, this.materials.tumor);
  }

  /** でこぼこしたかたまり。lumps: 中心と 3 方向の半径 (骨の局所座標) */
  private addLumps(ctx: SceneContext, on: string, side: Side, lumps: typeof FEMORAL_TUMOR, name: string, material: THREE.Material): void {
    const bone = `${on}_${side}`;
    const f = limbAxes(ctx.atlas, bone);
    if (!f) return;
    const g = new THREE.Group();
    g.name = `${name}-${side}`;
    for (const [q, size] of lumps) {
      const lump = new THREE.SphereGeometry(1, 40, 28);
      const p = lump.getAttribute("position");
      for (let i = 0; i < p.count; i++) {
        const v = new THREE.Vector3().fromBufferAttribute(p, i).normalize();
        const r = 1 + 0.05 * Math.sin(4 * v.x + 3 * v.y + 1) + 0.04 * Math.sin(5 * v.z - 4 * v.y + 2 * v.x);
        p.setXYZ(i, ...fromLocal(f, [q[0] + v.x * r * size[0], q[1] + v.y * r * size[1], q[2] + v.z * r * size[2]]));
      }
      if (side === "R") lump.setIndex(Array.from(lump.index!.array).reverse()); // 座標系が鏡映しなので面の向きを直す
      lump.computeVertexNormals();
      g.add(new THREE.Mesh(lump, material));
    }
    this.attach(ctx, bone, fromLocal(f, [on === "femur" ? -8 : lumps[0][0][0], lumps[0][0][1], lumps[0][0][2]]), g);
  }

  /** 橈骨と尺骨をつなぐ骨の橋 (骨切りの高さで 2 つに分けて、それぞれの骨片に付ける) と、留める鋼線。形と位置は推定 */
  private addSynostosis(ctx: SceneContext, side: Side, wires: boolean): void {
    const f = limbAxes(ctx.atlas, `elbow_${side}`);
    if (!f) return;
    const bone = `ulna_${side}`;
    const p = SYNOSTOSIS.line.map((q) => v3(fromLocal(f, q)));
    const make = (name: string) => Object.assign(new THREE.Group(), { name: `${name}-${side}` });
    if (wires) {
      const g = make("synostosis-wires");
      for (const w of SYNOSTOSIS.wires) {
        const [a, b] = w.map((q) => v3(fromLocal(f, q)));
        g.add(cylinderBetween(a.clone().addScaledVector(a.clone().sub(b).normalize(), 14), b, 1, this.materials.ti));
      }
      return this.attach(ctx, bone, p[0].toArray(), g);
    }
    const across = v3(f.left).multiplyScalar(0.96).addScaledVector(v3(f.ant), 0.28).normalize();
    const size = [[9, 6.5], [11.5, 8], [12, 8.5], [11, 8], [8, 5.5]];
    const q = p.map((x, i): BellyPoint => ({ p: x, w: size[i][0], h: size[i][1] }));
    [q.slice(0, 3), q.slice(2)].forEach((part, i) => {
      const g = make(`radioulnar-bridge${i + 1}`);
      // 切り口の先を細くして少し重ね、骨を切る前に継ぎ目が見えないようにする
      const [end, next] = i ? [part[0], part[1]] : [part[2], part[1]];
      const over = { ...end, p: end.p.clone().addScaledVector(end.p.clone().sub(next.p).normalize(), 1.3) };
      if (i) part.unshift(over);
      else part.push(over);
      g.add(new THREE.Mesh(bellyTube(part, across, i ? [0.4, 5] : [5, 0.4]), this.materials.coalition));
      this.attach(ctx, bone, p[i ? 4 : 0].toArray(), g);
    });
  }

  /** 主圧縮骨梁の線。骨頭と頸部のものは、それぞれの骨片と一緒に動く */
  private addTrabeculae(ctx: SceneContext, side: Side, part: "pelvis" | "head" | "neck"): void {
    const f = limbAxes(ctx.atlas, `femur_${side}`);
    if (!f) return;
    const g = new THREE.Group();
    g.name = `trabeculae-${part}-${side}`;
    for (const line of TRABECULAE.lines) {
      const [a, b] = line[part].map((u) => v3(fromLocal(f, trabecula(line, u))));
      g.add(cylinderBetween(a, b, 1.1, this.materials.spur));
    }
    const mid = TRABECULAE.lines[1];
    this.attach(ctx, part === "pelvis" ? `hip_${side}` : `femur_${side}`, fromLocal(f, trabecula(mid, (mid[part][0] + mid[part][1]) / 2)), g);
  }

  /** 大腿骨頸部の類骨骨腫と、焼灼の針・電極 (位置と、硬くなった骨・焼ける範囲の大きさは推定) */
  private addOsteoidOsteoma(ctx: SceneContext, side: Side, part: "osteoidOsteoma" | "ablationNeedle" | "ablationElectrode"): void {
    const f = limbAxes(ctx.atlas, `femur_${side}`);
    if (!f) return;
    const { center, radius, entry } = OSTEOID_OSTEOMA;
    const [c, e] = [v3(fromLocal(f, center)), v3(fromLocal(f, entry))];
    const out = e.clone().sub(c).normalize();
    const g = new THREE.Group();
    g.name = `${part}-${side}`;
    const ball = (r: number, material: THREE.Material, thin = 1) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), material);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), v3(f.ant));
      m.scale.set(r, r, r * thin);
      m.position.copy(c);
      g.add(m);
    };
    if (part === "osteoidOsteoma") {
      ball(radius + 3.2, this.materials.sclerosis, 0.1);
      ball(radius, this.materials.tumor, 0.55);
    } else {
      g.userData.axis = out;
      const at = (x: number) => c.clone().addScaledVector(out, x);
      if (part === "ablationNeedle") g.add(cylinderBetween(at(radius + 2), at(c.distanceTo(e) + 45), 1.5, this.materials.ti));
      else {
        g.add(cylinderBetween(at(-radius + 0.5), at(c.distanceTo(e) + 60), 0.75, this.materials.inflamed));
        ball(radius + 2.5, this.materials.heat);
      }
    }
    this.attach(ctx, `femur_${side}`, fromLocal(f, [-8, 0, -9]), g);
  }

  private addTibialKeel(ctx: SceneContext, side: Side): void {
    const bone = `tibia_${side}`;
    const f = limbAxes(ctx.atlas, bone);
    if (!f) return;
    const at = (l: number, u: number, a: number) => v3(fromLocal(f, [l + 0.04 * u, u, a - 0.05 * u]));
    const g = new THREE.Group();
    g.add(cylinderBetween(at(0, -44, 3), at(0, -3, 3), 5, this.materials.ti, 7));
    // 両脇の羽根 (下ほど細い)
    const wing = (l: number, u: number, a: number) => at(l, u, a).toArray();
    for (const sign of [-1, 1]) {
      const [x0, x1, x2] = [sign, sign * 7, sign * 22];
      const [l, r] = sign < 0 ? [x2, x0] : [x0, x2];
      const [lb, rb] = sign < 0 ? [x1, x0] : [x0, x1];
      const back = (x: number) => 3 - Math.abs(x) * 0.35;
      g.add(new THREE.Mesh(roundedHex([wing(lb, -28, back(lb) - 1.2), wing(rb, -28, back(rb) - 1.2), wing(r, -3, back(r) - 1.2), wing(l, -3, back(l) - 1.2), wing(lb, -28, back(lb) + 1.2), wing(rb, -28, back(rb) + 1.2), wing(r, -3, back(r) + 1.2), wing(l, -3, back(l) + 1.2)], 1, 0.4), this.materials.ti));
    }
    const mesh = new THREE.Group();
    mesh.name = `tibial-keel-${side}`;
    mesh.userData.axis = v3(f.up);
    mesh.add(...g.children);
    this.attach(ctx, bone, fromLocal(f, [0, 0, 0]), mesh);
  }

  /** 小結節骨折のスクリューと座金。頭は腱の付着部のすぐ外側に置く (位置・長さ・太さは推定) */
  private addLesserTuberosityFractureScrews(ctx: SceneContext, side: Side): void {
    const bone = `humerus_${side}`;
    const f = limbAxes(ctx.atlas, bone);
    if (!f) return;
    const g = new THREE.Group();
    g.name = `lesser-tuberosity-fracture-screws-${side}`;
    for (const [entry, tip] of LESSER_TUBEROSITY_SCREWS) {
      const [p, q] = [v3(fromLocal(f, entry)), v3(fromLocal(f, tip))];
      const out = p.clone().sub(q).normalize();
      const at = (x: number) => p.clone().addScaledVector(out, x);
      g.userData.axis = out;
      g.add(cylinderBetween(at(1.5), q, 1.6, this.materials.ti));
      g.add(cylinderBetween(at(1.8), at(0.6), 4, this.materials.ti));
      g.add(cylinderBetween(at(3.4), at(1.6), 2.8, this.materials.ti));
    }
    this.attach(ctx, bone, fromLocal(f, LESSER_TUBEROSITY_CENTER), g);
  }

  /** 骨頭のへこみへ移した小結節を留める 2 本のスクリュー (位置・長さ・太さは推定) */
  private addLesserTuberosityScrews(ctx: SceneContext, side: Side): void {
    const bone = `humerus_${side}`;
    const f = limbAxes(ctx.atlas, bone);
    if (!f) return;
    const at = (r: number, u: number) => v3(fromLocal(f, [REVERSE_HILL_SACHS.dir[0] * r, u, REVERSE_HILL_SACHS.dir[2] * r]));
    const g = new THREE.Group();
    g.name = `lesser-tuberosity-screws-${side}`;
    g.userData.axis = at(1, 0).sub(at(0, 0));
    for (const [u, r] of [[-3, 22.5], [7, 21]]) {
      g.add(cylinderBetween(at(r, u), at(-6, u), 1.75, this.materials.ti));
      g.add(cylinderBetween(at(r + 1.8, u), at(r - 0.6, u), 3.2, this.materials.ti));
    }
    this.attach(ctx, bone, fromLocal(f, [0, 0, 0]), g);
  }

  /** 股関節の関節包。膿、前から開けた窓、入れた管 (形と大きさは推定) */
  private addHipCapsule(ctx: SceneContext, side: Side, state: HipCapsuleState): void {
    const f = limbAxes(ctx.atlas, `femur_${side}`);
    if (!f) return;
    const g = new THREE.Group();
    g.name = `hip-capsule-${side}`;
    const [rows, columns] = [128, 360]; // 窓の縁が階段に見えない細かさ
    const open = state === "opened" || state === "drained";
    const surface = (inset: number): THREE.BufferGeometry => {
      const points = Array.from({ length: rows + 1 }, (_, i) => Array.from({ length: columns }, (_, j) => v3(fromLocal(f, capsulePoint(state, i / rows, (j * 360) / columns, inset)))));
      const geom = new THREE.BufferGeometry().setFromPoints(points.flat());
      const idx: number[] = [];
      const { t, angle } = CAPSULE_WINDOW;
      for (let i = 0; i < rows; i++)
        for (let j = 0; j < columns; j++) {
          // 窓は角を丸くする
          const [x, y] = [((i + 0.5) / rows - (t[0] + t[1]) / 2) / ((t[1] - t[0]) / 2), (((j + 0.5) * 360) / columns - (angle[0] + angle[1]) / 2) / ((angle[1] - angle[0]) / 2)];
          if (open && x ** 4 + y ** 4 < 1) continue;
          const [a, b, c, d] = [i * columns + j, i * columns + ((j + 1) % columns), (i + 1) * columns + j, (i + 1) * columns + ((j + 1) % columns)];
          idx.push(a, c, b, b, c, d);
        }
      geom.setIndex(idx);
      geom.computeVertexNormals();
      return geom;
    };
    const film = (m: THREE.MeshStandardMaterial, opacity: number) => Object.assign(m.clone(), { transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide });
    if (state === "effusion") {
      const pus = new THREE.Mesh(surface(1.5), film(this.materials.pus, 0.8));
      pus.name = `hip-pus-${side}`;
      g.add(pus);
    }
    const capsule = new THREE.Mesh(surface(0), open ? Object.assign(this.materials.synovium.clone(), { side: THREE.DoubleSide }) : film(this.materials.synovium, state === "effusion" ? 0.16 : 0.45));
    capsule.name = `hip-capsule-wall-${side}`;
    g.add(capsule);
    if (state === "drained") {
      const path = new THREE.CatmullRomCurve3(DRAIN.map((p) => v3(fromLocal(f, p))), false, "centripetal");
      const tube = new THREE.Mesh(new THREE.TubeGeometry(path, 80, 2.2, 16), this.materials.drain);
      tube.name = `hip-drain-${side}`;
      g.add(tube);
    }
    this.attach(ctx, `femur_${side}`, ctx.local(`femoral_neck_center_${side}`), g);
  }

  /** 梨状筋と坐骨神経 (通り道は推定) */
  private addPiriformis(ctx: SceneContext, side: Side, state: PiriformisState): void {
    const f = limbAxes(ctx.atlas, `hip_${side}`);
    if (!f) return;
    const g = new THREE.Group();
    g.name = `piriformis-${side}`;
    const belly = (q: MusclePoint[]): BellyPoint[] => q.map((m) => ({ ...m, p: v3(fromLocal(f, m.p)) }));
    const part = (q: BellyPoint[], material: THREE.Material, name: string, grow = 1) => {
      const mesh = new THREE.Mesh(bellyTube(q, v3(f.up), [2, 2], grow), material);
      mesh.name = `${name}-${side}`;
      g.add(mesh);
    };
    const path = belly(piriformisPath(state));
    // 腱は筋腹の中で細くして、面が重ならないようにする
    const inner = { ...path[TENDON_FROM - 1], w: path[TENDON_FROM - 1].w * 0.35, h: path[TENDON_FROM - 1].h * 0.35 };
    part(path.slice(0, TENDON_FROM + 1), this.materials.muscle, "piriformis", 1.05);
    if (state === "released") part(belly(TENDON_STUMP), this.materials.paleTendon, "piriformis-stump");
    part([inner, ...path.slice(TENDON_FROM)], this.materials.paleTendon, "piriformis-tendon");
    // 細かく刻んでおき、一部だけを重ねて描いても面がずれないようにする
    const points = nervePath(state).map((p) => v3(fromLocal(f, p)));
    const curve = new THREE.CatmullRomCurve3(points, false, "centripetal");
    const nerve = Array.from({ length: (points.length - 1) * 8 + 1 }, (_, k): BellyPoint => {
      const [a, t] = [Math.min(points.length - 2, Math.floor(k / 8)), k / 8 - Math.min(points.length - 2, Math.floor(k / 8))];
      const [from, to] = [nerveSize(state, a), nerveSize(state, a + 1)];
      return { p: curve.getPoint(k / ((points.length - 1) * 8)), w: from[0] + (to[0] - from[0]) * t, h: from[1] + (to[1] - from[1]) * t };
    });
    const strip = (q: BellyPoint[], material: THREE.Material, name: string, grow = 1) => {
      const mesh = new THREE.Mesh(bellyTube(q, v3(f.left), [2, 2], grow), material);
      mesh.name = `${name}-${side}`;
      g.add(mesh);
    };
    strip(nerve, this.materials.nerve, "sciatic-nerve");
    // 筋の下の縁から出る所の、刺激された神経
    if (state === "tight") strip(nerve.slice(PINCH * 8 - 4, PINCH * 8 + 14), this.materials.inflamed, "irritated-nerve", 1.12);
    this.attach(ctx, `hip_${side}`, ctx.local(`ischial_spine_${side}`), g);
  }

  /** ハムストリング (大腿二頭筋長頭・半腱様筋・半膜様筋) と坐骨神経。torn: 坐骨結節からはがれ、下へ縮む (通り道・太さ・縮む量は推定) */
  private addHamstrings(ctx: SceneContext, side: Side, torn: boolean, follow = false): void {
    const f = limbAxes(ctx.atlas, `femur_${side}`);
    if (!f) return;
    const g = new THREE.Group();
    g.name = `hamstrings-${side}`;
    const hf = limbAxes(ctx.atlas, `hip_${side}`);
    // follow: 起始は、はがれて動いた坐骨結節の骨端に付いていく
    const frag = follow && hf ? ctx.segmentFor(`hip_${side}`, fromLocal(hf, [-32, -50, -42])) : null;
    const home = ctx.segmentFor(`hip_${side}`, ctx.local(`ischial_spine_${side}`));
    frag?.updateWorldMatrix(true, false);
    home.updateWorldMatrix(true, false);
    for (const [name, points, from, to] of HAMSTRINGS) {
      // 縮む量は、起始で最も大きく、停止で 0
      const path = points.map(([l, u, a, w, h]): BellyPoint => {
        const t = Math.max(0, Math.min(1, (u + 400) / 385));
        const drop = torn ? HAMSTRING_GAP * t ** 1.5 : 0;
        const p = v3(fromLocal(f, [l, u - drop, a + (torn ? 6 * t ** 4 : 0)]));
        if (frag) p.lerp(home.worldToLocal(frag.localToWorld(p.clone())), t ** 1.5);
        return { p, w, h: h * (torn && h > 6 ? 1.12 : 1) };
      });
      const across = v3(f.left);
      const part = (q: BellyPoint[], material: THREE.Material, grow: number) => {
        const mesh = new THREE.Mesh(bellyTube(q, across, [2, 2], grow), material);
        mesh.name = `${name}-${side}`;
        g.add(mesh);
      };
      // 腱は筋腹の中で細くして、面が重ならないようにする
      const inside = (i: number): BellyPoint => ({ ...path[i], w: path[i].w * 0.35, h: path[i].h * 0.35 });
      part([...path.slice(0, from + 1), inside(from + 1)], this.materials.paleTendon, 1);
      part(path.slice(from, to + 1), this.materials.muscle, 1.05);
      part([inside(to - 1), ...path.slice(to)], this.materials.paleTendon, 1);
    }
    const nerve = SCIATIC.map((q) => v3(fromLocal(f, q as unknown as Vec3)));
    const line = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(nerve), 80, 4, 12), this.materials.nerve);
    line.name = `sciatic-nerve-${side}`;
    g.add(line);
    if (torn) {
      const bare = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), this.materials.inflamed);
      bare.scale.set(10, 9, 3);
      bare.position.copy(v3(fromLocal(f, [-55, -14, -59])));
      g.add(bare);
    }
    this.attach(ctx, `hip_${side}`, ctx.local(`${follow ? "ischial_spine" : "ischial_tuberosity"}_${side}`), g);
  }

  /** 縫工筋と大腿筋膜張筋。follow: 起始は、はがれて動いた上前腸骨棘の骨片に付いていく (通り道・太さは推定) */
  private addAsisMuscles(ctx: SceneContext, side: Side, follow: boolean): void {
    const f = limbAxes(ctx.atlas, `hip_${side}`);
    if (!f) return;
    const g = new THREE.Group();
    g.name = `asis-muscles-${side}`;
    const home = ctx.segmentFor(`hip_${side}`, ctx.local(`ischial_spine_${side}`));
    const frag = follow ? ctx.segmentFor(`hip_${side}`, fromLocal(f, [40, 80, 53])) : null;
    frag?.updateWorldMatrix(true, false);
    home.updateWorldMatrix(true, false);
    for (const { name, path } of ASIS_MUSCLES) {
      const top = path[0][1], bottom = path[path.length - 1][1];
      const q = path.map(([l, u, a, w, h]): BellyPoint => {
        const p = v3(fromLocal(f, [l, u, a]));
        // 骨片が動いた量は、起始で最も大きく、停止で 0
        if (frag) p.lerp(home.worldToLocal(frag.localToWorld(p.clone())), ((u - bottom) / (top - bottom)) ** 1.5);
        return { p, w, h };
      });
      const n = q.length;
      const inside = (i: number): BellyPoint => ({ ...q[i], w: q[i].w * 0.35, h: q[i].h * 0.35 });
      const part = (label: string, points: BellyPoint[], material: THREE.Material, grow: number) => {
        const mesh = new THREE.Mesh(bellyTube(points, v3(f.left), [2, 2], grow), material);
        mesh.name = `${name}-${label}-${side}`;
        g.add(mesh);
      };
      part("origin", [q[0], q[1], inside(2)], this.materials.paleTendon, 1);
      part("belly", q.slice(1, n - 1), this.materials.muscle, 1.05);
      part("tendon", [inside(n - 3), ...q.slice(n - 2)], this.materials.paleTendon, 1);
    }
    this.attach(ctx, `hip_${side}`, ctx.local(`ischial_spine_${side}`), g);
  }

  /** 大腿直筋。follow: 起始は、はがれて動いた下前腸骨棘の骨片に付いていく (通り道・太さは推定) */
  private addRectusFemoris(ctx: SceneContext, side: Side, follow: boolean): void {
    const f = limbAxes(ctx.atlas, `femur_${side}`);
    const hf = limbAxes(ctx.atlas, `hip_${side}`);
    if (!f || !hf) return;
    const g = new THREE.Group();
    g.name = `rectus-femoris-${side}`;
    const home = ctx.segmentFor(`hip_${side}`, ctx.local(`ischial_spine_${side}`));
    const frag = follow ? ctx.segmentFor(`hip_${side}`, fromLocal(hf, [18, 40, 34])) : null;
    frag?.updateWorldMatrix(true, false);
    home.updateWorldMatrix(true, false);
    const path = RECTUS_FEMORIS.map(([l, u, a, w, h]): BellyPoint => {
      const p = v3(fromLocal(f, [l, u, a]));
      // 骨片が動いた量は、起始で最も大きく、停止で 0
      if (frag) p.lerp(home.worldToLocal(frag.localToWorld(p.clone())), Math.max(0, Math.min(1, (u + 384) / 452)) ** 1.5);
      return { p, w, h };
    });
    const part = (name: string, q: BellyPoint[], material: THREE.Material, grow: number) => {
      const mesh = new THREE.Mesh(bellyTube(q, v3(f.left), [2, 2], grow), material);
      mesh.name = `rectus-femoris-${name}-${side}`;
      g.add(mesh);
    };
    const inside = (i: number): BellyPoint => ({ ...path[i], w: path[i].w * 0.35, h: path[i].h * 0.35 });
    part("origin", [path[0], path[1], inside(2)], this.materials.paleTendon, 1);
    part("belly", path.slice(1, 7), this.materials.muscle, 1.05);
    part("tendon", [inside(5), ...path.slice(6)], this.materials.paleTendon, 1);
    this.attach(ctx, `hip_${side}`, ctx.local(`ischial_spine_${side}`), g);
  }

  /** 肩峰骨の固定: うしろから前へ入れた中空のスクリュー 2 本と、中を通して肩峰の上で交差させた鋼線 (位置・太さは推定) */
  private addOsAcromialeFixation(ctx: SceneContext, side: Side, part: "screws" | "wire"): void {
    const f = limbAxes(ctx.atlas, `glenoid_${side}`);
    if (!f) return;
    const bone = `scapula_${side}`;
    const at = (p: Vec3) => v3(fromLocal(f, p));
    if (part === "screws") return OS_ACROMIALE_SCREWS.forEach(([a, b], i) => this.addLagScrewAlong(ctx, bone, at(a), at(b), 4, `os-acromiale-screw${i + 1}-${side}`));
    const [[la, lb], [ma, mb]] = OS_ACROMIALE_SCREWS;
    const path: Vec3[] = [lb, [20.5, 34.5, 7], [19, 37, 1], [14, 37, -14], [10, 32.5, -28], [8, 28.5, -36], ma, mb, [13, 35.5, 4], [13, 37.5, -1], [14, 38.5, -14], [15.5, 33.5, -27], [16, 29.5, -33.5], la];
    const g = new THREE.Group();
    g.name = `os-acromiale-wire-${side}`;
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path.map(at), true, "centripetal"), 240, 0.6, 8, true), this.materials.ti));
    this.attach(ctx, bone, fromLocal(f, la), g);
  }

  /** 滑車形成術のテープと、その端を骨に押し込むアンカー 3 個 (太さ・位置は推定) */
  private addTrochlearTape(ctx: SceneContext, side: Side): void {
    const f = limbAxes(ctx.atlas, `femur_${side}`);
    if (!f) return;
    const g = new THREE.Group();
    g.name = `trochlear-tape-${side}`;
    const paths = TROCHLEAR_TAPES.map((t) => t.map((p) => v3(fromLocal(f, p))));
    for (const p of paths) g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 60, 1.1, 10), this.materials.polyethylene));
    const into = (d: Vec3) => v3(fromLocal(f, d)).sub(v3(fromLocal(f, [0, 0, 0])));
    for (const [p, back] of [[paths[0][0], into([0, 0.85, -0.53])], [paths[0][4], into([0, 0, -1])], [paths[1][4], into([0, 0, -1])]]) g.add(cylinderBetween(p.clone().addScaledVector(back, -0.8), p.clone().addScaledVector(back, 9), 1.8, this.materials.ti));
    this.attach(ctx, `femur_${side}`, fromLocal(f, TROCHLEAR_TAPES[0][0]), g);
  }

  /** ハムストリングの修復: 坐骨結節の 3 本のアンカーと、腱を押さえる糸 (本数・位置・向きは推定) */
  private addHamstringAnchors(ctx: SceneContext, side: Side): void {
    const f = limbAxes(ctx.atlas, `femur_${side}`);
    if (!f) return;
    const at = (l: number, u: number, a: number) => v3(fromLocal(f, [l, u, a]));
    const g = new THREE.Group();
    g.name = `hamstring-anchors-${side}`;
    g.userData.axis = at(0, 0, -1).sub(at(0, 0, 0));
    for (const [l, u, a] of [[-61, -17, -59], [-50, -8, -60], [-52, -20, -57]]) {
      g.add(cylinderBetween(at(l, u, a), at(l - 2, u + 7, a + 17), 2.4, this.materials.ti));
      for (const x of [-3, 3]) {
        const line = [at(l, u, a), at(l + x * 0.4, u - 1, -66), at(l + x, u - 12, -68), at(l + x * 0.6 + 2, u - 22, -67.5)];
        g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(line), 32, 0.8, 8), this.materials.silicone));
      }
    }
    this.attach(ctx, `hip_${side}`, ctx.local(`ischial_tuberosity_${side}`), g);
  }

  /** 大腿骨骨幹部の肥厚性の偽関節の仮骨。骨折線の上下で太く張り出すが、すき間はつながらない (象の足) */
  private addFemoralShaftCallus(ctx: SceneContext, side: Side, cleared: boolean): void {
    const f = limbAxes(ctx.atlas, `femur_${side}`);
    if (!f) return;
    for (const end of [1, -1]) {
      const rings = Array.from({ length: 25 }, (_, i) => {
        const t = i / 24; // 0: 骨折線の側、1: 離れた端
        const u = femoralNonunion(side).fragments[0].planes[0].k + end * (0.6 + 30 * t);
        return Array.from({ length: 64 }, (_, j) => {
          const q = (j / 64) * 2 * Math.PI;
          const wave = 1 + 0.12 * Math.sin(3 * q + 1.2 * end) + 0.07 * Math.sin(5 * q - 7 * t);
          const r = 12 + 10 * wave * (1 - t * t) ** 1.5 * (0.8 + 0.2 * Math.min(1, t * 8));
          const l = r * Math.cos(q);
          return v3(fromLocal(f, [cleared ? Math.min(l, 14.4) : l, u, r * Math.sin(q)]));
        });
      });
      const mesh = new THREE.Mesh(loft(rings), this.materials.nonunionCallus);
      mesh.name = `femoral-shaft-callus${end > 0 ? 1 : 2}-${side}`;
      this.attach(ctx, `femur_${side}`, ctx.local(`femoral_shaft_${end > 0 ? "prox" : "dist"}_${side}`), mesh);
    }
  }

  /** 足根管。内果の先を原点に、外側・上・前の向きの mm で書く (通り道・太さ・支帯の範囲・ガングリオンの大きさはすべて推定) */
  private addTarsalTunnel(ctx: SceneContext, side: Side, pressed: boolean, open: boolean): void {
    const id = `medial_malleolus_${side}`;
    if (!ctx.atlas.landmarks.has(id)) return;
    const o = v3(ctx.local(id));
    const out = side === "L" ? 1 : -1;
    const at = ([x, y, z]: readonly number[]) => new THREE.Vector3(o.x + out * x, o.y + y, o.z + z);
    const g = new THREE.Group();
    g.name = `tarsal-tunnel-${side}`;
    const lump = new THREE.Vector3(-7, -8, -27); // ガングリオンの中心
    // 押された神経は、ガングリオンの上を内側へ回りこむ
    const pushed = (q: readonly number[], by: number) => {
      const d = Math.hypot(q[1] - lump.y, q[2] - lump.z);
      return pressed ? [q[0] - by * Math.max(0, 1 - (d / 24) ** 2) ** 2, q[1], q[2]] : q;
    };
    const tube = (q: readonly (readonly number[])[], r: (t: number) => number, material: THREE.Material, by: number) => {
      const pts = new THREE.CatmullRomCurve3(q.map((x) => at(x)), false, "centripetal").getSpacedPoints(80).map((p) => {
        const [x, y, z] = pushed([(p.x - o.x) * out, p.y - o.y, p.z - o.z], by);
        return at([x, y, z]);
      });
      g.add(new THREE.Mesh(buildTube(pts, pts.map((_, i) => r(i / 80)), 14, 2), material));
    };
    const nerve = pressed ? this.materials.pressedNerve : this.materials.nerve;
    tube([[7, 100, -38], [1, 55, -36], [-5, 25, -32], [-9, 8, -28], [-10.5, -8, -24], [-10, -16, -20]], (t) => 2.1 + (pressed ? 0.7 * Math.exp(-(((t - 0.72) / 0.1) ** 2)) - 0.5 * Math.exp(-(((t - 0.92) / 0.07) ** 2)) : 0), nerve, 8);
    tube([[-10, -14, -21], [-7.5, -22, -11], [0, -31, 4], [10, -39, 22], [21, -46, 42]], (t) => 1.6 - 0.5 * t, nerve, 8); // 内側足底神経
    tube([[-10, -14, -21], [-9.5, -25, -19], [-5, -36, -9], [6, -44, 6], [20, -49, 24], [32, -52, 44]], (t) => 1.5 - 0.5 * t, nerve, 8); // 外側足底神経
    tube([[-4, 28, -32.4], [-8, 8, -37], [-11, -14, -42], [-13, -32, -45], [-12.5, -44, -45]], (t) => 1 - 0.4 * t, nerve, 2); // 踵への枝
    tube([[8, 100, -34], [1.5, 55, -31], [-5.5, 26, -27], [-9.5, 8, -23], [-10.5, -8, -18.5], [-9, -18, -14]], (t) => 1.5 - 0.3 * t, this.materials.artery, 6);
    // 屈筋支帯: 内果から踵骨の内側へ渡る帯。開いたときは、まん中で切れて両側へめくれる
    const flap = (s0: number, s1: number, lift: number) => {
      const rows = Array.from({ length: 13 }, (_, j) => Array.from({ length: 21 }, (_, i) => {
        const s = s0 + ((s1 - s0) * i) / 20;
        const t = j / 12;
        const from = [-1.5 - 7 * (1 - t), 10 - 15 * t, -5 + 9 * t];
        const to = [-2 - 8 * t, -22 - 22 * t, -47 + 10 * t];
        const bulge = Math.sin(Math.PI * s) ** 0.6 * (8.5 - 1.5 * t);
        const free = Math.abs(s - (s0 === 0 ? s0 : s1)) / Math.abs(s1 - s0);
        const p = from.map((v, k) => v + (to[k] - v) * s);
        p[0] -= bulge + lift * free ** 2;
        return at(pushed(p, 6));
      }));
      const axis = new THREE.Vector3(-out, 0, 0);
      g.add(new THREE.Mesh(sheet(rows, 0, 0.7, axis, side === "R"), this.materials.retinaculum));
    };
    if (open) {
      flap(0, 0.3, 5);
      flap(0.76, 1, 5);
    } else flap(0, 1, 0);
    if (pressed) {
      const geo = new THREE.SphereGeometry(1, 48, 36);
      const p = geo.getAttribute("position");
      for (let i = 0; i < p.count; i++) {
        const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
        const r = 1 + 0.06 * Math.sin(3.2 * x + 1.5 * y) + 0.05 * Math.sin(4 * y - 2 * z);
        p.setXYZ(i, ...at([lump.x + 6 * x * r, lump.y + 10 * y * r, lump.z + 7.5 * z * r]).toArray());
      }
      if (side === "R") geo.setIndex(Array.from(geo.index!.array).reverse()); // 鏡映しなので面の向きを直す
      geo.computeVertexNormals();
      g.add(new THREE.Mesh(geo, this.materials.ganglion));
    }
    this.attach(ctx, `talus_${side}`, ctx.local(`medial_malleolus_${side}`), g);
  }

  /** 母趾の種子骨 (内側と外側) と腱。元のモデルに種子骨がないので、形・大きさ・位置は推定 (第1中足骨の骨頭の底側に合わせた) */
  private addHalluxSesamoids(ctx: SceneContext, side: Side, state: "whole" | "broken" | "excised" | "sutured"): void {
    const f = limbAxes(ctx.atlas, `mtp1_${side}`);
    if (!f) return;
    const g = new THREE.Group();
    g.name = `hallux-sesamoids-${side}`;
    // 全体を骨頭の底側へ寄せる量をここで足す
    const at = (l: number, u: number, a: number) => v3(fromLocal(f, [l, u + 1.4, a - 1.5]));
    const excised = state === "excised" || state === "sutured";
    // 種子骨。from・to: 長さの向き (a) の範囲。骨折では、まん中で横に割れる
    const bone = (l: number, [w, h, len]: number[], from: number, to: number, shift: number) => {
      const n = 30;
      const rings = Array.from({ length: n + 1 }, (_, i) => {
        const z = -Math.cos(((i / n) * (Math.acos(-to) - Math.acos(-from)) + Math.acos(-from)));
        const r = Math.max(0.02, Math.sqrt(Math.max(0, 1 - Math.abs(z) ** 2.3)));
        return Array.from({ length: 36 }, (_, j) => {
          const q = ((side === "L" ? -1 : 1) * j * 2 * Math.PI) / 36;
          const jag = from > -1 || to < 1 ? 0.35 * Math.sin(3 * q + 1) : 0; // 折れた面のでこぼこ
          return at(l + w * r * Math.cos(q), -13.4 + h * r * Math.sin(q), -2.5 + len * z + shift + (Math.abs(z) < 0.2 ? jag : 0));
        });
      });
      g.add(new THREE.Mesh(loft(rings), this.materials.ossicle));
    };
    const medial = [4.6, 3.1, 6.6];
    bone(6.4, [4, 2.9, 5.6], -1, 1, 0);
    if (state === "broken") {
      bone(-5.6, medial, -1, -0.02, -0.9);
      bone(-5.6, medial, 0.02, 1, 0.9);
    } else if (!excised) bone(-5.6, medial, -1, 1, 0);
    // 短母趾屈筋の腱: 種子骨を包んで、基節骨の基部の底側に付く
    const strip = (q: number[][], w: number, h: number, end: [number, number]) => g.add(new THREE.Mesh(bellyTube(q.map(([l, u, a, k = 1]) => ({ p: at(l, u, a), w: w * k, h })), v3(f.left), end), this.materials.paleTendon));
    strip([[4, -13, -46], [5, -13.5, -28], [6.2, -13.2, -12], [6.4, -12.4, -6]], 3, 1.3, [3, 2]);
    strip([[6.4, -12, 0.5], [6, -10.6, 6], [5.2, -8.4, 11]], 3, 1.3, [2, 2]);
    if (state === "sutured") {
      strip([[-1.5, -13, -46], [-3.8, -13.5, -28], [-5.2, -13, -12], [-5.4, -12.6, -3, 0.85], [-5, -10.8, 5], [-3.6, -8.4, 11]], 3.2, 1.3, [3, 2]);
      for (const a of [-6.5, -3.5, -0.5]) g.add(new THREE.Mesh(buildTube([at(-8.4, -13, a), at(-6.6, -14.3, a + 0.8), at(-4.2, -14.3, a + 1.6), at(-2.4, -12.9, a + 2.2)], [0.35, 0.35, 0.35, 0.35], 8, 6), this.materials.polyethylene));
    } else {
      strip([[-1.5, -13, -46], [-3.8, -13.5, -28], [-5.2, -13.2, -13], excised ? [-5.3, -13.1, -10.5] : [-5.5, -12.4, -7]], 3.2, 1.3, [3, 2]);
      strip([excised ? [-5.2, -11, 4.5] : [-5.5, -12, 1.5], [-4.8, -10.2, 7], [-3.6, -8.4, 11]], 3.2, 1.3, [2, 2]);
    }
    // 長母趾屈筋の腱: 2 つの種子骨の間を通って末節骨へ
    g.add(new THREE.Mesh(bellyTube([[-2, -17, -48], [0.6, -16.6, -20], [0.6, -16.4, -3], [0.8, -12, 9], [3, -4.5, 23], [6.5, 1.5, 36]].map(([l, u, a]) => ({ p: at(l, u, a), w: 2.1, h: 1.5 })), v3(f.left), [3, 3]), this.materials.tendon));
    this.attach(ctx, `metatarsal1_${side}`, f.origin, g);
  }

  /** 脛骨の顆間隆起骨折の糸による固定。骨孔は成長軟骨を通らないように、骨片の両わきから骨端の前へ出す (位置と太さは推定) */
  private addEminenceRepair(ctx: SceneContext, side: Side, suture: boolean): void {
    const f = limbAxes(ctx.atlas, `tibia_${side}`);
    if (!f) return;
    const at = (l: number, u: number, a: number) => v3(fromLocal(f, [l, u, a]));
    const g = new THREE.Group();
    g.name = `eminence-${suture ? "suture" : "tunnel"}-${side}`;
    const holes = [[at(-12.5, 9.5, 8), at(-6, -9.5, 30.5)], [at(9.8, 9, 8), at(11, -9.5, 32.5)]];
    if (!suture) for (const [a, b] of holes) g.add(cylinderBetween(a, b, 1.3, this.materials.tube));
    else {
      const r = 0.55;
      const line = (q: THREE.Vector3[]) => g.add(new THREE.Mesh(buildTube(q, q.map(() => r), 10, 10), this.materials.polyethylene));
      // 骨片の前と、靱帯の付け根のすぐうしろを通る 2 本
      for (const a of [15, 2]) line([at(-12.5, 9.5, 8), at(-10, 12.8, (8 + a) / 2), at(-5, 13, a), at(3, 12, a), at(8, 11, (8 + a) / 2), at(9.8, 9, 8)]);
      for (const [a, b] of holes) g.add(cylinderBetween(a, b, r, this.materials.polyethylene));
      line([at(-6, -9.5, 30.5), at(-2, -10, 32.2), at(3, -10, 33.2), at(7.5, -10, 33.4), at(11, -9.5, 32.5)]);
      const knot = new THREE.Mesh(new THREE.SphereGeometry(1.4, 16, 12), this.materials.polyethylene);
      knot.position.copy(at(3, -10, 33.6));
      g.add(knot);
    }
    this.attach(ctx, `tibia_${side}`, fromLocal(f, [0, -30, 5]), g);
  }

  /** ベーカー嚢胞。関節の後内側から細い首で出て、腓腹筋内側頭と半膜様筋の間から垂れる。empty: 中の液が抜けてしぼんだ状態 (大きさと形は推定) */
  private addBakerCyst(ctx: SceneContext, side: Side, empty: boolean): void {
    const f = limbAxes(ctx.atlas, `tibia_${side}`);
    if (!f) return;
    // 首から袋の底まで: 中心の l・u・a と、幅・厚さの半分
    const path = [[-20, 15, -25, 2.4, 2.4], [-21.5, 16, -31, 2.6, 2.6], [-22.5, 14, -36, 4, 3.4], [-23, 8, -41, 8, 5.5], [-23, -1, -44, 11, 7.5], [-22.5, -12, -45.5, 12.5, 8.5], [-22, -22, -45, 12, 8], [-21.5, -31, -43, 8, 5.5], [-21.5, -35, -42, 1, 1]];
    const curve = new THREE.CatmullRomCurve3(path.map(([l, u, a]) => new THREE.Vector3(l, u, a)), false, "centripetal");
    const n = 72;
    const rings = Array.from({ length: n + 1 }, (_, i) => {
      const t = i / n;
      const c = curve.getPoint(t);
      const d = curve.getTangent(t);
      const k = t * (path.length - 1);
      const i0 = Math.min(path.length - 2, Math.floor(k));
      const e = (k - i0) ** 2 * (3 - 2 * (k - i0));
      const shrink = empty ? 1 - 0.5 * Math.min(1, t * 2.5) : 1;
      const at = (j: number) => (path[i0][j] + (path[i0 + 1][j] - path[i0][j]) * e) * shrink;
      const deep = new THREE.Vector3(1, 0, 0).cross(d).normalize();
      return Array.from({ length: 40 }, (_, j) => {
        const q = ((side === "L" ? 1 : -1) * j * 2 * Math.PI) / 40;
        const wave = 1 + 0.05 * Math.sin(3 * q + 9 * t) * Math.min(1, t * 3);
        return v3(fromLocal(f, c.clone().add(new THREE.Vector3(at(3) * wave * Math.cos(q), 0, 0)).addScaledVector(deep, at(4) * wave * Math.sin(q)).toArray()));
      });
    });
    const mesh = new THREE.Mesh(loft(rings), this.materials.ganglion);
    mesh.name = `baker-cyst-${side}`;
    this.attach(ctx, `tibia_${side}`, fromLocal(f, [-20, -10, 0]), mesh);
  }

  /** 腓腹筋の内側頭と半膜様筋。ベーカー嚢胞はこの間から出る (通り道と太さは推定) */
  private addPosteromedialMuscles(ctx: SceneContext, side: Side): void {
    const f = limbAxes(ctx.atlas, `tibia_${side}`);
    if (!f) return;
    const g = new THREE.Group();
    g.name = `posteromedial-muscles-${side}`;
    const across = v3(f.left);
    const path = (q: readonly (readonly [number, number, number, number, number])[]): BellyPoint[] => q.map(([l, u, a, w, h]) => ({ p: v3(fromLocal(f, [l, u, a])), w, h }));
    const gastroc = path([[-20, 46, -19, 5, 1.6], [-16, 34, -32, 5.5, 2.4], [-12.5, 18, -34, 6, 3.4], [-13, 0, -31, 8, 4.4], [-15, -25, -29, 12, 6], [-16, -55, -25, 14, 8], [-16, -90, -22, 13, 8]]);
    const semi = path([[-24, 120, -30, 9, 6], [-29, 90, -32, 8, 5.5], [-33, 62, -33, 5, 3.6], [-35, 38, -34, 3.4, 2.4], [-35, 15, -31, 3, 2.2], [-31, -8, -24, 3.4, 1.8]]);
    g.add(new THREE.Mesh(bellyTube(gastroc.slice(0, 4), across, [3, 6]), this.materials.paleTendon), new THREE.Mesh(bellyTube(gastroc.slice(2), across, [14, 8]), this.materials.muscle));
    g.add(new THREE.Mesh(bellyTube(semi.slice(0, 4), across, [8, 18]), this.materials.muscle), new THREE.Mesh(bellyTube(semi.slice(2), across, [6, 3]), this.materials.paleTendon));
    this.attach(ctx, `femur_${side}`, fromLocal(f, [-20, 60, 0]), g);
  }

  /** オスグッド病の骨片。脛骨結節の上で、膝蓋腱の裏にある (数・大きさ・位置は推定) */
  private addTubercleOssicles(ctx: SceneContext, side: Side): void {
    const f = limbAxes(ctx.atlas, `tibia_${side}`);
    if (!f) return;
    const g = new THREE.Group();
    g.name = `tubercle-ossicles-${side}`;
    for (const [c, r] of [[[15, -12, 36.4], [6.5, 4.6, 3]], [[9, -5.5, 34.2], [3.6, 2.8, 2.2]]] as const) {
      const bone = new THREE.SphereGeometry(1, 32, 22);
      const p = bone.getAttribute("position");
      for (let i = 0; i < p.count; i++) {
        const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
        const k = 1 + 0.06 * Math.sin(4 * x + 2 * z) + 0.05 * Math.sin(5 * z - 3 * y);
        p.setXYZ(i, ...fromLocal(f, [c[0] + (side === "R" ? -1 : 1) * x * k * r[0], c[1] + y * k * r[1], c[2] + z * k * r[2]]));
      }
      bone.computeVertexNormals();
      g.add(new THREE.Mesh(bone, this.materials.ossicle));
    }
    this.attach(ctx, `tibia_${side}`, fromLocal(f, [15, -12, 20]), g);
  }

  /** 脛骨の偽関節の仮骨。斜めの骨折線の上下に張り出すが、橋渡しにはなっていない (大きさと形は推定) */
  private addTibialShaftCallus(ctx: SceneContext, side: Side): void {
    const f = limbAxes(ctx.atlas, `tibia_${side}`);
    if (!f) return;
    const { plane: { n, k }, gap } = TIBIAL_NONUNION;
    for (const end of [1, -1]) {
      const rings = Array.from({ length: 25 }, (_, i) => {
        const t = i / 24; // 0: 骨折線の側、1: 離れた端
        return Array.from({ length: 64 }, (_, j) => {
          const q = (j / 64) * 2 * Math.PI;
          const wave = 1 + 0.12 * Math.sin(3 * q + 1.2 * end) + 0.07 * Math.sin(5 * q - 7 * t);
          const r = 8.5 - 6 * t ** 3 + 8.5 * wave * (1 - t * t) ** 1.5 * (0.8 + 0.2 * Math.min(1, t * 8));
          const [l, a] = [4 + r * Math.cos(q), 13 + r * Math.sin(q)];
          // 骨折線の側は骨折の面に沿い、離れるほど水平になる
          const face = (k - (end < 0 ? gap : 0) - n[0] * l - n[2] * a) / n[1];
          const flat = (k - n[0] * 4 - n[2] * 13) / n[1];
          return v3(fromLocal(f, [l, face * (1 - t) + flat * t + end * 28 * t, a]));
        });
      });
      const mesh = new THREE.Mesh(loft(rings), this.materials.nonunionCallus);
      mesh.name = `tibial-shaft-callus${end > 0 ? 1 : 2}-${side}`;
      this.attach(ctx, `tibia_${side}`, fromLocal(f, [4, end > 0 ? -150 : -330, 13]), mesh);
    }
  }

  /** 髄内釘を残したまま大腿骨の外側に当てるプレート。スクリューは釘の前とうしろを交互に通る (長さ・孔の位置は推定) */
  private addRolandoFixation(ctx: SceneContext, side: Side, plate: boolean): void {
    const bone = `metacarpal1_${side}`;
    const f = limbAxes(ctx.atlas, bone);
    if (!f) return;
    if (!plate) {
      ROLANDO_PLATE.head.forEach(([a, b], i) => this.addLagScrewAlong(ctx, bone, v3(fromLocal(f, a)), v3(fromLocal(f, b)), 1.5, `rolando-screw${i + 1}-${side}`));
      return;
    }
    const spots: Record<string, Vec3> = {};
    ROLANDO_PLATE.points.forEach((p, i) => (spots[`rolando_plate${i + 1}_${side}`] = fromLocal(f, p)));
    ROLANDO_PLATE.tips.forEach((p, i) => (spots[`rolando_plate${i + 3}_tip_${side}`] = fromLocal(f, p)));
    // 近位で T 字に広がる
    this.addContouredPlate(ctx, { bone, prefix: "rolando_plate", side, points: 5, screws: [3, 4, 5], ends: [2, 3], radius: 0.75, name: "rolando-plate", spots }, (q, p) => ({ half: 5 - 2.6 * THREE.MathUtils.smoothstep(q.distanceTo(p[0]), 3, 6.5) }));
  }

  private addFemoralAugmentationPlate(ctx: SceneContext, side: Side): void {
    const f = limbAxes(ctx.atlas, `femur_${side}`);
    if (!f) return;
    const at = (l: number, u: number, a: number) => v3(fromLocal(f, [l, u, a]));
    const g = new THREE.Group();
    g.name = `femoral-augmentation-plate-${side}`;
    g.userData.axis = at(-1, 0, 0).sub(at(0, 0, 0));
    const half = 8.5;
    const [top, bottom] = [-92, -230];
    // 端を丸めた板。骨に沿うように、内側の面を骨幹の丸みに合わせる
    const rings = Array.from({ length: 41 }, (_, i) => {
      const u = top + ((bottom - top) * i) / 40;
      const w = half * Math.sqrt(Math.max(0.05, 1 - Math.max(0, 1 - Math.min(top - u, u - bottom) / 6) ** 2));
      const arc = (r: number, dir: number) => Array.from({ length: 9 }, (_, k) => {
        const a = dir * w * (k / 4 - 1);
        return at(Math.sqrt(r * r - a * a), u, a);
      });
      return [...arc(15.2, 1), ...arc(19.4, -1)];
    });
    g.add(new THREE.Mesh(loft(rings), this.materials.plate));
    [-101, -115, -129, -193, -207, -221].forEach((u, i) => {
      const way = i % 2 ? -1 : 1; // 釘 (半径 5 mm) の前とうしろを交互に通す
      g.add(cylinderBetween(at(19, u, way * 5.4), at(-12.5, u, way * 9.2), 2, this.materials.ti));
      g.add(cylinderBetween(at(19.6, u, way * 5.3), at(16.8, u, way * 5.7), 3, this.materials.ti));
    });
    this.attach(ctx, `femur_${side}`, ctx.local(`femoral_shaft_prox_${side}`), g);
  }

  /** 大腿骨遠位の内側から、関節と反対の上へ伸びる骨軟骨腫。茎と頭は骨と同じ色で、頭の先を軟骨の帽子が覆う (形と大きさは推定) */
  private addOsteochondroma(ctx: SceneContext, side: Side, cut: boolean): void {
    const f = limbAxes(ctx.atlas, `femur_${side}`);
    if (!f) return;
    // 中心・太さ (前後 / それに直角) (膝の向きの座標)。はじめの点は骨の中
    const path: [Vec3, number, number][] = [[[-15, 60, 8], 12.5, 19], [[-24, 63, 7], 10.5, 13], [[-32, 68, 6.5], 7.5, 8.5], [[-38, 76, 6], 7, 7.5], [[-42, 85, 5.5], 9, 9.5], [[-45, 93, 5], 10.5, 11], [[-48, 100, 5], 8.5, 9], [[-50, 104.5, 5], 3, 3]];
    const away: Vec3 = cut ? [-24, 8, 0] : [0, 0, 0];
    const at = (q: Vec3) => v3(fromLocal(f, kneePoint([q[0] + away[0], q[1] + away[1], q[2] + away[2]])));
    const curve = new THREE.CatmullRomCurve3(path.map(([q]) => new THREE.Vector3(...q)), false, "centripetal");
    const size = new THREE.CatmullRomCurve3(path.map(([, a, b], i) => new THREE.Vector3(a, b, i)), false, "centripetal");
    const n = 56;
    // 切り離したときは、骨の面の外側の部分だけ。骨の中に隠れる根元を除く
    const rings = (from: number, grow: (t: number) => number) => {
      const out: THREE.Vector3[][] = [];
      for (let i = Math.round(from * n); i <= n; i++) {
        const t = (i / n) * (path.length - 1);
        const c = curve.getPoint(t / (path.length - 1));
        const r = size.getPoint(t / (path.length - 1));
        const dir = curve.getTangent(t / (path.length - 1));
        const ant = new THREE.Vector3(0, 0, 1);
        ant.addScaledVector(dir, -ant.dot(dir)).normalize();
        const across = dir.clone().cross(ant);
        out.push(Array.from({ length: 48 }, (_, j) => {
          const q = (side === "L" ? -1 : 1) * (j / 48) * 2 * Math.PI; // 座標系が左右で鏡映しなので、面が外を向くように回る向きを変える
          const head = Math.max(0, t - 3) / 4;
          const bump = 1 + head * (0.07 * Math.sin(4 * q + 3 * t) + 0.05 * Math.sin(7 * q - 2 * t));
          const k = (axis: number) => (axis + grow(t)) * bump;
          return at(c.clone().addScaledVector(ant, Math.cos(q) * k(r.x)).addScaledVector(across, Math.sin(q) * k(r.y)).toArray() as Vec3);
        }));
      }
      return out;
    };
    const g = new THREE.Group();
    g.name = `osteochondroma-${side}`;
    const cap = rings(0.6, (t) => -0.6 + 2.8 * Math.min(1, Math.max(0, (t - 4.2) / 0.5)));
    cap.push(cap[cap.length - 1].map((p) => p.clone().lerp(at([-51.5, 106.8, 5]), 0.7)));
    g.add(new THREE.Mesh(loft(rings(cut ? 0.16 : 0, () => 0)), this.materials.exostosis), new THREE.Mesh(loft(cap), this.materials.cartilageCap));
    this.attach(ctx, `femur_${side}`, fromLocal(f, kneePoint([0, 60, 0])), g);
  }

  /** ブラント病の骨切りを留める 2 本の鋼線 (直径 2.4 mm)。骨幹の内外から、骨切り部を越えて骨端の手前まで斜めに入れる (位置は推定) */
  private addBlountWires(ctx: SceneContext, side: Side): void {
    const f = limbAxes(ctx.atlas, `tibia_${side}`);
    if (!f) return;
    const at = (q: Vec3) => v3(fromLocal(f, q));
    const g = new THREE.Group();
    g.name = `blount-wires-${side}`;
    const wires: [Vec3, Vec3][] = [[[-24, -98, 10], [18, -28, 4]], [[24, -98, 6], [-14, -28, 12]]];
    for (const [a, b] of wires) g.add(cylinderBetween(at(a), at(b), 1.2, this.materials.ti));
    this.attach(ctx, `tibia_${side}`, fromLocal(f, [0, -30, 5]), g);
  }

  /** 上腕骨近位の単純性骨嚢腫。中の液が見えるように透かす */
  private addBoneCyst(ctx: SceneContext, side: Side): void {
    const f = limbAxes(ctx.atlas, `humerus_${side}`);
    if (!f) return;
    const { center, size, lean } = BONE_CYST;
    const bag = new THREE.SphereGeometry(1, 48, 40);
    const p = bag.getAttribute("position");
    for (let i = 0; i < p.count; i++) {
      const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
      const r = 0.96 + 0.04 * Math.sin(3 * x + 1) * Math.cos(5 * y + 2 * z);
      // 上下の端を丸くふくらませ、筒に近い形にする
      const w = Math.min(1.35, 1 / Math.max(0.5, Math.sqrt(1 - 0.55 * y * y)));
      p.setXYZ(i, ...fromLocal(f, [center[0] - lean * y * size[1] + x * r * w * size[0] * 0.92, center[1] + y * size[1], center[2] + z * r * w * size[2] * 0.92]));
    }
    if (side === "R") bag.setIndex(Array.from(bag.index!.array).reverse()); // 座標系が鏡映しなので面の向きを直す
    bag.computeVertexNormals();
    const mesh = new THREE.Mesh(bag, this.materials.cystFluid);
    mesh.name = `bone-cyst-${side}`;
    this.attach(ctx, `humerus_${side}`, fromLocal(f, [15, -150, 0]), mesh);
  }

  /** 前腕の弾性髄内釘。path は橈骨の座標で、刺入点の外から先端まで */
  private addForearmElasticNail(ctx: SceneContext, bone: "radius" | "ulna", side: Side, path: Vec3[], radius: number): void {
    const f = limbAxes(ctx.atlas, `radius_${side}`);
    if (!f) return;
    const pts = new THREE.CatmullRomCurve3(path.map((q) => v3(fromLocal(f, q)))).getSpacedPoints(80);
    const g = new THREE.Group();
    g.name = `${bone}-elastic-nail-${side}`;
    g.userData.axis = pts[0].clone().sub(pts[6]).normalize();
    g.add(new THREE.Mesh(buildTube(pts, pts.map((_, i) => (i > 78 ? radius * 0.6 : radius)), 14, 1), this.materials.ti));
    this.attach(ctx, `${bone}_${side}`, fromLocal(f, path[5]), g);
  }

  /** 上腕骨の弾性髄内釘 (太さ 3 mm) */
  private addHumeralElasticNail(ctx: SceneContext, side: Side, index: 1 | 2): void {
    const f = limbAxes(ctx.atlas, `humerus_${side}`);
    if (!f) return;
    const pts = new THREE.CatmullRomCurve3(HUMERAL_ELASTIC_NAILS[index - 1].map((q) => v3(fromLocal(f, q)))).getSpacedPoints(80);
    const g = new THREE.Group();
    g.name = `humeral-elastic-nail${index}-${side}`;
    g.userData.axis = pts[0].clone().sub(pts[6]).normalize();
    g.add(new THREE.Mesh(buildTube(pts, pts.map((_, i) => (i > 77 ? 1 : 1.5)), 14, 1), this.materials.ti));
    this.attach(ctx, `humerus_${side}`, fromLocal(f, [15, -150, 0]), g);
  }

  /** 第2趾の MTP 関節の足底板。骨頭に付いて動く。torn は基節骨の付け根で切れて、先が離れた状態 */
  private addPlantarPlate(ctx: SceneContext, side: Side, torn: boolean): void {
    const f = limbAxes(ctx.atlas, `ray2_${side}`);
    if (!f) return;
    const line = torn ? PLANTAR_PLATE.slice(0, -2) : PLANTAR_PLATE;
    const mesh = new THREE.Mesh(bellyTube(line.map((p) => ({ p: v3(fromLocal(f, p)), w: 4.8, h: 1 })), v3(f.left), [1.5, 1.5]), this.materials.paleTendon);
    mesh.name = `plantar-plate-${side}`;
    this.attach(ctx, `metatarsal2_${side}`, fromLocal(f, [0, -3, 2]), mesh);
  }

  /** 足底板を縫い付ける糸。基節骨の 2 本の骨孔を通し、背側で結ぶ */
  private addPlantarPlateSutures(ctx: SceneContext, side: Side): void {
    const f = limbAxes(ctx.atlas, `ray2_${side}`);
    if (!f) return;
    const at = (q: Vec3) => v3(fromLocal(f, q));
    const g = new THREE.Group();
    g.name = `plantar-plate-sutures-${side}`;
    const [a, b] = PLANTAR_PLATE_TUNNELS;
    const loops: Vec3[][] = [a, b].map(([low, high]) => [[low[0], -8, 6.2], [low[0], -4.6, 9.8], low, high]);
    for (const q of [...loops, [a[1], [(a[1][0] + b[1][0]) / 2, 10.4, 11.8] as Vec3, b[1]]])
      for (let i = 1; i < q.length; i++) g.add(cylinderBetween(at(q[i - 1]), at(q[i]), 0.4, this.materials.polyethylene));
    this.attach(ctx, `toe2_${side}`, fromLocal(f, a[0]), g);
  }

  /** フライバーグ病の楔状骨切りを留める 2 本の鋼線。中足骨の背側から骨頭の底側へ (位置と太さは推定) */
  private addFreibergWires(ctx: SceneContext, side: Side): void {
    const f = limbAxes(ctx.atlas, `ray2_${side}`);
    if (!f) return;
    const at = (q: Vec3) => v3(fromLocal(f, q));
    const g = new THREE.Group();
    g.name = `freiberg-wires-${side}`;
    for (const s of [1, -1]) g.add(cylinderBetween(at([s * 3 + 1, 11, -20]), at([-s * 2, -1, 2.5]), 0.6, this.materials.ti));
    this.attach(ctx, `metatarsal2_${side}`, fromLocal(f, [1, 4, -20]), g);
  }

  /** 示指の基節骨の内軟骨腫 (軟骨のかたまりと石灰化の点) と、掻き出したあとの空洞、詰めた移植骨のかけら */
  private addEnchondroma(ctx: SceneContext, side: Side, kind: "tumor" | "cavity" | "graft"): void {
    const f = limbAxes(ctx.atlas, `${ENCHONDROMA.frame}_${side}`);
    if (!f) return;
    const { center, size } = ENCHONDROMA;
    const at = (d: number[], k = 1) => fromLocal(f, [0, 1, 2].map((i) => center[i] + d[i] * size[i] * k) as Vec3);
    const lump = new THREE.SphereGeometry(1, 40, 32);
    const p = lump.getAttribute("position");
    for (let i = 0; i < p.count; i++) {
      const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
      // 軟骨の腫瘍は小さな丸い房の集まりなので、表面を房の形にする
      p.setXYZ(i, ...at([x, y, z], 0.95 + 0.05 * Math.sin(4 * x + 1) * Math.cos(9 * y) * Math.cos(4 * z)));
    }
    if (side === "R") lump.setIndex(Array.from(lump.index!.array).reverse()); // 座標系が鏡映しなので面の向きを直す
    lump.computeVertexNormals();
    const group = new THREE.Group();
    if (kind !== "graft") group.add(new THREE.Mesh(lump, kind === "cavity" ? this.materials.cavity : this.materials.cartilageCap));
    // 黄金角で散らした点。腫瘍では表面近くの石灰化、移植骨では空洞を埋めるかけら
    const layers = kind === "graft" ? [[44, 0.76], [24, 0.42], [6, 0.1]] : kind === "tumor" ? [[34, 0.95]] : [];
    for (const [n, k] of layers) {
      for (let i = 0; i < n; i++) {
        const y = 1 - (2 * i + 1) / n;
        const [r, t] = [Math.sqrt(1 - y * y), i * 2.39996];
        const chip = new THREE.Mesh(kind === "graft" ? new THREE.IcosahedronGeometry(1.35, 0) : new THREE.SphereGeometry(0.38 + 0.14 * Math.sin(i * 5), 10, 8), kind === "graft" ? this.materials.graft : this.materials.exostosis);
        chip.position.set(...at([r * Math.cos(t), y, r * Math.sin(t)], k));
        chip.rotation.set(i * 1.3, i * 2.1, i * 0.7);
        group.add(chip);
      }
    }
    group.name = `phalanx-${kind}-${side}`;
    this.attach(ctx, `finger2_${side}`, fromLocal(f, [0, 8, 0]), group);
  }

  /** 大腿骨外側顆の骨巨細胞腫と、掻き出したあとの空洞、詰めたセメント。どれも同じ形で描く */
  private addCondylarLesion(ctx: SceneContext, side: Side, kind: "tumor" | "cavity" | "cement"): void {
    const f = limbAxes(ctx.atlas, `femur_${side}`);
    if (!f) return;
    const { center, size } = GIANT_CELL_TUMOR;
    const lump = new THREE.SphereGeometry(1, 56, 40);
    const p = lump.getAttribute("position");
    for (let i = 0; i < p.count; i++) {
      const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
      const r = 0.95 + 0.05 * Math.sin(5 * x + 3 * y + 1) * Math.cos(4 * z - 2 * y);
      p.setXYZ(i, ...fromLocal(f, kneePoint([center[0] + x * r * size[0], center[1] + y * r * size[1], center[2] + z * r * size[2]])));
    }
    if (side === "R") lump.setIndex(Array.from(lump.index!.array).reverse()); // 座標系が鏡映しなので面の向きを直す
    lump.computeVertexNormals();
    const mesh = new THREE.Mesh(lump, { tumor: this.materials.tumor, cavity: this.materials.cavity, cement: this.materials.cement }[kind]);
    mesh.name = `condylar-${kind}-${side}`;
    this.attach(ctx, `femur_${side}`, fromLocal(f, kneePoint([-10, 60, 0])), mesh);
  }

  /** 脛骨近位のブロディ膿瘍。切った面に、膿 (黄)・肉芽 (赤)・硬くなった骨 (白) を重ねる */
  private addBrodieAbscess(ctx: SceneContext, side: Side, cleared: boolean): void {
    const f = limbAxes(ctx.atlas, `tibia_${side}`);
    if (!f) return;
    const { center: c, size, rim, sclerosis } = BRODIE;
    const g = new THREE.Group();
    g.name = `brodie-abscess-${side}`;
    // 輪郭のゆらぎ (形は推定)
    const edge = (q: number, grow: number): [number, number] => {
      const r = 1 + 0.035 * Math.sin(3 * q + 0.6);
      return [Math.cos(q) * (size[0] + grow) * r, Math.sin(q) * (size[1] + grow) * r];
    };
    const at = (l: number, u: number, a: number) => v3(fromLocal(f, [c[0] + l, c[1] + u, c[2] + a]));
    const N = 72;
    // 内側と外側の輪郭の間を、面から少し浮かせてふさぐ。inner が null なら円板
    const layer = (inner: number | null, outer: number, lift: number, material: THREE.Material) => {
      const row = (grow: number | null, a: number) => Array.from({ length: N }, (_, i) => (grow === null ? at(0, 0, a) : at(...edge((i / N) * 2 * Math.PI, grow), a)));
      const rings = [row(inner, 0), row(inner, lift), row(outer, lift), row(outer, 0)];
      const pos: number[] = [];
      for (let j = 0; j < 3; j++) for (let i = 0; i < N; i++) {
        const [a, b, d, e] = [rings[j][i], rings[j][(i + 1) % N], rings[j + 1][i], rings[j + 1][(i + 1) % N]];
        for (const p of [a, d, b, b, d, e]) pos.push(p.x, p.y, p.z);
      }
      const geom = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      const mesh = new THREE.Mesh(toCreasedNormals(geom, Math.PI / 4), material);
      g.add(mesh);
    };
    // 掻き出したあとは、空洞の縁の外側だけに硬い骨が残る
    layer(cleared ? 0.6 : 0, sclerosis, 0.25, this.materials.sclerosis);
    if (!cleared) {
      layer(-rim, 0, 0.4, this.materials.inflamed);
      layer(null, -rim, 0.6, this.materials.pus);
    }
    this.attach(ctx, `tibia_${side}`, fromLocal(f, [c[0], c[1], c[2] - 16]), g);
  }

  /** 空洞に詰めた、抗菌薬入りのセメントのビーズ。1 本の鋼線でつながる */
  private addAntibioticBeads(ctx: SceneContext, side: Side): void {
    const f = limbAxes(ctx.atlas, `tibia_${side}`);
    if (!f) return;
    const { radius, depth, at } = ANTIBIOTIC_BEADS;
    const c = BRODIE.center;
    const pts = at.map(([l, u]) => v3(fromLocal(f, [c[0] + l, c[1] + u, c[2] - depth])));
    const g = new THREE.Group();
    g.name = `antibiotic-beads-${side}`;
    for (const p of pts) {
      const bead = new THREE.Mesh(new THREE.SphereGeometry(radius, 28, 20), this.materials.bead);
      bead.position.copy(p);
      g.add(bead);
    }
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, "centripetal"), 90, 0.45, 8), this.materials.ti));
    this.attach(ctx, `tibia_${side}`, fromLocal(f, [c[0], c[1], c[2] - 16]), g);
  }

  /** ゆるんだ脛骨の部品のキールと羽根を包む線維の膜。部品といっしょに動く (厚さは推定) */
  private addKeelMembrane(ctx: SceneContext, side: Side): void {
    const f = limbAxes(ctx.atlas, `tibia_${side}`);
    if (!f) return;
    // 高さ・左右の半分の幅・前後の半分の幅
    const rows = [[-49, 1, 1], [-48, 6, 6], [-44, 8, 8], [-30, 10.5, 9], [-22, 15, 9.5], [-12, 22, 10], [-5, 27, 11], [-4.4, 26, 10]];
    const rings = rows.map(([u, w, h]) => Array.from({ length: 40 }, (_, i) => {
      const t = (i / 40) * 2 * Math.PI;
      return v3(fromLocal(f, [Math.cos(t) * w + 0.04 * u, u, 1.5 + Math.sin(t) * h - 0.05 * u]));
    }));
    const mesh = new THREE.Mesh(loft(rings), this.materials.stemMembrane);
    mesh.name = `keel-membrane-${side}`;
    this.attach(ctx, `tibia_${side}`, fromLocal(f, [0, 0, 0]), mesh);
  }

  /** 脛骨の骨幹端の欠損を埋める、多孔質の金属の筒 (下ほど細い。大きさは、このモデルの骨に収まるように決めた推定) */
  private addTibialCone(ctx: SceneContext, side: Side): void {
    const f = limbAxes(ctx.atlas, `tibia_${side}`);
    if (!f) return;
    const ring = (t: number, wall: number) => Array.from({ length: 48 }, (_, i) => {
      const q = (i / 48) * 2 * Math.PI;
      const [w, h] = [11.5 + 8.5 * t - wall, 11 + 3 * t - wall];
      return v3(fromLocal(f, [2 - 2 * t + Math.cos(q) * w, -40 + 28 * t, 10 - 5 * t + Math.sin(q) * h]));
    });
    const steps = Array.from({ length: 11 }, (_, i) => i / 10);
    const mesh = new THREE.Mesh(loft([ring(0, 0.6), ring(0.01, 0), ...steps.slice(1).map((t) => ring(t, 0)), ...steps.reverse().map((t) => ring(Math.max(t, 0.08), 3))]), this.materials.porous);
    mesh.name = `tibial-cone-${side}`;
    this.attach(ctx, `tibia_${side}`, fromLocal(f, [0, -60, 10]), mesh);
  }

  /** 再置換の長いステム。髄腔の中心へ向ける (長さと太さは推定) */
  private addRevisionStem(ctx: SceneContext, side: Side, bone: "femur" | "tibia"): void {
    const id = `${bone}_${side}`;
    const f = limbAxes(ctx.atlas, id);
    if (!f) return;
    const [from, to] = (bone === "femur" ? [kneePoint([0, 10, 0]), [0, DFR_LEVEL + 55, -4]] : [[0, -5, 4], [8, -150, 14]]).map((q) => v3(fromLocal(f, q as Vec3)));
    // 脛骨は内反で曲がっていることがあるので、曲がりに付いて動く髄内釘の点から髄腔の中心を取る
    if (bone === "tibia") to.copy(v3(ctx.local(`tibial_nail3_${side}`))).lerp(v3(ctx.local(`tibial_nail4_${side}`)), 0.33);
    const g = new THREE.Group();
    g.name = `revision-stem-${bone}-${side}`;
    g.userData.axis = from.clone().sub(to).normalize();
    const mid = from.clone().lerp(to, 0.35);
    g.add(cylinderBetween(from, mid, 8.5, this.materials.ti, 7), cylinderBetween(mid, to, 6.5, this.materials.ti, 5.5));
    this.attach(ctx, id, to.toArray(), g);
  }

  /** 膝の関節の袋の形 (形と大きさは推定) */
  private kneePouch(f: NonNullable<ReturnType<typeof limbAxes>>): THREE.BufferGeometry {
    const rows = KNEE_POUCH.map(([u, w, back, front]) =>
      Array.from({ length: 40 }, (_, i) => {
        const t = (i / 40) * Math.PI * 2;
        return v3(fromLocal(f, kneePoint([Math.cos(t) * w, u, (back + front) / 2 + (Math.sin(t) * (front - back)) / 2])));
      }));
    // 段の間をなめらかにつなぐ
    const paths = rows[0].map((_, i) => new THREE.CatmullRomCurve3(rows.map((r) => r[i])));
    return loft(Array.from({ length: 41 }, (_, k) => paths.map((c) => c.getPoint(k / 40))));
  }

  /** 感染した膝にたまった膿と、腫れた滑膜。膝蓋骨の上の袋まで広がる */
  private addKneeEffusion(ctx: SceneContext, side: Side, sectioned?: boolean): void {
    const f = limbAxes(ctx.atlas, `femur_${side}`);
    if (!f) return;
    const material = Object.assign(this.materials.inflamed.clone(), { transparent: true, opacity: 0.38, depthWrite: false, side: THREE.DoubleSide, polygonOffset: !!sectioned, polygonOffsetUnits: 400 });
    const mesh = new THREE.Mesh(this.kneePouch(f), material);
    mesh.name = `knee-effusion-${side}`;
    this.attach(ctx, `femur_${side}`, fromLocal(f, kneePoint([0, 60, 0])), mesh);
  }

  /** 示指の屈筋腱の腱鞘にたまった膿と、洗浄の管 (大きさと管の通り道は推定) */
  private addFlexorSheath(ctx: SceneContext, side: Side, state: FlexorSheathState): void {
    const deep = this.bellyPath(ctx, "fdp", 14, side).map((q) => q.p.toArray() as Local);
    if (!deep.length) return;
    const g = new THREE.Group();
    g.name = `flexor-sheath-${side}`;
    const tube = (points: Local[], radii: number[], material: THREE.Material) => g.add(new THREE.Mesh(buildTube(points.map((p) => v3(p)), radii, 24, 3), material));
    if (state !== "irrigated") {
      const { points, radii } = sheathSac(deep);
      tube(points, radii, this.materials.sheathPus);
    }
    if (state !== "infected") {
      // 手のひらの側から手前の窓に入り、腱に沿って A2 滑車の下まで進む
      const top = ["a", "b", "top"].map((x) => v3(ctx.local(`flexor_A1_${x}_${side}`)));
      const palmar = top[2].clone().sub(top[0].clone().lerp(top[1], 0.5)).normalize();
      const off = (p: Local, d: number) => v3(p).addScaledVector(palmar, d).toArray() as Local;
      const inside = alongPath(deep, SHEATH_SPAN[0] + 0.3, 7.4, 8).map((p) => off(p, 2.6));
      const outside = [off(deep[1], 26), off(alongPath(deep, 1.8, 2, 2)[0], 17), off(alongPath(deep, 2.5, 3, 2)[0], 7.5)];
      const line = [...outside, ...inside];
      tube(line, line.map(() => 0.9), this.materials.irrigation);
    }
    this.attach(ctx, `finger2_${side}`, deep[7], g);
  }

  /** 肘頭のうしろ、皮膚のすぐ下の滑液包 (位置と大きさは推定) */
  private addScapulothoracicBursa(ctx: SceneContext, side: Side): void {
    const { center, normal, half } = SCAPULOTHORACIC_BURSA;
    const flip = side === "L" ? 1 : -1;
    const at = new THREE.Vector3(center[0] * flip, center[1], center[2]);
    const n = new THREE.Vector3(normal[0] * flip, normal[1], normal[2]).normalize();
    const x = new THREE.Vector3(0, 1, 0).cross(n).normalize();
    const geom = new THREE.SphereGeometry(1, 40, 28);
    geom.applyMatrix4(new THREE.Matrix4().makeBasis(x.clone().multiplyScalar(half[0]), n.clone().cross(x).multiplyScalar(half[1]), n.clone().multiplyScalar(half[2])));
    geom.computeVertexNormals();
    const mesh = new THREE.Mesh(geom.translate(at.x, at.y, at.z), this.materials.inflamed);
    mesh.name = `scapulothoracic-bursa-${side}`;
    this.attach(ctx, "T3", [at.x, at.y, at.z], mesh);
  }

  private addOlecranonBursa(ctx: SceneContext, side: Side, state: OlecranonBursaState): void {
    const f = limbAxes(ctx.atlas, `elbow_${side}`);
    if (!f) return;
    const g = new THREE.Group();
    g.name = `olecranon-bursa-${side}`;
    // 左右対称な形なので、右では左右を入れ替えて面の向きを保つ
    const flip = side === "R" ? -1 : 1;
    const layer = (grow: number, material: THREE.Material) => {
      const geom = new THREE.SphereGeometry(1, 64, 48);
      const pos = geom.getAttribute("position");
      for (let k = 0; k < pos.count; k++) pos.setXYZ(k, ...fromLocal(f, olecranonBursaPoint(state, [pos.getX(k) * flip, pos.getY(k), pos.getZ(k)], grow)));
      geom.computeVertexNormals();
      g.add(new THREE.Mesh(geom, material));
    };
    if (state !== "normal") layer(0.86, this.materials.bursaFluid);
    layer(1, this.materials.bursa);
    this.attach(ctx, `ulna_${side}`, fromLocal(f, OLECRANON_BURSA[state].center), g);
  }

  /** 皮膚だけで示指につながる母指 (Blauth IV 型) の皮膚 (形は推定) */
  private addFloatingThumb(ctx: SceneContext, side: Side): void {
    const f = limbAxes(ctx.atlas, `thumbAxis_${side}`);
    if (!f) return;
    const geom = buildTube(FLOATING_SKIN.map((x) => v3(fromLocal(f, x.p))), FLOATING_SKIN.map((x) => x.r), 28);
    const g = new THREE.Group();
    g.name = `floating-thumb-${side}`;
    const [depth, skin] = [new THREE.Mesh(geom, this.materials.skinDepth), new THREE.Mesh(geom, this.materials.floatingSkin)];
    [depth.renderOrder, skin.renderOrder] = [1, 2];
    g.add(depth, skin);
    this.attach(ctx, `finger2_${side}`, ctx.local(`finger2_mp_${side}`), g);
  }

  /** 裂手で、移した示指の中手骨を中指の中手骨の底へ留める鋼線 */
  private addCleftWires(ctx: SceneContext, side: Side): void {
    const f = limbAxes(ctx.atlas, `metacarpal3_${side}`);
    if (!f) return;
    const g = new THREE.Group();
    g.name = `cleft-wires-${side}`;
    for (const [a, b] of CLEFT_WIRES) g.add(cylinderBetween(v3(fromLocal(f, a)), v3(fromLocal(f, b)), 0.55, this.materials.rod));
    this.attach(ctx, `metacarpal3_${side}`, fromLocal(f, [-11.4, -76, 5]), g);
  }

  /** 示指の母指化術の鋼線 */
  private addPollexWire(ctx: SceneContext, side: Side): void {
    const f = limbAxes(ctx.atlas, `metacarpal2_${side}`);
    if (!f) return;
    const wire = cylinderBetween(v3(fromLocal(f, POLLEX_WIRE.from)), v3(fromLocal(f, POLLEX_WIRE.to)), POLLEX_WIRE.radius, this.materials.rod);
    wire.name = `pollex-wire-${side}`;
    this.attach(ctx, `metacarpal2_${side}`, fromLocal(f, [0, -76, 8]), wire);
  }

  /** 色を塗り分けた、透けた指の皮膚 */
  private fingerSkin({ positions, kinds, index }: SkinMesh, at: (p: Local) => Vec3): THREE.Mesh[] {
    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.Float32BufferAttribute(positions.flatMap(at), 3));
    const color = Object.fromEntries(Object.entries(SKIN_COLORS).map(([k, c]) => [k, [...new THREE.Color(c).toArray(), k === "nail" ? 0.95 : 0.72]]));
    // 爪は透かさない (透かすと背景の色が混ざって灰色になり、血のめぐりの悪い指先に見える)
    geom.setAttribute("color", new THREE.Float32BufferAttribute(kinds.flatMap((k) => color[k]), 4));
    geom.setIndex(index);
    geom.computeVertexNormals();
    // 先に奥行きだけを描いて、重なった面のうち外側の 1 枚だけを透かして見せる
    const depth = new THREE.Mesh(geom, this.materials.skinDepth);
    const skin = new THREE.Mesh(geom, this.materials.fingerSkin);
    [depth.renderOrder, skin.renderOrder] = [1, 2];
    return [depth, skin];
  }

  private inkLines(lines: Local[][], at: (p: Local) => Vec3, radius = 0.45): THREE.Mesh[] {
    return lines.map((line) => new THREE.Mesh(buildTube(line.map((p) => v3(at(p))), line.map(() => radius), 8), this.materials.ink));
  }

  /** 股関節のまわりの異所性骨化。表面はでこぼこにする (形は推定) */
  private addHeterotopicBone(ctx: SceneContext, side: Side, stage: BrookerStage): void {
    const f = limbAxes(ctx.atlas, `hip_${side}`);
    if (!f) return;
    heterotopicBone(stage).forEach(({ bone, path, radii }, i) => {
      const q = path.map((p, k) => ({ p: v3(fromLocal(f, p)), w: radii[k], h: radii[k] * 1.15 }));
      // 骨に付く側は埋まるので、先だけを丸く閉じる
      const tip = Math.min(radii[0], radii.at(-1)!);
      const geometry = bellyTube(q, v3(f.ant), [tip, tip], 1, 20);
      const pos = geometry.getAttribute("position");
      const normal = geometry.getAttribute("normal");
      for (let k = 0; k < pos.count; k++) {
        const [x, y, z] = [pos.getX(k), pos.getY(k), pos.getZ(k)];
        const bump = 0.55 * (Math.sin(x * 0.62 + y * 0.31) + Math.sin(y * 0.71 - z * 0.43) + Math.sin(z * 0.8 + x * 0.37));
        pos.setXYZ(k, x + normal.getX(k) * bump, y + normal.getY(k) * bump, z + normal.getZ(k) * bump);
      }
      geometry.computeVertexNormals();
      const g = new THREE.Group();
      g.name = `heterotopic-bone-${i}-${side}`;
      g.add(new THREE.Mesh(geometry, this.materials.coalition));
      this.attach(ctx, `${bone}_${side}`, fromLocal(f, bone === "femur" ? path.at(-1)! : path[0]), g);
    });
  }

  /** 四辺形間隙を通る腋窩神経と、後枝を押さえる線維の束 (形は推定) */
  private addFemoralCutaneous(ctx: SceneContext, side: Side, stage: FemoralCutaneousStage): void {
    const at = (p: Vec3) => v3(mirrored(side, p));
    const g = new THREE.Group();
    g.name = `lateral-femoral-cutaneous-${side}`;
    const tight = stage === "compressed";
    const pinch = at(LFCN[0].path[LFCN_CROSSING]);
    for (const { name, path, radius } of LFCN) {
      const line = new THREE.CatmullRomCurve3(path.map(at), false, "centripetal").getSpacedPoints(100);
      const k = line.reduce((best, p, i) => (p.distanceTo(pinch) < line[best].distanceTo(pinch) ? i : best), 0);
      // 靱帯の下で細く、その手前でふくらむ (量は推定)
      const r = line.map((_, i) => (tight && name === "trunk" ? radius * (1 - 0.5 * Math.exp(-(((i - k) / 4) ** 2)) + 0.45 * Math.exp(-(((i - k + 11) / 5) ** 2))) : radius));
      g.add(new THREE.Mesh(buildTube(line, r, 12), tight ? this.materials.pressedNerve : this.materials.nerve));
    }
    const band = new THREE.CatmullRomCurve3(INGUINAL_LIGAMENT.map(at), false, "centripetal").getSpacedPoints(100);
    const [from, to] = LIGAMENT_CUT;
    for (const [a, b] of stage === "released" ? [[0, from], [to, 1]] : [[0, 1]]) {
      const q = band.slice(Math.round(a * 100), Math.round(b * 100) + 1).map((p): BellyPoint => ({ p, w: 4.5, h: 1.1 }));
      g.add(new THREE.Mesh(bellyTube(q, v3([side === "L" ? 0.65 : -0.65, -0.76, 0]), [0.6, 0.6], 1, 4), this.materials.paleTendon));
    }
    this.attach(ctx, `hip_${side}`, ctx.local(`ASIS_${side}`), g);
  }

  private addAxillaryNerve(ctx: SceneContext, side: Side, stage: QuadrilateralStage): void {
    const at = (p: Vec3) => v3(mirrored(side, p));
    const g = new THREE.Group();
    g.name = `axillary-nerve-${side}`;
    const tight = stage === "compressed";
    for (const { name, path, radius } of AXILLARY_NERVE) {
      const line = new THREE.CatmullRomCurve3(path.map(at), false, "centripetal").getSpacedPoints(90);
      // 押さえられた所は細く、その手前はふくらむ
      const r = line.map((_, i) => (tight && name === "posterior" ? radius * (1 - 0.5 * Math.exp(-(((i / 90 - PINCH_AT) / 0.07) ** 2)) + 0.45 * Math.exp(-(((i / 90 - PINCH_AT + 0.2) / 0.08) ** 2))) : radius));
      g.add(new THREE.Mesh(buildTube(line, r, 12), tight && name === "posterior" ? this.materials.pressedNerve : this.materials.nerve));
    }
    if (stage !== "normal") for (const band of FIBROUS_BANDS) {
      const line = new THREE.CatmullRomCurve3(band.map(at), false, "centripetal").getSpacedPoints(40);
      // 切ったあとは、両端が縮んで残る
      for (const [a, b] of stage === "released" ? [[0, 0.27], [0.72, 1]] : [[0, 1]]) {
        const q = line.slice(Math.round(a * 40), Math.round(b * 40) + 1).map((p): BellyPoint => ({ p, w: 1.9, h: 0.55 }));
        g.add(new THREE.Mesh(bellyTube(q, new THREE.Vector3(side === "L" ? 0.5 : -0.5, -0.8, 0.2).normalize(), [0.6, 0.6], 1, 4), this.materials.paleTendon));
      }
    }
    this.attach(ctx, `scapula_${side}`, ctx.local(`glenoid_inferior_${side}`), g);
  }

  /** 長母指屈筋腱と 3 つの滑車、橈側の指神経 (黄)。こぶは IP 関節の角度に合わせて動く (形は推定) */
  private addToeFlexor(ctx: SceneContext, side: Side, m: ToePosture, cut: boolean): void {
    const f = limbAxes(ctx.atlas, `toe2Axis_${side}`);
    if (!f) return;
    const g = new THREE.Group();
    g.name = `toe-flexor-${side}`;
    for (const line of flexorPath(m, cut)) g.add(new THREE.Mesh(bellyTube(line.map((p) => ({ p: v3(fromLocal(f, p)), w: 1.7, h: 1.1 })), v3(f.left), [1, 1]), this.materials.tendon));
    this.attach(ctx, `metatarsal2_${side}`, fromLocal(f, [0, 0, -5]), g);
  }

  private addTriggerThumb(ctx: SceneContext, side: Side, state: TriggerThumb): void {
    const f = limbAxes(ctx.atlas, `thumbAxis_${side}`);
    if (!f) return;
    const at = (p: Local) => v3(fromLocal(f, p));
    const g = new THREE.Group();
    g.name = `trigger-thumb-${side}`;
    const q = tendonPath(state.flexion).map((p, i, all): BellyPoint => ({ p: at(p), w: i === all.length - 1 ? 2.8 : 2.1, h: i === all.length - 1 ? 0.9 : 1.4 }));
    const u = noduleHeight(state.flexion);
    const here = at([-0.7, u, 8]);
    g.add(new THREE.Mesh(bellyTube(state.nodule ? knot(q, here, v3(f.up), 1.7) : q, v3(f.left), [1, 1]), this.materials.tendon));
    for (const key of Object.keys(PULLEYS) as (keyof typeof PULLEYS)[]) {
      // 切り開いた A1 は、まん中があいて両わきに残る (開く幅は推定)
      for (const [from, to] of key === "A1" && state.open ? [[-0.1, 0.24], [0.76, 1.1]] : [[-0.1, 1.1]]) {
        const out = from < 0 && to > 1 ? undefined : v3(f.left).multiplyScalar(from < 0 ? 1 : -1).add(v3(f.ant));
        const mesh = new THREE.Mesh(sheet(pulleyArc(key, from, to).map((r) => r.map(at)), -0.3, 0.35, out), this.materials.pulley);
        mesh.name = `thumb-pulley-${key}-${side}`;
        g.add(mesh);
      }
    }
    const nerve = new THREE.CatmullRomCurve3(radialNervePath(state.flexion).map(at), false, "centripetal").getSpacedPoints(80);
    g.add(new THREE.Mesh(buildTube(nerve, nerve.map(() => 0.75), 10), this.materials.nerve));
    this.attach(ctx, `metacarpal1_${side}`, fromLocal(f, [0, 6, -1]), g);
  }

  /** 中指と環指の絞扼輪症候群の皮膚と、切る線・縫った線 (形は推定) */
  private addConstrictionRing(ctx: SceneContext, side: Side, stage: ConstrictionStage): void {
    const f = limbAxes(ctx.atlas, `metacarpal4_${side}`);
    if (!f) return;
    const at = (p: Local) => fromLocal(f, p);
    const g = new THREE.Group();
    g.name = `constriction-ring-${side}`;
    g.add(...this.fingerSkin(constrictionSkin(stage), at), ...this.inkLines(constrictionLines(stage), at));
    this.attach(ctx, `metacarpal4_${side}`, ctx.local(`metacarpal4_head_${side}`), g);
  }

  /** 巨指症の中指と、となりの環指の皮膚 */
  private addMacrodactyly(ctx: SceneContext, side: Side, stage: MacrodactylyStage): void {
    const f = limbAxes(ctx.atlas, `metacarpal4_${side}`);
    if (!f) return;
    const g = new THREE.Group();
    g.name = `macrodactyly-${side}`;
    g.add(...this.fingerSkin(giantFingerSkin(stage), (p) => fromLocal(f, p)));
    this.attach(ctx, `metacarpal4_${side}`, ctx.local(`metacarpal4_head_${side}`), g);
  }

  /** 鷲手の環指と小指の浅指屈筋腱と A1 滑車。ラッソ法では、腱が滑車を回って自分に縫い付く */
  private addClawHand(ctx: SceneContext, side: Side, stage: ClawStage): void {
    const f = limbAxes(ctx.atlas, `elbow_${side}`);
    if (!f) return;
    const at = (p: Local) => v3(fromLocal(f, p));
    const g = new THREE.Group();
    g.name = `claw-hand-${side}`;
    for (const k of CLAW_FINGERS) {
      const line = new THREE.CatmullRomCurve3(clawTendon(k, stage).map(at), false, "centripetal").getSpacedPoints(120);
      g.add(new THREE.Mesh(bellyTube(line.map((p): BellyPoint => ({ p, w: 1.8, h: 1 })), v3(f.left), [0.8, 0.8], 1, 4), this.materials.tendon));
      const { center, along } = clawPulley(k, stage);
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 6.5, 32, 1, true), this.materials.pulley);
      ring.position.copy(at(center));
      ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), at(along).sub(at([0, 0, 0])).normalize());
      g.add(ring);
      if (stage === "lasso") for (const p of clawKnots(k)) {
        const knot = new THREE.Mesh(new THREE.TorusGeometry(2.7, 0.4, 8, 24), this.materials.polyethylene);
        knot.position.copy(at(p));
        knot.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), v3(f.up));
        g.add(knot);
      }
    }
    this.attach(ctx, `metacarpal4_${side}`, fromLocal(f, CLAW_ANCHOR), g);
  }

  /** 屈指症の、小指の浅指屈筋の腱 */
  private addCamptodactyly(ctx: SceneContext, side: Side, stage: CamptodactylyStage): void {
    const f = limbAxes(ctx.atlas, `elbow_${side}`);
    if (!f) return;
    const g = new THREE.Group();
    g.name = `camptodactyly-${side}`;
    const line = new THREE.CatmullRomCurve3(superficialisPath(stage).map((p) => v3(fromLocal(f, p))), false, "centripetal").getSpacedPoints(100);
    const [from, to] = RELEASED;
    for (const [a, b] of stage === "released" ? [[0, from], [to, 1]] : [[0, 1]]) {
      const q = line.slice(Math.round(a * 100), Math.round(b * 100) + 1).map((p): BellyPoint => ({ p, w: 1.9, h: 1.1 }));
      g.add(new THREE.Mesh(bellyTube(q, v3(f.left), [0.8, 0.8], 1, 4), stage === "bent" ? this.materials.inflamed : this.materials.tendon));
    }
    this.attach(ctx, `metacarpal5_${side}`, fromLocal(f, [27, -280, 72]), g);
  }

  /** 環指の爪の下のグロムス腫瘍と、爪・爪床 (形は推定) */
  private addGlomusTumor(ctx: SceneContext, side: Side, stage: GlomusStage): void {
    const f = limbAxes(ctx.atlas, `metacarpal4_${side}`);
    if (!f) return;
    const at = (p: Local) => fromLocal(f, p);
    const g = new THREE.Group();
    g.name = `glomus-tumor-${side}`;
    g.add(...this.fingerSkin(glomusSkin(stage), at));
    if (stage === "tumor" || stage === "exposed" || stage === "opened") {
      const { center, radius } = glomusTumor();
      const ball = new THREE.Mesh(new THREE.SphereGeometry(radius, 32, 24), this.materials.glomus);
      ball.position.copy(v3(at(center)));
      g.add(ball);
    }
    if (stage === "repaired") g.add(...this.inkLines(bedSuture(), at, 0.16));
    const plate = nailPlate(["exposed", "opened", "excised"].includes(stage));
    const geom = new THREE.BufferGeometry();
    const n = plate[0].length;
    geom.setAttribute("position", new THREE.Float32BufferAttribute(plate.flat().flatMap(at), 3));
    geom.setIndex(plate.slice(1).flatMap((_, i) => Array.from({ length: n - 1 }, (_, j) => [i * n + j, (i + 1) * n + j, i * n + j + 1, i * n + j + 1, (i + 1) * n + j, (i + 1) * n + j + 1]).flat()));
    geom.computeVertexNormals();
    const nail = new THREE.Mesh(geom, this.materials.nailPlate);
    nail.renderOrder = 3;
    g.add(nail);
    this.attach(ctx, `metacarpal4_${side}`, ctx.local(`metacarpal4_head_${side}`), g);
  }

  /** 中指と環指の合指症。透けた皮膚と、切る線・皮弁・骨のつながり (皮膚の形は推定) */
  private addSyndactyly(ctx: SceneContext, side: Side, stage: SyndactylyStage): void {
    const f = limbAxes(ctx.atlas, `metacarpal4_${side}`);
    if (!f) return;
    const at = (p: Local) => fromLocal(f, p);
    const g = new THREE.Group();
    g.name = `syndactyly-${side}`;
    g.add(...this.fingerSkin(syndactylySkin(stage), at));
    if (stage === "marked") g.add(...this.inkLines(incisionLines(), at));
    if (stage === "separated") {
      const flap = raisedFlap();
      const sheetGeom = new THREE.BufferGeometry();
      const n = flap[0].length;
      sheetGeom.setAttribute("position", new THREE.Float32BufferAttribute(flap.flat().flatMap(at), 3));
      sheetGeom.setIndex(flap.slice(1).flatMap((_, i) => Array.from({ length: n - 1 }, (_, j) => [i * n + j, (i + 1) * n + j, i * n + j + 1, i * n + j + 1, (i + 1) * n + j, (i + 1) * n + j + 1]).flat()));
      sheetGeom.computeVertexNormals();
      g.add(new THREE.Mesh(sheetGeom, this.materials.skinFlap));
    }
    if (stage === "complex") g.add(cylinderBetween(v3(at(BONE_BRIDGE.from)), v3(at(BONE_BRIDGE.to)), BONE_BRIDGE.radius, this.materials.boneBridge));
    this.attach(ctx, `metacarpal4_${side}`, ctx.local(`metacarpal4_head_${side}`), g);
  }

  /** 膝の拘縮。曲げた膝に巻き付く大腿四頭筋と膝蓋腱、骨と筋・膝蓋骨をつなぐ癒着 (形と場所は推定) */
  private addKneeContracture(ctx: SceneContext, side: Side, { angle, stage }: KneeContracture): void {
    const f = limbAxes(ctx.atlas, `tibia_${side}`);
    if (!f) return;
    const at = (p: Local) => fromLocal(f, p);
    const g = new THREE.Group();
    g.name = `knee-contracture-${side}`;
    const across = v3(f.left);
    const band = (q: { p: Local; w: number; h: number }[], material: THREE.Material, end: [number, number]) => g.add(new THREE.Mesh(bellyTube(q.map((x) => ({ ...x, p: v3(at(x.p)) })), across, end, 1, 400), material));
    const quad = quadricepsPath(angle, stage === "lifted" ? 9 : 0).reverse();
    // 厚みが 5 mm より薄い所を腱にする
    const split = quad.findIndex((x) => x.h < 5);
    band(quad.slice(0, split + 1), this.materials.muscle, [4, 20]);
    band(quad.slice(split - 1).map((x, i) => (i ? x : { ...x, w: x.w * 0.9, h: x.h * 0.9 })), this.materials.tendon, [20, 3]);
    band(patellarTendonPath(angle), this.materials.tendon, [3, 3]);
    const strand = ([a, b]: [Local, Local], i: number) => {
      const mid = a.map((x, k) => (x + b[k]) / 2 + (k === 0 ? 1.5 : 0)) as Local;
      const r = 1.6 + 0.5 * Math.sin(i * 1.9);
      g.add(new THREE.Mesh(buildTube([a, mid, b].map((p) => v3(at(p))), [r * 2.6, r, r * 2.8], 14), this.materials.adhesion));
    };
    if (stage === "stuck") {
      gutterAdhesions(angle).forEach(strand);
      const { center, radii } = POUCH_ADHESION;
      const geom = new THREE.SphereGeometry(1, 40, 28);
      const pos = geom.getAttribute("position");
      const flip = side === "R" ? -1 : 1;
      for (let k = 0; k < pos.count; k++) pos.setXYZ(k, ...at([center[0] + pos.getX(k) * flip * radii[0], center[1] + pos.getY(k) * radii[1], center[2] + pos.getZ(k) * radii[2]]));
      geom.computeVertexNormals();
      g.add(new THREE.Mesh(geom, this.materials.adhesion));
    }
    if (stage === "stuck" || stage === "joint") shaftAdhesions().forEach(strand);
    this.attach(ctx, `femur_${side}`, at([15, 120, 5]), g);
  }

  /** 膝蓋骨の前、皮膚のすぐ下の滑液包と、摘出に使う内視鏡・シェーバー (位置と大きさは推定) */
  private addPrepatellarBursa(ctx: SceneContext, side: Side, state: PrepatellarBursaState): void {
    const f = limbAxes(ctx.atlas, `tibia_${side}`);
    if (!f) return;
    const c = toLocal(f, ctx.local(`patella_center_${side}`));
    const at = (p: Local) => fromLocal(f, [c[0] + p[0], c[1] + p[1], c[2] + p[2]]);
    const g = new THREE.Group();
    g.name = `prepatellar-bursa-${side}`;
    // 左右対称な形なので、右では左右を入れ替えて面の向きを保つ
    const flip = side === "R" ? -1 : 1;
    const layer = (grow: number, material: THREE.Material) => {
      const geom = new THREE.SphereGeometry(1, 64, 48);
      const pos = geom.getAttribute("position");
      for (let k = 0; k < pos.count; k++) pos.setXYZ(k, ...at(prepatellarBursaPoint(state, [pos.getX(k) * flip, pos.getY(k), pos.getZ(k)], grow)));
      geom.computeVertexNormals();
      g.add(new THREE.Mesh(geom, material));
    };
    if (state === "swollen") layer(0.88, this.materials.bursaFluid);
    layer(1, this.materials.bursa);
    if (state === "scoped" || state === "half") {
      for (const { tip, end, radius } of Object.values(BURSOSCOPY)) {
        const line = [0, 0.5, 1].map((t) => v3(at([tip[0] + (end[0] - tip[0]) * t, tip[1] + (end[1] - tip[1]) * t, tip[2] + (end[2] - tip[2]) * t])));
        g.add(new THREE.Mesh(buildTube(line, line.map(() => radius), 20), this.materials.rod));
      }
    }
    this.attach(ctx, `patella_${side}`, at(prepatellarShape(state).center), g);
  }

  /** 母趾の付け根の内側の痛風結節 (大きさと形は推定) */
  private addTophus(ctx: SceneContext, side: Side, state: TophusState): void {
    const f = limbAxes(ctx.atlas, `mtp1_${side}`);
    if (!f) return;
    tophusLobes(state).forEach(({ center, lobes }, i) => {
      const geom = new THREE.SphereGeometry(1, 128, 96);
      const pos = geom.getAttribute("position");
      for (let k = 0; k < pos.count; k++) {
        const d: Local = [pos.getX(k), pos.getY(k), pos.getZ(k)];
        const r = tophusRadius(center, lobes, d);
        pos.setXYZ(k, ...fromLocal(f, [center[0] + d[0] * r, center[1] + d[1] * r, center[2] + d[2] * r]));
      }
      // 右の座標系は鏡映しなので、面の向きをそろえる
      const index = geom.getIndex()!;
      if (v3(f.left).cross(v3(f.up)).dot(v3(f.ant)) < 0) for (let k = 0; k < index.count; k += 3) {
        const [a, b] = [index.getX(k), index.getX(k + 1)];
        index.setX(k, b);
        index.setX(k + 1, a);
      }
      geom.computeVertexNormals();
      const m = new THREE.Mesh(geom, this.materials.tophus);
      m.name = `tophus-${side}-${i}`;
      this.attach(ctx, `metatarsal1_${side}`, fromLocal(f, center), m);
    });
  }

  /** 恥骨結合の線維軟骨か移植骨と、両側の恥骨の骨髄の浮腫 (骨の面に赤く重ねる。広がりは推定) */
  private addSymphysis(ctx: SceneContext, state: SymphysisState): void {
    const at = symphysisPoint(0, 0, 0);
    if (state !== "curetted") {
      // 左右の端は恥骨の面にすこし埋める。中ほどはわずかにふくらむ
      const rings = Array.from({ length: 13 }, (_, i) => {
        const k = i / 6 - 1;
        const swell = 1 - 0.05 * k * k - (state === "inflamed" ? 0.07 * (1 - k * k) : 0);
        return Array.from({ length: 48 }, (_, j) => {
          const th = (j / 48) * Math.PI * 2;
          return v3(symphysisPoint(k * 5.6, Math.cos(th) * swell, Math.sin(th) * swell));
        });
      });
      const m = new THREE.Mesh(loft(rings), state === "graft" ? this.materials.graft : state === "inflamed" ? this.materials.tornMeniscus : this.materials.meniscus);
      m.name = "symphysis-disc";
      this.attach(ctx, "hip_L", at, m);
    }
    if (state === "normal") return;
    for (const side of ["L", "R"] as const) {
      const bone = `hip_${side}`;
      const g = ctx.geometry?.(bone);
      if (!g) continue;
      const src = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(Float32Array.from(g.positions), 3)).setIndex([...Array.from(g.index)]);
      src.computeVertexNormals();
      const [p, n] = [src.getAttribute("position"), src.getAttribute("normal")];
      const strength = Array.from({ length: p.count }, (_, i) => edemaAt([p.getX(i), p.getY(i), p.getZ(i)]));
      const idx: number[] = [];
      for (let i = 0; i < g.index.length; i += 3) {
        const t = [g.index[i], g.index[i + 1], g.index[i + 2]];
        if (t.some((v) => strength[v] > 0)) idx.push(...t);
      }
      const color = new THREE.Color(0xd23a2a);
      src.setAttribute("color", new THREE.Float32BufferAttribute(strength.flatMap((s) => [color.r, color.g, color.b, s * 0.85]), 4));
      for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i) * 0.25, p.getY(i) + n.getY(i) * 0.25, p.getZ(i) + n.getZ(i) * 0.25);
      src.setIndex(idx);
      const m = new THREE.Mesh(src, this.materials.edema);
      m.name = `pubic-edema-${side}`;
      this.attach(ctx, bone, [side === "L" ? 12 : -12, at[1], at[2]], m);
    }
  }

  /** 膝の腱滑膜巨細胞腫。滑膜の袋と、滑膜から盛り上がる茶色のかたまり */
  private addTgct(ctx: SceneContext, side: Side, state: TgctState): void {
    const f = limbAxes(ctx.atlas, `femur_${side}`);
    if (!f) return;
    const g = new THREE.Group();
    g.name = `tgct-${side}`;
    g.add(new THREE.Mesh(this.kneePouch(f), Object.assign(this.materials.synovium.clone(), { transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide })));
    const centers = tufts(state).map(([row, angle, radius]) => ({ p: pouchPoint(row, angle).p, radius, shade: (row * 24.7) % 1 }));
    if (centers.length) {
      // 袋の面を細かい格子にし、かたまりのある所だけを外へ盛り上げる
      const [rows, columns] = [210, 300];
      const [pos, colors, inside, idx]: number[][] = [[], [], [], []];
      const [dark, pale] = [new THREE.Color(0x7d3a1a), new THREE.Color(0xb9793a)];
      const put = (p: Local, out: Local, h: number, shade: number) => {
        const q = v3(fromLocal(f, kneePoint([p[0] + out[0] * h, p[1], p[2] + out[2] * h])));
        const c = dark.clone().lerp(pale, shade * 0.75);
        pos.push(q.x, q.y, q.z);
        colors.push(c.r, c.g, c.b);
        return pos.length / 3 - 1;
      };
      const grid = (i: number, j: number) => pouchPoint((6.9 * i) / rows, (360 * j) / columns);
      for (let i = 0; i <= rows; i++)
        for (let j = 0; j < columns; j++) {
          const { p, out } = grid(i, j);
          const t = tuftHeight(p, centers);
          put(p, out, t.height, t.shade);
          inside.push(t.inside);
        }
      // かたまりの縁で面を切る (格子のぎざぎざを残さない)
      const edge = new Map<string, number>();
      const cross = (a: number, b: number): number => {
        const [x, y] = a < b ? [a, b] : [b, a];
        const known = edge.get(`${x}-${y}`);
        if (known !== undefined) return known;
        const k = inside[x] / (inside[x] - inside[y]);
        const [m, n] = [x, y].map((v) => grid(Math.floor(v / columns), v % columns));
        const mix = (u: Local, v: Local) => u.map((w, z) => w + (v[z] - w) * k) as Local;
        const made = put(mix(m.p, n.p), mix(m.out, n.out), 0, 0);
        const from = inside[x] > 0 ? x : y;
        for (let z = 0; z < 3; z++) colors[made * 3 + z] = colors[from * 3 + z];
        edge.set(`${x}-${y}`, made);
        return made;
      };
      for (let i = 0; i < rows; i++)
        for (let j = 0; j < columns; j++) {
          const [a, b, c, d] = [i * columns + j, i * columns + ((j + 1) % columns), (i + 1) * columns + j, (i + 1) * columns + ((j + 1) % columns)];
          for (const t of [[a, c, b], [b, c, d]]) {
            const kept = t.flatMap((v, z) => {
              const w = t[(z + 1) % 3];
              return [...(inside[v] > 0 ? [v] : []), ...(inside[v] > 0 !== inside[w] > 0 ? [cross(v, w)] : [])];
            });
            for (let z = 2; z < kept.length; z++) idx.push(kept[0], kept[z - 1], kept[z]);
          }
        }
      const geom = new THREE.BufferGeometry();
      geom.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      geom.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
      geom.setIndex(idx);
      geom.computeVertexNormals();
      const mass = new THREE.Mesh(geom, this.materials.tgct);
      mass.name = `tgct-mass-${side}`;
      g.add(mass);
    }
    this.attach(ctx, `femur_${side}`, fromLocal(f, kneePoint([0, 60, 0])), g);
  }

  /** 滑膜骨軟骨腫症。透ける滑膜の袋と、滑膜に付いた軟骨の結節、袋の中の遊離体 */
  private addSynovialChondromatosis(ctx: SceneContext, side: Side, stage: MilgramStage): void {
    const f = limbAxes(ctx.atlas, `femur_${side}`);
    if (!f) return;
    const parts = chondromatosisParts(stage);
    const g = new THREE.Group();
    g.name = `synovial-chondromatosis-${side}`;
    const lining = Object.assign(this.materials.synovium.clone(), { transparent: true, opacity: parts.nodules ? 0.3 : 0.16, depthWrite: false, side: THREE.DoubleSide });
    g.add(new THREE.Mesh(this.kneePouch(f), lining));
    const pebbles = (list: Pebble[], material: THREE.Material) => list.forEach(([l, u, a, r], i) => {
      const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 3), material);
      m.position.copy(v3(fromLocal(f, kneePoint([l, u, a]))));
      m.scale.set(1, 0.84 + (i % 3) * 0.08, 0.92);
      m.rotation.set(i, i * 2, 0);
      g.add(m);
    });
    if (parts.nodules) pebbles(SYNOVIAL_NODULES, this.materials.chondral);
    if (parts.loose) pebbles(LOOSE_BODIES, this.materials.looseBody);
    this.attach(ctx, `femur_${side}`, fromLocal(f, kneePoint([0, 60, 0])), g);
  }

  /** 骨切り部をまたぐ内側のプレート。骨片の動きに合わせて両端が動く */
  private addVolarPlate(ctx: SceneContext, side: Side): void {
    const [a, b] = [`volar_peg1_${side}`, `volar_peg4_${side}`];
    if (!ctx.atlas.landmarks.has(b)) return;
    // 遠位で T 字に広がり、骨の面の傾きに合わせてねじれる
    const across = v3(ctx.local(b)).sub(v3(ctx.local(a))).normalize();
    this.addContouredPlate(ctx, { bone: `radius_${side}`, prefix: "volar_plate", side, points: 5, screws: [1, 2, 3], ends: [6, 3], radius: 1.35, name: "volar-plate" }, (q, p) => {
      const head = THREE.MathUtils.smoothstep(q.distanceTo(p[0]), p[0].distanceTo(p[3]) - 9, p[0].distanceTo(p[3]) + 6);
      return { half: 4.5 + 7.5 * head, across, twist: head };
    });
  }

  private addHumeralPlate(ctx: SceneContext, side: Side): void {
    this.addContouredPlate(ctx, { bone: `humerus_${side}`, prefix: "humeral_plate", side, points: 6, screws: [4, 5, 6], ends: [3, 7], radius: 1.75, name: "humeral-plate" }, (q, p) => ({
      half: 8.5 - 2.5 * THREE.MathUtils.smoothstep(q.distanceTo(p[0]), 24, 44),
    }));
  }

  private addLateralTibialPlate(ctx: SceneContext, side: Side): void {
    const [a, b] = [`raft_screw1_${side}`, `raft_screw4_${side}`];
    if (!ctx.atlas.landmarks.has(b)) return;
    const level = v3(ctx.local(b)).sub(v3(ctx.local(a))).normalize();
    // 骨幹の外側の面は、前ほど外へ出る (約 15°)
    const out = v3(ctx.local(a)).sub(v3(ctx.local(`raft_screw1_tip_${side}`))).normalize();
    const sloped = level.clone().addScaledVector(out, 0.27).normalize();
    this.addContouredPlate(ctx, { bone: `tibia_${side}`, prefix: "lateral_plate", side, points: 7, screws: [5, 6, 7], ends: [5, 8], radius: 1.75, name: "lateral-tibial-plate", lift: 1 }, (q, p) => {
      const head = 1 - THREE.MathUtils.smoothstep(q.distanceTo(p[0]), 7, 24);
      return { half: 6.5 + 7 * head, across: level.clone().lerp(sloped, THREE.MathUtils.smoothstep(q.distanceTo(p[0]), 22, 52)), twist: 1 };
    });
  }

  /** 骨の面に沿うプレート (`<prefix>1`… の点を通る帯) と、`<prefix>N_tip` へ向かうスクリュー。shape: 位置ごとの幅の半分と、幅の向きのねじれ */
  private addContouredPlate(
    ctx: SceneContext,
    o: { bone: string; prefix: string; side?: Side; points: number; screws: number[]; ends: [number, number]; radius: number; name: string; /** 点ごとの面の向き (spots で点を渡すとき) */ normals?: Vec3[]; /** 骨の面から浮かせる量 (mm) */ lift?: number; /** 骨切りで動いたあとの骨の形に沿わせる (切る前の形のままにしない) */ posed?: boolean; /** ランドマークの代わりに使う点 (変形したあとの骨の座標) */ spots?: Record<string, Vec3> },
    shape: (q: THREE.Vector3, points: THREE.Vector3[]) => { half: number; across?: THREE.Vector3; twist?: number },
  ): void {
    const suffix = o.side ? `_${o.side}` : "";
    const id = (i: number, tip = "") => `${o.prefix}${i}${tip}${suffix}`;
    const all = [...Array.from({ length: o.points }, (_, i) => id(i + 1)), ...o.screws.map((i) => id(i, "_tip"))];
    if (!o.spots && !all.every((x) => ctx.atlas.landmarks.has(x))) return;
    const local = (x: string): Vec3 => o.spots?.[x] ?? ctx.local(x);
    // 点ごとに属する骨片のいまの位置へ動かしてから、プレートを付ける骨片の座標に戻す
    const at = (x: string): THREE.Vector3 => {
      const q = v3(local(x));
      if (!o.posed) return q;
      const [seg, base] = [ctx.segmentFor(o.bone, local(x)), ctx.segmentFor(o.bone, local(id(o.screws[0])))];
      for (const g of [seg, base]) g.updateWorldMatrix(true, false);
      return base.worldToLocal(seg.localToWorld(q));
    };
    const p = all.slice(0, o.points).map(at);
    const n = p.length - 1;
    const out = p[o.screws[0] - 1].clone().sub(at(id(o.screws[0], "_tip"))).normalize();
    // 骨の面の向きがランドマークにあれば (meta の nx・ny・nz)、プレートをその向きに合わせてねじる
    const normals = p.map((_, i) => {
      if (o.normals) return v3(o.normals[i]).normalize();
      const m = o.spots ? undefined : ctx.atlas.landmark(id(i + 1)).meta;
      return m?.nx === undefined ? out.clone() : new THREE.Vector3(m.nx, m.ny, m.nz).normalize();
    });
    p.forEach((q, i) => q.addScaledVector(normals[i], o.lift ?? 0));
    const facing = (q: THREE.Vector3) => p.reduce((sum, r, i) => sum.addScaledVector(normals[i], 1 / (q.distanceToSquared(r) + 1)), new THREE.Vector3()).normalize();
    const beyond = (a: THREE.Vector3, b: THREE.Vector3, d: number) => a.clone().add(a.clone().sub(b).setLength(d));
    const line = new THREE.CatmullRomCurve3([beyond(p[0], p[1], o.ends[0]), ...p, beyond(p[n], p[n - 1], o.ends[1])]).getSpacedPoints(56);
    const g = new THREE.Group();
    g.name = o.name + suffix.replace("_", "-");
    g.userData.axis = out.clone();
    const turn = (q: THREE.Vector3, wide: THREE.Vector3) => {
      const { across, twist = 0 } = shape(q, p);
      return across ? wide.lerp(across.clone().multiplyScalar(Math.sign(across.dot(wide))), twist).normalize() : wide;
    };
    g.add(new THREE.Mesh(ribbon(line, facing, (q) => shape(q, p).half, turn), this.materials.plate));
    for (const i of o.screws) {
      const [h, up] = [p[i - 1], normals[i - 1]];
      g.add(cylinderBetween(h.clone().addScaledVector(up, 1.5), at(id(i, "_tip")), o.radius, this.materials.ti));
      g.add(cylinderBetween(h.clone().addScaledVector(up, 1.5), h.clone().addScaledVector(up, 2.8), o.radius * 1.7, this.materials.ti));
    }
    this.attach(ctx, o.bone, local(id(o.screws[0])), g);
  }

  /** 肘頭の先を包み、尺骨の後ろの面に沿うプレート。スクリューの長さと向きは推定 */
  private addOlecranonPlate(ctx: SceneContext, side: Side): void {
    const f = limbAxes(ctx.atlas, `elbow_${side}`);
    if (!f) return;
    const spots: Record<string, Vec3> = {};
    OLECRANON_PLATE.points.forEach((p, i) => (spots[`olecranon_plate${i + 1}_${side}`] = fromLocal(f, p)));
    for (const [i, tip] of OLECRANON_PLATE.screws) spots[`olecranon_plate${i}_tip_${side}`] = fromLocal(f, tip);
    const turn = (n: Vec3) => v3(f.left).multiplyScalar(n[0]).addScaledVector(v3(f.up), n[1]).addScaledVector(v3(f.ant), n[2]).normalize().toArray() as Vec3;
    this.addContouredPlate(ctx, { bone: `ulna_${side}`, prefix: "olecranon_plate", side, points: OLECRANON_PLATE.points.length, screws: OLECRANON_PLATE.screws.map(([i]) => i), ends: [1, 6], radius: 1.4, name: "olecranon-plate", spots, normals: OLECRANON_PLATE.normals.map(turn) }, (q, p) => ({ half: 6.2 - 1.9 * THREE.MathUtils.smoothstep(q.distanceTo(p[0]), 16, 34), across: v3(f.left), twist: 1 }));
  }

  /** 膝関節固定術の長い髄内釘。大腿骨の髄腔から、脛骨の髄腔のいまの位置までを 1 本で通す */
  private addKneeFusionNail(ctx: SceneContext, side: Side): void {
    const ids = ["femoral_nail_top", "femoral_nail_bend", ...[1, 2, 3, 4].map((i) => `femoral_canal${i}`), "tibial_nail2", "tibial_nail3", "tibial_nail4"].map((x) => `${x}_${side}`);
    if (!ids.every((x) => ctx.atlas.landmarks.has(x))) return;
    const base = ctx.segmentFor(`femur_${side}`, ctx.local(ids[4]));
    base.updateWorldMatrix(true, false);
    const pts = ids.map((x) => {
      const p = v3(ctx.local(x));
      if (!x.startsWith("tibial")) return p;
      const seg = ctx.segmentFor(`tibia_${side}`, ctx.local(x));
      seg.updateWorldMatrix(true, false);
      return base.worldToLocal(seg.localToWorld(p));
    });
    const line = new THREE.CatmullRomCurve3(pts, false, "centripetal").getSpacedPoints(80);
    const g = new THREE.Group();
    g.name = `knee-fusion-nail-${side}`;
    g.userData.axis = pts[0].clone().sub(pts[8]).normalize();
    g.add(new THREE.Mesh(buildTube(line, line.map(() => 5.5), 24, 1), this.materials.rod));
    // 上下 2 本ずつの横止めスクリュー
    const f = limbAxes(ctx.atlas, `femur_${side}`);
    if (f) for (const i of [16, 19, 74, 78]) {
      const across = v3(f.left);
      const span = i < 40 ? 19 : 15;
      g.add(cylinderBetween(line[i].clone().addScaledVector(across, span), line[i].clone().addScaledVector(across, -span), 2.3, this.materials.ti, 2.3));
    }
    this.attach(ctx, `femur_${side}`, ctx.local(ids[4]), g);
  }

  /** レンプリサージュ: くぼみの底に打つ 2 本のアンカーと、棘下筋腱の外で結ぶ糸 (位置と大きさは推定) */
  private addRemplissage(ctx: SceneContext, side: Side, sutures: boolean): void {
    const f = limbAxes(ctx.atlas, `humerus_${side}`);
    if (!f) return;
    const at = (r: number, along: number) => v3(fromLocal(f, [0, 1, 2].map((i) => HILL_SACHS.dir[i] * r + HILL_SACHS.along[i] * along) as Vec3));
    const g = new THREE.Group();
    g.name = `remplissage-${sutures ? "sutures" : "anchors"}-${side}`;
    g.userData.axis = at(1, 0).sub(at(0, 0));
    const spots = [-5.5, 5.5];
    if (!sutures) for (const s of spots) this.addThreadedAnchor(g, at(HILL_SACHS.floor + 0.6, s), at(HILL_SACHS.floor - 9, s));
    else {
      const top = HILL_SACHS.floor + 6.2;
      const pts = [at(HILL_SACHS.floor, spots[0]), at(top - 1, spots[0]), at(top, spots[0] + 1.5), at(top, spots[1] - 1.5), at(top - 1, spots[1]), at(HILL_SACHS.floor, spots[1])];
      g.add(new THREE.Mesh(buildTube(pts, pts.map(() => 0.7), 8, 6), this.materials.polyethylene));
    }
    this.attach(ctx, `humerus_${side}`, at(HILL_SACHS.floor - 3, 0).toArray() as Vec3, g);
  }

  /** プレートの穴から入る、頭の小さいロッキングスクリューの組 (`<prefix>N` から `<prefix>N_tip` へ)。 */
  private addPegs(ctx: SceneContext, bone: string, prefix: string, side: Side, count: number, radius: number, name: string, atTip = false): void {
    if (!ctx.atlas.landmarks.has(`${prefix}${count}_tip_${side}`)) return;
    const g = new THREE.Group();
    g.name = `${name}-${side}`;
    for (let i = 1; i <= count; i++) {
      const [h, tip] = [v3(ctx.local(`${prefix}${i}_${side}`)), v3(ctx.local(`${prefix}${i}_tip_${side}`))];
      const out = h.clone().sub(tip).normalize();
      g.userData.axis ??= out;
      g.add(cylinderBetween(h.clone().addScaledVector(out, 1.5), tip, radius, this.materials.ti));
      g.add(cylinderBetween(h.clone().addScaledVector(out, 1), h.clone().addScaledVector(out, 2.8), radius * 1.7, this.materials.ti));
    }
    this.attach(ctx, bone, ctx.local(`${prefix}1_${atTip ? "tip_" : ""}${side}`), g);
  }

  private ligamentLine(ctx: SceneContext, key: string, side: Side): THREE.Vector3[] {
    const out: THREE.Vector3[] = [];
    for (let i = 1; ctx.atlas.landmarks.has(`${key}${i}_${side}`); i++) out.push(v3(ctx.local(`${key}${i}_${side}`)));
    return out;
  }

  /** 上縁と下縁の線の間に張った薄い膜の靱帯。torn は断裂の両端 (長さの割合) で、2 つの断端に分かれる (切れる場所と厚さは推定)。inner・outer: 骨の面に沿う線から、膜の内と外の面までの距離 (mm) */
  private addSheetLigament(ctx: SceneContext, key: string, [from, to]: [string, string], side: Side, torn: [number, number] | null, [inner, outer] = [0.5, 2.1], out?: THREE.Vector3, /** 手術で切ったまっすぐな端 */ clean = false): void {
    const [upper, lower] = ["upper", "lower"].map((k) => this.ligamentLine(ctx, `${key}_${k}`, side));
    if (upper.length < 2 || upper.length !== lower.length) return;
    this.addBand(ctx, key, [from, to], side, torn, [upper, lower], [inner, outer], out, clean);
  }

  /** 2 本の縁の間に張る膜。torn: 切れて離れた範囲 (長さの割合)、keep: 幅の半分だけが切れたときに残る縁 */
  private addBand(ctx: SceneContext, key: string, [from, to]: [string, string], side: Side, torn: [number, number] | null, [upper, lower]: [THREE.Vector3[], THREE.Vector3[]], [inner, outer]: [number, number], out?: THREE.Vector3, clean = false, keep: "front" | "back" | null = null): void {
    const [a, b] = [upper, lower].map((l) => new THREE.CatmullRomCurve3(l, false, "centripetal"));
    const ragged = [0, 0.5, -0.3, 0.7, 0.1, 0.8, -0.2, 0.4, 0].map((r) => (clean ? 0 : r));
    const n = 24;
    const id = (bone: string) => ((VERTEBRAE as readonly string[]).includes(bone) ? bone : `${bone}_${side}`);
    /** 長さの t0〜t1 の部分。jag は端をぎざぎざにする量 */
    const band = (bone: string, t0: number, t1: number, jag: [number, number], [j0, j1] = [0, ragged.length - 1]) => {
      const rows = ragged.slice(j0, j1 + 1).map((r, i) => {
        const j = i + j0;
        const [from, to] = [t0 + jag[0] * r, t1 + jag[1] * r];
        return Array.from({ length: n + 1 }, (_, i) => {
          const t = from + ((to - from) * i) / n;
          return a.getPoint(t).lerp(b.getPoint(t), j / (ragged.length - 1));
        });
      });
      const mesh = new THREE.Mesh(sheet(rows, inner, outer, out), this.materials.membrane);
      mesh.name = `${key}-${bone}`;
      this.attach(ctx, bone, rows[rows.length >> 1][0].toArray(), mesh);
    };
    if (!torn) return band(id(from), 0, 1, [0, 0]);
    const last = ragged.length - 1;
    const halves: [number, number][] = [[0, last / 2], [last / 2, last]];
    if (keep) band(id(from), 0, 1, [0, 0], halves[keep === "front" ? 0 : 1]);
    const cut: [number, number] = keep ? halves[keep === "front" ? 1 : 0] : [0, last];
    band(id(from), 0, torn[0], [0, 0.06], cut);
    band(id(to), torn[1], 1, [0.06, 0], cut);
  }

  /** 第4・第5趾をまとめて巻くテープ (2 か所の帯) */
  private addBuddyTape(ctx: SceneContext, side: Side): void {
    const f = limbAxes(ctx.atlas, `ray5_${side}`);
    if (!f) return;
    const g = new THREE.Group();
    g.name = `buddy-tape-${side}`;
    for (const { a, hull } of BUDDY_TAPE) {
      const c = [0, 1].map((i) => hull.reduce((s, p) => s + p[i], 0) / hull.length);
      // 骨から 1.2〜2 mm 離して巻く
      const ring = (d: number) => new THREE.CatmullRomCurve3(hull.map(([l, u]) => { const w = new THREE.Vector3(l - c[0], u - c[1], 0); return new THREE.Vector3(l, u, 0).addScaledVector(w.normalize(), d); }), true, "centripetal").getPoints(72);
      const [lo, hi] = [ring(1.2), ring(2)];
      const at = (p: THREE.Vector3, x: number) => fromLocal(f, [p.x, p.y, x]);
      const pos: number[] = [];
      const quad = (p: Vec3, q: Vec3, r: Vec3, s: Vec3) => pos.push(...p, ...q, ...r, ...q, ...s, ...r);
      for (let i = 0; i < 72; i++) {
        quad(at(hi[i], a[0]), at(hi[i + 1], a[0]), at(hi[i], a[1]), at(hi[i + 1], a[1]));
        quad(at(lo[i + 1], a[0]), at(lo[i], a[0]), at(lo[i + 1], a[1]), at(lo[i], a[1]));
        quad(at(hi[i], a[1]), at(hi[i + 1], a[1]), at(lo[i], a[1]), at(lo[i + 1], a[1]));
        quad(at(lo[i], a[0]), at(lo[i + 1], a[0]), at(hi[i], a[0]), at(hi[i + 1], a[0]));
      }
      const geom = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      g.add(new THREE.Mesh(toCreasedNormals(geom, Math.PI / 4), this.materials.tape));
    }
    this.attach(ctx, `toe4_${side}`, fromLocal(f, [-14, 7, 82]), g);
  }

  /** 余った母指。同じ手の母指の骨を写して、縮めて傾けた形 */
  private addExtraThumb(ctx: SceneContext, side: Side, type: WasselType): void {
    const f = limbAxes(ctx.atlas, `thumbAxis_${side}`);
    if (!f) return;
    const g = new THREE.Group();
    g.name = `extra-thumb-${side}`;
    for (const placed of EXTRA_THUMB[type].parts) {
      const { bone } = THUMB_PARTS[placed.part];
      const geo = ctx.geometry?.(`${bone}_${side}`);
      if (!geo) return;
      const points: Local[] = [];
      for (let i = 0; i < geo.positions.length; i += 3) points.push(toLocal(f, [geo.positions[i], geo.positions[i + 1], geo.positions[i + 2]]));
      const index = thumbPartTriangles(placed.part, points, geo.index);
      const geom = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(points.flatMap((p) => fromLocal(f, extraThumbPoint(type, placed, p)) as number[]), 3)).setIndex(index);
      geom.computeVertexNormals();
      g.add(new THREE.Mesh(geom, this.materials.extraDigit));
    }
    this.attach(ctx, `metacarpal1_${side}`, fromLocal(f, [0, 20, -2]), g);
  }

  /** 母指の MP 関節の橈側側副靱帯を、骨膜と関節包の弁で作り直した帯 */
  private addThumbRadialFlap(ctx: SceneContext, side: Side): void {
    const f = limbAxes(ctx.atlas, `thumbAxis_${side}`);
    if (!f) return;
    const across = v3(fromLocal(f, [0, 0, 1])).sub(v3(f.origin));
    const mesh = new THREE.Mesh(bellyTube(RADIAL_FLAP.map(({ p, w }) => ({ p: v3(fromLocal(f, p)), w, h: 1.2 })), across, [2, 2]), this.materials.ligament);
    mesh.name = `thumb-radial-flap-${side}`;
    this.attach(ctx, `metacarpal1_${side}`, fromLocal(f, [0, 20, -2]), mesh);
  }

  /** 肩甲脊椎骨。片方の端は頸椎に付いたまま、もう片方は肩甲骨と一緒に動く */
  private addOmovertebralBone(ctx: SceneContext): void {
    const { spine, scapula, radii } = OMOVERTEBRAL;
    const base = ctx.segmentFor("C6", spine);
    const seg = ctx.segmentFor("scapula_L", scapula);
    for (const s of [base, seg]) s.updateWorldMatrix(true, false);
    const [a, b] = [v3(spine), base.worldToLocal(seg.localToWorld(v3(scapula)))];
    const at = (t: number, back: number) => a.clone().lerp(b, t).add(new THREE.Vector3(0, 0, -back));
    const mesh = new THREE.Mesh(buildTube([a, at(0.35, 4), at(0.7, 4), b], radii, 18), this.materials.omovertebral);
    mesh.name = "omovertebral-bone-L";
    this.attach(ctx, "C6", spine, mesh);
  }

  /** 左の僧帽筋。背骨の側は動かさず、鎖骨と肩甲骨に付く端は、いまの骨の位置へ結ぶ */
  private addWholeTrapezius(ctx: SceneContext, palsy: boolean, lowered = 0): void {
    const base = ctx.segmentFor("T1", TRAPEZIUS[0].from);
    base.updateWorldMatrix(true, false);
    const lines = TRAPEZIUS.map((x) => {
      const seg = ctx.segmentFor(`${x.on}_L`, x.to);
      seg.updateWorldMatrix(true, false);
      const to = base.worldToLocal(seg.localToWorld(v3(x.to)));
      // 途中の点は、端の動きの半分だけ付いて動く
      const mid = v3(x.mid).addScaledVector(to.clone().sub(v3(x.to)), 0.5);
      const from = v3(x.from);
      if (lowered) {
        const d = v3(originShift(x.from[1], lowered));
        from.add(d);
        mid.addScaledVector(d, 0.5);
      }
      return new THREE.CatmullRomCurve3([from, mid, to], false, "centripetal").getPoints(16);
    });
    const rows = Array.from({ length: 17 }, (_, j) => new THREE.CatmullRomCurve3(lines.map((l) => l[j]), false, "centripetal").getPoints(50));
    const mesh = new THREE.Mesh(sheet(rows, 0, palsy ? 1.2 : 3, new THREE.Vector3(0, 0, -1)), palsy ? this.materials.wastedMuscle : this.materials.sheerMuscle);
    mesh.name = "trapezius-L";
    this.attach(ctx, "T1", TRAPEZIUS[0].from, mesh);
  }

  /** 手首と指を起こす筋・橈骨神経と、麻痺したときに移す 3 本の筋。手首と指の動きは骨と同じ関数で当てる */
  /** 前腕の深い屈筋と腱。腱は、いまの骨の向きから測った手首と指の角度に合わせて曲げる */
  private addVolkmann(ctx: SceneContext, side: Side, state?: "infarcted" | "detached" | "slid"): void {
    const f = limbAxes(ctx.atlas, `elbow_${side}`);
    if (!f) return;
    const at = (p: Local) => v3(fromLocal(f, p));
    const g = new THREE.Group();
    g.name = `volkmann-${side}`;
    const base = ctx.segmentFor(`radius_${side}`, fromLocal(f, [40, -120, 25]));
    base.updateWorldMatrix(true, false);
    const bent = (bone: string, p: Local) => {
      const seg = ctx.segmentFor(`${bone}_${side}`, fromLocal(f, p));
      seg.updateWorldMatrix(true, false);
      const now = (q: Local) => toLocal(f, base.worldToLocal(seg.localToWorld(at(q))).toArray());
      const [a, b] = [now([0, 0, 0]), now([0, 1, 0])];
      return THREE.MathUtils.radToDeg(Math.atan2(a[2] - b[2], b[1] - a[1]));
    };
    const wrist = bent("metacarpal3", MP[3]);
    const [proximal, middle, tip] = [[60.5, -335, 86], [66, -365, 107], [68.4, -381, 126]].map((p) => bent("finger3", p as Local));
    const posture: Posture = { wrist, mp: proximal - wrist, pip: middle - proximal, dip: tip - middle };
    const add = (name: string, q: Pulled[], material: THREE.Material, end: [number, number], grow = 1) => {
      const dir = at([0.9, 0.42, 0]).sub(at([0, 0, 0])).normalize();
      const mesh = new THREE.Mesh(bellyTube(q.map((x): BellyPoint => ({ p: at(carried(posture, x.on, x.at)), w: x.w, h: x.h })), dir, end, grow), material);
      mesh.name = `${name}-${side}`;
      g.add(mesh);
    };
    const muscle = state ? this.materials.paralysed : this.materials.muscle;
    for (const [name, belly] of [["profundus-belly", PROFUNDUS], ["pollicis-belly", POLLICIS]] as const)
      add(name, slidMuscle(belly, state === "slid" ? FLEXOR_SLIDE : 0, state === "detached" ? 6 : state === "slid" ? 2 : 0), muscle, [6, 20]);
    for (const [i, slip] of PROFUNDUS_SLIPS.entries()) add(`profundus-slip${i + 2}`, slip, this.materials.paleTendon, [1, 1]);
    add("pollicis-tendon", POLLICIS_TENDON, this.materials.paleTendon, [1, 1]);
    this.attach(ctx, `radius_${side}`, fromLocal(f, [40, -120, 25]), g);
  }

  private addRadialPalsy(ctx: SceneContext, side: Side, palsy: boolean, transfers: number): void {
    const f = limbAxes(ctx.atlas, `elbow_${side}`);
    if (!f) return;
    const at = (p: Local) => v3(fromLocal(f, p));
    const g = new THREE.Group();
    g.name = `radial-palsy-${side}`;
    // 動きの途中でも手に付いてくるよう、手首と指の角度は、いまの骨の向きから測る
    const base = ctx.segmentFor(`radius_${side}`, fromLocal(f, [40, -120, 25]));
    base.updateWorldMatrix(true, false);
    const bent = (bone: string) => {
      const origin = ctx.atlas.landmark(bone === "finger3" ? `finger3_mp_${side}` : `metacarpal3_head_${side}`).position;
      const seg = ctx.segmentFor(`${bone}_${side}`, origin);
      seg.updateWorldMatrix(true, false);
      const now = (p: Local) => toLocal(f, base.worldToLocal(seg.localToWorld(at(p))).toArray());
      const [a, b] = [now([0, 0, 0]), now([0, 1, 0])];
      return THREE.MathUtils.radToDeg(Math.atan2(a[2] - b[2], b[1] - a[1]));
    };
    const wrist = bent("metacarpal3");
    const posture: Posture = { wrist, mp: bent("finger3") - wrist };
    const add = (name: string, q: { at: Local; w: number; h: number; on?: Carrier }[], across: Local, material: THREE.Material, end: [number, number], grow = 1) => {
      const dir = at(across).sub(at([0, 0, 0])).normalize();
      const mesh = new THREE.Mesh(bellyTube(q.map((x): BellyPoint => ({ p: at(carried(posture, x.on ?? "forearm", x.at)), w: x.w, h: x.h })), dir, end, grow), material);
      mesh.name = `${name}-${side}`;
      g.add(mesh);
    };
    const muscle = palsy ? this.materials.paralysed : this.materials.muscle;
    const tendon = this.materials.paleTendon;
    const marks = (key: string, n: number, carrier: (i: number) => Carrier) =>
      Array.from({ length: n }, (_, i) => ctx.atlas.landmark(`${key}${i + 1}_${side}`)).map((l, i) => ({ at: toLocal(f, l.position), ...(l.meta as { w: number; h: number }), on: carrier(i) }));
    for (const [key, deg] of [["ecrl", 14], ["ecrb", 40], ["edc", 78]] as const) {
      const a = THREE.MathUtils.degToRad(deg);
      const across: Local = [Math.sin(a), 0, Math.cos(a)];
      const q = marks(key, 10, (i) => (i < 9 ? "forearm" : "hand"));
      if (key === "edc") q.pop();
      else {
        const [x, y] = [q[8], q[9]];
        q.splice(9, 0, { at: [x.at[0] * 0.6 + y.at[0] * 0.4, x.at[1] * 0.6 + y.at[1] * 0.4, x.at[2] * 0.6 + y.at[2] * 0.4 - 1.5], w: 2.5, h: 1, on: "wrist" });
      }
      add(`${key}-belly`, q.slice(0, 7), across, muscle, [6, 34]);
      add(`${key}-tendon`, q.slice(5), across, tendon, [30, 2], 0.97);
    }
    for (const [i, slip] of EXTENSOR_SLIPS.entries()) add(`edc-slip${i + 2}`, [{ at: toLocal(f, ctx.atlas.landmark(`edc9_${side}`).position), w: 1.6, h: 0.9 }, ...slip], [1, 0, 0], tendon, [1, 1]);
    const epl = marks("epl", 15, (i) => (i < 6 ? "forearm" : i < 7 ? "wrist" : "hand"));
    const rerouted = transfers > 2;
    add("epl-proximal", rerouted ? epl.slice(0, 5) : epl, [1, 0, 0], tendon, [1, 1]);
    if (rerouted) add("epl-distal", epl.slice(9), [1, 0, 0], tendon, [1, 1]);
    for (const part of ["trunk", "superficial", "interosseous"] as const) add(`radial-nerve-${part}`, RADIAL_FOREARM[part], [1, 0, 0], palsy ? this.materials.pressedNerve : this.materials.nerve, [1, 1]);
    for (const [i, key] of TRANSFER_ORDER.entries()) {
      const { donor, moved, belly } = TRANSFERS[key];
      const q = i < transfers ? moved : donor;
      add(`${key}-belly`, q.slice(0, belly), [0.9, 0.42, 0], this.materials.transfer, [8, 22]);
      add(`${key}-tendon`, q.slice(belly - 2), [0.9, 0.42, 0], this.materials.transferTendon, [26, 2], 0.95);
    }
    this.attach(ctx, `radius_${side}`, fromLocal(f, [40, -120, 25]), g);
  }

  /** 斜角筋と腕神経叢。頸椎と第1肋骨は動かさない場面でだけ使うので、T1 にまとめて付ける */
  private addThoracicOutlet(ctx: SceneContext, side: Side, state: OutletState, rib?: GruberType): void {
    const g = new THREE.Group();
    g.name = `thoracic-outlet-${side}`;
    const add = (name: string, points: OutletPoint[], material: THREE.Material, end: [number, number]) => {
      const mesh = new THREE.Mesh(bellyTube(points.map((x): BellyPoint => ({ p: v3(sideOf(side, x.p)), w: x.w, h: x.h })), new THREE.Vector3(side === "L" ? 1 : -1, 0, 0), end), material);
      mesh.name = `${name}-${side}`;
      g.add(mesh);
    };
    for (const n of brachialPlexus(state, rib)) add(`plexus-${n.name}`, n.points, n.pressed ? this.materials.pressedNerve : this.materials.nerve, [1, 1]);
    for (const m of ["anterior", "middle"] as const) add(`scalenus-${m}`, scalene(m, state), m === "anterior" ? this.materials.sheerMuscle : rib ? this.materials.veiledMuscle : this.materials.muscle, [3, 3]);
    if (rib) {
      const { bone, band } = cervicalRib(rib);
      add("cervical-rib", bone, this.materials.cervicalRib, [1.5, 1.5]);
      if (band.length) add("cervical-rib-band", band, this.materials.paleTendon, [1, 1]);
    }
    this.attach(ctx, "T1", sideOf(side, [20, 543, -15]), g);
  }

  /** 腓骨の前下の縁の、2 つの靱帯の付着部に打つアンカー */
  private addAnkleAnchors(ctx: SceneContext, side: Side): void {
    const g = new THREE.Group();
    g.name = `ankle-anchors-${side}`;
    for (const key of ["atfl", "cfl"]) {
      const [entry, tip] = [`${key}_anchor_${side}`, `${key}_anchor_tip_${side}`];
      if (!ctx.atlas.landmarks.has(entry)) return;
      const [p, end] = [v3(ctx.local(entry)), v3(ctx.local(tip))];
      g.add(cylinderBetween(p, end, 1.5, this.materials.ti));
      g.userData.axis = p.clone().sub(end).normalize();
    }
    this.attach(ctx, `fibula_${side}`, ctx.local(`atfl_anchor_${side}`), g);
  }

  /** アンカーの糸を靱帯の途中まで通して折り返し、付着部へ引き寄せる (掛け方は模式) */
  private addAnkleSutures(ctx: SceneContext, side: Side): void {
    const g = new THREE.Group();
    g.name = `ankle-sutures-${side}`;
    for (const key of ["atfl", "cfl"]) {
      const [upper, lower] = ["upper", "lower"].map((k) => this.ligamentLine(ctx, `${key}_${k}`, side));
      const anchor = `${key}_anchor_${side}`;
      if (!upper.length || !ctx.atlas.landmarks.has(anchor)) return;
      const [a, b] = [upper, lower].map((l) => new THREE.CatmullRomCurve3(l, false, "centripetal"));
      // 膜の外側の面に載せる
      const out = a.getTangent(0.3).cross(b.getPoint(0.3).sub(a.getPoint(0.3))).normalize();
      if (out.x * (side === "L" ? 1 : -1) < 0) out.negate();
      const on = (t: number, v: number) => a.getPoint(t).lerp(b.getPoint(t), v).addScaledVector(out, 2.3);
      const p = v3(ctx.local(anchor));
      const loop = [p, on(0.08, 0.35), on(0.3, 0.25), on(0.52, 0.3), on(0.58, 0.5), on(0.52, 0.7), on(0.3, 0.75), on(0.08, 0.65), p.clone()];
      g.add(new THREE.Mesh(buildTube(loop, loop.map(() => 0.45), 8, 8), this.materials.polyethylene));
    }
    this.attach(ctx, `fibula_${side}`, ctx.local(`atfl_anchor_${side}`), g);
  }

  /** 寛骨臼の縁に沿う座標。at(deg, r, h): 0° が上・90° が前、r は骨頭の中心からの距離 (0 で骨頭の面のすぐ外、1 で骨の縁)、h は縁から先へ延びる量 (mm) */
  private hipRim(ctx: SceneContext, side: Side) {
    if (!ctx.atlas.landmarks.has(`hip_labrum36_${side}`)) return null;
    const c = v3(ctx.local(`femoral_head_center_${side}`));
    const rim = new THREE.CatmullRomCurve3(Array.from({ length: 36 }, (_, i) => v3(ctx.local(`hip_labrum${i + 1}_${side}`))), true, "centripetal");
    const inner = 24.2;
    const at = (deg: number, r: number, h: number, out = 0): THREE.Vector3 => {
      const t = (((deg / 360) % 1) + 1) % 1;
      const p = rim.getPoint(t);
      const x = p.clone().sub(c);
      const R = x.length();
      x.normalize();
      const y = x.clone().cross(rim.getTangent(t)).multiplyScalar(side === "L" ? 1 : -1).normalize();
      return c.clone().addScaledVector(x, inner + (R - inner) * r + out).addScaledVector(y, h);
    };
    return { at };
  }

  /** 股関節の関節唇: 寛骨臼の縁を一周する、骨頭のほうへ薄くなるくさび形の膜。torn は前上方 (0°〜80°) が縁から外れて浮く */
  private addHipLabrum(ctx: SceneContext, side: Side, torn: boolean): void {
    const f = this.hipRim(ctx, side);
    if (!f) return;
    // [r, h, 外への厚み]
    const section = [[0, 3.2, 0], [0, 5, 0.2], [0.5, 4.8, 1], [1, 3.4, 1.8], [1, 1, 2.6], [1, -1.6, 1.6], [0.8, -1, -0.4], [0.4, 0.8, -0.4]];
    const [turns, m] = [160, section.length];
    const pos: number[] = [];
    const idx: number[] = [];
    for (let i = 0; i < turns; i++) {
      const deg = (i * 360) / turns;
      const d = deg > 180 ? deg - 360 : deg;
      const k = torn ? THREE.MathUtils.smoothstep(d, -12, 14) * (1 - THREE.MathUtils.smoothstep(d, 60, 84)) : 0;
      for (const [r, h, out] of section) pos.push(...f.at(deg, r, h + 5.5 * k, out + 1.2 * k).toArray());
      for (let j = 0; j < m; j++) {
        const [a, b, c, e] = [i * m + j, i * m + ((j + 1) % m), ((i + 1) % turns) * m + j, ((i + 1) % turns) * m + ((j + 1) % m)];
        if (side === "L") idx.push(a, c, b, b, c, e);
        else idx.push(a, b, c, b, e, c);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, this.materials.meniscus);
    mesh.name = `hip-labrum-${side}`;
    this.attach(ctx, `hip_${side}`, f.at(45, 1, 0).toArray(), mesh);
  }

  /** 寛骨臼の縁の 3 本のアンカーと、関節唇を回して結ぶ糸 (掛け方は模式) */
  private addHipLabrumAnchors(ctx: SceneContext, side: Side): void {
    const f = this.hipRim(ctx, side);
    if (!f) return;
    const g = new THREE.Group();
    g.name = `hip-labrum-anchors-${side}`;
    [8, 27, 46].forEach((deg, i) => {
      const [p, tip] = ["", "_tip"].map((x) => v3(ctx.local(`hip_labrum_anchor${i + 1}${x}_${side}`)));
      g.userData.axis ??= p.clone().sub(tip).normalize();
      // 頭が骨の面より沈むように打ち込む
      this.addThreadedAnchor(g, p.clone().lerp(tip, 0.25), tip);
      const loop = [p, f.at(deg, 1, 1, 3.6), f.at(deg, 1, 4.6, 3.2), f.at(deg, 0.5, 6.4, 1.8), f.at(deg, 0, 6.3, 0), f.at(deg, 0, 3.2, -0.9), f.at(deg, 0.4, 0.6, -1)];
      g.add(new THREE.Mesh(buildTube(loop, loop.map(() => 0.5), 8, 8), this.materials.polyethylene));
      const knot = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), this.materials.polyethylene);
      knot.position.copy(f.at(deg, 1, 0.6, 3.6));
      g.add(knot);
    });
    this.attach(ctx, `hip_${side}`, f.at(34, 1, 0).toArray(), g);
  }

  /** 外側上顆のアンカーと、外側尺側側副靱帯に掛けて引き寄せた糸 (掛け方は模式) */
  private addLuclAnchor(ctx: SceneContext, side: Side): void {
    const [upper, lower] = ["upper", "lower"].map((k) => this.ligamentLine(ctx, `elbow_lucl_${k}`, side));
    const [entry, tip] = [`elbow_lucl_anchor_${side}`, `elbow_lucl_anchor_tip_${side}`];
    if (!upper.length || !ctx.atlas.landmarks.has(tip)) return;
    const [a, b] = [upper, lower].map((l) => new THREE.CatmullRomCurve3(l, false, "centripetal"));
    const [p, end] = [entry, tip].map((x) => v3(ctx.local(x)));
    const g = new THREE.Group();
    g.name = `lucl-anchor-${side}`;
    g.userData.axis = p.clone().sub(end).normalize();
    this.addThreadedAnchor(g, p, end);
    const out = a.getTangent(0.2).cross(b.getPoint(0.2).sub(a.getPoint(0.2))).normalize();
    if (out.x * (side === "L" ? 1 : -1) < 0) out.negate();
    const on = (t: number, v: number) => a.getPoint(t).lerp(b.getPoint(t), v).addScaledVector(out, 2.4);
    const loop = [p, on(0.05, 0.4), on(0.2, 0.2), on(0.38, 0.25), on(0.42, 0.5), on(0.38, 0.75), on(0.2, 0.8), on(0.05, 0.6), p.clone()];
    g.add(new THREE.Mesh(buildTube(loop, loop.map(() => 0.45), 8, 8), this.materials.polyethylene));
    this.attach(ctx, `humerus_${side}`, ctx.local(entry), g);
  }

  /** 膝蓋骨の内側の縁に打つ 2 本のアンカー */
  private addMpflAnchors(ctx: SceneContext, side: Side): void {
    const at = [1, 2].map((i) => [this.ligamentLine(ctx, `mpfl_graft${i}_`, side).at(-1), `mpfl_anchor${i}_tip_${side}`] as const);
    const g = new THREE.Group();
    g.name = `mpfl-anchors-${side}`;
    for (const [p, tip] of at) {
      if (!p || !ctx.atlas.landmarks.has(tip)) return;
      const end = v3(ctx.local(tip));
      g.add(cylinderBetween(p, end, 1.5, this.materials.ti));
      g.userData.axis = p.clone().sub(end).normalize();
    }
    this.attach(ctx, `patella_${side}`, at[0][0]!.toArray(), g);
  }

  /** 移植腱: 大腿骨の孔に折り返しを入れてスクリューで留め、2 本の脚を膝蓋骨のアンカーへ渡す (太さは推定) */
  private addMpflGraft(ctx: SceneContext, side: Side): void {
    const legs = [1, 2].map((i) => this.ligamentLine(ctx, `mpfl_graft${i}_`, side));
    const tip = `mpfl_tunnel_tip_${side}`;
    if (legs.some((l) => !l.length) || !ctx.atlas.landmarks.has(tip)) return;
    const [p, end] = [legs[0][0], v3(ctx.local(tip))];
    const dir = end.clone().sub(p).normalize();
    const g = new THREE.Group();
    g.name = `mpfl-graft-${side}`;
    for (const l of legs) g.add(new THREE.Mesh(buildTube(l, l.map(() => 1.8), 12, 6), this.materials.ligament));
    const bend = new THREE.Mesh(new THREE.SphereGeometry(2.6, 20, 14), this.materials.ligament);
    bend.position.copy(p);
    g.add(bend, cylinderBetween(p, end, 3.5, this.materials.tube));
    const beside = new THREE.Vector3(0, 1, 0).addScaledVector(dir, -dir.y).normalize().multiplyScalar(1.5);
    const inside = (x: number, s: number) => p.clone().addScaledVector(dir, x).addScaledVector(beside, s);
    g.add(cylinderBetween(inside(0, -1), inside(24, -1), 1.9, this.materials.ligament), cylinderBetween(inside(1, 1), inside(21, 1), 1.9, this.materials.peek, 1.6));
    this.attach(ctx, `femur_${side}`, p.toArray(), g);
  }

  /** 示指の伸筋腱 (基節骨の背側から末節骨の背側まで) */
  private addTerminalExtensor(ctx: SceneContext, side: Side): void {
    const q = this.bellyPath(ctx, "terminal_extensor", 8, side);
    if (!q.length) return;
    const mesh = new THREE.Mesh(bellyTube(q, new THREE.Vector3(1, 0, 0), [1, 2]), this.materials.tendon);
    mesh.name = `terminal-extensor-${side}`;
    this.attach(ctx, `finger2_${side}`, q[4].p.toArray(), mesh);
  }

  /**
   * 槌指の Doyle 分類の、終止伸筋腱と指の背側の皮膚の帯。点ごとに属する骨に付いて動く。
   * I: 皮膚の下で腱が切れる、II: 皮膚と腱が切れる、III: 皮膚と腱が欠ける、IV: 腱は骨片に付いたまま。皮膚の位置と厚さ、切れた所の幅は推定
   */
  private addDoyleExtensor(ctx: SceneContext, side: Side, type: NonNullable<JointLigamentSpec["doyle"]>): void {
    const axes = limbAxes(ctx.atlas, `finger2Dip_${side}`);
    const q = this.bellyPath(ctx, "terminal_extensor", 8, side);
    if (!axes || !q.length) return;
    const bone = `finger2_${side}`;
    const at = (l: number, u: number, a: number): THREE.Vector3 => v3(axes.origin).addScaledVector(v3(axes.left), l).addScaledVector(v3(axes.up), u).addScaledVector(v3(axes.ant), a);
    const own = q[4].p;
    const base = ctx.segmentFor(bone, own.toArray());
    base.updateWorldMatrix(true, false);
    /** by が属する骨片と一緒に動いた p */
    const carry = (p: THREE.Vector3, by: THREE.Vector3): THREE.Vector3 => {
      const seg = ctx.segmentFor(bone, by.toArray());
      seg.updateWorldMatrix(true, false);
      return base.worldToLocal(seg.localToWorld(p.clone()));
    };
    const g = new THREE.Group();
    g.name = `doyle-extensor-${side}`;
    const tube = (points: BellyPoint[], material: THREE.Material, end: [number, number]) => g.add(new THREE.Mesh(bellyTube(points, v3(axes.left), end), material));
    const [last, middle] = [q[7], q[5]];
    const insertion = { ...last, p: carry(last.p, last.p) };
    if (type === "III") tube([...q.slice(0, 5), { ...middle, p: q[4].p.clone().lerp(middle.p, 0.4) }], this.materials.tendon, [1, 1]);
    else if (type === "I" || type === "II") {
      tube(q.slice(0, 6), this.materials.tendon, [1, 1]);
      tube([{ ...last, p: carry(at(0.2, -0.4, -3.4), last.p) }, insertion], this.materials.tendon, [1, 2]);
    } else tube([...q.slice(0, 7), insertion], this.materials.tendon, [1, 2]);
    // 皮膚: 関節より近位は中節骨と、遠位は末節骨と動く。関節の上は 2 つの間
    const [near, far] = [at(0, 6, 0), at(0, -9, 0)];
    const skin = (l: number, u: number, a: number, w = 3.8): BellyPoint => {
      const p = at(l, u, a);
      const t = THREE.MathUtils.clamp((2 - u) / 4, 0, 1);
      return { p: carry(p, near).lerp(carry(p, far), t), w, h: 0.55 };
    };
    const [proximal, distal] = [[skin(-3.1, 23, -6), skin(-2.3, 17, -6.2), skin(-1.4, 11, -6.3)], [skin(0.4, -6, -5), skin(0.5, -10, -4.4), skin(0.6, -14, -4)]];
    // 骨片が浮く型では、その上の皮膚も盛り上がる
    const bulge = type === "IVB" || type === "IVC" ? 1.3 : 0;
    const open = type === "II" ? [2.6, -1.2] : type === "III" ? [8.5, -4.4] : null;
    if (open) {
      tube([...proximal, skin(-1, open[0], -6.2)], this.materials.floatingSkin, [1, 1]);
      tube([skin(0.3, open[1], -5.6), ...distal], this.materials.floatingSkin, [1, 1]);
    } else tube([...proximal, skin(-0.7, 5, -6.2 - bulge), skin(-0.1, 0, -6 - bulge), ...distal], this.materials.floatingSkin, [1, 1]);
    this.attach(ctx, bone, own.toArray(), g);
  }

  /**
   * 示指の指背腱膜 (中央索と 2 本の側索 (青))。指が曲がっても、点ごとに属する骨に付いて動く。
   * torn: 中央索が付け根で切れ、側索が PIP 関節の軸より掌側へ落ちる (ボタン穴変形)。swollen: 側索が背側へずれて真ん中へ寄る (スワンネック変形)。ずれる量は推定
   */
  private addExtensorHood(ctx: SceneContext, side: Side, torn: boolean, dorsal: boolean): void {
    const axes = limbAxes(ctx.atlas, `finger2Pip_${side}`);
    const paths = (["central_slip", "lateral_band_radial", "lateral_band_ulnar"] as const).map((k) => this.bellyPath(ctx, k, 7, side));
    if (!axes || paths.some((q) => !q.length)) return;
    const base = ctx.segmentFor(`metacarpal2_${side}`, paths[0][0].p.toArray());
    base.updateWorldMatrix(true, false);
    const [rad, vol] = [v3(axes.left), v3(axes.ant)];
    const moved = (q: BellyPoint[], key: string): BellyPoint[] => q.map((x, i) => {
      const p = x.p.clone();
      const band = key !== "central_slip";
      const w = band && (i === 2 || i === 3) ? 1 : band && (i === 1 || i === 4) ? 0.45 : 0;
      const out = key === "lateral_band_radial" ? 1 : -1;
      if (w && torn) p.addScaledVector(vol, 5 * w).addScaledVector(rad, out * 0.9 * w);
      if (w && dorsal) p.addScaledVector(vol, -2.6 * w).addScaledVector(rad, -out * 2.6 * w);
      const bone = ctx.atlas.landmark(`${key}${i + 1}_${side}`).bone;
      const seg = ctx.segmentFor(bone, x.p.toArray());
      seg.updateWorldMatrix(true, false);
      return { ...x, p: base.worldToLocal(seg.localToWorld(p)) };
    });
    const [central, radial, ulnar] = ["central_slip", "lateral_band_radial", "lateral_band_ulnar"].map((k, i) => moved(paths[i], k));
    const g = new THREE.Group();
    g.name = `extensor-hood-${side}`;
    const tube = (q: BellyPoint[], material: THREE.Material) => g.add(new THREE.Mesh(bellyTube(q, rad, [1, 1]), material));
    if (torn) {
      tube(central.slice(0, 5), this.materials.tendon);
      const [a, b] = [central[5], central[6]];
      tube([{ ...b, p: b.p.clone().lerp(a.p, 0.3) }, b], this.materials.tendon);
    } else tube(central, this.materials.tendon);
    for (const q of [radial, ulnar]) tube(q, this.materials.meniscus);
    this.attach(ctx, `metacarpal2_${side}`, paths[0][0].p.toArray(), g);
  }

  /** 脛骨の欠損のまわりの膜。骨の太さを頂点から測り、少し外を包む (膜の厚さとすき間は推定) */
  private addInducedMembrane(ctx: SceneContext, side: Side): void {
    const bone = `tibia_${side}`;
    const f = limbAxes(ctx.atlas, bone);
    const g = ctx.geometry?.(bone);
    if (!f || !g) return;
    const { top, bottom } = BONE_DEFECT;
    const span = (u: number): [number, number, number, number] => {
      const r: [number, number, number, number] = [Infinity, -Infinity, Infinity, -Infinity];
      for (let i = 0; i < g.positions.length; i += 3) {
        const p = toLocal(f, [g.positions[i], g.positions[i + 1], g.positions[i + 2]]);
        if (Math.abs(p[1] - u) < 25) [r[0], r[1], r[2], r[3]] = [Math.min(r[0], p[0]), Math.max(r[1], p[0]), Math.min(r[2], p[2]), Math.max(r[3], p[2])];
      }
      return r;
    };
    // 頂点がまばらなので、上と下の端で広めに測り、間はならす
    const ends = [span(top), span(bottom)];
    const rows = Array.from({ length: 9 }, (_, i) => {
      const u = top + 7 - (i / 8) * (top - bottom + 14);
      const [l0, l1, a0, a1] = ends[0].map((v, k) => v + ((ends[1][k] - v) * i) / 8);
      const wide = 3 + 1.2 * Math.sin((i / 8) * Math.PI);
      return Array.from({ length: 32 }, (_, k) => {
        const t = (k / 32) * 2 * Math.PI;
        return v3(fromLocal(f, [(l0 + l1) / 2 + Math.cos(t) * ((l1 - l0) / 2 + wide), u, (a0 + a1) / 2 + Math.sin(t) * ((a1 - a0) / 2 + wide)]));
      });
    });
    const mesh = new THREE.Mesh(loft(rows), this.materials.inducedMembrane);
    mesh.name = `induced-membrane-${side}`;
    mesh.renderOrder = 2;
    this.attach(ctx, bone, fromLocal(f, [0, top + 20, 0]), mesh);
  }

  /** スワンネック変形の腱固定で、腱の束を留める所。基節骨の掌側の橈側 (推定) */
  private slingEnd(ctx: SceneContext, side: Side): THREE.Vector3 | null {
    const f = limbAxes(ctx.atlas, `finger2Pip_${side}`);
    return f && v3(fromLocal(f, SLING_END));
  }

  private addSlingAnchor(ctx: SceneContext, side: Side): void {
    const end = this.slingEnd(ctx, side);
    const f = limbAxes(ctx.atlas, `finger2Pip_${side}`);
    if (!end || !f) return;
    const inward = v3(f.ant).multiplyScalar(-0.93).addScaledVector(v3(f.up), 0.36).normalize();
    const g = new THREE.Group();
    g.name = `sling-anchor-${side}`;
    g.userData.axis = inward.clone().negate();
    g.add(cylinderBetween(end.clone().addScaledVector(inward, 1.2), end.clone().addScaledVector(inward, 6.5), 0.9, this.materials.ti));
    this.attach(ctx, `finger2_${side}`, end.toArray(), g);
  }

  /** 浅指屈筋腱の橈側の束。点ごとに載っている骨と一緒に動かす。切った端の位置は推定 */
  private addSuperficialisSling(ctx: SceneContext, side: Side, state: "whole" | "released" | "moved"): void {
    const slip = this.bellyPath(ctx, "fds_radial", 7, side);
    const trunk = this.bellyPath(ctx, "fds", 7, side);
    const end = this.slingEnd(ctx, side);
    if (!slip.length || !trunk.length || !end) return;
    const rest = state === "moved" ? [{ ...slip[3], p: end }, ...slip.slice(4)] : state === "released" ? slip.slice(2) : [...trunk.slice(3, 6), ...slip.slice(1)];
    const base = ctx.segmentFor(`metacarpal2_${side}`, trunk[3].p.toArray());
    base.updateWorldMatrix(true, false);
    const path = rest.map((x) => {
      const seg = ctx.segmentFor(`finger2_${side}`, x.p.toArray());
      seg.updateWorldMatrix(true, false);
      return { ...x, p: trunk.slice(3, 5).some((t) => t === x) ? x.p.clone() : base.worldToLocal(seg.localToWorld(x.p.clone())) };
    });
    const mesh = new THREE.Mesh(bellyTube(path, new THREE.Vector3(1, 0, 0), [1, 1]), this.materials.slingTendon);
    mesh.name = `superficialis-sling-${side}`;
    this.attach(ctx, `metacarpal2_${side}`, trunk[3].p.toArray(), mesh);
  }

  /** 中央索の修復。すべて中節骨と一緒に動く。位置と太さは推定 (鋼線は 1.2 mm) */
  private addCentralSlipRepair(ctx: SceneContext, side: Side, kind: "centralSlipAnchor" | "centralSlipSuture" | "pipWire"): void {
    const f = limbAxes(ctx.atlas, `finger2Pip_${side}`);
    if (!f) return;
    const at = (p: Vec3) => v3(fromLocal(f, p));
    const g = new THREE.Group();
    g.name = `${kind.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}-${side}`;
    const slip = [6, 7].map((i) => v3(ctx.local(`central_slip${i}_${side}`)));
    const entry = slip[1];
    if (kind === "pipWire") {
      const [a, b] = PIP_WIRE.map(at);
      g.userData.axis = a.clone().sub(b).normalize();
      g.add(cylinderBetween(a, b, 0.6, this.materials.ti));
    } else if (kind === "centralSlipAnchor") {
      const inward = at([0, -0.35, 1]).sub(at([0, 0, 0])).normalize();
      g.userData.axis = inward.clone().negate();
      g.add(cylinderBetween(entry.clone().addScaledVector(inward, 2.4), entry.clone().addScaledVector(inward, 7.4), 0.9, this.materials.ti));
    } else {
      const [across, up, back] = ([[1, 0, 0], [0, 1, 0], [0, 0, -1]] as Vec3[]).map((d) => at(d).sub(at([0, 0, 0])));
      const on = (x: number, y: number) => entry.clone().addScaledVector(across, x).addScaledVector(up, y).addScaledVector(back, 2.2 + 0.1 * y);
      const loop = [on(0, 0), on(-1.6, 1), on(-1.8, 3.4), on(0, 4.6), on(1.8, 3.4), on(1.6, 1), on(0, 0)];
      g.add(new THREE.Mesh(buildTube(loop, loop.map(() => 0.38), 8, 8), this.materials.polyethylene));
    }
    this.attach(ctx, `finger2_${side}`, fromLocal(f, [0, -12, 0]), g);
  }

  /** 示指の骨に入れる鋼線。先が入る骨と一緒に動く */
  private addFingerWire(ctx: SceneContext, side: Side, key: string, radius: number): void {
    if (!ctx.atlas.landmarks.has(`${key}_tip_${side}`)) return;
    const [a, b] = ["", "_tip"].map((x) => v3(ctx.local(`${key}${x}_${side}`)));
    const g = new THREE.Group();
    g.name = `${key.replace("_", "-")}-wire-${side}`;
    g.userData.axis = a.clone().sub(b).normalize();
    g.add(cylinderBetween(a, b, radius, this.materials.ti));
    this.attach(ctx, ctx.atlas.landmark(`${key}_tip_${side}`).bone, b.toArray(), g);
  }

  /** 橈骨遠位の矯正骨切りの移植骨。掌側が薄く背側が厚いくさび */
  private addRadiusWedge(ctx: SceneContext, side: Side): void {
    const [upper, lower] = ["upper", "lower"].map((x) => Array.from({ length: 10 }, (_, i) => `radius_wedge_${x}${i + 1}_${side}`));
    if (![...upper, ...lower].every((id) => ctx.atlas.landmarks.has(id))) return;
    const rings = [upper, lower].map((ids) => ids.map((id) => v3(ctx.local(id))));
    const mesh = new THREE.Mesh(solidBand(side === "L" ? rings : rings.reverse()), this.materials.graft);
    mesh.name = `radius-wedge-graft-${side}`;
    this.attach(ctx, `radius_${side}`, ctx.local(`volar_plate1_${side}`), mesh);
  }

  /** 内転足の骨切りで開いた内側楔状骨にはめる、くさび形の骨 */
  private addAdductusGraft(ctx: SceneContext, side: Side): void {
    const f = limbAxes(ctx.atlas, `heel_${side}`);
    if (!f) return;
    const mesh = new THREE.Mesh(solidBand(adductusGraft().map((ring) => ring.map((p) => v3(fromLocal(f, p))))), this.materials.graft);
    mesh.name = `adductus-graft-${side}`;
    this.attach(ctx, `cuneiform1_${side}`, fromLocal(f, [-39, -8, 52]), mesh);
  }

  /** 内側楔状骨と立方骨の骨切りを留める鋼線 (位置と太さは推定) */
  private addAdductusWires(ctx: SceneContext, side: Side): void {
    const f = limbAxes(ctx.atlas, `heel_${side}`);
    if (!f) return;
    for (const [bone, [from, to]] of Object.entries(ADDUCTUS_WIRES)) {
      const g = new THREE.Group();
      g.name = `adductus-wire-${bone}-${side}`;
      g.add(cylinderBetween(v3(fromLocal(f, from)), v3(fromLocal(f, to)), 0.9, this.materials.rod));
      this.attach(ctx, `${bone}_${side}`, fromLocal(f, to), g);
    }
  }

  /** Salter 骨盤骨切りの移植骨。上の切り口と、寛骨臼の側の骨片と一緒に動いた下の切り口のあいだを埋める */
  private addSalterGraft(ctx: SceneContext, side: Side): void {
    const bone = `hip_${side}`;
    const ids = Array.from({ length: 12 }, (_, i) => `salter_cut${i + 1}_${side}`);
    if (!ids.every((id) => ctx.atlas.landmarks.has(id))) return;
    const base = ctx.segmentFor(bone, ctx.local(ids[0]));
    const upper = ids.map((id) => v3(ctx.local(id)));
    const lower = upper.map((p) => {
      const q = p.clone().add(new THREE.Vector3(0, -1, 0));
      const seg = ctx.segmentFor(bone, q.toArray());
      for (const g of [seg, base]) g.updateWorldMatrix(true, false);
      return base.worldToLocal(seg.localToWorld(q));
    });
    const mesh = new THREE.Mesh(solidBand(side === "L" ? [upper, lower] : [lower, upper]), this.materials.graft);
    mesh.name = `salter-graft-${side}`;
    this.attach(ctx, bone, ctx.local(ids[0]), mesh);
  }

  /** 頭のない長いボルト。先と手元の 1/5 にねじ山を付ける (太さは推定) */
  private addLongBolt(ctx: SceneContext, side: Side, key: string, radius: number): void {
    if (!ctx.atlas.landmarks.has(`${key}_tip_${side}`)) return;
    const [a, b] = ["", "_tip"].map((x) => v3(ctx.local(`${key}${x}_${side}`)));
    const dir = b.clone().sub(a).normalize();
    const len = a.distanceTo(b);
    const g = new THREE.Group();
    g.name = `${key.replace("_", "-")}-beam-${side}`;
    g.userData.axis = dir;
    g.add(cylinderBetween(a, b, radius * 0.82, this.materials.ti));
    for (const [from, to] of [[0.8, len * 0.2], [len * 0.8, len - 0.8]]) for (let x = from; x < to; x += 1.8) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.84, radius * 0.16, 6, 24), this.materials.ti);
      ring.position.copy(a).addScaledVector(dir, x);
      ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
      g.add(ring);
    }
    this.attach(ctx, ctx.atlas.landmark(`${key}_tip_${side}`).bone, b.toArray(), g);
  }

  /** 傷んだ関節面。目印の点のまわりの骨の面を細かく割り、すこし浮かせて赤く塗る (範囲は推定) */
  private addWornJoint(ctx: SceneContext, side: Side, id: string, radius = 4.5, facing?: [number, number, number]): void {
    if (ctx.atlas.landmarks.has(id)) this.addWornSpot(ctx, ctx.atlas.landmark(id).bone, ctx.local(id), id, radius, facing);
  }

  private addWornSpot(ctx: SceneContext, bone: string, at: Vec3, id: string, radius: number, facing?: [number, number, number]): void {
    const g = ctx.geometry?.(bone);
    if (!g) return;
    const c = v3(at);
    const p = new THREE.Vector3();
    const near = (x: ArrayLike<number>, r: number) => p.set(x[0], x[1], x[2]).distanceTo(c) < r;
    // 塗る範囲にかかる辺だけを割る。広い範囲は、縁のぎざぎざが同じに見える粗さにとどめる (細かすぎると描き始めに数秒固まる)
    const fine = refineMesh(g, (x, half) => near(x, radius + 1 + half), Math.max(0.3, radius / 25));
    const src = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(fine.positions, 3)).setIndex([...Array.from(fine.index)]);
    src.computeVertexNormals();
    const [P, N] = ["position", "normal"].map((x) => src.getAttribute(x).array);
    const keep: number[] = [];
    for (let i = 0; i < fine.index.length; i += 3) {
      const t = [0, 1, 2].map((k) => fine.index[i + k] * 3);
      // facing: この向きの面だけを塗る (薄い骨の反対の面へ回らないように)
      if (facing && facing.reduce((s, f, k) => s + f * (N[t[0] + k] + N[t[1] + k] + N[t[2] + k]), 0) < 1.2) continue;
      if (near([0, 1, 2].map((k) => (P[t[0] + k] + P[t[1] + k] + P[t[2] + k]) / 3), radius)) keep.push(...t.map((x) => x / 3));
    }
    const geom = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(Array.from(P, (x, i) => x + N[i] * (facing ? 0.6 : 0.3)), 3)).setAttribute("normal", src.getAttribute("normal")).setIndex(keep);
    const mesh = new THREE.Mesh(geom, this.materials.inflamed);
    mesh.name = `worn-${id}`;
    this.attach(ctx, bone, at, mesh);
  }

  /** 母指 CM 関節の縁の骨棘 */
  private addMarginSpurs(ctx: SceneContext, spurs: readonly (readonly [string, Vec3, Vec3])[], joint: string, side: Side, size: number): void {
    spurs.forEach(([name, p, ratio], i) => {
      const bone = `${name}_${side}`;
      const f = limbAxes(ctx.atlas, bone);
      if (!f) return;
      const m = this.spurLump(1, i + 3);
      m.scale.set(...(ratio.map((r) => r * size) as Vec3));
      m.position.set(...fromLocal(f, p));
      m.name = `${joint}-spur${i + 1}-${side}`;
      this.attach(ctx, bone, fromLocal(f, p), m);
    });
  }

  /** STT 関節の縁の骨棘 */
  private addSttSpurs(ctx: SceneContext, side: Side): void {
    STT_SPURS.forEach(([name, p, size], i) => {
      const bone = `${name}_${side}`;
      const f = limbAxes(ctx.atlas, bone);
      if (!f) return;
      const m = this.spurLump(1, i + 2);
      m.scale.set(...size);
      m.position.set(...fromLocal(f, p));
      m.name = `stt-spur${i + 1}-${side}`;
      this.attach(ctx, bone, fromLocal(f, p), m);
    });
  }

  /** STT 関節の固定に使うステープル。背側の橋と、骨に入る 2 本の足 */
  private addSttStaple(ctx: SceneContext, side: Side, at: keyof typeof STT_STAPLES): void {
    const f = limbAxes(ctx.atlas, `scaphoid_${side}`);
    if (!f) return;
    const [a, b, tipA, tipB] = STT_STAPLES[at].map((p) => v3(fromLocal(f, p)));
    const g = new THREE.Group();
    g.name = `stt-staple-${at}-${side}`;
    for (const [p, q] of [[a, b], [a, tipA], [b, tipB]]) g.add(cylinderBetween(p, q, 0.75, this.materials.ti));
    for (const p of [a, b]) {
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.75, 16, 12), this.materials.ti);
      ball.position.copy(p);
      g.add(ball);
    }
    this.attach(ctx, `scaphoid_${side}`, tipA.toArray(), g);
  }

  /** 舟状骨と、大菱形骨・小菱形骨のすき間に詰めた腱か移植骨の粒 */
  private addSttFiller(ctx: SceneContext, side: Side, graft: boolean): void {
    const f = limbAxes(ctx.atlas, `scaphoid_${side}`);
    if (!f) return;
    const at = (l: number, u: number, a: number) => v3(fromLocal(f, [l, u, a]));
    const g = new THREE.Group();
    g.name = `stt-filler-${side}`;
    if (graft) {
      const spots = [[2.6, -58.6, 9.4], [4.2, -57.6, 11.4], [1, -60, 11.4], [2.6, -58.4, 13.6], [0.6, -61.4, 9], [-1.4, -63.4, 7.6], [-1.6, -63.4, 9.8], [0, -62, 7], [-0.4, -61.8, 12], [4.6, -57, 14]];
      spots.forEach(([l, u, a], i) => {
        const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1.25 + (i % 3) * 0.15, 1), this.materials.graft);
        m.position.copy(at(l, u, a));
        g.add(m);
      });
    } else {
      const roll = [[4.6, -56, 13.6], [1.6, -58.8, 11.6], [-1.6, -62, 8.6]].map(([l, u, a], i) => ({ p: at(l, u, a), w: i === 1 ? 5 : 4, h: 1.7 }));
      g.add(new THREE.Mesh(bellyTube(roll, v3(fromLocal(f, [0.1, -0.48, -0.88])).sub(v3(f.origin)).normalize(), [2, 2]), this.materials.paleTendon));
    }
    this.attach(ctx, `scaphoid_${side}`, fromLocal(f, [0, -54, 9]), g);
  }

  /** 角の取れた、でこぼこの骨の塊 (骨棘と遊離体) */
  private spurLump(r: number, seed: number): THREE.Mesh {
    const g = new THREE.SphereGeometry(r, 20, 14);
    const pos = g.getAttribute("position");
    for (let i = 0; i < pos.count; i++) {
      const [x, y, z] = [pos.getX(i) / r, pos.getY(i) / r, pos.getZ(i) / r];
      const k = 1 + 0.1 * Math.sin(3 * x + seed) * Math.cos(2.5 * y - seed) + 0.06 * Math.sin(4 * z + 2 * seed + 2 * x);
      pos.setXYZ(i, pos.getX(i) * k, pos.getY(i) * k, pos.getZ(i) * k);
    }
    g.computeVertexNormals();
    return new THREE.Mesh(g, this.materials.spur);
  }

  /** 骨の面 (ランドマークの meta の法線) から盛り上がる骨棘。size: 面に沿う横・面からの高さ・面に沿う奥行きの半径 (mm)。大きさと形は推定 */
  private addSpur(ctx: SceneContext, id: string, [wide, tall, deep]: [number, number, number]): void {
    if (!ctx.atlas.landmarks.has(id)) return;
    const { bone, meta } = ctx.atlas.landmark(id);
    const n = new THREE.Vector3(meta!.nx, meta!.ny, meta!.nz).normalize();
    const x = new THREE.Vector3(1, 0, 0).addScaledVector(n, -n.x).normalize();
    const m = this.spurLump(1, id.length);
    m.scale.set(wide, tall, deep);
    m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, n, new THREE.Vector3().crossVectors(x, n)));
    m.position.copy(v3(ctx.local(id))).addScaledVector(n, tall * 0.25);
    m.name = id.replaceAll("_", "-");
    this.attach(ctx, bone, ctx.local(id), m);
  }

  /** 足関節の前の骨棘。脛骨は前の縁から前下へ、距骨は頸部の背側から上へ出る (位置と大きさは推定) */
  private addAnkleSpur(ctx: SceneContext, side: Side, at: "tibia" | "talus"): void {
    const f = limbAxes(ctx.atlas, `tibia_${side}`);
    if (!f) return;
    const [center, out, size] = (at === "tibia" ? [[-4, -354.6, 23], [0, -0.62, 0.78], [8.5, 5.6, 3.6]] : [[-3, -365.8, 25.6], [0, 0.95, -0.3], [7, 3.8, 4.4]]) as [Vec3, Vec3, Vec3];
    const p = v3(fromLocal(f, center));
    const n = v3(fromLocal(f, [center[0] + out[0], center[1] + out[1], center[2] + out[2]])).sub(p).normalize();
    const x = v3(fromLocal(f, [center[0] + 1, center[1], center[2]])).sub(p);
    x.addScaledVector(n, -x.dot(n)).normalize();
    const m = this.spurLump(1, at.length);
    m.scale.set(...size);
    m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, n, new THREE.Vector3().crossVectors(x, n)));
    m.position.copy(p);
    m.name = `ankle-spur-${at}-${side}`;
    this.attach(ctx, `${at}_${side}`, p.toArray(), m);
  }

  /** 三角骨。距骨の後ろの突起 (外側結節) のすぐ後ろにある余分な骨で、距骨といっしょに動く (大きさと位置は推定) */
  private addOsTrigonum(ctx: SceneContext, side: Side): void {
    const f = limbAxes(ctx.atlas, `tibia_${side}`);
    if (!f) return;
    const geo = new THREE.SphereGeometry(1, 40, 28);
    const p = geo.getAttribute("position");
    for (let i = 0; i < p.count; i++) {
      const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
      const r = 1 + 0.08 * Math.sin(3 * x + 1) * Math.cos(2.5 * y) + 0.05 * Math.sin(4 * z + 2 * x);
      p.setXYZ(i, ...fromLocal(f, [-1 + 6.8 * x * r, -379 + (4.7 - 0.8 * z) * y * r, -23.6 + 5 * z * r]));
    }
    if (side === "R") geo.setIndex(Array.from(geo.index!.array).reverse()); // 座標系が鏡映しなので面の向きを直す
    geo.computeVertexNormals();
    const g = new THREE.Group();
    g.name = `os-trigonum-${side}`;
    g.add(new THREE.Mesh(geo, this.materials.ossicle));
    this.attach(ctx, `talus_${side}`, fromLocal(f, [-1, -380, -21]), g);
  }

  /** 変形性肘関節症の骨棘と、関節の中の遊離体 */
  private addElbowSpur(ctx: SceneContext, side: Side, at: Extract<ImplantSpec, { kind: "elbowSpur" }>["at"]): void {
    if (at !== "loose") return this.addSpur(ctx, `elbow_spur_${at}_${side}`, at.endsWith("fossa") ? [4.6, 2.2, 3.4] : [6, 3.6, 3.2]);
    [2.6, 2, 1.6].forEach((r, i) => {
      const id = `elbow_loose_body${i + 1}_${side}`;
      if (!ctx.atlas.landmarks.has(id)) return;
      const m = this.spurLump(r, i + 1);
      m.position.copy(v3(ctx.local(id)));
      m.name = `elbow-loose-body${i + 1}-${side}`;
      this.attach(ctx, `humerus_${side}`, ctx.local(id), m);
    });
  }

  /** 四隅の骨が集まる所の移植骨 (形は模式) */
  private addFourCornerGraft(ctx: SceneContext, side: Side): void {
    const f = limbAxes(ctx.atlas, `capitate_${side}`);
    if (!f) return;
    const g = new THREE.Group();
    g.name = `four-corner-graft-${side}`;
    const put = (l: number, u: number, a: number, r: number) => {
      const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), this.materials.graft);
      m.position.set(...fromLocal(f, [l, u, a]));
      g.add(m);
    };
    for (const a of [2, 4, 6, 8, 10]) for (const [l, u] of [[-17.5, -56.5], [-20.5, -57.5], [-23.5, -57.5]]) put(l + (a % 2) * 0.4, u + (a % 3) * 0.3, a, 1.2);
    this.attach(ctx, `capitate_${side}`, fromLocal(f, [-18, -58, 5]), g);
  }

  /** 月状三角骨固定術の移植骨。2 つの骨の向かい合う面の間に置いた粒 (量は推定) */
  private addLunotriquetralGraft(ctx: SceneContext, side: Side): void {
    const id = `lt_joint_${side}`;
    const f = limbAxes(ctx.atlas, `radius_${side}`);
    if (!f || !ctx.atlas.landmarks.has(id)) return;
    const g = new THREE.Group();
    g.name = `lunotriquetral-graft-${side}`;
    const c = toLocal(f, ctx.local(id));
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) {
      const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1 + ((i + j + 4) % 3) * 0.12, 1), this.materials.graft);
      m.position.set(...fromLocal(f, [c[0] + j * 1.05, c[1] - j * 1.05, c[2] + i * 2.1])); // すき間の面は橈側近位から尺側遠位の向きに垂直
      g.add(m);
    }
    this.attach(ctx, `lunate_${side}`, ctx.local(`lt_ligament_upper8_${side}`), g);
  }

  /** 手関節の全固定術の移植骨。橈骨・舟状骨・月状骨・有頭骨・第3中手骨の間のすき間に置いた粒 (位置と量は推定) */
  private addWristFusionGraft(ctx: SceneContext, side: Side): void {
    const f = limbAxes(ctx.atlas, `radius_${side}`);
    if (!f) return;
    const g = new THREE.Group();
    g.name = `wrist-fusion-graft-${side}`;
    WRIST_FUSION_GRAFT.forEach(([l, u, a], i) => {
      const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1.5 + (i % 3) * 0.2, 1), this.materials.graft);
      m.position.set(...fromLocal(f, [l, u, a]));
      g.add(m);
    });
    this.attach(ctx, `radius_${side}`, fromLocal(f, [-8, -47, 3]), g);
  }

  /** 成長軟骨。骨を 2 つの面で薄く切り出し、骨の面から見えるようにすこし広げる。骨折で分かれる部分ごとに、その骨片に付ける */
  private addCentralizationWire(ctx: SceneContext, side: Side): void {
    const f = limbAxes(ctx.atlas, `elbow_${side}`);
    if (!f) return;
    const g = new THREE.Group();
    g.name = `centralization-wire-${side}`;
    const path = new THREE.CatmullRomCurve3(centralizationWire().map((p) => v3(fromLocal(f, p))), false, "centripetal").getSpacedPoints(60);
    g.add(new THREE.Mesh(buildTube(path, path.map(() => 1)), this.materials.ti));
    this.attach(ctx, `humerus_${side}`, fromLocal(f, [0, 40, 0]), g);
  }

  /** 成長を止めるスクリュー: 頭は骨幹端の皮質に、ねじ山は成長軟骨の両側に効かせる (太さ 7.3 mm、先の 32 mm にねじ山) */
  private addEpiphysiodesisScrews(ctx: SceneContext, side: Side): void {
    const f = limbAxes(ctx.atlas, `tibia_${side}`);
    if (!f) return;
    for (const [i, { bone, head, tip }] of EPIPHYSIODESIS_SCREWS.entries()) {
      const [a, b] = [head, tip].map((q) => v3(fromLocal(f, q)));
      const dir = b.clone().sub(a).normalize();
      const g = new THREE.Group();
      g.name = `epiphysiodesis-screw${i + 1}-${side}`;
      g.add(cylinderBetween(a, b, 2.6, this.materials.ti), cylinderBetween(a.clone().addScaledVector(dir, -2.5), a.clone().addScaledVector(dir, 1.5), 4.6, this.materials.ti));
      for (let d = 1; d < 32; d += 2.2) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(3.1, 0.55, 6, 20), this.materials.ti);
        ring.position.copy(b.clone().addScaledVector(dir, -d));
        ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
        g.add(ring);
      }
      this.attach(ctx, `${bone}_${side}`, b.toArray(), g);
    }
  }
  private addGrowthPlate(ctx: SceneContext, side: Side, at: keyof typeof GROWTH_PLATES, crushed = false, wide = false): void {
    const { bone: name, frame, cells, center } = GROWTH_PLATES[at];
    const thickness = GROWTH_PLATES[at].thickness * (crushed ? 0.45 : wide ? 3.5 : 1);
    // 広がるのは骨幹端の側。大腿骨では上へ、脛骨では下へ厚くなる
    const level = GROWTH_PLATES[at].level + (wide && name === "femur" ? thickness - GROWTH_PLATES[at].thickness : 0);
    const bone = `${name}_${side}`;
    const f = limbAxes(ctx.atlas, `${frame}_${side}`);
    const g = ctx.geometry?.(bone);
    if (!f || !g) return;
    const src = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(Float32Array.from(g.positions), 3)).setIndex([...Array.from(g.index)]);
    src.computeVertexNormals();
    // 上腕骨近位 (投球による傷み) では、外側ほど広く開く
    const lower: CutPlane = wide && name === "humerus" ? WIDE_HUMERAL_PHYSIS : { n: [0, 1, 0], k: level - thickness };
    const slab: CutPlane[] = [{ n: [0, -1, 0], k: -level }, lower];
    const tree = fractureTree({ bone, fragments: [...cells.map((planes) => ({ planes: [...slab, ...planes] })), ...(at === "tubercle" ? [{ planes: TUBERCLE_TONGUE }] : [])] });
    for (const [label, part] of cutSolid(g.positions, src.getAttribute("normal").array, g.index, tree, f)) {
      if (fragmentIndex(label) < 0) continue;
      part.computeBoundingBox();
      const mid = toLocal(f, part.boundingBox!.getCenter(new THREE.Vector3()).toArray());
      const tongue = fragmentIndex(label) >= cells.length; // 結節のうしろへ続く部分は、前の骨片 (骨端の側) に付ける
      const [cl, ca] = center ?? [mid[0], mid[2]];
      const pos = part.getAttribute("position");
      for (let i = 0; i < pos.count; i++) {
        const [l, u, a] = toLocal(f, [pos.getX(i), pos.getY(i), pos.getZ(i)]);
        pos.setXYZ(i, ...ctx.bend(bone, fromLocal(f, [cl + (l - cl) * 1.05, u, ca + (a - ca) * 1.07])));
      }
      const mesh = new THREE.Mesh(part, crushed ? this.materials.inflamed : this.materials.meniscus);
      mesh.name = `growth-plate-${name}-${label}-${side}`;
      this.attach(ctx, bone, fromLocal(f, [mid[0], tongue ? mid[1] : level - thickness / 2, mid[2] + (tongue ? 5 : 0)]), mesh);
    }
  }

  /** 成長軟骨をまたぐ 2 穴のプレート。スクリューは骨端と骨幹端に 1 本ずつ (大きさは推定) */
  private addGuidedGrowthPlate(ctx: SceneContext, side: Side, at: "femur" | "tibia" = "tibia", lateral = false): void {
    const bone = `${at}_${side}`;
    const frame = limbAxes(ctx.atlas, `tibia_${side}`);
    const ids = [1, 2].map((i) => `guided_growth_screw${i}`);
    if (!frame || !ids.every((x) => ctx.atlas.landmarks.has(`${x}_${side}`))) return;
    const fixed = lateral ? LATERAL_GROWTH_SCREWS[at] : at === "femur" ? FEMORAL_GROWTH_SCREWS : null;
    const screws = fixed ? fixed.map((s) => s.map((p) => v3(ctx.bend(bone, fromLocal(frame, p))))) : ids.map((x) => [x, `${x}_tip`].map((id) => v3(ctx.local(`${id}_${side}`))));
    screws.forEach(([entry, end], i) => this.addLagScrewAlong(ctx, bone, entry, end, 4.5, `guided-growth-screw-${at}${i + 1}-${side}`));
    const [[a, tip], [b]] = screws;
    const along = b.clone().sub(a);
    const length = along.length();
    along.normalize();
    const out = a.clone().sub(tip);
    out.addScaledVector(along, -out.dot(along)).normalize();
    const wide = new THREE.Vector3().crossVectors(along, out);
    // 上から見た輪郭: 2 つの穴のまわりが丸く、間がくびれる
    const shape = new THREE.Shape();
    const [R, waist] = [5.2, 3.4];
    shape.absarc(0, 0, R, Math.PI / 2 + 0.7, (3 * Math.PI) / 2 - 0.7, false);
    shape.quadraticCurveTo(length / 2, -waist + 1.2, length + R * Math.sin(0.7), -R * Math.cos(0.7));
    shape.absarc(length, 0, R, -Math.PI / 2 + 0.7, Math.PI / 2 - 0.7, false);
    shape.quadraticCurveTo(length / 2, waist - 1.2, -R * Math.sin(0.7), R * Math.cos(0.7));
    const mesh = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 1.4, bevelEnabled: true, bevelThickness: 0.4, bevelSize: 0.4, bevelSegments: 2, curveSegments: 24 }), this.materials.rod);
    mesh.applyMatrix4(new THREE.Matrix4().makeBasis(along, wide, out).setPosition(a.clone().addScaledVector(out, 0.4)));
    mesh.updateMatrix();
    const g = new THREE.Group();
    g.name = `guided-growth-plate-${at}-${side}`;
    g.userData.axis = out.clone();
    g.add(mesh);
    this.attach(ctx, bone, a.toArray(), g);
  }

  /** 輪切りの面のすぐ下に、薄い板を重ねて描く。横・縦の軸と、重ねる順 (大きいほど上) を渡す */
  private addPlanar(ctx: SceneContext, bone: string, name: string, origin: THREE.Vector3, [x, y]: [THREE.Vector3, THREE.Vector3], layers: { shapes: Point2[][]; material: THREE.Material }[], gap = 0.15): void {
    const down = x.clone().cross(y);
    const basis = new THREE.Matrix4().makeBasis(x, y, down);
    layers.forEach(({ shapes, material }, i) => {
      if (!shapes.length) return;
      const geometry = new THREE.ExtrudeGeometry(shapes.map((p) => new THREE.Shape(p.map(([a, b]) => new THREE.Vector2(a, b)))), { depth: 0.6, bevelEnabled: false });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.quaternion.setFromRotationMatrix(basis);
      mesh.position.copy(origin).addScaledVector(down, 0.1 + gap * (layers.length - 1 - i));
      mesh.name = `${name}-${i + 1}`;
      this.attach(ctx, bone, origin.toArray(), mesh);
    });
  }

  /** L4/5 の高さの硬膜管の輪切り。シナリオの section (L4_inf_post の 1 mm 上) に合わせる */
  private addCanalSection(ctx: SceneContext, grade: SchizasGrade): void {
    const at = ctx.atlas.landmarks.get("L4_inf_post")?.position;
    if (!at) return;
    const s = canalSection(grade);
    const dots = s.rootlets.map(([x, z]) => Array.from({ length: 14 }, (_, i): Point2 => [x + 0.66 * Math.cos((i / 7) * Math.PI), z + 0.66 * Math.sin((i / 7) * Math.PI)]));
    this.addPlanar(ctx, "L4", "canal-section", new THREE.Vector3(0, at[1] + 1, 0), [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, 1)], [
      { shapes: [s.canal], material: this.materials.fat },
      { shapes: [s.disc], material: this.materials.bulgingDisc },
      { shapes: [s.flavum], material: this.materials.thickFlavum },
      { shapes: [s.sac], material: s.rootlets.length ? this.materials.csf : this.materials.rootlet },
      { shapes: dots, material: this.materials.rootlet },
    ]);
  }

  /** T10 の輪切り。シナリオの section (T10_canal_ant の 4 mm 下) に合わせる */
  private addBilskySection(ctx: SceneContext, grade: BilskyGrade): void {
    const at = ctx.atlas.landmarks.get("T10_canal_ant")?.position;
    if (!at) return;
    const s = bilskySection(grade);
    const y = at[1] + BILSKY_OFFSET;
    const axes: [THREE.Vector3, THREE.Vector3] = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, 1)];
    // 骨の切り口は面の 0.15 mm 下に張られるので、骨の中の腫瘍はそれより上に重ねる
    this.addPlanar(ctx, "T10", "bilsky-bone", new THREE.Vector3(0, y + 0.05, 0), axes, [{ shapes: [s.inBone], material: this.materials.tumor }]);
    this.addPlanar(ctx, "T10", "bilsky-section", new THREE.Vector3(0, y, 0), axes, [
      { shapes: [s.canal], material: this.materials.fat },
      { shapes: s.tumor.length ? [s.tumor] : [], material: this.materials.tumor },
      { shapes: [s.dura], material: this.materials.duraEdge },
      { shapes: s.csf.length ? [s.csf] : [], material: this.materials.csf },
      { shapes: [s.cord], material: this.materials.rootlet },
    ]);
  }

  /** L4/5 の正中の縦断。シナリオの section (L4_inf_post を通る矢状面) に合わせる */
  private addDiscSection(ctx: SceneContext, shape: DiscShape): void {
    const at = ctx.atlas.landmarks.get("L4_inf_post")?.position;
    if (!at) return;
    const s = discSection(shape);
    this.addPlanar(ctx, "L4", "disc-section", new THREE.Vector3(at[0], 0, 0), [new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 1, 0)], [
      { shapes: [s.sac], material: this.materials.csf },
      { shapes: s.roots, material: this.materials.rootlet },
      { shapes: [s.annulus], material: this.materials.bulgingDisc },
      { shapes: s.escaped.length ? [s.nucleus, s.escaped] : [s.nucleus], material: this.materials.nucleus },
    ]);
  }

  /** 左の大腿骨遠位の前額断。シナリオの section (z = CAMPANACCI_Z) に合わせる。骨の切り口 (面の 0.15 mm うしろ) より手前に描く */
  private addCampanacciSection(ctx: SceneContext, grade: CampanacciGrade): void {
    const s = campanacciSection(grade);
    const down = (p: Point2[]) => p.map(([x, y]): Point2 => [x, -y]);
    const axes: [THREE.Vector3, THREE.Vector3] = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, -1, 0)];
    this.addPlanar(ctx, "femur_L", "campanacci-section", new THREE.Vector3(0, 0, CAMPANACCI_Z + 0.08), axes, [
      { shapes: [...s.cortex, ...s.rim].map(down), material: this.materials.corticalBand },
      { shapes: s.tumor.length ? [down(s.tumor)] : [], material: this.materials.tumorFlat },
    ], 0.04);
  }

  /** ふくらはぎの矢状断に、筋と腱と、肉離れの血腫を描く */
  private addCalfSection(ctx: SceneContext, stage: CalfStage): void {
    const s = calfSection(stage);
    const back = (p: Point2[]) => p.map(([z, y]): Point2 => [-z, -y]);
    this.addPlanar(ctx, "tibia_L", "calf-section", new THREE.Vector3(CALF_X, 0, 0), [new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, -1, 0)], [
      { shapes: s.deep.map(back), material: this.materials.deepMuscle },
      { shapes: s.muscle.map(back), material: this.materials.sectionMuscle },
      { shapes: s.edema.map(back), material: this.materials.muscleEdema },
      { shapes: s.fibers.map(back), material: this.materials.muscleFiber },
      { shapes: s.fat.map(back), material: this.materials.fat },
      { shapes: s.skin.map(back), material: this.materials.skinBand },
      { shapes: s.hematoma.map(back), material: this.materials.muscleBlood },
      { shapes: s.tendon.map(back), material: this.materials.corticalBand },
    ], 0.12);
  }

  /** 股関節の外側の前額断に、皮下が筋膜からはがれた病変を描く。骨の外なので、層の間は広めにとる */
  private addMorelSection(ctx: SceneContext, stage: MorelStage): void {
    const s = morelSection(stage);
    const down = (p: Point2[]) => p.map(([x, y]): Point2 => [x, -y]);
    this.addPlanar(ctx, "femur_L", "morel-section", new THREE.Vector3(0, 0, MOREL_Z), [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, -1, 0)], [
      { shapes: s.muscle.map(down), material: this.materials.sectionMuscle },
      { shapes: s.fat.map(down), material: this.materials.fat },
      { shapes: s.fluid.map(down), material: this.materials.degloveFluid },
      { shapes: s.capsule.map(down), material: this.materials.pseudocapsule },
      { shapes: s.fascia.map(down), material: this.materials.corticalBand },
      { shapes: s.skin.map(down), material: this.materials.skinBand },
      { shapes: s.lobules.map(down), material: this.materials.fat },
      { shapes: s.vessels.map(down), material: this.materials.perforator },
      { shapes: s.drain.map(down), material: this.materials.drainTube },
    ], 0.12);
  }

  /** 大腿骨の骨幹の縦断に、骨折の治り方の模式図を描く。骨の切り口 (面の 0.15 mm 下) より手前に収めるので、ない層は詰める */
  private addHealingSection(ctx: SceneContext, stage: HealingStage): void {
    const s = healingSection(stage);
    const down = (p: Point2[]) => p.map(([x, y]): Point2 => [x, -y]);
    this.addPlanar(ctx, "femur_L", "healing-section", new THREE.Vector3(0, 0, HEALING_Z + 0.097), [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, -1, 0)], [
      { shapes: s.marrow.map(down), material: this.materials.fat },
      { shapes: s.hematoma.map(down), material: this.materials.hematoma },
      { shapes: s.cartilage.map(down), material: this.materials.softCallus },
      { shapes: s.woven.map(down), material: this.materials.hardCallus },
      { shapes: s.cortex.map(down), material: this.materials.corticalBand },
      { shapes: s.cones.map(down), material: this.materials.cuttingCone },
      { shapes: s.plate.map(down), material: this.materials.plate },
    ].filter((x) => x.shapes.length), 0.038);
  }

  /** Campanacci 分類と同じ断面。穴は皮質にもあくので、皮質の帯より手前に描く */
  private addLodwickSection(ctx: SceneContext, type: LodwickType): void {
    const s = lodwickSection(type);
    const down = (p: Point2[]) => p.map(([x, y]): Point2 => [x, -y]);
    this.addPlanar(ctx, "femur_L", "lodwick-section", new THREE.Vector3(0, 0, CAMPANACCI_Z + 0.08), [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, -1, 0)], [
      { shapes: [...s.cortex, ...s.rim].map(down), material: this.materials.corticalBand },
      { shapes: s.holes.map(down), material: this.materials.tumor },
    ], 0.04);
  }

  /** Campanacci 分類と同じ断面に、腫瘍・反応層・筋と、切る線 (赤い破線) を描く */
  private addEnnekingSection(ctx: SceneContext, margin: EnnekingMargin): void {
    const s = ennekingSection(margin);
    const down = (p: Point2[]) => p.map(([x, y]): Point2 => [x, -y]);
    this.addPlanar(ctx, "femur_L", "enneking-section", new THREE.Vector3(0, 0, CAMPANACCI_Z + 0.097), [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, -1, 0)], [
      { shapes: s.muscle.map(down), material: this.materials.sectionMuscle },
      { shapes: s.cortex.map(down), material: this.materials.corticalBand },
      { shapes: [down(s.reactive)], material: this.materials.reactiveZone },
      { shapes: [down(s.tumor)], material: this.materials.tumorFlat },
      { shapes: s.cut.map(down), material: this.materials.cutLine },
    ], 0.03);
  }

  /** 切除縁の図と同じ断面に、病期ごとの腫瘍を描く。色の薄い方が低悪性度 */
  private addEnnekingStageSection(ctx: SceneContext, stage: EnnekingStage): void {
    const s = ennekingStageSection(stage);
    const down = (p: Point2[]) => p.map(([x, y]): Point2 => [x, -y]);
    this.addPlanar(ctx, "femur_L", "enneking-stage-section", new THREE.Vector3(0, 0, CAMPANACCI_Z + 0.097), [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, -1, 0)], [
      { shapes: s.muscle.map(down), material: this.materials.sectionMuscle },
      { shapes: s.cortex.map(down), material: this.materials.corticalBand },
      { shapes: s.tumor.length ? [down(s.tumor)] : [], material: s.high ? this.materials.tumorFlat : this.materials.tumorLow },
      { shapes: s.spread.length ? [down(s.spread)] : [], material: this.materials.corticalBand },
    ], 0.03);
  }

  /** 左の L4/5 椎間孔の縦の断面。シナリオの section (x = FORAMEN_X) に合わせる */
  private addForamenSection(ctx: SceneContext, grade: LeeGrade): void {
    const s = foramenSection(grade);
    this.addPlanar(ctx, "L4", "foramen-section", new THREE.Vector3(FORAMEN_X, 0, 0), [new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 1, 0)], [
      { shapes: [s.flavum], material: this.materials.thickFlavum },
      { shapes: [s.disc], material: this.materials.bulgingDisc },
      { shapes: [s.fat], material: this.materials.fat },
      { shapes: [s.root], material: this.materials.rootlet },
    ]);
  }

  /** 左の棘上筋腱の前額断。シナリオの section (z = CUFF_Z) に合わせる。面のすぐ後ろへ重ねるので、縦の軸を下向きに取る */
  private addTendonSection(ctx: SceneContext, tear?: EllmanType): void {
    const s = ellmanSection(tear);
    const down = (p: Point2[]) => p.map(([x, y]): Point2 => [x, -y]);
    this.addPlanar(ctx, "humerus_L", "tendon-section", new THREE.Vector3(0, 0, CUFF_Z - 0.4), [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, -1, 0)], [
      { shapes: [down(s.tendon)], material: this.materials.ligament },
      { shapes: s.tear.length ? [down(s.tear)] : [], material: this.materials.csf },
    ]);
  }

  /** 乳児の股関節の Graf 分類の模式図。左の骨頭の中心に置く */
  private addGrafSection(ctx: SceneContext, type: GrafType): void {
    const id = "femoral_head_center_L";
    if (!ctx.atlas.landmarks.has(id)) return;
    const s = grafSection(type);
    const paint = (color: string) => new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide });
    const c = GRAF_COLORS;
    this.addPlanar(ctx, "hip_L", "graf-section", v3(ctx.atlas.landmark(id).position), [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0)], [
      { shapes: [s.baseline], material: paint(c.baseline) },
      { shapes: [s.alphaLine], material: paint(c.alpha) },
      { shapes: s.betaLine ? [s.betaLine] : [], material: paint(c.beta) },
      { shapes: [s.labrum], material: paint(c.labrum) },
      { shapes: [s.cartilage], material: paint(c.cartilage) },
      { shapes: [s.bone], material: paint(c.bone) },
      { shapes: [s.head, s.trochanter], material: paint(c.head) },
      { shapes: [s.femur], material: paint(c.bone) },
    ], 0.7);
  }

  /** 左の前腕の筋区画の輪切り。シナリオの section (y = FOREARM_Y) に合わせる */
  private addForearmSection(ctx: SceneContext, stage: ForearmStage): void {
    const s = forearmSection(stage);
    const m = this.materials;
    const colors = { superficialVolar: m.muscleD, deepVolar: m.muscleC, lateral: m.muscleB, dorsal: m.muscleA };
    this.addPlanar(ctx, "ulna_L", "forearm-section", new THREE.Vector3(0, FOREARM_Y, 0), [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, 1)], [
      { shapes: s.skin, material: m.skin },
      { shapes: s.fascia, material: m.fascia },
      ...FOREARM_COMPARTMENTS.map((c) => ({ shapes: [s.muscles[c]], material: colors[c] })),
      { shapes: s.arteries, material: m.artery },
      { shapes: s.nerves, material: stage === "swollen" ? m.pressedNerve : m.nerve },
    ]);
  }

  /** 左の棘上筋の輪切り。シナリオの section (x = SUPRASPINATUS_X) に合わせる */
  private addCuffSection(ctx: SceneContext, stage: GoutallierStage): void {
    const s = supraspinatusSection(stage);
    this.addPlanar(ctx, "scapula_L", "cuff-section", new THREE.Vector3(SUPRASPINATUS_X, 0, 0), [new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 1, 0)], [
      { shapes: [s.fat], material: this.materials.fat },
      { shapes: s.muscle, material: this.materials.muscleSection },
    ]);
  }

  /** 成長軟骨の外側をまたぐ骨の橋 (骨の面からすこしはみ出させる)。fat: 橋を削った穴に詰めた脂肪 */
  private addPhysealBar(ctx: SceneContext, side: Side, fat: boolean): void {
    const bone = `femur_${side}`;
    const f = limbAxes(ctx.atlas, `tibia_${side}`);
    const g = ctx.geometry?.(bone);
    if (!f || !g) return;
    const src = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(Float32Array.from(g.positions), 3)).setIndex([...Array.from(g.index)]);
    src.computeVertexNormals();
    const tree = fractureTree({ bone, fragments: [{ planes: physealBarPlanes() }] });
    for (const [label, part] of cutSolid(g.positions, src.getAttribute("normal").array, g.index, tree, f)) {
      if (fragmentIndex(label) !== 0) continue;
      const pos = part.getAttribute("position");
      const k = fat ? 1 : 1.03;
      for (let i = 0; i < pos.count; i++) {
        const [l, u, a] = toLocal(f, [pos.getX(i), pos.getY(i), pos.getZ(i)]);
        pos.setXYZ(i, ...ctx.bend(bone, fromLocal(f, [l * k, u, (a + 6) * k - 6])));
      }
      part.computeVertexNormals();
      const mesh = new THREE.Mesh(part, fat ? this.materials.fat : this.materials.coalition);
      mesh.name = `physeal-bar-${side}`;
      this.attach(ctx, bone, ctx.bend(bone, fromLocal(f, [-10, 40, 0])), mesh);
    }
  }

  /** 小児の骨折の鋼線 (肘は太さ 1.8 mm。PMC6335593)。皮膚の外に出す分として、刺入点の外へ 12 mm (外側顆では 7 mm) 延ばす (推定) */
  private addElbowPin(ctx: SceneContext, side: Side, id: string, bone = "humerus", out = id.startsWith("lateral") ? 7 : 12, radius = 0.9): void {
    if (!ctx.atlas.landmarks.has(`${id}_tip_${side}`)) return;
    const [a, b] = ["", "_tip"].map((x) => v3(ctx.local(`${id}${x}_${side}`)));
    if (/^(cubitus|madelung)/.test(id)) {
      // 骨切りで動いた遠位の骨片の上の刺入点を、鋼線を付ける骨幹の座標に直す
      const [seg, base] = [a, b].map((p) => ctx.segmentFor(`${bone}_${side}`, p.toArray()));
      for (const s of [seg, base]) s.updateWorldMatrix(true, false);
      base.worldToLocal(seg.localToWorld(a));
    }
    const axis = a.clone().sub(b).normalize();
    const g = new THREE.Group();
    g.name = `${id.replaceAll("_", "-")}-${side}`;
    g.userData.axis = axis;
    g.add(cylinderBetween(a.clone().addScaledVector(axis, out), b, radius, this.materials.ti));
    this.attach(ctx, `${bone}_${side}`, b.toArray(), g);
  }

  /** MP 関節のシリコン人工関節。1 つの柔らかい部品で、2 本の軸のあいだの、背側が開いた薄い蝶番で曲がる (大きさは推定) */
  private addSiliconeMcp(ctx: SceneContext, side: Side, finger: number): void {
    const axes = limbAxes(ctx.atlas, `finger${finger}Mp_${side}`);
    const ids = ["prox", "dist"].map((x) => `mcp_stem${finger}_${x}_${side}`);
    if (!axes || !ids.every((id) => ctx.atlas.landmarks.has(id))) return;
    const [rad, up, vol] = [axes.left, axes.up, axes.ant].map((a) => v3(a));
    const o = v3(axes.origin);
    const at = (l: number, u: number, a: number) => o.clone().addScaledVector(rad, l).addScaledVector(up, u).addScaledVector(vol, a);
    const size = finger === 5 ? 0.82 : finger === 4 ? 0.88 : 1;
    /** 角の丸い四角の輪。c: 中心、w・a0・a1: 幅の半分と、背側・掌側の縁 */
    const ring = (c: THREE.Vector3, w: number, a0: number, a1: number) =>
      Array.from({ length: 24 }, (_, i) => {
        const t = (i / 24) * Math.PI * 2;
        const [x, y] = [Math.cos(t), Math.sin(t)].map((v) => Math.sign(v) * Math.abs(v) ** 0.5);
        return c.clone().addScaledVector(rad, x * w).addScaledVector(vol, (a0 + a1) / 2 + (y * (a1 - a0)) / 2);
      });
    const body = (u: number, w: number, a0: number, a1: number) => ring(at(0, u, 1), w * size, a0 * size, a1 * size);
    const [tipP, tipD] = ids.map((id) => v3(ctx.local(id)));
    const stem = (from: THREE.Vector3, tip: THREE.Vector3, t: number, r: number) => ring(from.clone().lerp(tip, t), r * size, -r * 0.85 * size, r * 0.85 * size);
    const rings = [
      stem(at(0, 5.2, 1), tipP, 1, 1.2), stem(at(0, 5.2, 1), tipP, 0.02, 2.6),
      body(5.1, 5.6, -4.6, 4.6), body(1.8, 5.6, -4.6, 4.6), body(1, 5.4, 1.4, 4.4), body(0, 5.4, 1.6, 4.2), body(-0.6, 5.4, -4.2, 4.4), body(-3.2, 5.4, -4.2, 4.4),
      stem(at(0, -3.3, 1), tipD, 0.02, 2.4), stem(at(0, -3.3, 1), tipD, 1, 1.1),
    ];
    // 両端のふた (中心へ縮める)
    const close = (r: THREE.Vector3[]) => { const c = r.reduce((s, p) => s.add(p), new THREE.Vector3()).divideScalar(r.length); return r.map(() => c.clone()); };
    const all = [close(rings[0]), ...rings, close(rings[rings.length - 1])];
    const mesh = new THREE.Mesh(toCreasedNormals(loft(side === "L" ? all : all.reverse()), Math.PI / 5), this.materials.silicone);
    mesh.name = `silicone-mcp${finger}-${side}`;
    this.attach(ctx, `metacarpal${finger}_${side}`, tipP.toArray(), mesh);
  }

  /** 示指の PIP 関節のシリコン人工関節。基節骨と中節骨に入る 2 本の軸を、掌側寄りの薄い蝶番でつなぐ (大きさは推定) */
  private addSiliconePip(ctx: SceneContext, side: Side): void {
    const f = limbAxes(ctx.atlas, `finger2Pip_${side}`);
    if (!f) return;
    const [[fromP, tipP], [fromD, tipD]] = PIP_STEMS;
    const rad = v3(f.left);
    const at = (x: Local) => v3(fromLocal(f, x));
    /** 角の丸い四角の輪。軸 dir に垂直に置く。w: 幅の半分、a0・a1: 背側・掌側の縁 */
    const ring = (c: Local, tip: Local, w: number, a0: number, a1: number) => {
      const o = at(c);
      const dir = at(tip).sub(o).normalize();
      const vol = v3(f.ant).addScaledVector(dir, -dir.dot(v3(f.ant))).normalize();
      return Array.from({ length: 24 }, (_, i) => {
        const t = (i / 24) * Math.PI * 2;
        const [x, y] = [Math.cos(t), Math.sin(t)].map((v) => Math.sign(v) * Math.abs(v) ** 0.5);
        return o.clone().addScaledVector(rad, x * w).addScaledVector(vol, (a0 + a1) / 2 + (y * (a1 - a0)) / 2);
      });
    };
    const on = (from: Local, tip: Local, t: number): Local => [0, 1, 2].map((k) => from[k] + (tip[k] - from[k]) * t) as Local;
    const prox = (t: number, w: number, a0: number, a1: number) => ring(on(fromP, tipP, t), on(fromP, tipP, 2), w, a0, a1);
    const dist = (t: number, w: number, a0: number, a1: number) => ring(on(fromD, tipD, t), on(fromD, tipD, 2), w, a0, a1);
    const rings = [
      prox(1, 0.9, -0.7, 0.7), prox(0.03, 1.9, -1.6, 1.6),
      prox(0.02, 4.5, -2.6, 3.8), prox(-0.12, 4.5, -2.6, 3.8), prox(-0.17, 4.3, 1.4, 3.6),
      dist(-0.17, 4.3, 1.4, 3.6), dist(-0.12, 4.3, -2.4, 3.8), dist(0.02, 4.3, -2.4, 3.8),
      dist(0.03, 1.7, -1.3, 1.3), dist(1, 0.8, -0.6, 0.6),
    ];
    const close = (r: THREE.Vector3[]) => { const c = r.reduce((s, p) => s.add(p), new THREE.Vector3()).divideScalar(r.length); return r.map(() => c.clone()); };
    const all = [close(rings[0]), ...rings, close(rings[rings.length - 1])];
    const mesh = new THREE.Mesh(toCreasedNormals(loft(side === "R" ? all : all.reverse()), Math.PI / 5), this.materials.silicone);
    mesh.name = `silicone-pip-${side}`;
    this.attach(ctx, `finger2_${side}`, fromLocal(f, tipP), mesh);
  }

  /** 人工橈骨頭。頭の大きさと高さは、もとの橈骨頭に合わせる (軸の長さと太さは推定) */
  private addRadialHead(ctx: SceneContext, side: Side): void {
    const axes = limbAxes(ctx.atlas, `radialHead_${side}`);
    if (!axes) return;
    // 下から上へ (半径, 高さ): 軸、つば、頭、浅くくぼんだ関節面
    const profile = [[0, -30], [2.4, -29], [3, -12], [3.4, -9], [8.8, -9], [10, -7.8], [10.6, -4], [10.6, 4], [9.9, 5.8], [8.6, 6.3], [5, 5], [0, 4.2]].map(([r, h]) => new THREE.Vector2(r, h));
    const mesh = new THREE.Mesh(toCreasedNormals(new THREE.LatheGeometry(profile, 64), Math.PI / 5), this.materials.ti);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v3(axes.up));
    mesh.position.copy(v3(axes.origin));
    const g = new THREE.Group();
    g.name = `radial-head-prosthesis-${side}`;
    g.userData.axis = v3(axes.up);
    g.add(mesh);
    this.attach(ctx, `radius_${side}`, ctx.local(`radial_neck_axis_${side}`), g);
  }

  /** 大腿骨の外側から骨頭の壊死部へあけた 3 本の孔 (直径 4 mm) */
  private addCoreDecompression(ctx: SceneContext, side: Side): void {
    if (!ctx.atlas.landmarks.has(`core_drill1_${side}`)) return;
    for (const i of [1, 2, 3]) {
      const [p, tip] = ["", "_tip"].map((k) => v3(ctx.local(`core_drill${i}${k}_${side}`)));
      const g = new THREE.Group();
      g.name = `core-drill-${i}-${side}`;
      g.userData.axis = p.clone().sub(tip).normalize();
      g.add(cylinderBetween(p, tip, 2, this.materials.carbon));
      this.attach(ctx, `femur_${side}`, p.toArray(), g);
    }
  }

  /** 関節窩の縁に沿う座標系。deg は上から前へ回る角度。r: 縁から外へ、n: 面から外へ (mm) */
  private labrumFrame(ctx: SceneContext, side: Side) {
    const axes = limbAxes(ctx.atlas, `glenoid_${side}`);
    const ids = Array.from({ length: 36 }, (_, i) => `labrum${i + 1}_${side}`);
    if (!axes || !ids.every((id) => ctx.atlas.landmarks.has(id))) return null;
    const rim = new THREE.CatmullRomCurve3(ids.map((id) => v3(ctx.local(id))), true, "centripetal");
    const [n, up, ant] = [axes.left, axes.up, axes.ant].map((a) => v3(a));
    return {
      n,
      at: (deg: number, r: number, h: number) => {
        const t = (deg * Math.PI) / 180;
        const w = up.clone().multiplyScalar(Math.cos(t)).addScaledVector(ant, Math.sin(t));
        return rim.getPoint((((deg % 360) + 360) % 360) / 360).addScaledVector(w, r).addScaledVector(n, h);
      },
    };
  }

  /**
   * 関節唇。関節窩の縁を囲む、くさび形の断面の輪 (幅 4 mm、高さ 3 mm ほど。推定)。
   * torn: 前下方が縁から離れ、頸部の前へ落ちる (範囲と動く量は推定)。
   * snyder: 上方の関節唇損傷の型。1: 縁のささくれ、2: torn と同じ、3: 内側の縁がバケツの柄のように関節の中へ外れる、4: その裂け目が腱に及ぶ (形は推定)。
   * superior: 上に二頭筋長頭腱の付け根を描き、torn は腱に引かれて上方が浮き上がった状態にする (範囲と動く量は推定)
   */
  private addLabrum(ctx: SceneContext, side: Side, torn: boolean, superior: boolean, snyder?: 1 | 2 | 3 | 4): void {
    const f = this.labrumFrame(ctx, side);
    if (!f) return;
    // 内側の薄い縁から、外側の厚い縁、骨に付く面へ一周する (r, h)
    const section = [[-2.4, 0.3], [-1.2, 1.1], [0.1, 2.1], [1.2, 2.7], [2.1, 2.3], [2.4, 1], [2.1, -0.6], [1.2, -1.4], [0.2, -0.9], [-1.2, -0.1]];
    const [turns, m] = [120, section.length];
    const pos: number[] = [];
    const idx: number[] = [];
    for (let i = 0; i < turns; i++) {
      const deg = (i * 360) / turns;
      // 剥がれるのは 80°〜172° (前から下)
      const k = torn && !superior ? THREE.MathUtils.smoothstep(deg, 78, 100) * (1 - THREE.MathUtils.smoothstep(deg, 150, 174)) : 0;
      const lift = torn && superior ? slapLift(deg) : 0;
      const split = snyder && snyder > 2 ? slapLift(deg) : 0;
      const frayed = snyder === 1 ? slapLift(deg) * [0.2, 1.5, 0.6, 1.9, 0.1, 1.2, 1.7, 0.4][i % 8] : 0;
      for (const [r, h] of section) {
        // 3・4 型は、内側の縁が離れたあとの残り。1 型は、内側の縁だけがぎざぎざになる
        const inner = r < 0 ? Math.max(r, r + (0.5 - r) * split) + frayed * Math.min(1, -r / 1.2) : r;
        pos.push(...f.at(deg, inner + 4.2 * k + SLAP_MOVE[0] * lift, h - 4.5 * k + SLAP_MOVE[1] * lift).toArray());
      }
      for (let j = 0; j < m; j++) {
        const [a, b, c, d] = [i * m + j, i * m + ((j + 1) % m), ((i + 1) % turns) * m + j, ((i + 1) % turns) * m + ((j + 1) % m)];
        if (side === "L") idx.push(a, c, b, b, c, d);
        else idx.push(a, b, c, b, d, c);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, this.materials.meniscus);
    mesh.name = `labrum-${side}`;
    this.attach(ctx, `scapula_${side}`, f.at(90, 0, 0).toArray(), mesh);
    const long = superior ? this.bellyPath(ctx, "biceps_long", 16, side) : [];
    if (!long.length) return;
    // 長頭腱: 関節唇のうしろ寄りと前へ広がって付き、骨頭の上へ向かう所で切って見せる
    const moved = (p: THREE.Vector3, t: number) => (torn ? p.clone().add(f.at(0, SLAP_MOVE[0] * t, SLAP_MOVE[1] * t).sub(f.at(0, 0, 0))) : p);
    const root = f.at(0, 0.2, 1);
    const tendon: BellyPoint[] = [{ p: moved(root, 1), w: 5, h: 1.4 }, { p: moved(root.clone().lerp(long[1].p, 0.3), 1), w: 3.6, h: 1.5 }, ...long.slice(1, 4).map((q, i) => ({ ...q, p: moved(q.p, 0.6 - 0.3 * i) }))];
    const across = f.at(90, 0, 0).sub(f.at(270, 0, 0)).normalize();
    const g = new THREE.Group();
    g.name = `biceps-root-${side}`;
    this.addSlapFlaps(g, f, snyder);
    if (snyder === 4) {
      // 縦に裂けた腱。うしろの半分は付け根に残り、前の半分は柄と一緒に関節の中へ引き込まれる
      const half = (s: 1 | -1) => tendon.map((q, i): BellyPoint => ({ ...q, w: q.w * 0.48, p: q.p.clone().addScaledVector(across, s * q.w * 0.5).add(s > 0 && i < 4 ? f.at(0, SLAP_HANDLE[0] * [1, 0.75, 0.4, 0.12][i], SLAP_HANDLE[1] * [1, 0.9, 0.6, 0.2][i]).sub(f.at(0, 0, 0)).addScaledVector(across, [2.5, 2.2, 1, 0][i]) : new THREE.Vector3()) }));
      for (const s of [1, -1] as const) g.add(new THREE.Mesh(bellyTube(half(s), across, [2, 2], 1, 40), this.materials.tendon));
    } else g.add(new THREE.Mesh(bellyTube(tendon, across, [2, 2], 1, 40), this.materials.tendon));
    this.attach(ctx, `scapula_${side}`, f.at(0, 0, 0).toArray(), g);
  }

  /** 上方の関節唇のささくれ (1 型) と、バケツ柄状に外れた縁 (3・4 型) */
  private addSlapFlaps(g: THREE.Group, f: NonNullable<ReturnType<Implants["labrumFrame"]>>, snyder?: number): void {
    if (snyder === 1) {
      // 縁から関節の中へ垂れる細い房 [角度, 長さ, 傾き (度)]
      for (const [deg, long, lean] of [[-54, 3, 5], [-45, 4.4, -4], [-37, 3.4, 6], [-28, 5, 3], [-19, 3.6, -6], [-10, 4.6, 4], [2, 3.4, -4], [11, 4.4, 5], [20, 3.2, -5], [29, 3.8, 3]]) {
        const q = [0, 0.5, 1].map((t): BellyPoint => ({ p: f.at(deg + lean * t, -1.2 - long * t, 1.4 + 0.5 * Math.sin(Math.PI * t)), w: 0.95 - 0.55 * t, h: 0.6 - 0.3 * t }));
        g.add(new THREE.Mesh(bellyTube(q, f.at(deg + 90, 0, 0).sub(f.at(deg - 90, 0, 0)).normalize(), [0.6, 0.6]), this.materials.meniscus));
      }
    }
    if (snyder && snyder > 2) {
      const q = Array.from({ length: 13 }, (_, i): BellyPoint => {
        const t = i / 12;
        const b = Math.sin(Math.PI * t) ** 0.8;
        return { p: f.at(-66 + 112 * t, -0.8 + SLAP_HANDLE[0] * b, 1.2 + SLAP_HANDLE[1] * b), w: 0.9 + 0.7 * b, h: 0.8 + 0.4 * b };
      });
      g.add(new THREE.Mesh(bellyTube(q, f.n, [0.8, 0.8]), this.materials.meniscus));
    }
  }

  /**
   * 肩の関節包。関節窩の縁から上腕骨の解剖頸まで、骨頭を包む袋 (厚みとゆるみは推定)。
   * 正常は下がたるんで腋窩陥凹を作る。swollen: 厚く縮み、たるみが無い凍結肩。released: 関節窩の縁のすぐ外で一周切り離した状態。
   */
  private addShoulderCapsule(ctx: SceneContext, side: Side, frozen: boolean, released: boolean): void {
    const f = this.labrumFrame(ctx, side);
    const need = [`humeral_head_center_${side}`, `humeral_head_apex_${side}`];
    if (!f || !need.every((id) => ctx.atlas.landmarks.has(id))) return;
    const [c, apex] = need.map((id) => v3(ctx.local(id)));
    const radius = apex.distanceTo(c);
    const axis = apex.clone().sub(c).normalize();
    const up = new THREE.Vector3(0, 1, 0).addScaledVector(axis, -axis.y).normalize();
    const front = new THREE.Vector3().crossVectors(up, axis).multiplyScalar(side === "L" ? 1 : -1);
    const [turns, steps, thick] = [96, 20, frozen ? 3 : 1.4];
    /** 角度 deg (上から前へ) の、関節窩 (t = 0) から解剖頸 (t = 1) までの点。d: 袋の内側の面からの距離 */
    const at = (deg: number, t: number, d: number): THREE.Vector3 => {
      const r = (deg * Math.PI) / 180;
      const low = Math.max(0, -Math.cos(r)); // 下で 1
      const from = f.at(deg, 2.2, 0.4).sub(c);
      const neck = -0.12 - 0.26 * low;
      const to = axis.clone().multiplyScalar(neck).addScaledVector(up, Math.cos(r) * Math.sqrt(1 - neck * neck)).addScaledVector(front, Math.sin(r) * Math.sqrt(1 - neck * neck)).multiplyScalar(radius + 0.6 + 2.2 * Math.max(0, Math.cos(r)));
      const [a, b] = [from.clone().normalize(), to.clone().normalize()];
      const angle = a.angleTo(b);
      const dir = angle < 1e-3 ? a : a.clone().multiplyScalar(Math.sin((1 - t) * angle)).addScaledVector(b, Math.sin(t * angle)).normalize();
      const arch = Math.sin(Math.PI * t);
      const slack = frozen ? 0 : 14 * low ** 1.2 * arch ** 0.45 + 1.2 * arch;
      const reach = Math.max(from.length() + (to.length() - from.length()) * t, radius + 0.8 * Math.min(1, arch * 3));
      return c.clone().addScaledVector(dir, reach + slack + d);
    };
    const g = new THREE.Group();
    g.name = `shoulder-capsule-${side}`;
    const shell = (t0: number, t1: number) => {
      const ring = (t: number, d: number) => Array.from({ length: turns }, (_, i) => at((i * 360) / turns, t, d));
      const n = Math.max(2, Math.round(steps * (t1 - t0)));
      const ts = Array.from({ length: n + 1 }, (_, i) => t0 + ((t1 - t0) * i) / n);
      const taper = (t: number) => thick * (0.45 + 0.55 * Math.sin(Math.PI * Math.min(1, Math.max(0, t))) ** 0.5);
      const rings = [...ts.map((t) => ring(t, taper(t))), ...ts.reverse().map((t) => ring(t, 0))];
      g.add(new THREE.Mesh(loft([...rings, rings[0]]), frozen ? this.materials.frozenCapsule : this.materials.capsule));
    };
    if (released) {
      shell(0, 0.1);
      shell(0.3, 1);
    } else shell(0, 1);
    this.attach(ctx, `scapula_${side}`, f.at(180, 0, 0).toArray(), g);
  }

  /** 縁に打つアンカー (直径 3 mm ほど) か、そこから関節唇を回す糸。結び目は関節の外側に置く */
  private addLabrumRepair(ctx: SceneContext, side: Side, key: "labrum" | "slap", count: number, sutures: boolean): void {
    const f = this.labrumFrame(ctx, side);
    if (!f || !ctx.atlas.landmarks.has(`${key}_anchor${count}_${side}`)) return;
    const g = new THREE.Group();
    g.name = `${key}-${sutures ? "sutures" : "anchors"}-${side}`;
    for (let i = 1; i <= count; i++) {
      const id = `${key}_anchor${i}`;
      const [p, tip] = [v3(ctx.local(`${id}_${side}`)), v3(ctx.local(`${id}_tip_${side}`))];
      g.userData.axis ??= p.clone().sub(tip).normalize();
      if (!sutures) {
        g.add(cylinderBetween(p.clone().lerp(tip, 0.3), tip, 1.5, this.materials.ti));
        // 入口は面に沿った円で見せる
        g.add(cylinderBetween(p.clone().addScaledVector(f.n, -3), p.clone().addScaledVector(f.n, 0.35), 1.6, this.materials.carbon));
        continue;
      }
      const { deg } = ctx.atlas.landmark(`${id}_${side}`).meta as { deg: number };
      for (const s of [-1, 1]) {
        const over = [[-1.3, 1.5], [0, 2.6], [1.2, 3.2], [2.5, 2.7], [2.9, 1]].map(([r, h]) => f.at(deg + 3.5 * s * (1 - Math.max(0, r - 1) / 4), r, h));
        const line = [p.clone().addScaledVector(f.n, 0.3), ...over];
        g.add(new THREE.Mesh(buildTube(line, line.map(() => 0.42), 8, 8), this.materials.polyethylene));
      }
      const knot = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), this.materials.polyethylene);
      knot.position.copy(f.at(deg, 2.9, 1));
      g.add(knot);
    }
    this.attach(ctx, `scapula_${side}`, ctx.local(`${key}_anchor1_${side}`), g);
  }

  /**
   * 膝窩動脈。上 (内転筋腱裂孔) は大腿骨、下 (ヒラメ筋腱弓) は下腿と動き、その間は両方の動きを混ぜる。
   * injured: 膝のうしろで細くなり、その先へ血が流れない (傷つく位置と細さは推定)
   */
  private addPoplitealArtery(ctx: SceneContext, side: Side, injured: boolean): void {
    const ids = Array.from({ length: 9 }, (_, i) => `popliteal_artery${i + 1}_${side}`);
    if (!ids.every((id) => ctx.atlas.landmarks.has(id))) return;
    const points = ids.map((id) => ({ p: ctx.local(id), w: (ctx.atlas.landmark(id).meta as { tibial: number }).tibial }));
    const radii = injured ? [3.2, 3.2, 3.2, 3.1, 2.4, 1.3, 2.2, 2.6, 2.6] : points.map(() => 3.2);
    const parts = (injured ? [[0, 5], [5, 8]] : [[0, 8]]).map(([from, to], i) => {
      const mesh = new THREE.Mesh(new THREE.BufferGeometry(), i ? this.materials.stillArtery : this.materials.artery);
      mesh.name = `popliteal-artery-${side}-${i}`;
      this.addHeld(mesh);
      return { mesh, from, to };
    });
    let drawn = "";
    this.vessels.push((c) => {
      const q = points.map(({ p, w }) => anchorWorld(c, { bone: `femur_${side}`, p }).lerp(anchorWorld(c, { bone: `tibia_${side}`, p }), w));
      const key = q.map((x) => x.toArray().map((v) => v.toFixed(2)).join()).join();
      if (key === drawn) return;
      drawn = key;
      const curve = new THREE.CatmullRomCurve3(q, false, "centripetal");
      for (const { mesh, from, to } of parts) {
        const at = Array.from({ length: (to - from) * 6 + 1 }, (_, i) => from + i / 6);
        const k = (t: number) => Math.min(radii.length - 2, Math.floor(t));
        mesh.geometry.dispose();
        mesh.geometry = buildTube(at.map((t) => curve.getPoint(t / (q.length - 1))), at.map((t) => radii[k(t)] + (radii[k(t) + 1] - radii[k(t)]) * (t - k(t))), 16, 2);
      }
    });
  }

  /** 示指の基節骨の創外固定。ピンは骨折の両側に 2 本ずつ、伸筋腱を避けて橈背側から入れる */
  private addPhalanxFixator(ctx: SceneContext, side: Side, pins: boolean): void {
    const { frame, levels, center, dir, depth, length, bar } = PHALANX_FIXATOR;
    const f = limbAxes(ctx.atlas, `${frame}_${side}`);
    if (!f) return;
    const at = (u: number, out: number) => v3(fromLocal(f, [center[0] + dir[0] * out, u, center[1] + dir[2] * out]));
    const bone = `finger2_${side}`;
    if (pins) {
      levels.forEach((u, i) => {
        const g = new THREE.Group();
        g.name = `phalanx-fixator-pin${i + 1}-${side}`;
        g.add(cylinderBetween(at(u, -depth), at(u, length), 0.75, this.materials.ti));
        this.attach(ctx, bone, at(u, 0).toArray() as Vec3, g);
      });
      return;
    }
    const g = new THREE.Group();
    g.name = `phalanx-fixator-bar-${side}`;
    g.add(cylinderBetween(at(levels[0] + 5, bar), at(levels[3] - 5, bar), 1.7, this.materials.carbon));
    for (const u of levels) g.add(cylinderBetween(at(u + 1.7, bar), at(u - 1.7, bar), 3, this.materials.plate));
    this.attach(ctx, bone, at(levels[0], 0).toArray() as Vec3, g);
  }

  /** 外果の先から髄腔を上る腓骨の釘 / 外果の横止めスクリュー 2 本 (前から後ろへ) */
  private addFibularNail(ctx: SceneContext, side: Side, locks: boolean): void {
    const at = ([x, y, z]: Vec3) => new THREE.Vector3(side === "R" ? -x : x, y, z);
    const { path, radius, locks: screws } = FIBULAR_NAIL;
    if (locks) {
      screws.forEach(([a, b], i) => this.addLagScrewAlong(ctx, `fibula_${side}`, at(a), at(b), 2.7, `fibular-nail-lock${i + 1}-${side}`));
      return;
    }
    const pts = new THREE.CatmullRomCurve3(path.map(at)).getSpacedPoints(60);
    const g = new THREE.Group();
    g.name = `fibular-nail-${side}`;
    g.userData.axis = pts[0].clone().sub(pts[6]).normalize();
    g.add(new THREE.Mesh(buildTube(pts, pts.map((_, i) => (i > 57 ? radius.shaft - (i - 57) * 0.3 : radius.shaft + (radius.end - radius.shaft) * Math.max(0, Math.min(1, (16 - i) / 6)))), 24, 2), this.materials.ti));
    this.attach(ctx, `fibula_${side}`, at(path[1]).toArray() as Vec3, g);
  }

  /** 顆間窩から入れた逆行性の髄内釘 / 遠位 2 本 (外側から) と近位 2 本 (前から) の横止めスクリュー */
  private addRetrogradeNail(ctx: SceneContext, side: Side, locks: boolean): void {
    const at = ([x, y, z]: Vec3) => new THREE.Vector3(side === "R" ? -x : x, y, z);
    const { path, radius, distal, proximal } = RETROGRADE_NAIL;
    if (!locks) {
      const line = new THREE.CatmullRomCurve3(path.map(at)).getSpacedPoints(48);
      const g = new THREE.Group();
      line.slice(1).forEach((p, i) => g.add(cylinderBetween(line[i], p, i < 1 ? radius - 1 : radius, this.materials.ti, i > 46 ? radius - 1.5 : radius)));
      const nail = new THREE.Group();
      nail.name = `retrograde-nail-${side}`;
      nail.userData.axis = line[0].clone().sub(line[6]).normalize();
      nail.add(mergeParts(g, this.materials.ti));
      this.attach(ctx, `femur_${side}`, at(path[3]).toArray() as Vec3, nail);
      return;
    }
    [...distal, ...proximal].forEach(([a, b], i) => {
      const [p, q] = [at(a), at(b)];
      const d = p.clone().sub(q).normalize();
      const g = new THREE.Group();
      g.name = `retrograde-nail-lock${i + 1}-${side}`;
      g.userData.axis = d;
      g.add(cylinderBetween(p, q, 2.5, this.materials.rod));
      g.add(cylinderBetween(p.clone().addScaledVector(d, 2.5), p, 4, this.materials.rod));
      this.attach(ctx, `femur_${side}`, p.toArray() as Vec3, g);
    });
  }

  /** 橈骨の背側から手根をまたいで第3中手骨に届くプレート / 橈骨と中手骨のスクリュー 3 本ずつ */
  private addDorsalBridge(ctx: SceneContext, side: Side, screws: boolean): void {
    const at = ([x, y, z]: Vec3) => new THREE.Vector3(side === "R" ? -x : x, y, z);
    const out = v3(DORSAL_BRIDGE_PLATE.out);
    if (!screws) {
      const line = new THREE.CatmullRomCurve3(DORSAL_BRIDGE_PLATE.path.map(at)).getSpacedPoints(60);
      const g = new THREE.Group();
      g.name = `dorsal-bridge-plate-${side}`;
      g.userData.axis = out.clone();
      g.add(new THREE.Mesh(ribbon(line, out, () => 4), this.materials.plate));
      this.attach(ctx, `radius_${side}`, at(DORSAL_BRIDGE_PLATE.path[0]).toArray() as Vec3, g);
      return;
    }
    DORSAL_BRIDGE_PLATE.screws.forEach(([bone, a, b], i) => {
      const tip = at(b);
      const entry = at(a);
      const line = new THREE.CatmullRomCurve3(DORSAL_BRIDGE_PLATE.path.map(at)).getSpacedPoints(120);
      const near = line.reduce((m, p) => (Math.abs(p.y - entry.y) < Math.abs(m.y - entry.y) ? p : m));
      const top = entry.clone().addScaledVector(out, near.clone().sub(entry).dot(out) + 2);
      const g = new THREE.Group();
      g.name = `dorsal-bridge-screw${i + 1}-${side}`;
      g.userData.axis = out.clone();
      g.add(cylinderBetween(top, tip, 1.35, this.materials.ti));
      g.add(cylinderBetween(top.clone().addScaledVector(out, 0.8), top, 2.4, this.materials.ti));
      this.attach(ctx, `${bone}_${side}`, tip.toArray() as Vec3, g);
    });
  }

  /** ハローベスト。輪とピンと支柱は環椎 (頭と一緒に動く) に、ベストは胸椎に付ける */
  private addHalo(ctx: SceneContext, part: "haloRing" | "haloVest" | "haloRods"): void {
    const g = new THREE.Group();
    g.name = { haloRing: "halo-ring", haloVest: "halo-vest", haloRods: "halo-rods" }[part];
    if (part === "haloRing") {
      const loop = new THREE.CatmullRomCurve3(Array.from({ length: 48 }, (_, i) => v3(haloAt(i * 7.5))), true);
      const ring = new THREE.Mesh(new THREE.TubeGeometry(loop, 160, 5, 12, true), this.materials.carbon);
      g.add(ring);
      for (const p of HALO_PINS) {
        const [a, b] = haloPin(p).map(v3);
        const neck = b.clone().lerp(a, 0.2);
        g.add(cylinderBetween(a, neck, 2.6, this.materials.ti));
        g.add(cylinderBetween(b, neck, 0.6, this.materials.ti, 2.6));
        g.add(cylinderBetween(a, a.clone().lerp(b, 0.12), 4.4, this.materials.ti));
      }
    } else if (part === "haloRods") {
      for (const [a, b] of HALO_RODS.map((x) => x.map(v3))) {
        g.add(cylinderBetween(a.clone().add(new THREE.Vector3(0, 14, 0)), b, 4, this.materials.carbon));
        const out = new THREE.Vector3(0, 0, Math.sign(a.z - 6));
        for (const y of [740, 470]) {
          const q = a.clone().lerp(b, (740 - y) / 300);
          g.add(cylinderBetween(q.clone().addScaledVector(out, -9), q.clone().addScaledVector(out, 9), 7, this.materials.plate));
          // 下の留め具は、ベストの面まで届かせる
          if (y < 740) g.add(cylinderBetween(q, q.clone().addScaledVector(out, -30), 4.5, this.materials.plate));
        }
      }
    } else for (const front of [true, false]) {
      const rows = vestPanel(front);
      const cols = rows[0].length;
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.Float32BufferAttribute(rows.flat(2), 3));
      geometry.setIndex(rows.slice(1).flatMap((_, i) => Array.from({ length: cols - 1 }, (_, j) => [i * cols + j, i * cols + j + 1, (i + 1) * cols + j, i * cols + j + 1, (i + 1) * cols + j + 1, (i + 1) * cols + j]).flat()));
      geometry.computeVertexNormals();
      g.add(new THREE.Mesh(geometry, this.materials.vest));
    }
    const bone = part === "haloVest" ? "T6" : "C1";
    this.attach(ctx, bone, part === "haloVest" ? [0, 430, 10] : HALO_RING.center, g);
  }

  /** 軟骨を取った第2・3足根中足関節に詰めた骨の粒。関節の位置は、またぐプレートの真ん中の点から */
  private addTmtGraft(ctx: SceneContext, side: Side): void {
    for (const ray of [2, 3]) {
      const id = (x: string) => `tmt${ray}_plate${x}_${side}`;
      if (!["2", "2_tip", "3", "4"].every((x) => ctx.atlas.landmarks.has(id(x)))) continue;
      const at = (x: string) => v3(ctx.local(id(x)));
      const deep = at("2_tip").sub(at("2")).normalize();
      const across = deep.clone().cross(at("4").sub(at("2"))).normalize();
      const g = new THREE.Group();
      g.name = `tmt-graft${ray}-${side}`;
      for (const [i, d] of [3, 6.5, 10, 13.5].entries()) for (const x of i % 2 ? [-2.2, 2.2] : [-4, 0, 4]) {
        const chip = new THREE.Mesh(new THREE.IcosahedronGeometry(1.7, 0), this.materials.graft);
        chip.position.copy(at("3")).addScaledVector(deep, d).addScaledVector(across, x);
        chip.rotation.set(i, x, i + x);
        g.add(chip);
      }
      this.attach(ctx, `metatarsal${ray}_${side}`, ctx.local(id("4")), g);
    }
  }

  /** 外側楔状閉鎖式の高位脛骨骨切りのプレート。楔を閉じたあとの骨の面に沿わせる */
  private addClosingWedgePlate(ctx: SceneContext, side: Side): void {
    const f = limbAxes(ctx.atlas, `tibia_${side}`);
    if (!f) return;
    const { points, screws } = CLOSING_WEDGE_PLATE;
    const spots: Record<string, Vec3> = {};
    points.forEach((p, i) => (spots[`closing_plate${i + 1}_${side}`] = fromLocal(f, p)));
    for (const [i, tip] of screws) spots[`closing_plate${i}_tip_${side}`] = fromLocal(f, tip);
    const normals = points.map((_, i) => {
      const [p, q] = [points[Math.max(0, i - 1)], points[Math.min(points.length - 1, i + 1)]];
      return v3(f.left).multiplyScalar(p[1] - q[1]).addScaledVector(v3(f.up), q[0] - p[0]).normalize().toArray() as Vec3;
    });
    this.addContouredPlate(ctx, { bone: `tibia_${side}`, prefix: "closing_plate", side, points: points.length, screws: screws.map(([i]) => i), ends: [4, 5], radius: 1.9, name: "closing-wedge-plate", spots, normals, lift: 0.6, posed: true }, () => ({ half: 5.5, across: v3(f.ant), twist: 1 }));
  }

  /** 膝蓋骨の前に縦に並べる 2 枚の小さなプレートとスクリュー */
  private addPatellaPlates(ctx: SceneContext, side: Side): void {
    const f = limbAxes(ctx.atlas, `patella_${side}`);
    if (!f) return;
    PATELLA_PLATES.forEach(({ l, points, screws }, k) => {
      const prefix = `patella_plate${k + 1}_`;
      const spots: Record<string, Vec3> = {};
      // 面の向きは、上下の傾きから
      const normals = points.map((_, i) => {
        const [p, q] = [points[Math.max(0, i - 1)], points[Math.min(points.length - 1, i + 1)]];
        return v3(f.up).multiplyScalar(p[1] - q[1]).negate().addScaledVector(v3(f.ant), p[0] - q[0]).normalize().toArray() as Vec3;
      });
      points.forEach(([u, a], i) => (spots[`${prefix}${i + 1}_${side}`] = fromLocal(f, [l, u, a])));
      for (const [i, d] of screws) spots[`${prefix}${i}_tip_${side}`] = fromLocal(f, [l, points[i - 1][0], points[i - 1][1] - d]);
      this.addContouredPlate(ctx, { bone: `patella_${side}`, prefix, side, points: points.length, screws: screws.map(([i]) => i), ends: [2.5, 2.5], radius: 1.1, name: `patella-plate${k + 1}`, spots, normals, lift: 0.4 }, () => ({ half: 2.6, across: v3(f.left), twist: 1 }));
    });
  }

  /** 橈骨遠位端骨折を留める鋼線 (太さ 1.6 mm)。手前の端は骨の外に出しておく */
  private addDistalRadiusWires(ctx: SceneContext, side: Side): void {
    const at = ([x, y, z]: Vec3) => new THREE.Vector3(side === "R" ? -x : x, y, z);
    DISTAL_RADIUS_WIRES.forEach(([a, b], i) => {
      const g = new THREE.Group();
      g.name = `distal-radius-wire${i + 1}-${side}`;
      g.userData.axis = at(a).sub(at(b)).normalize();
      g.add(cylinderBetween(at(a), at(b), 0.8, this.materials.ti));
      this.attach(ctx, `radius_${side}`, at(b).toArray() as Vec3, g);
    });
  }

  /** 創外固定のピン 4 本 / それをつなぐ 1 本の棒と留め具。thick・thin: 近位・遠位のピンの半径 (太さは推定) */
  private addBarFixator(ctx: SceneContext, side: Side, pins: boolean, spec: typeof WRIST_FIXATOR, name: string, thick: number, thin = thick): void {
    const mirror = side === "R" ? -1 : 1;
    const { dir, depth, length, bar } = spec;
    const d = new THREE.Vector3(dir[0] * mirror, dir[1], dir[2]);
    const at = spec.pins.map(([bone, [x, y, z]]) => ({ bone: `${bone}_${side}`, p: new THREE.Vector3(x * mirror, y, z) }));
    if (pins) {
      at.forEach(({ bone, p }, i) => {
        const g = new THREE.Group();
        g.name = `${name}-pin${i + 1}-${side}`;
        g.userData.axis = d.clone();
        g.add(cylinderBetween(p.clone().addScaledVector(d, -depth[i]), p.clone().addScaledVector(d, length), i < 2 ? thick : thin, this.materials.ti));
        this.attach(ctx, bone, p.toArray() as Vec3, g);
      });
      return;
    }
    const g = new THREE.Group();
    g.name = `${name}-bar-${side}`;
    const on = at.map(({ p }) => p.clone().addScaledVector(d, bar));
    const along = on[3].clone().sub(on[0]).normalize();
    g.add(cylinderBetween(on[0].clone().addScaledVector(along, -14), on[3].clone().addScaledVector(along, 14), 2 + thick, this.materials.carbon));
    for (const p of on) g.add(cylinderBetween(p.clone().addScaledVector(along, -4), p.clone().addScaledVector(along, 4), thick * 4, this.materials.plate));
    this.attach(ctx, at[0].bone, at[0].p.toArray() as Vec3, g);
  }

  /** 足関節をまたぐデルタ型の創外固定。棒は、脛骨のピンをつなぐ 1 本と、そこから踵骨のピンの両端へ下りる 2 本 */
  private addAnkleFixator(ctx: SceneContext, side: Side, pins: boolean): void {
    if (!ctx.atlas.landmarks.has(`ankle_fixator_pin1_${side}`)) return;
    const at = (x: string) => v3(ctx.local(`ankle_fixator_${x}_${side}`));
    const [tibia, heel] = [`tibia_${side}`, `calcaneus_${side}`];
    const [lateral, medial] = [at("heel_lateral"), at("heel_medial")];
    if (pins) {
      const pin = (bone: string, a: THREE.Vector3, b: THREE.Vector3, name: string) => {
        const g = new THREE.Group();
        g.name = `ankle-fixator-pin-${name}-${side}`;
        g.userData.axis = a.clone().sub(b).normalize();
        g.add(cylinderBetween(a, b, 2.5, this.materials.ti));
        this.attach(ctx, bone, b.toArray(), g);
      };
      for (const i of [1, 2]) pin(tibia, at(`pin${i}`), at(`pin${i}_tip`), `${i}`);
      pin(heel, medial, lateral, "heel");
      return;
    }
    const g = new THREE.Group();
    g.name = `ankle-fixator-bars-${side}`;
    const bar = (a: THREE.Vector3, b: THREE.Vector3, over: number) => {
      const d = b.clone().sub(a).setLength(over);
      g.add(cylinderBetween(a.clone().sub(d), b.clone().add(d), 5, this.materials.carbon));
    };
    const clamp = (p: THREE.Vector3, along: THREE.Vector3, size = 8) => g.add(cylinderBetween(p.clone().addScaledVector(along, -size), p.clone().addScaledVector(along, size), 8.5, this.materials.plate));
    const [low, high] = [1, 2].map((i) => at(`pin${i}`).lerp(at(`pin${i}_tip`), 12 / at(`pin${i}`).distanceTo(at(`pin${i}_tip`))));
    const down = low.clone().sub(high).normalize();
    const across = lateral.clone().sub(medial).normalize();
    bar(high, low.clone().addScaledVector(down, 34), 12);
    for (const p of [low, high]) clamp(p, down);
    [medial, lateral].forEach((end, i) => {
      const s = i ? 1 : -1;
      const top = low.clone().addScaledVector(down, 16 + 16 * i).addScaledVector(across, s * 11);
      const foot = end.clone().addScaledVector(across, -s * 12);
      bar(top, foot, 10);
      clamp(foot, foot.clone().sub(top).normalize());
      g.add(cylinderBetween(top.clone().addScaledVector(across, -s * 15), top.clone().addScaledVector(across, s * 6), 8, this.materials.plate));
    });
    this.attach(ctx, tibia, at("pin2_tip").toArray(), g);
  }

  /** 脛骨遠位のプレート。前外側は頭が広く、関節面のすぐ上に並べたスクリューで骨片を支える */
  private addPilonPlate(ctx: SceneContext, side: Side, face: "anterolateral" | "medial"): void {
    const front = face === "anterolateral";
    this.addContouredPlate(ctx, { bone: `tibia_${side}`, prefix: `pilon_${face}`, side, points: 7, screws: [5, 6, 7], ends: [front ? 4 : 5, 7], radius: 1.75, name: `pilon-${face}-plate`, lift: 0.8 }, (q, p) => ({ half: 5.5 + (front ? 8 : 1.5) * (1 - THREE.MathUtils.smoothstep(q.distanceTo(p[0]), 5, 20)) }));
    if (front) for (const i of [1, 2, 3]) this.addLimbScrew(ctx, `tibia_${side}`, `pilon_raft${i}`, side, 3.5, `pilon_anterolateral5_${side}`);
  }

  /** 骨盤の前方創外固定のピン (太さ 6 mm) */
  private addPelvicFixatorPin(ctx: SceneContext, side: Side): void {
    if (!ctx.atlas.landmarks.has(`pelvic_fixator_tip_${side}`)) return;
    const [a, b] = ["end", "tip"].map((x) => v3(ctx.local(`pelvic_fixator_${x}_${side}`)));
    const g = new THREE.Group();
    g.name = `pelvic-fixator-pin-${side}`;
    g.userData.axis = a.clone().sub(b).normalize();
    g.add(cylinderBetween(a, b, 3, this.materials.ti));
    this.attach(ctx, `hip_${side}`, b.toArray(), g);
  }

  /** 左右のピンの端から前へ出て、お腹の前でつなぐ棒 (形は推定) */
  private addPelvicFixatorBars(ctx: SceneContext): void {
    if (!ctx.atlas.landmarks.has("pelvic_fixator_end_L")) return;
    const g = new THREE.Group();
    g.name = "pelvic-fixator-bars";
    const [left, right] = (["L", "R"] as const).map((s) => v3(ctx.local(`pelvic_fixator_end_${s}`)).lerp(v3(ctx.local(`pelvic_fixator_tip_${s}`)), 0.07));
    const front = left.clone().add(right).multiplyScalar(0.5).add(new THREE.Vector3(0, 34, 58));
    for (const p of [left, right]) {
      const d = front.clone().sub(p).normalize();
      const side = Math.sign(d.x);
      // 2 本の棒は、前で上下にずらして交わらせる
      const [a, b] = [p.clone().addScaledVector(d, -16), front.clone().addScaledVector(d, 18)].map((q) => q.add(new THREE.Vector3(0, side * 5.5, 0)));
      g.add(cylinderBetween(a, b, 5, this.materials.carbon));
      g.add(cylinderBetween(p.clone().addScaledVector(d, -9), p.clone().addScaledVector(d, 9), 9, this.materials.plate));
    }
    g.add(cylinderBetween(front.clone().add(new THREE.Vector3(0, -13, 0)), front.clone().add(new THREE.Vector3(0, 13, 0)), 9, this.materials.plate));
    this.attach(ctx, "hip_R", ctx.local("pelvic_fixator_tip_R"), g);
  }

  /** 膝をまたぐ創外固定。ピンは太さ 5 mm、棒は 11 mm。ピンは両側の骨に 2 本ずつ (棒と留め具の形は推定) */
  /** 脛骨の座標の点 p が、at の骨片といっしょに動いたあとの位置 (いちばん近位の骨片の中での座標) */
  private carried(ctx: SceneContext, side: Side, p: Vec3, at: Vec3, home: THREE.Object3D): THREE.Vector3 {
    const seg = ctx.segmentFor(`tibia_${side}`, at);
    seg.updateWorldMatrix(true, false);
    return home.worldToLocal(seg.localToWorld(v3(p)));
  }

  /** 下腿の輪状の創外固定。輪は骨片に鋼線で留め、輪どうしをねじ棒でつなぐ (輪の高さ・大きさと鋼線の向きは推定) */
  private addRingFixator(ctx: SceneContext, side: Side, transport: boolean): void {
    const bone = `tibia_${side}`;
    const f = limbAxes(ctx.atlas, bone);
    if (!f) return;
    const [inner, outer] = [76, 89];
    const mid = (inner + outer) / 2;
    const levels = transport ? [-20, -54, -150, -288, -332] : [-20, -54, -232, -326];
    // 骨の軸 (輪ごと) と、輪の中心。下腿の筋がうしろと外側にあるので、輪は骨よりうしろにずらす
    const shaft = (u: number): [number, number] => [THREE.MathUtils.mapLinear(u, -80, -330, 9, -1), THREE.MathUtils.mapLinear(u, -80, -330, 16, 8)];
    const center = (u: number): Vec3 => [6, u, -8];
    const home = ctx.segmentFor(bone, fromLocal(f, [0, levels[0], 8]));
    home.updateWorldMatrix(true, false);
    const shape = new THREE.Shape().absarc(0, 0, outer, 0, Math.PI * 2);
    shape.holes.push(new THREE.Path().absarc(0, 0, inner, 0, Math.PI * 2));
    for (let i = 0; i < 28; i++) {
      const t = ((i + 0.5) / 28) * Math.PI * 2;
      shape.holes.push(new THREE.Path().absarc(Math.cos(t) * mid, Math.sin(t) * mid, 3, 0, Math.PI * 2));
    }
    const disc = new THREE.ExtrudeGeometry(shape, { depth: 5, bevelEnabled: false, curveSegments: 48 });
    const basis = new THREE.Matrix4().makeBasis(v3(f.left), v3(f.ant), v3(f.left).cross(v3(f.ant)));
    levels.forEach((u, i) => {
      const [l, a] = shaft(u);
      const at = fromLocal(f, [l, u, a]);
      const g = new THREE.Group();
      g.name = `ring-fixator-${i + 1}-${side}`;
      const ring = new THREE.Mesh(disc, this.materials.plate);
      ring.quaternion.setFromRotationMatrix(basis);
      ring.position.copy(v3(fromLocal(f, center(u)))).addScaledVector(v3(f.left).cross(v3(f.ant)), -2.5);
      g.add(ring);
      // 骨の中心で交わる 2 本の鋼線。端は輪の上で留める
      [-28, 32].forEach((deg, j) => {
        const [c, s] = [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
        const [x, z] = [l - 6, a + 8];
        const b = x * c + z * s;
        const r = Math.sqrt(b * b - (x * x + z * z - mid * mid));
        const y = u + (j ? 4 : -4);
        const ends = [-b - r, -b + r].map((t) => v3(fromLocal(f, [l + c * t, y, a + s * t])));
        g.add(cylinderBetween(ends[0], ends[1], 1.2, this.materials.ti));
        for (const e of ends) g.add(cylinderBetween(e.clone().addScaledVector(v3(f.up), -4), e.clone().addScaledVector(v3(f.up), 4), 4, this.materials.ti));
      });
      this.attach(ctx, bone, at, g);
    });
    const rods = new THREE.Group();
    rods.name = `ring-fixator-rods-${side}`;
    for (const deg of [35, 145, 215, 325]) {
      const t = (deg * Math.PI) / 180;
      const [first, last] = [levels[0], levels[levels.length - 1]].map((u) => this.carried(ctx, side, fromLocal(f, [6 + Math.cos(t) * mid, u, -8 + Math.sin(t) * mid]), fromLocal(f, [shaft(u)[0], u, shaft(u)[1]]), home));
      const dir = last.clone().sub(first).normalize();
      rods.add(cylinderBetween(first.clone().addScaledVector(dir, -9), last.clone().addScaledVector(dir, 9), 2.8, this.materials.rod));
    }
    this.attach(ctx, bone, fromLocal(f, [0, levels[0], 8]), rods);
  }

  /** 先天性脛骨偽関節を貫く細いロッド (直径 5 mm。推定)。髄内釘と同じ通り道で、近位の骨片に付ける */
  private addTibialRod(ctx: SceneContext, side: Side): void {
    const pts = new THREE.CatmullRomCurve3([1, 2, 3, 4, 5].map((i) => v3(ctx.local(`tibial_nail${i}_${side}`)))).getSpacedPoints(50);
    const g = new THREE.Group();
    for (let i = 0; i < 50; i++) g.add(cylinderBetween(pts[i], pts[i + 1], 2.5, this.materials.ti, i === 49 ? 1.5 : 2.5));
    const mesh = new THREE.Group();
    mesh.name = `tibial-rod-${side}`;
    mesh.userData.axis = pts[0].clone().sub(pts[6]).normalize();
    mesh.add(mergeParts(g, this.materials.ti));
    this.attach(ctx, `tibia_${side}`, ctx.local(`tibial_nail1_${side}`), mesh);
  }

  /** 先天性脛骨偽関節を包むもの。graft: つなぎ目を包む移植骨、それ以外は、厚くなった骨膜と線維の組織 (大きさと形は推定) */
  private addTibialCuff(ctx: SceneContext, side: Side, graft: boolean): void {
    const f = limbAxes(ctx.atlas, `tibia_${side}`);
    if (!f) return;
    const [l0, u0, a0] = CPT.tibia;
    const [mid, half, thick] = graft ? [u0 + 8, 20, 6] : [u0, 19, 5];
    const rings = Array.from({ length: 29 }, (_, i) => {
      const t = i / 14 - 1;
      return Array.from({ length: 48 }, (_, j) => {
        const q = (j / 48) * 2 * Math.PI;
        const r = 5 + thick * Math.sqrt(Math.max(0, 1 - t ** 4)) * (1 + 0.09 * Math.sin(3 * q + 4 * t) + 0.06 * Math.sin(5 * q - 6 * t));
        return v3(fromLocal(f, [l0 + r * Math.cos(q), mid + half * t, a0 + r * Math.sin(q)]));
      });
    });
    const mesh = new THREE.Mesh(loft(rings), graft ? this.materials.cuffGraft : this.materials.stemMembrane);
    mesh.name = `tibial-${graft ? "cuff-graft" : "hamartoma"}-${side}`;
    this.attach(ctx, `tibia_${side}`, ctx.local(`tibial_nail1_${side}`), mesh);
  }

  /** 骨延長でできる新しい骨。骨切りの断面 (このモデルの脛骨から測った) を、開いた骨片の間につなぐ */
  private addTibialRegenerate(ctx: SceneContext, side: Side, mature: boolean): void {
    const bone = `tibia_${side}`;
    const f = limbAxes(ctx.atlas, bone);
    if (!f) return;
    const outline = [13.1, 15, 18.6, 19.8, 16.9, 14.2, 12.2, 11.4, 12, 13.3, 14.7, 15.8, 16.3, 16.8, 17.2, 16.3, 15.2, 14, 13.6, 12.8];
    const [cl, ca] = side === "L" ? [9.2, 14.1] : [8, 17.8];
    const above = fromLocal(f, [cl, CORTICOTOMY + 6, ca]);
    const below = fromLocal(f, [cl, CORTICOTOMY - 6, ca]);
    const home = ctx.segmentFor(bone, above);
    home.updateWorldMatrix(true, false);
    const middle = fromLocal(f, [cl, CORTICOTOMY, ca]);
    const gap = this.carried(ctx, side, middle, below, home).distanceTo(v3(middle));
    if (gap < 1) return;
    const N = 12;
    const rows = Array.from({ length: N + 1 }, (_, i) => {
      const t = i / N;
      const waist = (mature ? 1.02 : 1) - (mature ? 0.03 : 0.1) * Math.sin(t * Math.PI); // 硬くなった骨は、やわらかい骨を包む
      return outline.map((r, j) => {
        const q = (j / outline.length) * Math.PI * 2;
        const p = fromLocal(f, [cl + Math.cos(q) * r * waist, CORTICOTOMY, ca + Math.sin(q) * r * waist]);
        return v3(p).lerp(this.carried(ctx, side, p, below, home), t);
      });
    });
    const mesh = new THREE.Mesh(loft(rows), mature ? this.materials.ossicle : this.materials.callus);
    mesh.name = `tibial-regenerate-${side}`;
    this.attach(ctx, bone, above, mesh);
  }

  private addKneeFixator(ctx: SceneContext, side: Side, pins: boolean): void {
    const at = (bone: string, i: number, tip = "") => v3(ctx.local(`fixator_${bone}_pin${i}${tip}_${side}`));
    if (!ctx.atlas.landmarks.has(`fixator_femur_pin1_${side}`)) return;
    if (pins) {
      for (const bone of ["femur", "tibia"]) for (const i of [1, 2]) {
        const [a, b] = [at(bone, i), at(bone, i, "_tip")];
        const g = new THREE.Group();
        g.name = `fixator-pin-${bone}-${i}-${side}`;
        g.userData.axis = a.clone().sub(b).normalize();
        g.add(cylinderBetween(a, b, 2.5, this.materials.ti));
        this.attach(ctx, `${bone}_${side}`, b.toArray(), g);
      }
      return;
    }
    const g = new THREE.Group();
    g.name = `fixator-bars-${side}`;
    const clamp = (p: THREE.Vector3, along: THREE.Vector3, size: number) => g.add(cylinderBetween(p.clone().addScaledVector(along, -size), p.clone().addScaledVector(along, size), 9, this.materials.plate));
    // ピンに沿って外の端から 14 mm 内側で棒を留め、2 本の棒の膝側の端を 3 本目でつなぐ
    const ends = ["femur", "tibia"].map((bone) => {
      const [far, near] = [1, 2].map((i) => at(bone, i).lerp(at(bone, i, "_tip"), 14 / at(bone, i).distanceTo(at(bone, i, "_tip"))));
      const dir = near.clone().sub(far).normalize();
      const end = near.clone().addScaledVector(dir, 44);
      g.add(cylinderBetween(far.clone().addScaledVector(dir, -18), end.clone().addScaledVector(dir, 12), 5.5, this.materials.carbon));
      for (const p of [far, near]) clamp(p, dir, 8);
      return end;
    });
    const span = ends[1].clone().sub(ends[0]).normalize();
    // つなぐ棒は、2 本の棒の外側にずらして重ならないようにする
    const out = at("femur", 2).sub(at("femur", 2, "_tip")).normalize().multiplyScalar(12);
    const [a, b] = ends.map((e) => e.clone().add(out));
    g.add(cylinderBetween(a.clone().addScaledVector(span, -14), b.clone().addScaledVector(span, 14), 5.5, this.materials.carbon));
    ends.forEach((e) => g.add(cylinderBetween(e.clone().addScaledVector(out, -0.6), e.clone().addScaledVector(out, 1.6), 9, this.materials.plate)));
    this.attach(ctx, `femur_${side}`, at("femur", 1, "_tip").toArray(), g);
  }

  /** 手根管を通る 9 本の屈筋腱。swollen: 滑膜がむくみ、浅いほうの腱が前へ押される (厚み・量は推定) */
  private addLegCompartments(ctx: SceneContext, side: Side, swollen: boolean, released: boolean): void {
    if (!ctx.atlas.landmarks.has(`leg_crest1_${side}`)) return;
    const k = side === "L" ? 1 : -1;
    const N = 9;
    const sections = Array.from({ length: N }, (_, i) => {
      const at = (key: string): P2 => {
        const p = ctx.local(`leg_${key}${i + 1}_${side}`);
        return [p[0] * k, p[2]];
      };
      const corners = { crest: at("crest"), medial: at("medial"), lateral: at("lateral"), fibulaFront: at("fibula_front"), fibulaInner: at("fibula_inner"), fibulaBack: at("fibula_back") };
      return { y: ctx.local(`leg_crest${i + 1}_${side}`)[1], s: legSection(corners, i / (N - 1), { swell: swollen ? 4 : released ? 2 : 0, released }) };
    });
    const g = new THREE.Group();
    g.name = `leg-compartments-${side}`;
    // 切り口は、皮膚・筋膜・筋・骨・神経と血管の順に上へ重ねる
    const part = (name: string, material: THREE.Material, drop: number, pick: (s: LegSection) => P2[]) => {
      const mesh = new THREE.Mesh(loft(sections.map(({ y, s }) => pick(s).map(([u, z]) => new THREE.Vector3(u * k, y, z)))), material);
      mesh.name = `leg-${name}-${side}`;
      mesh.userData.drop = drop;
      g.add(mesh);
    };
    const m = this.materials;
    sections[0].s.skin.forEach((_, i) => part(`skin${i}`, m.skin, 0.3, (s) => s.skin[i]));
    const colors = { anterior: m.muscleA, lateral: m.muscleB, deepPosterior: m.muscleC, superficialPosterior: m.muscleD };
    for (const c of COMPARTMENTS) {
      part(`fascia-${c}`, m.fascia, 0.25, (s) => s.fascia[c]);
      part(c, colors[c], 0.2, (s) => s.muscles[c]);
    }
    const line = (name: string, r: number, material: THREE.Material, pick: (s: LegSection) => P2) => {
      const q = sections.map(({ y, s }) => ({ p: new THREE.Vector3(pick(s)[0] * k, y, pick(s)[1]), w: r, h: r }));
      const mesh = new THREE.Mesh(bellyTube(q, new THREE.Vector3(1, 0, 0), [1, 1]), material);
      mesh.name = `leg-${name}-${side}`;
      g.add(mesh);
    };
    const nerve = swollen ? m.pressedNerve : m.nerve;
    line("deep-peroneal-nerve", 1.4, nerve, (s) => s.nerves.deepPeroneal);
    line("superficial-peroneal-nerve", 1.4, nerve, (s) => s.nerves.superficialPeroneal);
    line("tibial-nerve", 2.4, nerve, (s) => s.nerves.tibial);
    line("anterior-tibial-artery", 1.4, m.artery, (s) => s.arteries.anteriorTibial);
    line("posterior-tibial-artery", 1.5, m.artery, (s) => s.arteries.posteriorTibial);
    line("peroneal-artery", 1.3, m.artery, (s) => s.arteries.peroneal);
    this.attach(ctx, `tibia_${side}`, ctx.local(`leg_crest5_${side}`), g);
  }

  /** 開放骨折の傷 (Gustilo–Anderson 分類)。透かした皮膚に傷を開け、骨膜・筋・前脛骨動脈の傷みを型ごとに変える。type がなければ傷のない下腿 */
  private addOpenWound(ctx: SceneContext, side: Side, type?: GustiloType): void {
    if (!ctx.atlas.landmarks.has(`leg_crest1_${side}`)) return;
    const k = side === "L" ? 1 : -1;
    const N = 9;
    const FINE = 4; // 傷んだ範囲の端がなめらかに合うように、輪切りのあいだを細かくする
    const at = (key: string, i: number): P3 => {
      const a = Math.min(N - 2, Math.floor(i));
      const [p, q] = [a, a + 1].map((x) => v3(ctx.local(`leg_${key}${x + 1}_${side}`)));
      return p.lerp(q, i - a).toArray() as P3;
    };
    const sections = Array.from({ length: (N - 1) * FINE + 1 }, (_, j) => {
      const i = j / FINE;
      const c = (key: string): P2 => ((p) => [p[0] * k, p[2]] as P2)(at(key, i));
      const corners = { crest: c("crest"), medial: c("medial"), lateral: c("lateral"), fibulaFront: c("fibula_front"), fibulaInner: c("fibula_inner"), fibulaBack: c("fibula_back") };
      return { y: at("crest", i)[1], s: legSection(corners, i / (N - 1)) };
    });
    const center = ctx.local(`leg_crest6_${side}`)[1] - 18; // 骨折の高さ
    const wound = type && GUSTILO_WOUNDS[type];
    const m = this.materials;
    const g = new THREE.Group();
    g.name = `open-wound-${side}`;
    const add = (name: string, geometry: THREE.BufferGeometry, material: THREE.Material) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.name = `wound-${name}-${side}`;
      g.add(mesh);
      return mesh;
    };
    const muscle = (c: "anterior" | "superficialPosterior", part: typeof sections, material: THREE.Material, name: string) => add(name, loft(part.map(({ y, s }) => s.muscles[c].map(([u, z]) => new THREE.Vector3(u * k, y, z))), part === sections), material);
    muscle("superficialPosterior", sections, m.muscleD, "calf");
    if (wound?.muscle) {
      const [a, b] = [sections.findIndex((x) => x.y < center + wound.muscle), sections.findIndex((x) => x.y < center - wound.muscle)];
      muscle("anterior", sections.slice(0, a + 1), m.muscleA, "anterior-upper");
      muscle("anterior", sections.slice(a, b + 1), m.bruised, "anterior-damaged");
      muscle("anterior", sections.slice(b), m.muscleA, "anterior-lower");
    } else muscle("anterior", sections, m.muscleA, "anterior");
    const vessel = (name: string, part: typeof sections, pick: (s: LegSection) => P2) => add(name, bellyTube(part.map(({ y, s }) => ({ p: new THREE.Vector3(pick(s)[0] * k, y, pick(s)[1]), w: 1.8, h: 1.8 })), new THREE.Vector3(1, 0, 0), [1, 1]), m.artery);
    const front = (s: LegSection) => s.arteries.anteriorTibial;
    const tear = center + 28; // 正面から骨に隠れない高さで途切れさせる
    if (wound?.artery) {
      vessel("anterior-tibial-artery-upper", sections.filter((x) => x.y > tear + wound.artery / 2), front);
      vessel("anterior-tibial-artery-lower", sections.filter((x) => x.y < tear - wound.artery / 2), front);
    } else vessel("anterior-tibial-artery", sections, front);
    vessel("posterior-tibial-artery", sections, (s) => s.arteries.posteriorTibial);
    if (type && wound) {
      const surfaces = openWoundSurfaces(sections.map(({ y, s }) => ({ y, outline: s.outline })), center, type);
      const rings = (r: P3[][]) => r.map((ring) => ring.map(([u, y, z]) => new THREE.Vector3(u * k, y, z)));
      add("skin", loftOpen(rings(surfaces.outer)), m.clearSkin).renderOrder = 3;
      if (wound.covered) add("film", loftOpen(rings(surfaces.film)), m.periosteum).renderOrder = 2;
      const edge = new THREE.CatmullRomCurve3(rings([surfaces.rim])[0], true);
      add("edge", new THREE.TubeGeometry(edge, 192, type === "I" ? 0.8 : 1.5, 8, true), m.woundEdge);
    } else add("skin", loftOpen(sections.map(({ y, s }) => outset(s.outline, 4.2).map(([u, z]) => new THREE.Vector3(u * k, y, z)))), m.clearSkin).renderOrder = 3;
    this.attach(ctx, `tibia_${side}`, ctx.local(`leg_crest5_${side}`), g);
  }

  private addCarpalTendons(ctx: SceneContext, side: Side, swollen: boolean): void {
    const g = new THREE.Group();
    g.name = `carpal-tendons-${side}`;
    const across = new THREE.Vector3(1, 0, 0);
    for (const key of ["fdp2", "fdp3", "fdp4", "fdp5", "fds2", "fds3", "fds4", "fds5", "fpl"]) {
      const q = this.bellyPath(ctx, `carpal_${key}_`, 9, side);
      if (!q.length) return;
      if (swollen && key.startsWith("fds")) for (const i of [2, 3, 4, 5]) q[i].p.z += 0.6;
      const tendon = new THREE.Mesh(bellyTube(q, across, [1, 1]), key.startsWith("fds") ? this.materials.membrane : this.materials.tendon);
      tendon.name = `carpal-${key}-${side}`;
      g.add(tendon);
      if (!swollen) continue;
      const sheath = new THREE.Mesh(bellyTube(q.slice(1, 7).map((x) => ({ p: x.p, w: x.w + 0.6, h: x.h + 0.45 })), across, [10, 10]), this.materials.synovium);
      sheath.name = `carpal-synovium-${key}-${side}`;
      sheath.userData.sheath = true;
      g.add(sheath);
    }
    this.attach(ctx, `capitate_${side}`, ctx.local(`carpal_tunnel_${side}`), g);
  }

  /** 正中神経と手のひらの枝。swollen: 支帯の下で平たくなり、手前がふくらむ (断面積 約 7 → 10〜15 mm2。PMC9839559。形は推定) */
  private addMedianNerve(ctx: SceneContext, side: Side, pressed: boolean): void {
    const q = this.bellyPath(ctx, "median_nerve", 7, side);
    if (!q.length) return;
    if (pressed) {
      [q[1].w, q[1].h] = [2.5, 1.35];
      [q[2].w, q[2].h] = [3.0, 1.3];
      for (const i of [3, 4]) {
        [q[i].w, q[i].h] = [3.4, 0.6];
        q[i].p.z += 0.6;
      }
    }
    const g = new THREE.Group();
    g.name = `median-nerve-${side}`;
    const across = new THREE.Vector3(1, 0, 0);
    const material = pressed ? this.materials.pressedNerve : this.materials.nerve;
    g.add(new THREE.Mesh(bellyTube(q, across, [1, 3]), material));
    for (const key of ["thumb", "web23", "web34", "motor"]) g.add(new THREE.Mesh(bellyTube(this.bellyPath(ctx, `median_${key}`, 4, side), across, [1, 1]), material));
    this.attach(ctx, `capitate_${side}`, ctx.local(`carpal_tunnel_${side}`), g);
  }

  /** 肘の尺骨神経。pressed: Osborne 靱帯の下でつぶれ、手前がふくらむ (断面積 約 7 → 15 mm2。PMC10382899。形は推定)、moved: 内側上顆の前へ移した通り道 */
  private addUlnarNerve(ctx: SceneContext, side: Side, pressed: boolean, moved: boolean): void {
    const q = this.bellyPath(ctx, moved ? "ulnar_nerve_front" : "ulnar_nerve", 11, side);
    if (!q.length) return;
    if (pressed) {
      const size: [number, number, number][] = [[2, 1.8, 1.5], [3, 2.5, 1.95], [4, 1.35, 0.95], [5, 1.15, 0.8], [6, 1.6, 1.25]];
      for (const [i, w, h] of size) [q[i].w, q[i].h] = [w, h];
    }
    const g = new THREE.Group();
    g.name = `ulnar-nerve-${side}`;
    // つぶれる向き: 靱帯に沿って平たくなるので、幅は内側上顆と肘頭を結ぶ向き
    const across = new THREE.Vector3(side === "L" ? 1 : -1, 0, -0.6).normalize();
    g.add(new THREE.Mesh(bellyTube(q, across, [1, 1]), pressed ? this.materials.pressedNerve : this.materials.nerve));
    this.attach(ctx, `humerus_${side}`, ctx.local(`ulnar_nerve1_${side}`), g);
  }

  /** 踵骨と舟状骨の骨の橋 (幅 約 15 mm、厚さ 約 13 mm)。released: 切除したすき間に脂肪をはさむ (大きさは推定) */
  private addTarsalCoalition(ctx: SceneContext, side: Side, resected: boolean): void {
    if (!ctx.atlas.landmarks.has(`calcaneonavicular_a_${side}`)) return;
    const [a, b] = ["a", "b"].map((x) => v3(ctx.local(`calcaneonavicular_${x}_${side}`)));
    const mid = a.clone().lerp(b, 0.5);
    const dir = b.clone().sub(a).normalize();
    const across = new THREE.Vector3(0, 1, 0).cross(dir).normalize();
    const rows: [number, number, number][] = resected ? [[-4.5, 7, 5], [0, 7.6, 5.4], [4.5, 7, 5]] : [[-10, 7.6, 7], [-4, 7.4, 6.4], [0, 7.2, 6.2], [4, 7.4, 6.4], [10, 7.6, 7]];
    const g = new THREE.Group();
    g.name = `tarsal-coalition-${side}`;
    g.add(new THREE.Mesh(bellyTube(rows.map(([d, w, h]) => ({ p: mid.clone().addScaledVector(dir, d), w, h })), across, resected ? [2, 2] : [1, 1], 1, 8), resected ? this.materials.fat : this.materials.coalition));
    this.attach(ctx, `calcaneus_${side}`, ctx.local(`calcaneonavicular_a_${side}`), g);
  }

  /** モートン病の神経と深横中足靱帯。こぶは最大の幅 約 7 mm (大きさと位置は推定) */
  private addMortonNerve(ctx: SceneContext, side: Side, swollen: boolean, resected: boolean, released: boolean): void {
    if (!ctx.atlas.landmarks.has(`morton_nerve1_${side}`)) return;
    const g = new THREE.Group();
    g.name = `morton-nerve-${side}`;
    const [ax, bx] = ["a", "b"].map((x) => v3(ctx.local(`transverse_metatarsal3_${x}_${side}`)));
    const across = bx.clone().sub(ax).setY(0).normalize();
    const material = swollen ? this.materials.pressedNerve : this.materials.nerve;
    const at = v3(ctx.local(`morton_nerve6_${side}`));
    const lump = (p: THREE.Vector3) => 1 + (swollen ? 2.5 * Math.exp(-((p.distanceTo(at) / 5.5) ** 2)) : 0);
    const path = (key: string, n: number): BellyPoint[] => {
      const { w, h } = ctx.atlas.landmark(`${key}1_${side}`).meta as { w: number; h: number };
      return new THREE.CatmullRomCurve3(Array.from({ length: n }, (_, i) => v3(ctx.local(`${key}${i + 1}_${side}`))), false, "centripetal").getSpacedPoints(n * 7).map((p) => ({ p, w: w * lump(p), h: h * (1 + (lump(p) - 1) * 0.8) }));
    };
    const trunk = path("morton_nerve", 7);
    if (resected) g.add(new THREE.Mesh(bellyTube(trunk.slice(0, 20), across, [1, 1], 1, 6), this.materials.nerve));
    else {
      g.add(new THREE.Mesh(bellyTube(trunk, across, [1, 1], 1, 6), material));
      for (const x of ["a", "b"]) g.add(new THREE.Mesh(bellyTube(path(`morton_branch_${x}`, 5), across, [0.5, 1], 1, 6), material));
    }
    for (let ray = 1; ray <= 4; ray++) {
      const [a, b] = ["a", "b"].map((x) => v3(ctx.local(`transverse_metatarsal${ray}_${x}_${side}`)));
      const dir = b.clone().sub(a).setY(0).normalize();
      const along = new THREE.Vector3(-dir.z, 0, dir.x);
      if (along.z < 0) along.negate();
      const band = (from: number, to: number) => g.add(new THREE.Mesh(bellyTube([from, (from + to) / 2, to].map((t) => ({ p: a.clone().lerp(b, t), w: 5, h: 0.8 })), along, [0.4, 0.4]), this.materials.tendon));
      if (released && ray === 3) {
        band(0, 0.22);
        band(0.78, 1);
      } else band(0, 1);
    }
    this.attach(ctx, `metatarsal3_${side}`, ctx.local(`morton_nerve6_${side}`), g);
  }

  /** 足底腱膜。swollen: 踵の骨に付く所が約 3 → 6 mm に厚くなる。released: 内側の 2 本を踵のすぐ先で切り、端が離れる (切る幅と離れる量は推定) */
  private addPlantarFascia(ctx: SceneContext, side: Side, swollen: boolean, released: boolean): void {
    if (!ctx.atlas.landmarks.has(`plantar_fascia1_1_${side}`)) return;
    const g = new THREE.Group();
    g.name = `plantar-fascia-${side}`;
    const N = 90;
    const SPLIT = 58; // ここから先は 5 本に分かれる
    const [pale, sick] = [new THREE.Color(0xe0c4ae), new THREE.Color(0xe0392b)];
    type At = BellyPoint & { bad: number };
    const bands = [1, 2, 3, 4, 5].map((ray) => {
      const marks = Array.from({ length: 8 }, (_, i) => `plantar_fascia${ray}_${i + 1}_${side}`);
      const curve = new THREE.CatmullRomCurve3(marks.map((id) => v3(ctx.local(id))), false, "centripetal");
      const size = marks.map((id) => ctx.atlas.landmark(id).meta as { w: number; h: number });
      const heel = curve.getPoint(0).z;
      return Array.from({ length: N + 1 }, (_, k): At => {
        const f = (k / N) * 7;
        const i = Math.min(6, Math.floor(f));
        const p = curve.getPoint(k / N);
        const bad = swollen ? Math.exp(-(((p.z - heel) / 24) ** 2)) : 0;
        const h = size[i].h + (size[i + 1].h - size[i].h) * (f - i);
        p.y -= h * bad;
        return { p, w: size[i].w + (size[i + 1].w - size[i].w) * (f - i), h: h * (1 + bad), bad };
      });
    });
    const sx = side === "L" ? 1 : -1;
    // k の位置で、帯 u (0 = 内側の縁, 5 = 外側の縁。帯 n は n〜n+1) を通る点
    const point = (k: number, u: number): At => {
      const f = Math.min(4, Math.max(0, u - 0.5));
      const i = Math.min(3, Math.floor(f));
      const [a, b] = [bands[i][k], bands[i + 1][k]];
      const t = f - i;
      const p = a.p.clone().lerp(b.p, t);
      p.x += (u < 0.5 ? u - 0.5 : u > 4.5 ? u - 4.5 : 0) * 2 * a.w * sx;
      return { p, w: 0, h: a.h + (b.h - a.h) * t, bad: a.bad + (b.bad - a.bad) * t };
    };
    // 帯 u0〜u1 の、k0〜k1 の範囲の膜。端と縁は丸める
    const slab = (u0: number, u1: number, k0: number, k1: number, at = point) => {
      const rings = Array.from({ length: k1 - k0 + 1 }, (_, n) => {
        const end = Math.min(1, 0.35 + 0.3 * Math.min(n, k1 - k0 - n));
        const row = Array.from({ length: 25 }, (_, i) => {
          const q = at(k0 + n, u0 + ((u1 - u0) * i) / 24);
          return { ...q, h: q.h * end * Math.min(1, 0.3 + 0.35 * Math.min(i, 24 - i)) };
        });
        const edge = (up: number) => row.map((q) => ({ p: q.p.clone().setY(q.p.y + up * q.h), bad: q.bad }));
        return [...edge(1), ...edge(-1).reverse()];
      });
      const geometry = loft(rings.map((r) => r.map((x) => x.p)));
      geometry.setAttribute("color", new THREE.Float32BufferAttribute(rings.flat().flatMap((x) => pale.clone().lerp(sick, Math.min(1, x.bad * 1.3)).toArray()), 3));
      g.add(new THREE.Mesh(geometry, this.materials.plantar));
    };
    const cut = [8, 14]; // 切る所 (帯に沿った番号)
    if (released) {
      slab(0, 2, 0, cut[0]);
      slab(2, 5, 0, cut[1] + 4);
      slab(0, 5, cut[1], SPLIT);
    } else slab(0, 5, 0, SPLIT);
    // 先の 5 本。帯の中心から幅の分だけ広げる
    for (let n = 0; n < 5; n++) slab(0, 1, SPLIT - 2, N, (k, u) => ({ ...bands[n][k], p: bands[n][k].p.clone().add(new THREE.Vector3((u - 0.5) * 2 * bands[n][k].w * sx, 0, 0)) }));
    this.attach(ctx, `calcaneus_${side}`, ctx.local(`plantar_fascia3_1_${side}`), g);
  }

  /** 手首の背側第1区画。swollen: 支帯が厚くなり、手前で腱がふくらむ。released: 支帯を背側寄りで縦に切り開く (厚みと開く幅は推定) */
  private addFirstCompartment(ctx: SceneContext, side: Side, swollen: boolean, released: boolean, crossing = false): void {
    if (!ctx.atlas.landmarks.has(`apl1_${side}`)) return;
    const g = new THREE.Group();
    g.name = `first-compartment-${side}`;
    const entry = v3(ctx.local(`first_compartment1_3_${side}`));
    for (const [key, n] of [["apl", 8], ["epb", 11]] as const) {
      const curve = new THREE.CatmullRomCurve3(Array.from({ length: n }, (_, i) => v3(ctx.local(`${key}${i + 1}_${side}`))), false, "centripetal");
      const { w, h } = ctx.atlas.landmark(`${key}1_${side}`).meta as { w: number; h: number };
      // 支帯の入口の手前で、腱と腱鞘がふくらむ
      const q = curve.getSpacedPoints(44).map((p): BellyPoint => {
        const s = swollen ? 1 + 0.95 * Math.exp(-(((p.y - entry.y - 6) / 7) ** 2)) : 1;
        return { p, w: w * s, h: h * s };
      });
      g.add(new THREE.Mesh(bellyTube(q, new THREE.Vector3(side === "L" ? 0.47 : -0.47, 0, 0.88), [1, 1]), swollen ? this.materials.inflamed : this.materials.tendon));
      // 手首を反らす腱を越える所 (支帯の入口から約 3 cm 上) の腫れ。位置と太さは推定
      if (crossing) {
        const part = q.filter(({ p }) => Math.abs(p.y - entry.y - 32) < 16).map((x): BellyPoint => {
          const s = 1.02 + 0.7 * Math.cos(((x.p.y - entry.y - 32) / 16) * (Math.PI / 2));
          return { p: x.p, w: x.w * s, h: x.h * s };
        });
        g.add(new THREE.Mesh(bellyTube(part, new THREE.Vector3(side === "L" ? 0.47 : -0.47, 0, 0.88), [1, 1]), this.materials.inflamed));
      }
    }
    const nerve = new THREE.CatmullRomCurve3(Array.from({ length: 7 }, (_, i) => v3(ctx.local(`superficial_radial_nerve${i + 1}_${side}`))), false, "centripetal").getSpacedPoints(40);
    g.add(new THREE.Mesh(buildTube(nerve, nerve.map(() => 0.8), 10, 40), this.materials.nerve));
    const out = new THREE.Vector3(side === "L" ? 0.88 : -0.88, 0, -0.47);
    const rows = [1, 2, 3, 4, 5].map((r) => new THREE.CatmullRomCurve3([1, 2, 3, 4, 5, 6].map((i) => v3(ctx.local(`first_compartment${r}_${i}_${side}`))), false, "centripetal"));
    const thick = swollen ? 2.4 : 0.7;
    const flap = (a: number, b: number, lift: (t: number) => number) => {
      const lines = rows.map((c) => Array.from({ length: 21 }, (_, i) => c.getPoint(a + ((b - a) * i) / 20).addScaledVector(out, lift(i / 20))));
      const grid = Array.from({ length: 17 }, (_, j) => lines[0].map((_, i) => new THREE.CatmullRomCurve3(lines.map((l) => l[i])).getPoint(j / 16)));
      g.add(new THREE.Mesh(sheet(grid, 0, thick, out, true), swollen ? this.materials.thickPulley : this.materials.pulley));
    };
    if (released) {
      flap(0, 0.32, (t) => 5 * t * t);
      flap(0.72, 1, (t) => 4 * (1 - t) ** 2);
    } else flap(0, 1, () => 0);
    this.attach(ctx, `radius_${side}`, ctx.local(`first_compartment3_3_${side}`), g);
  }

  /** 下腿切断の後方の筋の皮弁。骨の側へ少し巻いた厚い板 (幅・巻き方は推定) */
  private addPosteriorFlap(ctx: SceneContext, side: Side, closed: boolean): void {
    const f = limbAxes(ctx.atlas, `tibia_${side}`);
    if (!f) return;
    const line = POSTERIOR_FLAP[closed ? "closed" : "open"];
    const curve = new THREE.CatmullRomCurve3(line.map(([u, a]) => new THREE.Vector3(0, u, a)), false, "centripetal");
    const N = 60;
    const thick = (j: number) => {
      const x = (j / N) * (line.length - 1);
      const i = Math.min(line.length - 2, Math.floor(x));
      return line[i][2] + (line[i + 1][2] - line[i][2]) * (x - i);
    };
    const rows = Array.from({ length: N + 1 }, (_, j) => {
      const c = curve.getPoint(j / N);
      const t = curve.getTangent(j / N);
      const wide = 41 - 10 * (j / N) ** 2;
      return Array.from({ length: 25 }, (_, i) => {
        const x = i / 12 - 1;
        const lift = 20 * (1 - 0.55 * (j / N)) * x * x; // 骨の側 (進む向きの左) へ巻く
        return v3(fromLocal(f, [7 + wide * x, c.y + t.z * lift, c.z - t.y * lift]));
      });
    });
    const g = new THREE.Group();
    g.name = `posterior-flap-${side}`;
    g.add(new THREE.Mesh(sheet(rows, 0, (j, i) => 0.6 + (thick(j) - 0.6) * Math.sqrt(1 - Math.abs(i / 12 - 1) ** 4), v3(f.ant).negate(), true), this.materials.muscle));
    this.attach(ctx, `tibia_${side}`, fromLocal(f, [0, -20, 0]), g);
  }

  /** 大内転筋 (坐骨から大腿骨まで)。moved: 切った端の外側へ縫い付け、糸 (青) で留める (太さと位置は推定) */
  private addAdductorMagnus(ctx: SceneContext, side: Side, moved: boolean): void {
    const f = limbAxes(ctx.atlas, `femur_${side}`);
    if (!f) return;
    const g = new THREE.Group();
    g.name = `adductor-magnus-${side}`;
    const line = ADDUCTOR_MAGNUS[moved ? "moved" : "whole"];
    const n = line.length - 1;
    const q = line.map((p, i): BellyPoint => ({ p: v3(fromLocal(f, p)), w: moved ? [15, 17, 13, 9, 8, 8, 7][i] : [15, 18, 14, 7, 4][i], h: moved ? [8, 14, 9, 3, 2.4, 2.2, 1.6][i] : [8, 14, 10, 4, 2][i] }));
    const cut = 3; // ここから先が腱
    g.add(new THREE.Mesh(bellyTube(q.slice(0, cut + 1), v3(f.ant), [4, 0.1]), this.materials.muscle));
    g.add(new THREE.Mesh(bellyTube(q.slice(cut, n + 1), v3(f.ant), [0.1, 3]), this.materials.tendon));
    if (moved)
      for (const a of [-3.5, 7.5]) {
        const pts: Local[] = [[4, -223, a], [18, -223, a], [22, -226, a], [22, -231, a], [13, -230, a]];
        g.add(new THREE.Mesh(buildTube(new THREE.CatmullRomCurve3(pts.map((p) => v3(fromLocal(f, p))), false, "centripetal").getSpacedPoints(40), Array.from({ length: 41 }, () => 0.8), 8, 40), this.materials.meniscus));
      }
    this.attach(ctx, `femur_${side}`, fromLocal(f, [0, -20, 0]), g);
  }

  /** 大胸筋の線維の上の点。s: 胸の側から付着部まで、t: 上の端から下の端まで */
  private pectoralisAt(ctx: SceneContext, side: Side, head: PectoralisHead, s: number, t: number): THREE.Vector3 {
    const [l, u, a] = pectoralisPoint(head, s, t);
    return v3(ctx.local(`humeral_head_center_${side}`)).add(new THREE.Vector3(side === "L" ? l : -l, u, a));
  }

  /** 大胸筋。鎖骨頭が前、胸骨頭がその下にもぐる。torn: 胸骨頭の腱だけが剥がれて胸の側へ縮む (形・厚さ・縮む量は推定) */
  private addPectoralis(ctx: SceneContext, side: Side, torn: boolean): void {
    if (!ctx.atlas.landmarks.has(`humeral_head_center_${side}`)) return;
    const front = new THREE.Vector3(0, 0, 1);
    const g = new THREE.Group();
    g.name = `pectoralis-major-${side}`;
    for (const head of ["sternal", "clavicular"] as const) {
      const cut = torn && head === "sternal";
      const reach = cut ? 1 - PECTORALIS_RETRACTION : 1;
      const belly = cut ? 9 : 7;
      const N = 48;
      const T = PECTORALIS_TENDON;
      // 縁は薄く丸める
      const thick = (s: number) => (s > T ? 2.2 : 2.2 + (belly - 2.2) * Math.sin((Math.PI * Math.min(1, s / T + 0.18)) / 1.18) ** 0.8);
      for (const [from, to, material] of [[0, T, this.materials.muscle], [T, 1, this.materials.tendon]] as const) {
        const n = Math.round(N * (to - from));
        const rows = Array.from({ length: n + 1 }, (_, j) => Array.from({ length: 19 }, (_, i) => this.pectoralisAt(ctx, side, head, (from + ((to - from) * j) / n) * reach, i / 18)));
        g.add(new THREE.Mesh(sheet(rows, 0, (j, i) => 0.4 + (thick(from + ((to - from) * j) / n) - 0.4) * Math.sqrt(1 - Math.abs(i / 9 - 1) ** 5), front, true), !from && head === "clavicular" ? this.materials.muscleD : material));
      }
    }
    this.attach(ctx, `humerus_${side}`, ctx.local(`humeral_head_center_${side}`), g);
  }

  /** 大胸筋の胸骨頭を留める 3 個の皮質ボタン (骨の中) と、腱に掛けた糸 (位置・大きさ・掛け方は推定) */
  private addPectoralisButtons(ctx: SceneContext, side: Side): void {
    if (!ctx.atlas.landmarks.has(`humeral_head_center_${side}`)) return;
    const g = new THREE.Group();
    g.name = `pectoralis-buttons-${side}`;
    const on = (s: number, t: number, lift = 2.7) => this.pectoralisAt(ctx, side, "sternal", s, t).add(new THREE.Vector3(0, 0, lift));
    for (const t of [0.14, 0.5, 0.86]) {
      const hole = on(0.99, t, 0);
      const deep = hole.clone().add(new THREE.Vector3(side === "L" ? -4 : 4, 0, -7));
      const dir = new THREE.Vector3(0, 1, 0);
      g.add(cylinderBetween(deep.clone().addScaledVector(dir, 4), deep.clone().addScaledVector(dir, -4), 1.3, this.materials.ti));
      for (const k of [-1, 1]) {
        const line = [on(0.995, t, 0.5), on(0.985, t + 0.02 * k), on(0.95, t + 0.09 * k), on(0.92, t + 0.02 * k), on(0.89, t + 0.09 * k), on(0.86, t + 0.02 * k)];
        g.add(new THREE.Mesh(buildTube(new THREE.CatmullRomCurve3([deep, ...line], false, "centripetal").getSpacedPoints(50), Array.from({ length: 51 }, () => 0.55), 8, 50), this.materials.meniscus));
      }
    }
    this.attach(ctx, `humerus_${side}`, ctx.local(`humeral_head_center_${side}`), g);
  }

  /** 示指の MP 関節の掌側板 (青)。trapped: 骨頭の背側へ回ってはさまる。split: 縦に割って左右に分ける (幅・厚さ・位置は推定) */
  private addMcpVolarPlate(ctx: SceneContext, side: Side, trapped: boolean, split: boolean): void {
    const f = limbAxes(ctx.atlas, `finger2Mp_${side}`);
    if (!f) return;
    const g = new THREE.Group();
    g.name = `mcp-volar-plate-${side}`;
    const line = trapped ? MCP_VOLAR_PLATE.trapped : MCP_VOLAR_PLATE.home;
    // 割れ目は、はさまっている間だけ骨頭の両脇へ広がる
    for (const s of split ? [-1, 1] : [0]) {
      const q = line.map(([u, a], i): BellyPoint => {
        const open = !split ? 0 : trapped ? 3 + 2.6 * Math.sin((Math.PI * i) / (line.length - 1)) : 2.9;
        return { p: v3(fromLocal(f, [1 + s * open, u, a])), w: split ? 2.3 : 5.2, h: 0.9 };
      });
      g.add(new THREE.Mesh(bellyTube(q, v3(f.left), [1, 1]), this.materials.meniscus));
    }
    this.attach(ctx, `metacarpal2_${side}`, fromLocal(f, [1, 4, 0]), g);
  }

  /** 母指の MP 関節の掌側板 (青) と、その中の 2 つの種子骨 (大きさと位置は推定) */
  private addThumbVolarPlate(ctx: SceneContext, side: Side, state: keyof typeof THUMB_VOLAR_PLATE): void {
    const f = limbAxes(ctx.atlas, `thumbAxis_${side}`);
    if (!f) return;
    const g = new THREE.Group();
    g.name = `thumb-volar-plate-${side}`;
    const line = THUMB_VOLAR_PLATE[state];
    const q = line.map(([u, a]): BellyPoint => ({ p: v3(fromLocal(f, [-0.5, u, a])), w: 5, h: 0.9 }));
    g.add(new THREE.Mesh(bellyTube(q, v3(f.left), [1, 1]), this.materials.meniscus));
    // 種子骨は掌側板の掌側の面にある。骨頭の先や背側へ回ると、面の向きも変わる
    const [u, a] = line[2];
    const [u1, a1, u3, a3] = [...line[1], ...line[3]];
    const len = Math.hypot(u3 - u1, a3 - a1);
    const out = [(a3 - a1) / len, -(u3 - u1) / len]; // 中手骨と反対の面
    for (const s of [-1, 1]) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(1.9, 20, 14), new THREE.MeshStandardMaterial({ color: 0xefe6d2, roughness: 0.7 }));
      m.position.copy(v3(fromLocal(f, [-0.5 + s * 3.1, u + out[0] * 0.9, a + out[1] * 0.9])));
      g.add(m);
    }
    this.attach(ctx, `metacarpal1_${side}`, fromLocal(f, [0, 6, -1]), g);
  }

  /** 長母指伸筋腱 (EPL) と示指伸筋腱 (EIP。青)。末節骨に付く側は、骨に付いて動く。切れた端の位置・編み込みの幅は推定 */
  private addThumbExtensor(ctx: SceneContext, side: Side, state: "whole" | "torn" | "moved"): void {
    const paths = ([["epl", 15], ["eip", 9], ["eip_moved", 8]] as const).map(([k, n]) => this.bellyPath(ctx, k, n, side));
    if (paths.some((q) => !q.length)) return;
    const at = paths[0][3].p.toArray();
    const base = ctx.segmentFor(`radius_${side}`, at);
    base.updateWorldMatrix(true, false);
    const [epl, eip, moved] = paths;
    epl.forEach((x, i) => {
      const bone = ctx.atlas.landmark(`epl${i + 1}_${side}`).bone;
      const seg = ctx.segmentFor(bone, x.p.toArray());
      seg.updateWorldMatrix(true, false);
      x.p = base.worldToLocal(seg.localToWorld(x.p.clone()));
    });
    const g = new THREE.Group();
    g.name = `thumb-extensor-${side}`;
    const across = new THREE.Vector3(side === "L" ? 1 : -1, 0, 0);
    const tube = (q: BellyPoint[], material: THREE.Material) => g.add(new THREE.Mesh(bellyTube(q, across, [1, 1]), material));
    // 切れた端は細くほつれる
    const frayed = (q: BellyPoint[], end: "first" | "last") => q.map((x, i) => (i === (end === "first" ? 0 : q.length - 1) ? { ...x, w: x.w * 0.55, h: x.h * 0.6 } : x));
    if (state === "whole") tube(epl, this.materials.tendon);
    else {
      tube(frayed(epl.slice(0, 3), "last"), this.materials.tendon);
      tube(frayed(epl.slice(state === "moved" ? 8 : 6), "first"), this.materials.tendon);
    }
    if (state !== "moved") tube(eip, this.materials.meniscus);
    else {
      // 示指伸筋腱を、長母指伸筋腱の遠位の端へ編み込む (Pulvertaft 法。表と裏を交互に通す)
      const back = new THREE.Vector3(side === "L" ? 0.45 : -0.45, 0.35, -0.82).normalize();
      const line = new THREE.CatmullRomCurve3(epl.slice(8, 12).map((x) => x.p), false, "centripetal");
      const { w, h } = moved[0];
      const weave = [0.3, 0.48, 0.66, 0.84].map((t, i): BellyPoint => ({ p: line.getPointAt(t).addScaledVector(back, i % 2 ? -1.1 : 1.5), w, h }));
      tube([...moved, ...weave], this.materials.meniscus);
      tube(frayed(eip.slice(7), "first"), this.materials.meniscus);
    }
    this.attach(ctx, `radius_${side}`, at, g);
  }

  /** 上腓骨筋支帯の 3 本の線 (前の縁から踵骨へ) */
  private sprRows(ctx: SceneContext, side: Side, key: string): THREE.CatmullRomCurve3[] {
    return [1, 2, 3].map((r) => new THREE.CatmullRomCurve3([1, 2, 3, 4, 5].map((i) => v3(ctx.local(`${key}${r}_${i}_${side}`))), false, "centripetal"));
  }

  /** 腓骨筋腱と上腓骨筋支帯。out: 支帯が骨膜ごと前へはがれ、長腓骨筋腱が外果の外側へ乗り上げる、open: 腱を溝へ戻し、支帯をめくった状態 */
  private addPeronealTendons(ctx: SceneContext, side: Side, state: "whole" | "out" | "open"): void {
    if (!ctx.atlas.landmarks.has(`peroneal_longus1_${side}`)) return;
    const point = (id: string): BellyPoint => {
      const { w, h } = ctx.atlas.landmark(id).meta as { w: number; h: number };
      return { p: v3(ctx.local(id)), w, h };
    };
    const line = (key: string, n: number) => Array.from({ length: n }, (_, i) => {
      const moved = `${key}_out${i + 1}_${side}`;
      return point(state === "out" && ctx.atlas.landmarks.has(moved) ? moved : `${key}${i + 1}_${side}`);
    });
    const g = new THREE.Group();
    g.name = `peroneal-tendons-${side}`;
    for (const q of [line("peroneal_brevis", 10), line("peroneal_longus", 13)]) g.add(new THREE.Mesh(bellyTube(q, new THREE.Vector3(1, 0, 0), [1, 1]), this.materials.tendon));
    const rows = this.sprRows(ctx, side, state === "whole" ? "spr" : `spr_${state}`).map((c) => c.getPoints(24));
    const grid = Array.from({ length: 13 }, (_, j) => rows[0].map((_, i) => new THREE.CatmullRomCurve3(rows.map((r) => r[i])).getPoint(j / 12)));
    g.add(new THREE.Mesh(sheet(grid, 0, 0.7, new THREE.Vector3(side === "L" ? 1 : -1, 0, -0.6).normalize(), true), this.materials.pulley));
    this.attach(ctx, `fibula_${side}`, ctx.local(`peroneal_longus4_${side}`), g);
  }

  /** 外果のうしろの縁のアンカー (suture でなければ)。suture なら、支帯の縁を押さえる糸 */
  private addRetinaculumRepair(ctx: SceneContext, side: Side, suture: boolean): void {
    if (!ctx.atlas.landmarks.has(`spr_anchor1_${side}`)) return;
    const g = new THREE.Group();
    g.name = `retinaculum-${suture ? "sutures" : "anchors"}-${side}`;
    const rows = this.sprRows(ctx, side, "spr");
    const out = new THREE.Vector3(side === "L" ? 0.8 : -0.8, 0, -0.6);
    [1, 2, 3].forEach((r) => {
      const [p, tip] = ["", "_tip"].map((x) => v3(ctx.local(`spr_anchor${r}${x}_${side}`)));
      g.userData.axis = p.clone().sub(tip).normalize();
      if (!suture) return void g.add(cylinderBetween(p, tip, 1.1, this.materials.ti));
      const c = rows[r - 1];
      const on = (t: number, y: number) => c.getPoint(t).addScaledVector(out, 1.2).add(new THREE.Vector3(0, y, 0));
      const loop = [on(0, 0), on(0.05, 1.6), on(0.14, 1.8), on(0.19, 0), on(0.14, -1.8), on(0.05, -1.6), on(0, 0)];
      g.add(new THREE.Mesh(buildTube(loop, loop.map(() => 0.32), 8, 8), this.materials.polyethylene));
      const knot = new THREE.Mesh(new THREE.SphereGeometry(0.8, 14, 10), this.materials.polyethylene);
      knot.position.copy(loop[0]);
      g.add(knot);
    });
    this.attach(ctx, `fibula_${side}`, ctx.local(`spr_anchor1_${side}`), g);
  }

  /** 薬指へ向かう手掌腱膜の束。band: 薄い帯、cord: 太く縮んだ索 (指が曲がると、点の間をまっすぐ張る)、released: 手首側の端だけ */
  private addPalmarCord(ctx: SceneContext, side: Side, state: "band" | "cord" | "released"): void {
    const ids = Array.from({ length: 9 }, (_, i) => `palmar_cord${i + 1}_${side}`);
    if (!ids.every((id) => ctx.atlas.landmarks.has(id))) return;
    const base = ctx.segmentFor(`metacarpal4_${side}`, ctx.local(ids[0]));
    base.updateWorldMatrix(true, false);
    const q = ids.map((id): BellyPoint => {
      const seg = ctx.segmentFor(ctx.atlas.landmark(id).bone, ctx.local(id));
      seg.updateWorldMatrix(true, false);
      const { w, h } = ctx.atlas.landmark(id).meta as { w: number; h: number };
      return { p: base.worldToLocal(seg.localToWorld(v3(ctx.local(id)))), w: state === "band" ? 2.2 : w, h: state === "band" ? 0.5 : h };
    });
    // 縮んだ索は関節の凹みに沿わず、手のひらから中節骨の付け根までほぼまっすぐ張る
    if (state === "cord") for (const [i, t] of [[3, 0.24], [4, 0.46], [5, 0.66], [6, 0.85]]) q[i].p.lerp(q[2].p.clone().lerp(q[7].p, t), 0.8);
    const mesh = new THREE.Mesh(bellyTube(state === "released" ? q.slice(0, 2) : q, new THREE.Vector3(1, 0, 0), [1, 1]), this.materials.tendon); // 淡い色では骨に紛れる
    mesh.name = `palmar-cord-${side}`;
    this.attach(ctx, `metacarpal4_${side}`, ctx.local(ids[0]), mesh);
  }

  /** 外果のうしろを回り、第5中足骨の基部の外側に付く短腓骨筋腱 */
  private addMedialAnkleTendon(ctx: SceneContext, side: Side, parts: [string, number][], material: THREE.Material, grow: number, name: string): void {
    // 点ごとに、属する骨のいまの位置へ動かしてから結ぶ
    const ids = parts.flatMap(([key, n]) => Array.from({ length: n }, (_, i) => `${key}${i + 1}_${side}`));
    if (!ids.every((id) => ctx.atlas.landmarks.has(id))) return;
    const base = ctx.segmentFor(`tibia_${side}`, ctx.local(ids[0]));
    base.updateWorldMatrix(true, false);
    const q = ids.map((id): BellyPoint => {
      const seg = ctx.segmentFor(ctx.atlas.landmark(id).bone, ctx.local(id));
      seg.updateWorldMatrix(true, false);
      const { w, h } = ctx.atlas.landmark(id).meta as { w: number; h: number };
      return { p: base.worldToLocal(seg.localToWorld(v3(ctx.local(id)))), w: w * grow, h: h * grow };
    });
    const mesh = new THREE.Mesh(bellyTube(q, new THREE.Vector3(0, 0.3, 1).normalize(), [1, 1]), material);
    mesh.name = `${name}-${side}`;
    this.attach(ctx, `tibia_${side}`, ctx.local(ids[0]), mesh);
  }

  /** 後脛骨筋腱。舟状骨から外して下腿のうしろへ引き抜いた状態か、骨間膜の穴から前へ通して外側楔状骨へ付けた状態 (通り道は推定) */
  private addTransferredTibialisPosterior(ctx: SceneContext, side: Side, state: "native" | "released" | "moved"): void {
    // 1 つ目の数は左の骨の atlas 座標。右は鏡に映す
    const mirror = side === "R" ? -1 : 1;
    const native = Array.from({ length: 8 }, (_, i) => `tibialis_posterior${i + 1}_${side}`);
    if (!native.every((id) => ctx.atlas.landmarks.has(id))) return;
    const way: [string, Vec3][] = state === "native"
      ? [["tibia", [82, -655, -20]], ["tibia", [72, -674, -20]], ...native.map((id): [string, Vec3] => { const [x, y, z] = ctx.local(id); return [ctx.atlas.landmark(id).bone.replace(/_[LR]$/, ""), [x * mirror, y, z]]; })]
      : state === "moved"
      ? [["tibia", [82, -655, -20]], ["tibia", [86, -690, -21]], ["tibia", [87.5, -716, -19]], ["tibia", [89, -737, -8]], ["tibia", [91, -757, 10]], ["tibia", [95, -780, 21]], ["tibia", [96.5, -803, 27]], ["cuneiform3", [98.5, -818, 34.5]], ["cuneiform3", [98.8, -834, 32.5]]]
      : [["tibia", [82, -655, -20]], ["tibia", [80, -682, -22]], ["tibia", [74, -705, -24]], ["tibia", [66, -724, -26]], ["tibia", [57, -742, -28]]];
    const base = ctx.segmentFor(`tibia_${side}`, [side === "R" ? -80 : 80, -680, 0]);
    base.updateWorldMatrix(true, false);
    const q = way.map(([bone, [x, y, z]]): BellyPoint => {
      const p: Vec3 = [x * mirror, y, z];
      const seg = ctx.segmentFor(`${bone}_${side}`, p);
      seg.updateWorldMatrix(true, false);
      return { p: base.worldToLocal(seg.localToWorld(v3(p))), w: 2.6, h: 1.9 };
    });
    const mesh = new THREE.Mesh(bellyTube(q, new THREE.Vector3(1, 0, 0), [1, 1]), this.materials.tendon);
    mesh.name = `tibialis-posterior-${side}`;
    this.attach(ctx, `tibia_${side}`, [side === "R" ? -80 : 80, -680, 0], mesh);
  }

  /** 長掌筋腱と、続きの手掌腱膜の帯。もとの場所 / 手のひらから起こした状態 / 皮下を通して母指の MP 関節の橈側へ移した状態 (通り道・幅は推定) */
  private addPalmarisLongus(ctx: SceneContext, side: Side, state: "native" | "released" | "moved"): void {
    // 1 つ目の数は左の骨の atlas 座標。右は鏡に映す。w: 幅の半分
    const mirror = side === "R" ? -1 : 1;
    const near: [string, Vec3, number][] = [["capitate", [247, 100, 38], 1.7], ["capitate", [250, 75, 45], 1.7], ["capitate", [253, 50, 53], 1.7], ["capitate", [256, 28, 60], 1.8]];
    const way: [string, Vec3, number][] = [...near, ...(state === "native"
      ? [["capitate", [257, 8, 62.5], 2], ["capitate", [257, -10, 63], 2.6], ["capitate", [255.5, -26, 63], 3.2], ["capitate", [253, -44, 63], 3.8]]
      : state === "released"
        ? [["capitate", [258, 13, 65], 2], ["capitate", [261, 1, 73], 2.4], ["capitate", [265, -7, 83], 2.8], ["capitate", [270, -11, 94], 3.2]]
        : [["capitate", [262, 11, 62], 2], ["capitate", [272, -5, 64], 2.3], ["metacarpal1", [287, -20, 68], 2.5], ["metacarpal1", [303, -33, 77], 2.6], ["finger1", [313, -47, 80], 2.6]]) as [string, Vec3, number][]];
    const at: Vec3 = [256 * mirror, -19.7, 53];
    const base = ctx.segmentFor(`capitate_${side}`, at);
    base.updateWorldMatrix(true, false);
    const q = way.map(([bone, [x, y, z], w]): BellyPoint => {
      const p: Vec3 = [x * mirror, y, z];
      const seg = ctx.segmentFor(`${bone}_${side}`, p);
      seg.updateWorldMatrix(true, false);
      return { p: base.worldToLocal(seg.localToWorld(v3(p))), w, h: 0.8 };
    });
    const mesh = new THREE.Mesh(bellyTube(q, new THREE.Vector3(1, 0, 0), [1, 1]), this.materials.slingTendon);
    mesh.name = `palmaris-longus-${side}`;
    this.attach(ctx, `capitate_${side}`, at, mesh);
  }

  /** 外脛骨: 舟状骨に向いた面が平らな半球の骨と、間の軟骨 (形と大きさは推定) */
  private addAccessoryNavicular(ctx: SceneContext, side: Side, inflamed: boolean): void {
    const id = `accessory_navicular1_${side}`;
    if (!ctx.atlas.landmarks.has(id)) return;
    const c = v3(ctx.local(id));
    const m = ctx.atlas.landmark(id).meta as { nx: number; ny: number; nz: number };
    const n = new THREE.Vector3(m.nx, m.ny, m.nz).normalize();
    // 長い向きは腱の引く向き
    const long = v3(ctx.local(`tibialis_posterior5_${side}`)).sub(c);
    long.addScaledVector(n, -long.dot(n)).normalize();
    const turn = new THREE.Matrix4().makeBasis(long, n, long.clone().cross(n));
    const g = new THREE.Group();
    g.name = `accessory-navicular-${side}`;
    const bone = new THREE.SphereGeometry(1, 32, 22);
    const p = bone.getAttribute("position");
    for (let i = 0; i < p.count; i++) {
      const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
      const r = 1 + 0.05 * Math.sin(4 * x + 2 * z) + 0.04 * Math.sin(5 * z - 3 * y);
      p.setXYZ(i, x * r * 6.2, Math.max(y * r * 4.6, -3.6), z * r * 5);
    }
    bone.computeVertexNormals();
    const add = (geo: THREE.BufferGeometry, material: THREE.Material, at: number) => {
      const mesh = new THREE.Mesh(geo, material);
      mesh.setRotationFromMatrix(turn);
      mesh.position.copy(c).addScaledVector(n, at);
      g.add(mesh);
    };
    add(bone, this.materials.ossicle, 0);
    const disc = new THREE.CylinderGeometry(1, 1, 3, 32).scale(5.2, 1, 4.2);
    add(disc, inflamed ? this.materials.inflamed : this.materials.coalition, -4.6);
    this.attach(ctx, `navicular_${side}`, ctx.local(id), g);
  }

  /** 後脛骨筋腱を舟状骨へ縫い付けるアンカーと、腱を回る糸 */
  private addAccessoryNavicularAnchor(ctx: SceneContext, side: Side): void {
    const [entry, tip] = [`accessory_navicular_anchor_${side}`, `accessory_navicular_anchor_tip_${side}`];
    if (!ctx.atlas.landmarks.has(entry)) return;
    const [a, b] = [v3(ctx.local(entry)), v3(ctx.local(tip))];
    const out = a.clone().sub(b).normalize();
    const [q, r] = [7, 8].map((i) => v3(ctx.local(`tibialis_posterior${i}_${side}`)));
    const along = r.clone().sub(q).normalize();
    const across = along.clone().cross(out).normalize();
    const g = new THREE.Group();
    g.name = `accessory-navicular-anchor-${side}`;
    g.userData.axis = out;
    g.add(cylinderBetween(a, b, 1.5, this.materials.ti));
    for (const d of [-1.5, 2.5]) {
      const o = q.clone().addScaledVector(along, d);
      const loop = Array.from({ length: 17 }, (_, i) => {
        const w = (i / 16) * 2 * Math.PI;
        return o.clone().addScaledVector(across, Math.cos(w) * 3.1).addScaledVector(out, Math.sin(w) * 2.5);
      });
      g.add(new THREE.Mesh(buildTube(loop, loop.map(() => 0.5), 24, 8), this.materials.silicone));
    }
    this.attach(ctx, `navicular_${side}`, ctx.local(entry), g);
  }

  private addPeroneusBrevis(ctx: SceneContext, side: Side): void {
    const q = this.bellyPath(ctx, "peroneus_brevis", 9, side);
    if (!q.length) return;
    const mesh = new THREE.Mesh(bellyTube(q, new THREE.Vector3(0, 1, 0.3).normalize(), [1, 2]), this.materials.tendon);
    mesh.name = `peroneus-brevis-${side}`;
    this.attach(ctx, `metatarsal5_${side}`, q[8].p.toArray(), mesh);
  }

  /**
   * 人工手関節。橈骨の部品 (くぼんだ受け皿とステム)、手根骨の部品 (板・有頭骨に入る柱・第2中手骨と有鈎骨へ入るスクリュー)、間のポリエチレン。
   * 上から見ると楕円で、橈尺の向きに長い。寸法は推定で、特定の製品ではない
   */
  private addWristProsthesis(ctx: SceneContext, side: Side, part: "radius" | "carpus" | "insert"): void {
    const f = limbAxes(ctx.atlas, `radius_${side}`);
    if (!f) return;
    const at = (l: number, u: number, a: number) => v3(fromLocal(f, [l, u, a]));
    const [cl, ca] = [-4, 6]; // 部品の中心 (外側・掌側)
    const o = at(cl, 0, ca);
    const basis = new THREE.Matrix4().makeBasis(at(cl + 1, 0, ca).sub(o), at(cl, 1, ca).sub(o), at(cl, 0, ca + 0.72).sub(o)).setPosition(o);
    /** 輪郭 (中心からの距離, 高さ) を回して作る楕円の部品 */
    const turned = (points: [number, number][], material: THREE.Material) => {
      const g = new THREE.LatheGeometry(points.map(([r, u]) => new THREE.Vector2(r, u)), 56);
      g.applyMatrix4(basis);
      if (basis.determinant() < 0) g.setIndex(Array.from(g.index!.array).reverse());
      g.computeVertexNormals();
      return new THREE.Mesh(g, material);
    };
    /** 関節の面: 中心が u = -56 の楕円の、上の半分 */
    const dome = (r: number, h: number, from: number) => Array.from({ length: 19 }, (_, i): [number, number] => {
      const t = from * (1 - i / 18);
      return [r * Math.sin(t), -56 + h * Math.cos(t)];
    });
    const g = new THREE.Group();
    g.name = `wrist-prosthesis-${part}-${side}`;
    if (part === "radius") {
      g.userData.axis = v3(f.up).negate(); // 遠位から入れる
      g.add(turned([...dome(12.3, 10.3, 0.95).reverse(), [13, -50], [13.5, -49.4], [13.5, TWA_RADIUS], [0, TWA_RADIUS]], this.materials.plate));
      g.add(cylinderBetween(at(0, TWA_RADIUS + 36, 1), at(-2, TWA_RADIUS - 1, 5.5), 2.6, this.materials.ti, 5));
      this.attach(ctx, `radius_${side}`, fromLocal(f, [0, TWA_RADIUS + 10, 4]), g);
      return;
    }
    g.userData.axis = v3(f.up);
    const bone = `capitate_${side}`;
    if (part === "insert") g.add(turned([...dome(12, 10, Math.PI / 2).reverse(), [12, -57.4], [0, -57.4]], this.materials.polyethylene));
    else {
      g.add(turned([[0, -57.4], [12.6, -57.4], [13.2, -58], [13.2, TWA_CARPUS + 0.2], [0, TWA_CARPUS + 0.2]], this.materials.plate));
      g.add(cylinderBetween(at(-11.5, TWA_CARPUS - 12, 5), at(-11.5, TWA_CARPUS + 1, 6), 2.2, this.materials.ti, 3));
      for (const [a, b] of [[[1.5, -58, 7], [2.5, -92, 8]], [[-14, -58, 7], [-25, -70, 9]]] as [Vec3, Vec3][]) g.add(cylinderBetween(at(...b), at(...a), 1.75, this.materials.ti, 2));
    }
    this.attach(ctx, bone, fromLocal(f, [-11, -66, 5]), g);
  }

  /**
   * 人工足関節。滑車の丸みに合わせた距骨の部品、その上を滑るポリエチレン、脛骨の板。骨切りの面 (TAR_TIBIA・TAR_TALUS) に載る。
   * 形と寸法は代表的なものに近い推定で、このモデルの骨に合わせた。
   */
  private addAnkleProsthesis(ctx: SceneContext, side: Side, part: "tibia" | "talus" | "insert"): void {
    const f = limbAxes(ctx.atlas, `tibia_${side}`);
    const id = `ankle_center_${side}`;
    if (!f || !ctx.atlas.landmarks.has(id)) return;
    const c = toLocal(f, ctx.local(id));
    const R = 20.3; // モデルの滑車に当てはめた円柱
    const drop = -5.5 - R; // 滑車の丸みの中心の高さ
    // 滑車の軸に沿った座標 (l: 軸の外側へ、滑車の中央から。a: 軸に直角に前へ)
    const [cos, sin] = [Math.cos(THREE.MathUtils.degToRad(ANKLE_TURN)), Math.sin(THREE.MathUtils.degToRad(ANKLE_TURN))];
    const at = (l: number, u: number, a: number) => v3(fromLocal(f, [c[0] + (l - 4) * cos + a * sin, c[1] + u, c[2] - (l - 4) * sin + a * cos]));
    const [o, x, y, z] = [at(0, 0, 0), at(0, 0, 1), at(0, 1, 0), at(1, 0, 0)];
    // 横から見た輪郭 (前後 a, 高さ u) を、内外側へ押し出す
    const basis = new THREE.Matrix4().makeBasis(x.sub(o), y.sub(o), z.sub(o)).setPosition(o);
    const flip = basis.determinant() < 0;
    const profile = (points: [number, number][], from: number, to: number, material: THREE.Material) => {
      const s = new THREE.Shape(points.map(([a, u]) => new THREE.Vector2(a, u)));
      let g: THREE.BufferGeometry = new THREE.ExtrudeGeometry(s, { depth: to - from - 1, bevelEnabled: true, bevelThickness: 0.5, bevelSize: 0.5, bevelOffset: -0.5, bevelSegments: 2 }).translate(0, 0, from + 0.5);
      g.applyMatrix4(basis);
      if (flip) {
        // 右足は鏡映しになるので、面の向きを裏返す
        g = g.index ? g.toNonIndexed() : g;
        const p = g.getAttribute("position");
        for (let i = 0; i < p.count; i += 3) {
          const [b, d] = [i + 1, i + 2].map((j) => new THREE.Vector3().fromBufferAttribute(p, j));
          p.setXYZ(i + 1, d.x, d.y, d.z);
          p.setXYZ(i + 2, b.x, b.y, b.z);
        }
        g.computeVertexNormals();
      }
      return new THREE.Mesh(g, material);
    };
    const arc = (r: number, a0: number, a1: number) => Array.from({ length: 25 }, (_, i): [number, number] => {
      const a = a0 + ((a1 - a0) * i) / 24;
      return [a, drop + Math.sqrt(r * r - a * a)];
    });
    const g = new THREE.Group();
    g.name = `ankle-prosthesis-${part}-${side}`;
    g.userData.axis = at(0, 0, 1).sub(at(0, 0, 0)); // 前から入れる
    if (part === "talus") {
      const half = Math.sqrt(R * R - (TAR_TALUS - drop) ** 2) - 0.4;
      g.add(profile([...arc(R, -half, half), [half, TAR_TALUS], [-half, TAR_TALUS]], -13, 13, this.materials.plate));
      g.add(cylinderBetween(at(-1, TAR_TALUS, 0), at(-1, TAR_TALUS - 8, 3), 3, this.materials.ti, 2.2));
      this.attach(ctx, `talus_${side}`, ctx.local(`ankle_wear_dome_${side}`), g);
      return;
    }
    if (part === "tibia") {
      g.add(profile([[-15, TAR_TIBIA], [18, TAR_TIBIA], [18, TAR_TIBIA - 2.5], [-15, TAR_TIBIA - 2.5]], -14, 15, this.materials.ti));
      for (const l of [-7, 6]) g.add(cylinderBetween(at(l, TAR_TIBIA - 0.5, -9), at(l, TAR_TIBIA + 3, 15), 2.6, this.materials.ti));
    } else {
      const top = TAR_TIBIA - 2.5;
      g.add(profile([...arc(R + 0.3, -12, 13), [13, top], [-12, top]], -12.5, 12.5, this.materials.polyethylene));
    }
    this.attach(ctx, `tibia_${side}`, ctx.local(id), g);
  }

  /** 単顆置換の脛骨の部品。骨切りの面の輪郭を、面に直角に押し出す (厚さは推定) */
  private addMedialTibialTray(ctx: SceneContext, side: Side, part: "tray" | "insert"): void {
    const f = limbAxes(ctx.atlas, `tibia_${side}`);
    const ids = Array.from({ length: 24 }, (_, i) => `uka_tray${i + 1}_${side}`);
    if (!f || !ids.every((id) => ctx.atlas.landmarks.has(id))) return;
    const t = THREE.MathUtils.degToRad(UKA_SLOPE);
    const up = v3(f.up).multiplyScalar(Math.cos(t)).addScaledVector(v3(f.ant), -Math.sin(t));
    const x = v3(f.left);
    const y = up.clone().cross(x);
    const p = ids.map((id) => v3(ctx.local(id)));
    const o = p.reduce((s, q) => s.add(q), new THREE.Vector3()).divideScalar(p.length);
    const basis = new THREE.Matrix4().makeBasis(x, y, up).setPosition(o);
    const shrink = part === "insert" ? 0.95 : 1;
    const flat = p.map((q) => new THREE.Vector2(q.clone().sub(o).dot(x) * shrink, q.clone().sub(o).dot(y) * shrink));
    // 受け皿は骨切りの面から 3 mm、インサートはその上から大腿骨の部品に触れる高さまで
    const [from, to] = part === "tray" ? [0, 3] : [3, 7.2 - UKA_CUT];
    const body = new THREE.ExtrudeGeometry(new THREE.Shape(new THREE.SplineCurve([...flat, flat[0]]).getPoints(72)), { depth: to - from - 1, bevelEnabled: true, bevelThickness: 0.5, bevelSize: 0.5, bevelOffset: -0.5, bevelSegments: 2 }).translate(0, 0, from + 0.5);
    const g = new THREE.Group();
    g.name = `medial-tibial-${part}-${side}`;
    g.userData.axis = v3(f.ant);
    g.add(new THREE.Mesh(body, part === "tray" ? this.materials.ti : this.materials.polyethylene));
    if (part === "tray") {
      // 骨に差し込む前後に長いひれ
      const fore = v3(f.ant).multiplyScalar(Math.cos(t)).addScaledVector(v3(f.up), Math.sin(t));
      for (const a of [-9, -3, 3, 9]) g.add(cylinderBetween(new THREE.Vector3().addScaledVector(fore, a), new THREE.Vector3().addScaledVector(fore, a).addScaledVector(up, -8), 1.8, this.materials.ti, 1.2));
      for (const m of g.children.slice(1)) m.position.add(o);
    }
    g.children[0].applyMatrix4(basis);
    this.attach(ctx, `tibia_${side}`, p[0].toArray(), g);
  }

  /** 橈側手根屈筋腱。half: 半分を採ったあと */
  private addFcr(ctx: SceneContext, side: Side, half: boolean): void {
    const q = this.bellyPath(ctx, "fcr", 8, side);
    if (!q.length) return;
    const mesh = new THREE.Mesh(bellyTube(half ? q.map((x) => ({ ...x, w: x.w * 0.6 })) : q, new THREE.Vector3(0, 0, 1), [1, 2]), this.materials.paleTendon);
    mesh.name = `flexor-carpi-radialis-${side}`;
    this.attach(ctx, `metacarpal2_${side}`, q[7].p.toArray(), mesh);
  }

  /** 腱の半分を、第2中手骨の付着部から第1中手骨の骨孔へ通し、基部を回して戻す。中手骨のいまの位置に合わせる */
  private addCmcStrip(ctx: SceneContext, side: Side): void {
    const [mc1, mc2] = [`metacarpal1_${side}`, `metacarpal2_${side}`];
    if (!ctx.atlas.landmarks.has(`cmc_tunnel_entry_${side}`)) return;
    const from = v3(ctx.local(`fcr8_${side}`));
    const home = ctx.segmentFor(mc2, from.toArray());
    const seg = ctx.segmentFor(mc1, ctx.local(`cmc_tunnel_entry_${side}`));
    home.updateWorldMatrix(true, false);
    seg.updateWorldMatrix(true, false);
    const [entry, exit, wrap] = ["tunnel_entry", "tunnel_exit", "wrap"].map((x) => home.worldToLocal(seg.localToWorld(v3(ctx.local(`cmc_${x}_${side}`)))));
    const over = exit.clone().lerp(wrap, 0.5).add(exit.clone().sub(entry).setLength(1.2));
    const back = wrap.clone().lerp(v3(ctx.local(`trapezium_center_${side}`)), 0.45);
    const curve = new THREE.CatmullRomCurve3([from, from.clone().lerp(entry, 0.6), entry, entry.clone().lerp(exit, 0.5), exit, over, wrap, back], false, "centripetal");
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 96, 1.3, 12), this.materials.graft);
    mesh.name = `cmc-tendon-strip-${side}`;
    this.attach(ctx, mc2, from.toArray(), mesh);
  }

  /** 丸めた腱。球のまわりに巻いた形で描く (大きさは推定) */
  private addCmcBall(ctx: SceneContext, side: Side): void {
    const id = `trapezium_center_${side}`;
    if (!ctx.atlas.landmarks.has(id)) return;
    const c = v3(ctx.local(id));
    const pts = Array.from({ length: 121 }, (_, i) => {
      const [t, a] = [(i / 120) * Math.PI, (i / 120) * Math.PI * 9];
      return new THREE.Vector3(Math.sin(t) * Math.cos(a), Math.cos(t), Math.sin(t) * Math.sin(a)).multiplyScalar(4.4).add(c);
    });
    const g = new THREE.Group();
    g.name = `cmc-tendon-ball-${side}`;
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 240, 1.25, 10), this.materials.graft));
    const core = new THREE.Mesh(new THREE.SphereGeometry(4.6, 24, 16), this.materials.graft);
    core.position.copy(c);
    g.add(core);
    this.attach(ctx, `scaphoid_${side}`, c.toArray(), g);
  }

  /** 近位の大腿骨を引く腸腰筋と中殿筋。大腿骨に付く端は、骨片のいまの位置へ動かす */
  private addHipMuscles(ctx: SceneContext, side: Side, muscles: ["iliopsoas" | "gluteus_medius", number][] = [["iliopsoas", 9], ["gluteus_medius", 8]]): void {
    for (const [key, n] of muscles) {
      const rest = this.sheetPath(ctx, key, side, n);
      if (!rest.length) continue;
      const home = ctx.segmentFor(`hip_${side}`, rest[0].p.toArray());
      const seg = ctx.segmentFor(`femur_${side}`, rest[n - 1].p.toArray());
      home.updateWorldMatrix(true, false);
      seg.updateWorldMatrix(true, false);
      const move = home.worldToLocal(seg.localToWorld(rest[n - 1].p.clone())).sub(rest[n - 1].p);
      // 骨盤の近くは動かさず、付着部へ近づくほど一緒に動かす (推定)
      const q = rest.map((x, i): SheetPoint => ({ ...x, p: x.p.clone().addScaledVector(move, Math.max(0, (i - n + 4) / 3) ** 1.5) }));
      const g = new THREE.Group();
      g.name = `${key.replace("_", "-")}-${side}`;
      g.add(new THREE.Mesh(sheetTube(q.slice(0, n - 1)), this.materials.muscle));
      g.add(new THREE.Mesh(sheetTube(q.slice(n - 2), 1.01), this.materials.paleTendon));
      this.attach(ctx, `hip_${side}`, rest[0].p.toArray(), g);
    }
  }

  /** 中殿筋。torn: 腱が大転子からはがれ、上へ縮む (縮む量と、はがれた跡の大きさは推定) */
  private addGluteusMedius(ctx: SceneContext, side: Side, torn: boolean): void {
    const q = this.sheetPath(ctx, "gluteus_medius", side, 8);
    if (!q.length) return;
    const g = new THREE.Group();
    g.name = `gluteus-medius-${side}`;
    const [end, foot] = [q[6], q[7]];
    if (torn) {
      const up = end.p.clone().sub(foot.p);
      const slack = q.slice(0, 7).map((x, i): SheetPoint => ({ ...x, p: x.p.clone().addScaledVector(up, 0.3 * (i / 6) ** 2), h: x.h * (1 + 0.12 * Math.sin((i / 6) * Math.PI)) }));
      const stump = slack[6];
      g.add(new THREE.Mesh(sheetTube(slack), this.materials.muscle));
      g.add(new THREE.Mesh(sheetTube([stump, { ...foot, p: stump.p.clone().addScaledVector(up, -0.35), w: 9, h: 2 }], 1.01), this.materials.paleTendon));
      const out = v3(ctx.local(`gluteus_anchor1_${side}`)).sub(v3(ctx.local(`gluteus_anchor1_tip_${side}`))).normalize();
      const bare = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), this.materials.inflamed);
      bare.scale.set(1.8, 6.5, 11);
      bare.position.copy(foot.p).addScaledVector(out, -0.6);
      g.add(bare);
    } else {
      g.add(new THREE.Mesh(sheetTube(q.slice(0, 7)), this.materials.muscle));
      g.add(new THREE.Mesh(sheetTube(q.slice(6), 1.01), this.materials.paleTendon));
    }
    this.attach(ctx, `hip_${side}`, q[0].p.toArray(), g);
  }

  /** 中殿筋腱の修復: 大転子に入れた 2 本のアンカーと、腱を押さえる糸 */
  private addGluteusAnchors(ctx: SceneContext, side: Side): void {
    const ids = [1, 2].flatMap((i) => [`gluteus_anchor${i}_${side}`, `gluteus_anchor${i}_tip_${side}`]);
    const q = this.sheetPath(ctx, "gluteus_medius", side, 8);
    if (!q.length || !ids.every((id) => ctx.atlas.landmarks.has(id))) return;
    const p = ids.map((id) => v3(ctx.local(id)));
    const out = p[0].clone().sub(p[1]).normalize();
    const g = new THREE.Group();
    g.name = `gluteus-anchors-${side}`;
    g.userData.axis = out;
    const [a, b] = [q[7], q[6]];
    // 腱の外側の面で、付着部から上へ t の所
    const over = (t: number, z: number) => a.p.clone().lerp(b.p, t).add(new THREE.Vector3(0, 0, z)).add(new THREE.Vector3(side === "L" ? 1 : -1, 0, 0).multiplyScalar(THREE.MathUtils.lerp(a.h, b.h, t) + 0.6));
    for (const [e, t, other] of [[p[0], p[1], p[2]], [p[2], p[3], p[0]]]) {
      g.add(cylinderBetween(e, t, 2.4, this.materials.ti));
      const [z, zo] = [e.z - a.p.z, other.z - a.p.z];
      for (const to of [z, zo]) {
        const line = [e.clone().addScaledVector(out, 1), over(0.05, z), over(0.3, (z * 2 + to) / 3), over(0.5, to)];
        g.add(new THREE.Mesh(buildTube(new THREE.CatmullRomCurve3(line).getPoints(16), Array.from({ length: 17 }, () => 0.7), 32, 8), this.materials.silicone));
      }
    }
    this.attach(ctx, `femur_${side}`, ctx.local(ids[0]), g);
  }

  /** 大腿骨を巻いて締めるワイヤー。前で撚り合わせる */
  private addFemoralCerclage(ctx: SceneContext, side: Side, index: 1 | 2): void {
    const ids = Array.from({ length: 12 }, (_, i) => `femoral_cerclage${index}_${i + 1}_${side}`);
    if (!ids.every((id) => ctx.atlas.landmarks.has(id))) return;
    const p = ids.map((id) => v3(ctx.local(id)));
    const out = p[0].clone().sub(p[6]).normalize();
    const along = p[0].clone().sub(p[6]).cross(p[3].clone().sub(p[9])).normalize();
    const g = new THREE.Group();
    g.name = `femoral-cerclage${index}-${side}`;
    g.userData.axis = out;
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p, true), 96, 0.8, 8, true), this.materials.rod));
    for (const s of [0, Math.PI]) {
      const twist = Array.from({ length: 25 }, (_, i) => {
        const a = s + (i / 24) * Math.PI * 5;
        return p[0].clone().addScaledVector(out, 0.8 + i * 0.05 + Math.cos(a) * 0.7).addScaledVector(along, Math.sin(a) * 0.7 + i * 0.12);
      });
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(twist), 48, 0.6, 6), this.materials.rod));
    }
    this.attach(ctx, `femur_${side}`, ctx.local(`femoral_nail_end_${side}`), g);
  }

  /** 上腕の橈骨神経。点ごとに、属する骨片のいまの位置へ動かしてから結ぶ */
  private addRadialNerve(ctx: SceneContext, side: Side, hurt: boolean, over: boolean): void {
    const key = over ? "radial_nerve_over" : "radial_nerve";
    const bone = `humerus_${side}`;
    const rest = this.bellyPath(ctx, key, 14, side);
    if (!rest.length) return;
    const home = ctx.segmentFor(bone, rest[0].p.toArray());
    home.updateWorldMatrix(true, false);
    const q = rest.map((x) => {
      const seg = ctx.segmentFor(bone, x.p.toArray());
      seg.updateWorldMatrix(true, false);
      return { ...x, p: home.worldToLocal(seg.localToWorld(x.p.clone())) };
    });
    if (hurt) {
      // 上がってきた骨片の先に押し出され、その上を斜めに越える (量は推定)
      const m = ctx.atlas.landmark(`${key}8_${side}`).meta as { ox: number; oz: number };
      q[7].p.add(new THREE.Vector3(m.ox * 3.5, -9, m.oz * 3.5));
    }
    // 断面の幅は骨の面に沿う向き。骨のまわりを回るので、点ごとに向きを変える
    const path = q.map((x, i): SheetPoint => {
      const t = q[Math.min(i + 1, q.length - 1)].p.clone().sub(q[Math.max(i - 1, 0)].p).normalize();
      const m = ctx.atlas.landmark(`${key}${i + 1}_${side}`).meta as { ox: number; oz: number };
      return { ...x, across: new THREE.Vector3(m.ox, 0, m.oz).cross(t).normalize() };
    });
    const mesh = new THREE.Mesh(sheetTube(path, 1, 16, 12), hurt ? this.materials.pressedNerve : this.materials.nerve);
    mesh.name = `radial-nerve-${side}`;
    this.attach(ctx, bone, rest[0].p.toArray(), mesh);
  }

  /** 屈筋支帯 (横手根靱帯)。cut: 尺側で縦に切り開いた状態 (切る位置と開く幅は推定) */
  /** 手首の尺骨神経。豆状骨の橈側を通って屈筋支帯の上を進み、浅い枝と、有鈎骨の鉤をまわって手のひらの深くへ入る枝に分かれる (通り道と太さは推定)。pressed: 床から出たガングリオンが深い枝を押す */
  private addGuyonNerve(ctx: SceneContext, side: Side, pressed: boolean): void {
    const f = limbAxes(ctx.atlas, `hamate_${side}`);
    if (!f) return;
    const g = new THREE.Group();
    g.name = `guyon-nerve-${side}`;
    const tube = (q: Vec3[], a: number, b: number, material: THREE.Material = this.materials.nerve) => {
      const pts = new THREE.CatmullRomCurve3(q.map((x) => v3(fromLocal(f, x))), false, "centripetal").getSpacedPoints(60);
      const mesh = new THREE.Mesh(buildTube(pts, pts.map((_, i) => a + ((b - a) * i) / 60), 14, 2), material);
      mesh.userData.part = true;
      g.add(mesh);
    };
    tube([[-20, 40, 15], [-21, 5, 17], [-23, -25, 20], [-24.5, -45, 25], [-25.5, -57, 28.6], [-26.7, -65, 25]], 1.8, 1.3);
    tube([[-26.7, -64, 25.4], [-27.5, -70, 23.5], [-29, -82, 21.5], [-33, -104, 23], [-36, -122, 26]], 1.3, 0.8);
    if (pressed) {
      tube([[-26.7, -64, 25.4], [-25, -68, 24.6], [-23.2, -73, 22], [-22, -78, 17.6], [-18, -81, 13.5], [-8, -82, 12.5]], 1.1, 0.7, this.materials.pressedNerve);
      const geo = new THREE.SphereGeometry(1, 48, 36);
      const p = geo.getAttribute("position");
      for (let i = 0; i < p.count; i++) {
        const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
        const r = 1 + 0.07 * Math.sin(3.2 * x + 1.5 * y) + 0.05 * Math.sin(4 * y - 2 * z);
        p.setXYZ(i, ...fromLocal(f, [-28.6 + 4.4 * x * r, -73.5 + 5.6 * y * r, 18.3 + 4 * z * r]));
      }
      if (side === "R") geo.setIndex(Array.from(geo.index!.array).reverse()); // 座標系が鏡映しなので面の向きを直す
      geo.computeVertexNormals();
      g.add(new THREE.Mesh(geo, this.materials.ganglion));
    } else tube([[-26.7, -64, 25.4], [-28, -70, 20.5], [-26.5, -76, 17.6], [-20, -80, 13.5], [-8, -82, 12.5]], 1.2, 0.7);
    this.attach(ctx, `capitate_${side}`, fromLocal(f, [-26, -64, 25]), g);
  }

  /** 総腓骨神経。膝のうしろから腓骨の頸部をうしろ・外側・前と回り、浅い枝と深い枝に分かれる。pressed: 長腓骨筋の起始の縁の下でくびれ、手前が腫れる (通り道は推定) */
  private addCommonPeronealNerve(ctx: SceneContext, side: Side, pressed: boolean): void {
    const f = limbAxes(ctx.atlas, `tibia_${side}`);
    if (!f) return;
    const g = new THREE.Group();
    g.name = `common-peroneal-nerve-${side}`;
    const tube = (q: Vec3[], radius: (t: number) => number, material: THREE.Material = this.materials.nerve, from = 0, to = 1) => {
      const curve = new THREE.CatmullRomCurve3(q.map(settle), false, "centripetal");
      const n = Math.max(12, Math.round(120 * (to - from)));
      const ts = Array.from({ length: n + 1 }, (_, i) => from + ((to - from) * i) / n);
      const mesh = new THREE.Mesh(buildTube(ts.map((t) => curve.getPointAt(t)), ts.map(radius), 16, 2), material);
      mesh.userData.part = true;
      g.add(mesh);
    };
    // 腓骨頭がずれているときは、腓骨頭のまわりだけが一緒に動き、大腿の高さではもとの位置に残る
    const fibula = ctx.segmentFor(`fibula_${side}`, fromLocal(f, [44, -35, -21]));
    const tibia = ctx.segmentFor(`tibia_${side}`, fromLocal(f, [0, -20, 0]));
    for (const x of [fibula, tibia]) x.updateWorldMatrix(true, false);
    const still = fibula.matrixWorld.clone().invert().multiply(tibia.matrixWorld);
    const settle = (q: Vec3): THREE.Vector3 => {
      const p = v3(fromLocal(f, q));
      return p.clone().lerp(p.clone().applyMatrix4(still), Math.min(1, Math.max(0, (q[1] + 15) / 55)));
    };
    const main: Vec3[] = [[8, 105, -34], [16, 70, -42], [26, 38, -42], [35, 12, -38], [40.5, -8, -34.5], [43.5, -23, -29], [44.5, -35, -21.5], [43, -45, -13], [39.5, -53, -7.5]];
    // 絞られる所は、道のりの 88% の所 (筋の起始の縁の下)
    const radius = (t: number) => 2.3 - 0.4 * t + (pressed ? 1.3 * Math.exp(-(((t - 0.77) / 0.05) ** 2)) - 0.75 * Math.exp(-(((t - 0.88) / 0.045) ** 2)) : 0);
    if (pressed) {
      tube(main, radius, this.materials.nerve, 0, 0.67);
      tube(main, radius, this.materials.pressedNerve, 0.67, 0.95);
      tube(main, radius, this.materials.nerve, 0.95, 1);
    } else tube(main, radius);
    tube([[40.2, -51.5, -8.5], [38, -62, -6], [37.5, -85, -7], [37, -120, -8], [36, -165, -6]], (t) => 1.5 - 0.3 * t);
    tube([[40.2, -51.5, -8.5], [34, -61, -4], [27, -76, -5], [22, -100, -8], [19, -135, -9], [18, -165, -8]], (t) => 1.5 - 0.3 * t);
    this.attach(ctx, `fibula_${side}`, fromLocal(f, [44, -35, -21]), g);
  }

  /** 腓骨頭の下のトンネル: 長腓骨筋 (透かした筋腹) と、その起始の線維の縁。open: 縁を開き、筋を前へよけた状態 (形は推定) */
  private addPeronealTunnel(ctx: SceneContext, side: Side, open: boolean): void {
    const f = limbAxes(ctx.atlas, `tibia_${side}`);
    if (!f) return;
    const g = new THREE.Group();
    g.name = `peroneal-tunnel-${side}`;
    const at = (q: readonly number[]) => v3(fromLocal(f, q as Vec3));
    const origin = at([0, 0, 0]);
    const axis = at([1, 0, 0]).sub(origin);
    const fwd = open ? 7 : 0;
    const belly: BellyPoint[] = [
      { p: at([43, -14, -9]), w: 5, h: 2.5 },
      { p: at([47, -34, -11 + fwd * 0.6]), w: 9, h: 4.5 },
      { p: at([47, -62, -13 + fwd]), w: 11, h: 7 },
      { p: at([46, -100, -15 + fwd * 0.7]), w: 11, h: 7.5 },
      { p: at([44, -145, -17]), w: 8.5, h: 6 },
      { p: at([42, -185, -19]), w: 5, h: 3.5 },
    ];
    const material = Object.assign(this.materials.muscle.clone(), { transparent: true, opacity: 0.32, depthWrite: false });
    g.add(new THREE.Mesh(bellyTube(belly, at([0, 0, 1]).sub(origin), [10, 30]), material));
    // 起始の縁: 腓骨頭の前から頸部のうしろへ、神経の上を斜めにまたぐ。t: 神経に沿う向き
    const [a, b, along] = [[41.5, -17, -11], [36, -54, -22], [-0.5, -8, 7]];
    const flap = (s0: number, s1: number, lift: number) => {
      const rows = Array.from({ length: 11 }, (_, j) => Array.from({ length: 25 }, (_, i) => {
        const [s, t] = [s0 + ((s1 - s0) * i) / 24, j / 10 - 0.5];
        const free = Math.abs(s - (s0 === 0 ? s0 : s1)) / (s1 - s0);
        const q = [0, 1, 2].map((k) => a[k] + (b[k] - a[k]) * s + along[k] * t);
        return at([q[0] + 9.2 * Math.sin(Math.PI * s) ** 0.7 + lift * free ** 2, q[1], q[2]]);
      }));
      const mesh = new THREE.Mesh(sheet(rows, 0, 0.9, axis, true), this.materials.paleTendon);
      mesh.userData.part = true;
      g.add(mesh);
    };
    if (open) {
      flap(0, 0.24, 2.5);
      flap(0.8, 1, 2.5);
    } else flap(0, 1, 0);
    this.attach(ctx, `fibula_${side}`, fromLocal(f, [44, -35, -21]), g);
  }

  /** 肩甲上神経。肩甲骨の上の縁の切れ込み (肩甲切痕) を靱帯の下でくぐり、棘上筋への枝を出して、肩甲棘の外側の縁を回り棘下筋へ行く。動脈は靱帯の上を通る (通り道は推定) */
  private addSuprascapularNerve(ctx: SceneContext, side: Side, pressed: boolean): void {
    const f = limbAxes(ctx.atlas, `glenoid_${side}`);
    if (!f) return;
    const g = new THREE.Group();
    g.name = `suprascapular-nerve-${side}`;
    const tube = (q: Vec3[], radius: (t: number) => number, material: THREE.Material = this.materials.nerve, from = 0, to = 1) => {
      const curve = new THREE.CatmullRomCurve3(q.map((x) => v3(fromLocal(f, x))), false, "centripetal");
      const n = Math.max(12, Math.round(120 * (to - from)));
      const ts = Array.from({ length: n + 1 }, (_, i) => from + ((to - from) * i) / n);
      const mesh = new THREE.Mesh(buildTube(ts.map((t) => curve.getPointAt(t)), ts.map(radius), 14, 2), material);
      mesh.userData.part = true;
      g.add(mesh);
    };
    // 切痕まで (最後の点が靱帯の下)、そこから棘上窩、棘下窩へ
    const proximal: Vec3[] = [[-56, 60, 46], [-46, 47, 34], [-37, 33, 21], [-31.5, 23.5, 11], [-30, 20.6, 5.5], [-28, 19.4, 0]];
    const radius = (t: number) => 1.7 + (pressed ? 1.1 * Math.exp(-(((t - 0.68) / 0.09) ** 2)) - 0.6 * Math.exp(-(((t - 0.9) / 0.06) ** 2)) : 0);
    if (pressed) {
      tube(proximal, radius, this.materials.nerve, 0, 0.5);
      tube(proximal, radius, this.materials.pressedNerve, 0.5, 1);
    } else tube(proximal, radius);
    tube([[-28, 19.4, 0.3], [-24.5, 18.4, -6], [-18.5, 17.6, -12.5], [-12.5, 12, -17], [-13, 4, -19.5], [-22, -5, -21.5], [-36, -13, -23.5]], (t) => 1.5 - 0.5 * t);
    tube([[-28, 19.4, 0.3], [-33, 21, -5], [-42, 23, -8], [-54, 26, -10]], (t) => 1.1 - 0.4 * t);
    const artery = new THREE.CatmullRomCurve3(([[-44, 60, 50], [-34, 47, 37], [-27, 36, 22], [-25, 31, 9], [-23.5, 25, 0], [-20, 20.8, -7.5], [-15, 18.5, -13]] as Vec3[]).map((x) => v3(fromLocal(f, x))), false, "centripetal").getSpacedPoints(80);
    g.add(new THREE.Mesh(buildTube(artery, artery.map((_, i) => 1.3 - (0.4 * i) / 80), 12, 2), this.materials.artery));
    this.attach(ctx, `scapula_${side}`, fromLocal(f, [-30, 21, 5]), g);
  }

  /** 上肩甲横靱帯: 肩甲切痕の上に張る。cut: まん中で切った状態 (形と太さは推定) */
  private addTransverseScapularLigament(ctx: SceneContext, side: Side, cut: boolean): void {
    const f = limbAxes(ctx.atlas, `glenoid_${side}`);
    if (!f) return;
    const [a, b] = [[-41, 27, 5], [-18, 26.5, 6.5]];
    const g = new THREE.Group();
    g.name = `transverse-scapular-ligament-${side}`;
    const at = (q: readonly number[]) => v3(fromLocal(f, q as Vec3));
    const axis = at([0, 1, 0]).sub(at([0, 0, 0]));
    const flap = (s0: number, s1: number) => {
      const rows = Array.from({ length: 9 }, (_, j) => Array.from({ length: 21 }, (_, i) => {
        const [s, t] = [s0 + ((s1 - s0) * i) / 20, j / 8 - 0.5];
        const w = 6 + 3 * (2 * s - 1) ** 2;
        const free = cut ? Math.abs(s - (s0 === 0 ? 0 : 1)) / (s1 - s0) : 0;
        const q = [0, 1, 2].map((k) => a[k] + (b[k] - a[k]) * s);
        return at([q[0], q[1] - 1.4 * Math.sin(Math.PI * s) * (cut ? 0 : 1) + 0.35 * w * t + 2 * free ** 2, q[2] + w * t]);
      }));
      const mesh = new THREE.Mesh(sheet(rows, 0, 1.4, axis, true), this.materials.ligament);
      mesh.userData.part = true;
      g.add(mesh);
    };
    if (cut) {
      flap(0, 0.3);
      flap(0.72, 1);
    } else flap(0, 1);
    this.attach(ctx, `scapula_${side}`, fromLocal(f, [-30, 21, 5]), g);
  }

  /** 腫れた肩峰下滑液包。肩峰と腱板の間に広がる平たい袋 (形と大きさは推定) */
  private addSubacromialBursa(ctx: SceneContext, side: Side): void {
    const f = limbAxes(ctx.atlas, `glenoid_${side}`);
    if (!f) return;
    const geo = new THREE.SphereGeometry(1, 56, 36);
    const p = geo.getAttribute("position");
    for (let i = 0; i < p.count; i++) {
      const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
      const l = 21 + 15 * x;
      const a = 1 + 11 * z;
      // 骨頭の丸みに沿って、外側と前後で下がる
      const drop = 0.011 * (l - 17) ** 2 + 0.018 * a * a;
      p.setXYZ(i, ...fromLocal(f, [l, 26 - drop + 2.5 * y * (1 + 0.12 * Math.sin(5 * x + 3 * z)), a]));
    }
    if (side === "R") geo.setIndex(Array.from(geo.index!.array).reverse()); // 座標系が鏡映しなので面の向きを直す
    geo.computeVertexNormals();
    const g = new THREE.Group();
    g.name = `subacromial-bursa-${side}`;
    g.add(new THREE.Mesh(geo, this.materials.inflamed));
    this.attach(ctx, `scapula_${side}`, fromLocal(f, [20, 27, 0]), g);
  }

  /** 肩峰の前の下の縁の骨棘。靱帯の付く向き (前下内側) へのびる (大きさと位置は推定) */
  private addAcromialSpur(ctx: SceneContext, side: Side): void {
    const f = limbAxes(ctx.atlas, `glenoid_${side}`);
    if (!f) return;
    const m = this.spurLump(1, 5);
    const p = m.geometry.getAttribute("position");
    for (let i = 0; i < p.count; i++) {
      const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
      const t = (z + 1) / 2; // 先ほど細く、下へ曲がる
      p.setXYZ(i, ...fromLocal(f, [17.5 + 7.5 * x * (1.1 - 0.5 * t), 31.2 + 2.3 * y - 4 * t * t, 7.5 + 5 * z]));
    }
    if (side === "R") m.geometry.setIndex(Array.from(m.geometry.index!.array).reverse());
    m.geometry.computeVertexNormals();
    const g = new THREE.Group();
    g.name = `acromial-spur-${side}`;
    g.add(m);
    this.attach(ctx, `scapula_${side}`, fromLocal(f, [17, 30, 6]), g);
  }

  /**
   * 橈骨頭をとめる輪状靱帯。尺骨の橈骨切痕の前の縁から、橈骨頭と頸部を回ってうしろの縁へ付く帯。
   * slipped: 前外側が橈骨頭の縁を越えて、関節のすき間に入り込む (幅・厚さと、入り込む範囲は推定)
   */
  private addAnnularLigament(ctx: SceneContext, side: Side, slipped: boolean): void {
    const f = limbAxes(ctx.atlas, `elbow_${side}`);
    if (!f) return;
    const { head, dir } = FOREARM_AXIS;
    const up = new THREE.Vector3(...dir).negate();
    const x = new THREE.Vector3(1, 0, 0).addScaledVector(up, -up.x).normalize();
    const y = new THREE.Vector3().crossVectors(x, up); // 前向き
    if (y.z < 0) y.negate();
    const place = [[3.2, 11.5], [0, 11.6], [-3, 11], [-6, 9.6], [-9, 8.8]]; // [軸に沿う高さ, 半径]
    const caught = [[8.4, 4.5], [8, 7.5], [7, 10], [4, 11.7], [0.5, 11.7]];
    const rows = Array.from({ length: 17 }, (_, j) => Array.from({ length: 61 }, (_, i) => {
      const deg = -135 + (275 * i) / 60;
      const w = slipped ? THREE.MathUtils.smoothstep(Math.cos(((deg - 45) * Math.PI) / 180), -0.35, 0.55) : 0;
      const t = (j / 16) * 4;
      const k = Math.min(3, Math.floor(t));
      const at = (q: number[][], c: number) => q[k][c] + (q[k + 1][c] - q[k][c]) * (t - k);
      const [h, r] = [0, 1].map((c) => at(place, c) + (at(caught, c) - at(place, c)) * w);
      const a = (deg * Math.PI) / 180;
      const wide = r + 5 * w * (1 - w); // 縁を越える途中は、骨頭の角にかかって広がる
      const q = new THREE.Vector3(...head).addScaledVector(up, h).addScaledVector(x, wide * Math.cos(a)).addScaledVector(y, wide * Math.sin(a));
      return v3(fromLocal(f, [q.x, q.y, q.z]));
    }));
    const mesh = new THREE.Mesh(sheet(rows, 0, 1, undefined, true), this.materials.ligament);
    mesh.userData.part = true;
    const g = new THREE.Group();
    g.name = `annular-ligament-${side}`;
    g.add(mesh);
    this.attach(ctx, `ulna_${side}`, fromLocal(f, head), g);
  }

  /** 遠位橈尺関節の鋼線 (太さ 1.6 mm)。尺骨から橈骨へ通す */
  private addDrujPins(ctx: SceneContext, side: Side): void {
    const f = limbAxes(ctx.atlas, `radius_${side}`);
    if (!f) return;
    const g = new THREE.Group();
    g.name = `druj-pins-${side}`;
    for (const [a, b] of DRUJ_PINS) g.add(cylinderBetween(v3(fromLocal(f, a)), v3(fromLocal(f, b)), 0.8, this.materials.ti));
    this.attach(ctx, `ulna_${side}`, fromLocal(f, [-27, -20, 4]), g);
  }

  /** 前腕の骨間膜と、その中の太い中央の束。線維は橈骨から尺骨へ、遠位へ斜めに下りる。torn: 中ほどで裂け、両側がそれぞれの骨に残る (裂け方と厚さは推定) */
  private addInterosseousMembrane(ctx: SceneContext, side: Side, torn: boolean): void {
    const f = limbAxes(ctx.atlas, `radius_${side}`);
    if (!f) return;
    const E = INTEROSSEOUS_EDGES;
    const edge = (u: number, c: 1 | 3) => {
      const i = Math.max(0, Math.min(E.length - 2, E.findIndex((e) => e[0] > u) - 1));
      const t = (u - E[i][0]) / (E[i + 1][0] - E[i][0]);
      return v3(fromLocal(f, [E[i][c] + (E[i + 1][c] - E[i][c]) * t, u, E[i][c + 1] + (E[i + 1][c + 1] - E[i][c + 1]) * t]));
    };
    const front = v3(fromLocal(f, [0, 0, 1])).sub(v3(fromLocal(f, [0, 0, 0])));
    const { from, to, drop, band } = INTEROSSEOUS;
    const thin = Object.assign(this.materials.ligament.clone(), { transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide });
    // half: "radius" は橈骨側 (0) から、"ulna" は尺骨側 (1) から、裂け目まで
    const piece = (u0: number, u1: number, thick: number, material: THREE.Material, half?: "radius" | "ulna") => {
      const rows = Array.from({ length: 61 }, (_, j) => {
        const u = u0 + ((u1 - u0) * j) / 60;
        const [a, b] = [edge(u, 1), edge(u - drop, 3)];
        const jag = 0.07 * Math.sin(j * 1.9) + 0.05 * Math.sin(j * 4.3 + 1);
        const [t0, t1] = half === "radius" ? [0, 0.38 + jag] : half === "ulna" ? [0.62 + jag, 1] : [0, 1];
        return Array.from({ length: 9 }, (_, i) => a.clone().lerp(b, t0 + ((t1 - t0) * i) / 8));
      });
      return new THREE.Mesh(sheet(rows, -thick / 2, thick / 2, front, true), material);
    };
    for (const half of torn ? (["radius", "ulna"] as const) : [undefined]) {
      const g = new THREE.Group();
      g.name = `interosseous-membrane-${side}`;
      g.add(piece(from, to, 0.6, thin, half), piece(band[0], band[1], 1.8, this.materials.ligament, half));
      const bone = half === "radius" ? "radius" : "ulna";
      this.attach(ctx, `${bone}_${side}`, fromLocal(f, bone === "radius" ? [0, 60, 0] : [-25, 60, 0]), g);
    }
  }

  /** ギヨン管: 尺骨動脈と、豆状骨から屈筋支帯の上へ渡る天井の膜 (掌側手根靱帯)。open: 天井を縦に開いた状態 (形は推定) */
  private addGuyonCanal(ctx: SceneContext, side: Side, open: boolean): void {
    const f = limbAxes(ctx.atlas, `hamate_${side}`);
    if (!f) return;
    const g = new THREE.Group();
    g.name = `guyon-canal-${side}`;
    const artery = new THREE.CatmullRomCurve3(([[-16.5, 40, 16], [-17.5, 5, 18], [-19.5, -25, 21.5], [-21, -45, 26.5], [-21.8, -57, 28.6], [-22.5, -68, 26], [-21, -82, 23.5], [-13, -94, 23], [-2, -98, 24]] as Vec3[]).map((x) => v3(fromLocal(f, x))), false, "centripetal").getSpacedPoints(80);
    g.add(new THREE.Mesh(buildTube(artery, artery.map((_, i) => 1.5 - (0.5 * i) / 80), 14, 2), this.materials.artery));
    const axis = v3(fromLocal(f, [0, 0, 1])).sub(v3(fromLocal(f, [0, 0, 0])));
    const flap = (s0: number, s1: number, lift: number) => {
      const rows = Array.from({ length: 13 }, (_, j) => Array.from({ length: 21 }, (_, i) => {
        const s = s0 + ((s1 - s0) * i) / 20;
        const free = Math.abs(s - (s0 === 0 ? s0 : s1)) / (s1 - s0);
        const t = j / 12;
        return v3(fromLocal(f, [-34 + 18.5 * s, -51 - 21 * t, 25.5 - 2.5 * t + 7.2 * Math.sin(Math.PI * s) ** 0.6 + lift * free ** 2]));
      }));
      g.add(new THREE.Mesh(sheet(rows, 0, 0.6, axis), this.materials.retinaculum));
    };
    if (open) {
      flap(0, 0.24, 3);
      flap(0.8, 1, 3);
    } else flap(0, 1, 0);
    this.attach(ctx, `capitate_${side}`, fromLocal(f, [-26, -64, 25]), g);
  }

  private addRetinaculum(ctx: SceneContext, side: Side, cut: boolean): void {
    if (!ctx.atlas.landmarks.has(`retinaculum1_1_${side}`)) return;
    const rows = [1, 2, 3, 4].map((r) => new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => v3(ctx.local(`retinaculum${r}_${i + 1}_${side}`)))));
    const g = new THREE.Group();
    g.name = `flexor-retinaculum-${side}`;
    const x0 = ctx.local(`carpal_tunnel_${side}`)[0];
    /** 橈側へ x mm の所。縦にまっすぐ切るため、行ごとに割合が違う */
    const share = (c: THREE.Curve<THREE.Vector3>, x: number) => Array.from({ length: 101 }, (_, i) => i / 100).find((t) => (c.getPointAt(t).x - x0) * (side === "L" ? 1 : -1) >= x) ?? 1;
    const flap = (from: number | null, to: number | null, lift: (t: number) => number) => {
      const lines = rows.map((c) => Array.from({ length: 21 }, (_, i) => {
        const [a, b] = [from === null ? 0 : share(c, from), to === null ? 1 : share(c, to)];
        const p = c.getPointAt(a + ((b - a) * i) / 20);
        return p.setZ(p.z + lift(i / 20));
      }));
      const grid = Array.from({ length: 13 }, (_, j) => lines[0].map((_, i) => new THREE.CatmullRomCurve3(lines.map((l) => l[i])).getPoint(j / 12)));
      const mesh = new THREE.Mesh(sheet(grid, 0, 1.5, new THREE.Vector3(0, 0, 1), true), this.materials.pulley);
      mesh.userData.part = true; // 透けていても、輪切りの切り口は張る
      g.add(mesh);
    };
    if (cut) {
      flap(null, -7.5, (t) => 1.6 * t * t);
      flap(-3, null, (t) => 1.6 * (1 - t) ** 2);
    } else flap(null, null, () => 0);
    this.attach(ctx, `capitate_${side}`, ctx.local(`carpal_tunnel_${side}`), g);
  }

  /** 示指の深指屈筋腱・浅指屈筋腱と輪状滑車。torn: A2 と A3 の間で切れ、中枢の端が手のひらへ戻る (戻る量は推定) */
  private addFingerFlexor(ctx: SceneContext, side: Side, state: "whole" | "torn" | "sutured" | "avulsed", swollen = false, released = false, finger: 2 | 4 = 2, avulsion: 1 | 2 | 3 | 4 = 2, deepOnly = false): void {
    const pre = finger === 4 ? "ring_" : "";
    const deep = this.bellyPath(ctx, `${pre}fdp`, 14, side);
    const trunk = this.bellyPath(ctx, `${pre}fds`, 7, side);
    const slips = ["fds_radial", "fds_ulnar"].map((key) => this.bellyPath(ctx, `${pre}${key}`, 7, side));
    if (!deep.length || !trunk.length || slips.some((x) => !x.length)) return;
    const g = new THREE.Group();
    g.name = `${finger === 4 ? "ring" : "finger"}-flexor-${side}`;
    const across = new THREE.Vector3(1, 0, 0);
    const tube = (q: BellyPoint[], material: THREE.Material, end: [number, number] = [1, 1]) => g.add(new THREE.Mesh(bellyTube(q, across, end), material));
    const cut = (a: BellyPoint, b: BellyPoint, t: number): BellyPoint => ({ ...a, p: a.p.clone().lerp(b.p, t) });
    if (state === "torn") {
      tube(deep.slice(0, 4), this.materials.tendon);
      tube([cut(deep[7], deep[8], 0.12), ...deep.slice(8)], this.materials.tendon, [1, 4]);
      tube([...trunk.slice(0, 3), cut(trunk[2], trunk[3], 0.6)], this.materials.membrane);
      for (const q of slips) tube([cut(q[3], q[4], 0.12), ...q.slice(4)], this.materials.membrane, [1, 3]);
    } else {
      // ばね指のこぶ: A1 滑車の手前。滑車を開くと、その下を通れる (大きさと位置は推定)
      const [a, b] = ["a", "b"].map((x) => v3(ctx.local(`${pre}flexor_A1_${x}_${side}`)));
      const at = a.clone().lerp(b, released ? 0.5 : -0.48);
      const lump = (q: BellyPoint[], size: number) => (swollen ? knot(q, at, b.clone().sub(a).normalize(), size) : q);
      // 裂離した腱は、長い腱ひもにつながれて PIP 関節の高さで止まる (Leddy-Packer II 型。止まる位置は推定)
      // I 型は手のひらまで戻り、III 型は骨片ごと A4 滑車で止まる。IV 型は骨片からも外れて戻る
      const [last, rest] = ({ 1: [2, 0.55], 2: [8, 0.45], 3: [11, 0.1], 4: [8, 0.45] } as const)[avulsion];
      if (state === "avulsed") tube([...deep.slice(0, last + 1), cut(deep[last], deep[last + 1], rest)], this.materials.tendon, avulsion === 3 ? [1, 1] : [1, 3]);
      else tube(lump(deep, 0.35), this.materials.tendon, [1, 4]);
      if (!deepOnly) {
        tube(lump(trunk, 1.6), this.materials.membrane, [1, 7]);
        for (const q of slips) tube(q, this.materials.membrane, [1, 3]);
      }
    }
    for (const key of ["A1", "A2", "A3", "A4"]) {
      if (key === "A3" && state === "sutured") continue;
      const [a, b, top] = ["a", "b", "top"].map((x) => v3(ctx.local(`${pre}flexor_${key}_${x}_${side}`)));
      const { w } = ctx.atlas.landmark(`${pre}flexor_${key}_a_${side}`).meta as { w: number };
      const up = top.clone().sub(a.clone().lerp(b, 0.5));
      const beside = b.clone().sub(a).cross(up).normalize().multiplyScalar(w);
      // 骨の両わきから腱をまたぐ弧
      const arc = (from: number, to: number) => [0, 0.25, 0.5, 0.75, 1].map((t) => Array.from({ length: 17 }, (_, i) => {
        const x = (from + (i / 16) * (to - from)) * Math.PI;
        return a.clone().lerp(b, t).addScaledVector(beside, Math.cos(x)).addScaledVector(up, Math.sin(x));
      }));
      const thick = swollen && key === "A1";
      // 切り開いた A1 は、まん中があいて両わきに残る (開く幅は推定)
      for (const [from, to] of released && key === "A1" ? [[-0.12, 0.3], [0.7, 1.12]] : [[-0.12, 1.12]]) {
        const mesh = new THREE.Mesh(thick ? sheet(arc(from, to), -0.7, 0.4, from < 0 && to > 1 ? undefined : beside.clone().multiplyScalar(from < 0 ? 1 : -1).add(up)) : sheet(arc(from, to), -0.3, 0.3), thick ? this.materials.thickPulley : this.materials.pulley);
        mesh.name = `flexor-pulley-${key}-${side}`;
        g.add(mesh);
      }
    }
    this.attach(ctx, `finger${finger}_${side}`, deep[7].p.toArray(), g);
  }

  /** 薬指の末節骨のアンカーと、深指屈筋腱に掛けて引き寄せた糸 (掛け方は模式) */
  private addRingFdpRepair(ctx: SceneContext, side: Side, suture: boolean): void {
    const deep = this.bellyPath(ctx, "ring_fdp", 14, side);
    const ids = ["", "_tip"].map((x) => `ring_fdp_anchor${x}_${side}`);
    if (!deep.length || !ids.every((x) => ctx.atlas.landmarks.has(x))) return;
    const [p, tip] = ids.map((x) => v3(ctx.local(x)));
    const g = new THREE.Group();
    g.name = `ring-fdp-${suture ? "suture" : "anchor"}-${side}`;
    if (!suture) {
      const axis = p.clone().sub(tip).normalize();
      g.userData.axis = axis;
      g.add(cylinderBetween(p, tip, 0.75, this.materials.ti));
      for (let x = 0.6; x < p.distanceTo(tip) - 0.4; x += 0.8) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.18, 6, 16), this.materials.ti);
        ring.position.copy(p).addScaledVector(axis, -x);
        ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), axis);
        g.add(ring);
      }
    } else {
      const curve = new THREE.CatmullRomCurve3(deep.map((x) => x.p), false, "centripetal");
      const total = curve.getLength();
      // 腱の先から s mm 戻った所の、手のひらの側の面の点。x: 指を横切る向き (腱の幅の半分が 1)
      const on = (s: number, x: number) => {
        const u = 1 - s / total;
        const along = curve.getTangentAt(u);
        const across = new THREE.Vector3(1, 0, 0).addScaledVector(along, -along.x).normalize();
        const up = across.clone().cross(along);
        if (up.z < 0) up.negate();
        return curve.getPointAt(u).addScaledVector(across, x * 2.1).addScaledVector(up, Math.min(1.75, 0.9 + s * 0.17) - 0.5 * Math.abs(x));
      };
      const thread = (line: THREE.Vector3[]) => g.add(new THREE.Mesh(buildTube(line, line.map(() => 0.32), 8, 8), this.materials.meniscus));
      for (const k of [-1, 1]) thread([on(2.6, 0), on(4, 0.35 * k), ...[5.5, 7.5, 9.5].flatMap((s) => [on(s, 0.95 * k), on(s + 1, 0.95 * k), on(s + 0.9, 0.35 * k)])]);
      const knot = new THREE.Mesh(new THREE.SphereGeometry(0.7, 12, 8), this.materials.meniscus);
      knot.position.copy(on(2.6, 0));
      g.add(knot);
    }
    this.attach(ctx, `finger4_${side}`, p.toArray(), g);
  }

  /** 示指の屈筋腱の縫合。core: 断端から 12 mm の所で折り返す芯の糸 (深指屈筋腱に 4 本、浅指屈筋腱の束に 2 本ずつ)、でなければ縁を縫う糸。掛け方は模式で、見えるように腱の表に描く */
  private addFlexorSuture(ctx: SceneContext, side: Side, core: boolean): void {
    const deep = this.bellyPath(ctx, "fdp", 14, side);
    const slips = ["fds_radial", "fds_ulnar"].map((key) => this.bellyPath(ctx, key, 7, side));
    if (!deep.length || slips.some((x) => !x.length)) return;
    const g = new THREE.Group();
    g.name = `flexor-suture-${core ? "core" : "edge"}-${side}`;
    const thread = (p: THREE.Vector3[], r: number) => g.add(new THREE.Mesh(buildTube(p, p.map(() => r), 8, 6), this.materials.polyethylene));
    /** 切れた所 (q の at 番目) から長軸に沿って s mm、角度 a (90° が掌側) の、腱の表の点 */
    const surface = (q: BellyPoint[], at: number) => {
      const curve = new THREE.CatmullRomCurve3(q.map((x) => x.p), false, "centripetal");
      const total = curve.getLength();
      const lengths = curve.getLengths((q.length - 1) * 40);
      const zero = lengths[at * 40];
      return (s: number, a: number, out: number) => {
        const u = Math.min(1, Math.max(0, (zero + s) / total));
        const along = curve.getTangentAt(u);
        const x = new THREE.Vector3(1, 0, 0).addScaledVector(along, -along.x).normalize();
        const up = x.clone().cross(along);
        if (up.z < 0) up.negate();
        return curve.getPointAt(u).addScaledVector(x, Math.cos(a) * (q[at].w + out)).addScaledVector(up, Math.sin(a) * (q[at].h + out));
      };
    };
    const loop = (q: BellyPoint[], at: number, reach: number, spread: number, r: number) => {
      const f = surface(q, at);
      const [a, b] = [Math.PI / 2 - spread, Math.PI / 2 + spread];
      const row = (from: number, to: number, x: number) => Array.from({ length: 13 }, (_, i) => f(from + ((to - from) * i) / 12, x, 0.15));
      const turn = (s: number, from: number, to: number) => Array.from({ length: 5 }, (_, i) => f(s, from + ((to - from) * i) / 4, 0.15));
      thread([...row(-reach, reach, a), ...turn(reach, a, b).slice(1, 4), ...row(reach, -reach, b), ...turn(-reach, b, a).slice(1)], r);
    };
    if (core) {
      loop(deep, 7, 12, 1.05, 0.2);
      loop(deep, 7, 9.5, 0.45, 0.2);
      for (const q of slips) loop(q, 3, 5, 0.8, 0.15);
    } else {
      const f = surface(deep, 7);
      thread(Array.from({ length: 37 }, (_, i) => f(i % 2 ? 2 : -2, (i / 36) * Math.PI * 2, 0.15)), 0.12);
    }
    this.attach(ctx, `finger2_${side}`, deep[7].p.toArray(), g);
  }

  /** 膝窩筋の腱と筋腹、膝窩腓骨靱帯 (torn: 腱が大腿骨の近くで切れ、膝窩腓骨靱帯も切れる。形は推定) */
  private addPopliteus(ctx: SceneContext, side: Side, torn: boolean): void {
    const q = this.bellyPath(ctx, "popliteus", 8, side);
    if (!q.length || !ctx.atlas.landmarks.has(`plc_fibula_out_${side}`)) return;
    const part = (bone: string) => {
      const g = new THREE.Group();
      g.name = `popliteus-${bone}-${side}`;
      return g;
    };
    const tube = (p: BellyPoint[], material: THREE.Material, end: [number, number], grow = 1) => new THREE.Mesh(bellyTube(p, new THREE.Vector3(0, 0, 1), end, grow), material);
    const muscle = part("tibia");
    muscle.add(tube(q.slice(4), this.materials.muscle, [12, 14]));
    const at = (t: number): BellyPoint => ({ ...q[1], p: q[1].p.clone().lerp(q[2].p, t) });
    if (torn) {
      const stub = part("femur");
      stub.add(tube([q[0], q[1], at(0.35)], this.materials.tendon, [3, 2]));
      this.addFrays(stub, at(0.35), -1);
      this.attach(ctx, `femur_${side}`, q[0].p.toArray(), stub);
      muscle.add(tube([q[2], ...q.slice(3, 6)], this.materials.tendon, [2, 12], 0.97));
      this.addFrays(muscle, q[2], 1);
    } else muscle.add(tube(q.slice(0, 6), this.materials.tendon, [3, 12], 0.97));
    this.attach(ctx, `tibia_${side}`, q[4].p.toArray(), muscle);
    const styloid = v3(ctx.local(`plc_fibula_out_${side}`));
    const link = part("fibula");
    link.add(new THREE.Mesh(buildTube([styloid, styloid.clone().lerp(q[3].p, torn ? 0.5 : 1)], [2.2, torn ? 0.8 : 1.8], 10, 6), this.materials.membrane));
    this.attach(ctx, `fibula_${side}`, styloid.toArray(), link);
  }

  /** 後外側支持組織の再建: 大腿骨の 2 つの骨孔と、腓骨頭と脛骨を貫く骨孔 (graft でなければ)。2 本の移植腱はどちらも脛骨のうしろから前へ抜けて留まる */
  private addPlcReconstruction(ctx: SceneContext, side: Side, graft: boolean): void {
    const line = this.ligamentLine(ctx, "fcl_graft", side);
    const deep = this.bellyPath(ctx, "popliteus", 8, side).slice(0, 4).map((x) => x.p);
    if (!line.length || !deep.length || !ctx.atlas.landmarks.has(`plc_tibia_front_${side}`)) return;
    const p = (id: string) => v3(ctx.local(`${id}_${side}`));
    const [back, out] = [p("plc_tibia_back"), p("plc_fibula_out")];
    // 骨、入口、奥、骨孔の半径、スクリューの長さ
    const holes = [["femur", p("fcl_socket"), p("fcl_socket_tip"), 4.5, 20], ["femur", p("popliteus_socket"), p("popliteus_socket_tip"), 4.5, 20], ["fibula", p("plc_fibula_in"), out, 3.5, 14], ["tibia", p("plc_tibia_front"), back, 4.5, 24]] as const;
    holes.forEach(([bone, a, b, r, screw], i) => {
      const g = new THREE.Group();
      g.name = `plc-${graft ? "fixation" : "tunnel"}-${i + 1}-${side}`;
      if (!graft) g.add(cylinderBetween(a, b, r, this.materials.tube));
      else {
        const dir = b.clone().sub(a).normalize();
        const beside = new THREE.Vector3(0, 1, 0).addScaledVector(dir, -dir.y).normalize();
        const inside = (t: THREE.Vector3, x: number, s: number) => t.clone().addScaledVector(dir, x).addScaledVector(beside, s * r);
        g.add(cylinderBetween(inside(a, 0, -0.42), inside(b, 0, -0.42), r * 0.55, this.materials.ligament), cylinderBetween(inside(a, 1, 0.42), inside(a, screw, 0.42), r * 0.55, this.materials.peek, r * 0.45));
      }
      this.attach(ctx, `${bone}_${side}`, a.toArray(), g);
    });
    if (!graft) return;
    const strap = (q: THREE.Vector3[], bone: string, name: string) => {
      const mesh = new THREE.Mesh(buildTube(q, q.map(() => 2.4), 14, 10), this.materials.ligament);
      mesh.name = `plc-graft-${name}-${side}`;
      this.attach(ctx, bone, q[0].toArray(), mesh);
    };
    strap(line, `femur_${side}`, "collateral");
    strap([out, out.clone().lerp(back, 0.5).add(new THREE.Vector3(0, 0, -2.5)), back], `tibia_${side}`, "popliteofibular");
    strap([...deep, back], `femur_${side}`, "popliteus");
  }

  /** 内側側副靱帯の再建の骨孔 (graft: 平たい移植腱と、両端の孔の中の腱と留めるスクリュー)。太さは推定 */
  private addMclReconstruction(ctx: SceneContext, side: Side, graft: boolean): void {
    const line = this.ligamentLine(ctx, "mcl_graft", side);
    if (!line.length || !ctx.atlas.landmarks.has(`mcl_femur_tunnel_tip_${side}`)) return;
    for (const [bone, p] of [["femur", line[0]], ["tibia", line[line.length - 1]]] as const) {
      const end = v3(ctx.local(`mcl_${bone}_tunnel_tip_${side}`));
      const g = new THREE.Group();
      g.name = `mcl-${graft ? "fixation" : "tunnel"}-${bone}-${side}`;
      const dir = end.clone().sub(p);
      const depth = dir.length();
      dir.normalize();
      if (!graft) g.add(cylinderBetween(p, end, 3.5, this.materials.tube));
      else {
        const beside = new THREE.Vector3(0, 1, 0).addScaledVector(dir, -dir.y).normalize();
        const inside = (x: number, s: number) => p.clone().addScaledVector(dir, x).addScaledVector(beside, s);
        g.add(cylinderBetween(inside(0, -1.5), inside(depth - 2, -1.5), 1.9, this.materials.ligament), cylinderBetween(inside(1, 1.5), inside(depth - 4, 1.5), 1.9, this.materials.peek, 1.6));
      }
      this.attach(ctx, `${bone}_${side}`, p.toArray(), g);
    }
    if (!graft) return;
    const strap = new THREE.Mesh(bellyTube(line.map((p) => ({ p, w: 4, h: 1.4 })), new THREE.Vector3(0, 0, 1), [3, 3], 1, 400), this.materials.ligament);
    strap.name = `mcl-graft-${side}`;
    this.attach(ctx, `femur_${side}`, line[0].toArray(), strap);
  }

  /**
   * 肘の内側側副靱帯の再建 (ドッキング法)。尺骨の結節の前後から掘って出会う孔に移植腱を通し、2 本の端を上腕骨の孔に引き込んで、
   * 糸を内側上顆の前で骨の橋の上に結ぶ。graft でなければ孔だけ。太さは推定
   */
  private addUclReconstruction(ctx: SceneContext, side: Side, graft: boolean): void {
    const limbs = [1, 2].map((i) => this.ligamentLine(ctx, `elbow_ucl_graft${i}_`, side));
    if (!limbs[0].length || !ctx.atlas.landmarks.has(`elbow_ucl_deep_${side}`)) return;
    const at = (id: string) => v3(ctx.local(`elbow_ucl_${id}_${side}`));
    const [deep, tip, exits, start] = [at("deep"), at("socket_tip"), [at("exit1"), at("exit2")], limbs[0][0]];
    const ends = limbs.map((l) => l[l.length - 1]);
    const ulna = new THREE.Group();
    const humerus = new THREE.Group();
    ulna.name = `ucl-${graft ? "graft" : "tunnel"}-ulna-${side}`;
    humerus.name = `ucl-${graft ? "graft" : "tunnel"}-humerus-${side}`;
    const tube = (pts: THREE.Vector3[], r: number, material: THREE.Material) => new THREE.Mesh(buildTube(pts, pts.map(() => r), 12, 8), material);
    if (graft) {
      const inside = start.clone().lerp(tip, 0.85);
      ulna.add(tube([ends[0], deep, ends[1]], 1.3, this.materials.ligament));
      for (const l of limbs) humerus.add(tube([inside, start.clone().lerp(tip, 0.3), ...l], 1.4, this.materials.ligament));
      for (const e of exits) humerus.add(cylinderBetween(inside, e, 0.45, this.materials.polyethylene));
      const out = new THREE.Vector3(side === "L" ? -0.6 : 0.6, 0, 0);
      humerus.add(cylinderBetween(exits[0].clone().add(out), exits[1].clone().add(out), 0.45, this.materials.polyethylene));
      const knot = new THREE.Mesh(new THREE.SphereGeometry(1.1, 14, 10), this.materials.polyethylene);
      knot.position.copy(exits[0]).lerp(exits[1], 0.5).add(out);
      humerus.add(knot);
    } else {
      for (const e of ends) ulna.add(cylinderBetween(e, deep, 1.75, this.materials.tube));
      humerus.add(cylinderBetween(start, tip, 2.25, this.materials.tube));
      for (const e of exits) humerus.add(cylinderBetween(tip, e, 0.8, this.materials.tube));
    }
    this.attach(ctx, `ulna_${side}`, ends[0].toArray(), ulna);
    this.attach(ctx, `humerus_${side}`, start.toArray(), humerus);
  }

  /** 半月板の外縁の点 (骨の局所座標) と、その点での幅・高さなど */
  private meniscusRim(ctx: SceneContext, which: "medial" | "lateral", side: Side): RimPoint[] {
    const out: RimPoint[] = [];
    for (let i = 1; ctx.atlas.landmarks.has(`meniscus_${which}${i}_${side}`); i++) {
      const id = `meniscus_${which}${i}_${side}`;
      const { w, h, nx, nz, dy, s = 0, ds = 0 } = ctx.atlas.landmark(id).meta!;
      out.push({ p: v3(ctx.local(id)), inward: new THREE.Vector3(nx, 0, nz), w, h, dy, s, ds, lateral: side === "L" ? 1 : -1 });
    }
    return out;
  }

  /** 半月板。断面は外縁が高く内縁が薄いくさび形。断裂では、外縁を残して内側の部分が顆間へずれる (形と量は推定) */
  private addMenisci(ctx: SceneContext, side: Side, torn: boolean, root: "torn" | "repaired" | null = null, calcified = false, graft?: "absent" | "placed"): void {
    const medial = this.meniscusRim(ctx, "medial", side);
    const lateral = this.meniscusRim(ctx, "lateral", side);
    if (!medial.length || !lateral.length) return;
    const g = new THREE.Group();
    g.name = `menisci-${side}`;
    g.add(new THREE.Mesh(meniscusWedge(lateral, 0, 1), this.materials.meniscus));
    if (graft) {
      // 切除で残った縁と、移植した半月板 (残した縁の幅は推定)
      g.add(new THREE.Mesh(meniscusWedge(medial, 0, 0.16, 1), this.materials.meniscus));
      if (graft === "placed") g.add(new THREE.Mesh(meniscusWedge(medial, 0.16, 1), this.materials.meniscalGraft));
    } else if (root) {
      const last = medial.length - 1;
      const out = this.extrudedRim(medial, root);
      if (root === "repaired") g.add(new THREE.Mesh(meniscusWedge(out, 0, 1), this.materials.meniscus));
      else {
        g.add(new THREE.Mesh(meniscusWedge(out, 0, 1, 0, last - 1.6), this.materials.meniscus));
        g.add(new THREE.Mesh(meniscusWedge(out, 0, 1, last - 1.6, last - 0.6), this.materials.tornMeniscus));
        g.add(new THREE.Mesh(meniscusWedge(medial, 0, 1, last - 0.35, last), this.materials.tornMeniscus));
      }
    } else if (torn) {
      // 前角と後角の側は裂けていない
      const last = medial.length - 1;
      g.add(new THREE.Mesh(meniscusWedge(medial, 0, MENISCUS_SPLIT), this.materials.meniscus));
      g.add(new THREE.Mesh(meniscusWedge(medial, MENISCUS_SPLIT, 1, 0, 1.5), this.materials.meniscus));
      g.add(new THREE.Mesh(meniscusWedge(medial, MENISCUS_SPLIT, 1, last - 2.5, last), this.materials.meniscus));
      g.add(new THREE.Mesh(meniscusWedge(medial, MENISCUS_SPLIT, 1, 1.5, last - 2.5, true), this.materials.tornMeniscus));
    } else {
      g.add(new THREE.Mesh(meniscusWedge(medial, 0, 1), this.materials.meniscus));
    }
    if (calcified) for (const rim of [medial, lateral]) for (const { t, f, size } of MENISCAL_SPECKS) {
      const speck = new THREE.Mesh(new THREE.SphereGeometry(size, 10, 8), this.materials.crystal);
      speck.position.copy(meniscusPoint(rimAt(rim, t * (rim.length - 1)), f, 0.98, false));
      speck.scale.y = 0.55;
      g.add(speck);
    }
    this.attach(ctx, `tibia_${side}`, medial[0].p.toArray(), g);
  }

  /** 環椎横靱帯と、歯突起をかこむ石灰化の粒 */
  private addCrownedDens(ctx: SceneContext, calcified: boolean, torn = false): void {
    const g = new THREE.Group();
    g.name = "crowned-dens";
    const band = new THREE.CatmullRomCurve3(TRANSVERSE_LIGAMENT.map(v3), false, "centripetal").getSpacedPoints(40).map((p): BellyPoint => ({ p, w: 3, h: 0.8 }));
    // torn: 真ん中で切れて、両端が外側塊と一緒に外へ離れる (量は推定)
    const out = (p: BellyPoint, x: number): BellyPoint => ({ ...p, p: p.p.clone().add(new THREE.Vector3(x, 0, 0)) });
    const parts = torn ? [band.slice(0, 17).map((p) => out(p, -TORN_LIGAMENT_GAP)), band.slice(-17).map((p) => out(p, TORN_LIGAMENT_GAP))] : [band];
    for (const q of parts) g.add(new THREE.Mesh(bellyTube(q, new THREE.Vector3(0, 1, 0), [0.7, 0.7], 1, 4), calcified ? this.materials.inflamed : this.materials.paleTendon));
    if (calcified) for (const { at, radius } of CROWN) {
      const lump = new THREE.Mesh(new THREE.SphereGeometry(radius, 12, 10), this.materials.crystal);
      lump.position.set(...at);
      g.add(lump);
    }
    this.attach(ctx, "C2", ctx.local("C2_dens_tip"), g);
  }

  /**
   * 外側円板状半月の中の点を返す関数。t: 外縁の点の番号 (小数可、閉じている)、f: 外縁 0〜中心 1、level: 下の面 0〜上の面 1。
   * 厚みは外縁 5 mm・中心 3.5 mm。trimmed は内側へ薄くなるくさび形で、幅は DISCOID_RIM (厚みは推定)
   */
  private discoidPoint(ctx: SceneContext, side: Side): ((t: number, f: number, level: number, trimmed?: boolean) => THREE.Vector3) | null {
    const rim: { p: THREE.Vector3; b: number[] }[] = [];
    let center = new THREE.Vector3();
    for (let i = 1; ctx.atlas.landmarks.has(`discoid_meniscus${i}_${side}`); i++) {
      const id = `discoid_meniscus${i}_${side}`;
      const { cx, cz, b1, b2, b3, b4, b5, b6 } = ctx.atlas.landmark(id).meta!;
      const p = v3(ctx.local(id));
      if (i === 1) center = p.clone().add(new THREE.Vector3(cx, b6, cz));
      rim.push({ p, b: [0, b1, b2, b3, b4, b5, b6] });
    }
    if (!rim.length) return null;
    const n = rim.length;
    const curve = new THREE.CatmullRomCurve3(rim.map((r) => r.p), true, "catmullrom");
    return (t, f, level, trimmed = false) => {
      const u = ((t % n) + n) % n;
      const p = curve.getPoint(u / n);
      const [i, k] = [Math.floor(u), u % 1];
      const at = (r: { b: number[] }) => {
        const j = Math.min(5, Math.floor(f * 6));
        return r.b[j] + (r.b[j + 1] - r.b[j]) * (f * 6 - j);
      };
      const base = at(rim[i]) * (1 - k) + at(rim[(i + 1) % n]) * k;
      const span = Math.hypot(center.x - p.x, center.z - p.z);
      const thick = trimmed ? 0.6 + 4.4 * Math.max(0, 1 - (f * span) / DISCOID_RIM) : 5 - 1.5 * f;
      return new THREE.Vector3(p.x + (center.x - p.x) * f, p.y + base + 0.4 + thick * level, p.z + (center.z - p.z) * f);
    };
  }

  /** 外側円板状半月 (内側半月板は正常)。whole: 脛骨の外側をおおう円板、marked: 切り取る中央を赤くしたもの、trimmed: 縁を 8 mm 残したあと */
  private addDiscoid(ctx: SceneContext, side: Side, state: "whole" | "marked" | "trimmed"): void {
    const medial = this.meniscusRim(ctx, "medial", side);
    const point = this.discoidPoint(ctx, side);
    if (!medial.length || !point) return;
    const g = new THREE.Group();
    g.name = `discoid-${side}`;
    g.add(new THREE.Mesh(meniscusWedge(medial, 0, 1), this.materials.meniscus));
    const center = point(0, 1, 0);
    const inner = (t: number) => {
      const p = point(t, 0, 0);
      return DISCOID_RIM / Math.hypot(center.x - p.x, center.z - p.z);
    };
    const patch = (t0: number, t1: number, f0: (t: number) => number, f1: (t: number) => number, material: THREE.Material, trimmed = false) => {
      const [across, n] = [8, Math.round((t1 - t0) * 4)];
      const rings = Array.from({ length: n + 1 }, (_, k) => {
        const t = t0 + ((t1 - t0) * k) / n;
        const f = (i: number) => f0(t) + ((f1(t) - f0(t)) * i) / across;
        return [...Array.from({ length: across + 1 }, (_, i) => point(t, f(i), 0, trimmed)), ...Array.from({ length: across + 1 }, (_, i) => point(t, f(across - i), 1, trimmed))];
      });
      g.add(new THREE.Mesh(solidBand(rings), material));
    };
    const [zero, one] = [() => 0, () => 1];
    if (state === "whole") patch(0, 24, zero, one, this.materials.meniscus);
    else {
      patch(-DISCOID_ARC, DISCOID_ARC, zero, inner, this.materials.meniscus, state === "trimmed");
      if (state === "marked") {
        patch(-DISCOID_ARC, DISCOID_ARC, inner, one, this.materials.tornMeniscus);
        patch(DISCOID_ARC, 24 - DISCOID_ARC, zero, one, this.materials.tornMeniscus);
      }
    }
    this.attach(ctx, `tibia_${side}`, medial[0].p.toArray(), g);
  }

  /**
   * 外側円板状半月の Watanabe 分類 (内側半月板は正常)。complete: 関節面をすべておおう円板、incomplete: 内側が三日月形に欠け、約 8 割をおおう、
   * wrisberg: 形は正常に近いが後ろの付着がなく、後角が前へずれて Wrisberg 靱帯だけでつながる。欠け方・後ろの付着の帯・ずれの量は推定
   */
  private addWatanabe(ctx: SceneContext, side: Side, type: "none" | "complete" | "incomplete" | "wrisberg"): void {
    const medial = this.meniscusRim(ctx, "medial", side);
    const lateral = this.meniscusRim(ctx, "lateral", side);
    const point = this.discoidPoint(ctx, side);
    if (!medial.length || !lateral.length || !point) return;
    const g = new THREE.Group();
    g.name = `watanabe-${side}`;
    const up = (x: number) => new THREE.Vector3(0, x, 0);
    const center = point(0, 1, 0);
    const lateralUnit = new THREE.Vector3(point(1, 0, 0).x - center.x, 0, 0).normalize();
    g.add(new THREE.Mesh(meniscusWedge(medial, 0, 1), this.materials.meniscus));
    if (type === "none") g.add(new THREE.Mesh(meniscusWedge(lateral, 0, 1), this.materials.meniscus));
    // t は 1 が外側、7 が前、13 が内側、19 が後ろ
    const [across, n] = [10, 120];
    const cell = (t: number, i: number, level: number) => {
      const phi = ((t - 13) * Math.PI) / 12;
      // 内側の縁を、中心の外にある円でえぐる (半径 1 の円板で、中心から 1.65・半径 1.3)
      const cut = type === "incomplete" && Math.cos(phi) > 0.616 ? 1.65 * Math.cos(phi) - Math.sqrt(Math.max(0, 1.69 - (1.65 * Math.sin(phi)) ** 2)) : 1;
      return point(t, 1 - cut + (cut * i) / across, level);
    };
    if (type === "complete" || type === "incomplete") {
      const rings = Array.from({ length: n + 1 }, (_, k) => {
        const t = (24 * k) / n;
        return [...Array.from({ length: across + 1 }, (_, i) => cell(t, i, 0)), ...Array.from({ length: across + 1 }, (_, i) => cell(t, across - i, 1))];
      });
      g.add(new THREE.Mesh(solidBand(rings), this.materials.meniscus));
    }
    if (type === "wrisberg") {
      // 後角を前へずらし、少し浮かせる。Wrisberg 靱帯は後角から後十字靱帯の後ろを通って内側顆へ上がる (大腿骨は隠してある)
      const loose = lateral.map((r, i) => {
        const w = THREE.MathUtils.smoothstep(i, 5.5, lateral.length - 1);
        return { ...r, p: r.p.clone().add(new THREE.Vector3(0, 1.5 * w, 7 * w)) };
      });
      g.add(new THREE.Mesh(meniscusWedge(loose, 0, 1), this.materials.meniscus));
      const end = rimAt(loose, loose.length - 1).p.clone().add(up(2.5));
      const pcl = v3(ctx.local(`pcl_tibia_${side}`));
      const path = new THREE.CatmullRomCurve3([end.clone().addScaledVector(lateralUnit, 3), end.clone().addScaledVector(lateralUnit, -2).add(new THREE.Vector3(0, 0.5, -1)), pcl.clone().add(new THREE.Vector3(0, 11, -1)), pcl.clone().addScaledVector(lateralUnit, -7.4).add(new THREE.Vector3(0, 19.4, 7))]);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(path, 32, 1.7, 12), this.materials.ligament));
    } else {
      // 後ろの縁を脛骨につなぐ付着
      const rings = Array.from({ length: 25 }, (_, k) => {
        const p = point(16.2 + (6 * k) / 24, 0, 0);
        const out = new THREE.Vector3(p.x - center.x, 0, p.z - center.z).normalize();
        const at = (o: number, u: number) => p.clone().addScaledVector(out, o).add(up(u));
        return [at(-0.5, 3.6), at(1.2, 3.2), at(4.2, -3), at(3.4, -5), at(1.5, -2), at(-0.5, 0.6)];
      });
      g.add(new THREE.Mesh(solidBand(rings), this.materials.ligament));
    }
    this.attach(ctx, `tibia_${side}`, medial[0].p.toArray(), g);
  }

  /** 円板状半月の前の縁を関節包に縫い留める 3 本の糸 (本数と位置は推定) */
  private addDiscoidSutures(ctx: SceneContext, side: Side): void {
    const point = this.discoidPoint(ctx, side);
    if (!point) return;
    const g = new THREE.Group();
    g.name = `discoid-sutures-${side}`;
    g.userData.axis = new THREE.Vector3(0, 1, 0);
    for (const t of [2.6, 4.4, 6.2]) {
      const [low, high] = [point(t, 0, 0.45, true), point(t, 0, 1, true)];
      const out = low.clone().sub(point(t, 0.5, 0.45, true)).setY(0).normalize();
      const up = new THREE.Vector3(0, 0.5, 0);
      const pts = [low.clone().addScaledVector(out, 1.2), high.clone().addScaledVector(out, 0.5).add(up), point(t, 0.18, 1, true).add(up), point(t, 0.32, 1, true).add(up), point(t, 0.36, 0.3, true)];
      g.add(new THREE.Mesh(buildTube(pts, pts.map(() => 0.4), 8, 8), this.materials.polyethylene));
    }
    this.attach(ctx, `tibia_${side}`, point(0, 0, 0).toArray(), g);
  }

  /** 内側半月板の裂け方の型 (ISAKOS 分類)。外側半月板は正常 */
  private addMeniscalTear(ctx: SceneContext, side: Side, tear: MeniscalTear): void {
    const medial = this.meniscusRim(ctx, "medial", side);
    const lateral = this.meniscusRim(ctx, "lateral", side);
    if (!medial.length || !lateral.length) return;
    const g = new THREE.Group();
    g.name = `meniscal-tear-${side}`;
    g.add(new THREE.Mesh(meniscusWedge(lateral, 0, 1), this.materials.meniscus));
    for (const { rows, low, high, red, joined } of meniscalTearPieces(tear)) {
      const at = (q: TearPoint, level: number) => {
        const r = rimAt(medial, q.t);
        return meniscusPoint(r, q.f, level).addScaledVector(r.inward, q.inward).add(new THREE.Vector3(0, q.lift, 0));
      };
      g.add(new THREE.Mesh(solidBand(rows.map((row) => [...row.map((q) => at(q, low)), ...[...row].reverse().map((q) => at(q, high))]), joined), red ? this.materials.tornMeniscus : this.materials.meniscus));
    }
    this.attach(ctx, `tibia_${side}`, medial[0].p.toArray(), g);
  }

  /** 後根が切れて内側へはみ出した外縁 (最大 4 mm)。留めたあとも 1.5 mm 残る (どちらも推定) */
  private extrudedRim(rim: RimPoint[], root: "torn" | "repaired"): RimPoint[] {
    const last = rim.length - 1;
    return rim.map((r, i) => {
      const t = i / last;
      const e = root === "torn" ? 4 * Math.min(1, t * 1.8) ** 1.5 : 1.5 * Math.sin(Math.PI * t);
      return { ...r, p: r.p.clone().add(new THREE.Vector3(-r.lateral * e, 0, 0)) };
    });
  }

  /** 内側半月板の後根の引き抜き縫合。脛骨の前内側から後根の付着部への骨孔と、後角に掛けて骨孔へ引き込む 2 本の糸、前の口のボタン (太さは推定) */
  private addRootRepair(ctx: SceneContext, side: Side, suture: boolean): void {
    const rim = this.meniscusRim(ctx, "medial", side);
    if (!rim.length || !ctx.atlas.landmarks.has(`meniscus_root_${side}`)) return;
    const [root, entry] = ["meniscus_root", "meniscus_root_entry"].map((id) => v3(ctx.local(`${id}_${side}`)));
    const d = entry.clone().sub(root).normalize();
    const g = new THREE.Group();
    g.name = `root-${suture ? "suture" : "tunnel"}-${side}`;
    g.userData.axis = d;
    if (suture) {
      const out = this.extrudedRim(rim, "repaired");
      const across = new THREE.Vector3().crossVectors(d, new THREE.Vector3(1, 0, 0)).normalize().multiplyScalar(0.8);
      const button = entry.clone().addScaledVector(d, 0.8);
      for (const [t, k] of [[rim.length - 2.6, 1], [rim.length - 1.9, -1]]) {
        const r = rimAt(out, t);
        const lift = new THREE.Vector3(0, 0.5, 0);
        const pts = [meniscusPoint(r, 0.75, 1).add(lift), meniscusPoint(r, 0.4, 1).add(lift), root.clone().addScaledVector(across, k * 0.6).add(new THREE.Vector3(0, 2.4, 0)), root.clone().addScaledVector(d, 3).addScaledVector(across, k * 0.6), button.clone().addScaledVector(across, k)];
        g.add(new THREE.Mesh(buildTube(pts, pts.map(() => 0.45), 8, 10), this.materials.polyethylene));
      }
      g.add(cylinderBetween(button.clone().addScaledVector(d, -0.8), button.clone().addScaledVector(d, 0.8), 5, this.materials.ti));
    } else g.add(cylinderBetween(root.clone().addScaledVector(d, -0.3), entry.clone().addScaledVector(d, 0.3), 2.25, this.materials.tube));
    this.attach(ctx, `tibia_${side}`, root.toArray(), g);
  }

  /** 縦の糸: 外縁の外から半月板の上を通り、裂け目を越えて内側の部分に入る */
  /** 半月板移植の骨孔 (前角と後角の付着部) か、そこへはめる骨栓。太さと深さは推定 */
  private addMeniscalPlugs(ctx: SceneContext, side: Side, plugs: boolean): void {
    const rim = this.meniscusRim(ctx, "medial", side);
    if (!rim.length) return;
    const g = new THREE.Group();
    g.name = `meniscal-${plugs ? "plugs" : "tunnels"}-${side}`;
    // 骨孔も骨栓も、半月板と一緒にその場へ溶け込む (axis を付けると外から飛んでくる)
    for (const r of [rim[0], rim[rim.length - 1]]) {
      const c = r.p.clone().addScaledVector(r.inward, r.w * 0.5);
      const [top, deep] = plugs ? [r.dy * 0.5 + 0.9, -9] : [r.dy * 0.5 + 0.6, -14];
      g.add(cylinderBetween(c.clone().setY(c.y + top), c.clone().setY(c.y + deep), plugs ? 3.4 : 4.1, plugs ? this.materials.graft : this.materials.meniscalTunnel));
    }
    this.attach(ctx, `tibia_${side}`, rim[0].p.toArray(), g);
  }

  private addMeniscusSutures(ctx: SceneContext, side: Side, n: number, rimOnly = false): void {
    const rim = this.meniscusRim(ctx, "medial", side);
    if (!rim.length) return;
    const g = new THREE.Group();
    g.name = `meniscus-sutures-${side}`;
    // 裂け目の線
    const seam = Array.from({ length: 31 }, (_, i) => {
      const r = rimAt(rim, 1.5 + ((rim.length - 5) * i) / 30);
      return meniscusPoint(r, MENISCUS_SPLIT, 1).add(new THREE.Vector3(0, 0.1, 0));
    });
    if (!rimOnly) g.add(new THREE.Mesh(buildTube(seam, seam.map(() => 0.35), 8, 1), this.materials.tornMeniscus));
    for (let i = 0; i < n; i++) {
      const r = rimAt(rim, 2.1 + ((rim.length - 6.2) * i) / (n - 1));
      const lift = new THREE.Vector3(0, 0.5, 0);
      const pts = [
        r.p.clone().addScaledVector(r.inward, -1).add(new THREE.Vector3(0, r.h * 0.45, 0)),
        meniscusPoint(r, 0, 1).addScaledVector(r.inward, -0.5).add(lift),
        ...(rimOnly ? [meniscusPoint(r, 0.32, 1).add(lift), meniscusPoint(r, 0.36, 0.4)] : [meniscusPoint(r, MENISCUS_SPLIT, 1).add(lift), meniscusPoint(r, 0.68, 1).add(lift), meniscusPoint(r, 0.72, 0.3)]),
      ];
      g.add(new THREE.Mesh(buildTube(pts, pts.map(() => 0.4), 8, 8), this.materials.polyethylene));
    }
    g.userData.axis = new THREE.Vector3(0, 1, 0);
    this.attach(ctx, `tibia_${side}`, rim[0].p.toArray(), g);
  }

  /** 肩甲下筋腱断裂の Lafosse 分類。腱を上・中・下の 3 本の帯に分け、切れた帯を引き込ませる。V 型は筋も脂肪の色に近づける */
  private addLafosse(ctx: SceneContext, side: Side, type: 0 | 1 | 2 | 3 | 4 | 5): void {
    const axes = limbAxes(ctx.atlas, `glenoid_${side}`);
    const ids = Array.from({ length: 10 }, (_, i) => `subscapularis${i + 1}_${side}`);
    if (!axes || !ids.every((id) => ctx.atlas.landmarks.has(id))) return;
    const path = ids.map((id) => ({ p: v3(ctx.local(id)), ...(ctx.atlas.landmark(id).meta as { w: number; h: number }) }));
    const across = v3(axes.up);
    const g = new THREE.Group();
    g.name = `lafosse-${side}`;
    const muscle = this.materials.muscle.clone() as THREE.MeshStandardMaterial;
    if (type >= 4) muscle.color.lerp((this.materials.fat as THREE.MeshStandardMaterial).color, type === 5 ? 0.65 : 0.15);
    g.add(new THREE.Mesh(bellyTube(path.slice(0, 6), across, [12, 14]), muscle));
    const strip = (a: number, b: number, end: number) => {
      const last = Math.ceil(end) - 1;
      const q = path.slice(4, last + 1);
      if (end < 10) q[q.length - 1] = { ...path[last], p: path[last - 1].p.clone().lerp(path[last].p, end - last) };
      g.add(new THREE.Mesh(bellyTube(bellyStrip(q, across, a, b), across, [8, end < 10 ? 5 : 3], 1), this.materials.tendon));
    };
    const [high, middle, low] = LAFOSSE_ENDS[type];
    // I 型は、上の 3 分の 1 の、さらに上の半分だけがはがれる
    if (type === 1) {
      strip(0.55, 1, 8.7);
      strip(0.22, 0.7, 10);
    } else strip(0.28, 1, high);
    strip(-0.38, 0.38, middle);
    strip(-1, -0.28, low);
    this.attach(ctx, `scapula_${side}`, path[4].p.toArray(), g);
  }

  /** 棘上筋・肩甲下筋。5 点目までが筋腹、その先が腱。torn: 断裂で引き込まれた腱の端の点の番号 (端は薄い。形は推定) */
  private addCuffMuscle(ctx: SceneContext, name: "supraspinatus" | "infraspinatus" | "subscapularis", side: Side, torn: number | null, calcium = 0, follow = false, filled = false, clear = false): void {
    const axes = limbAxes(ctx.atlas, `glenoid_${side}`);
    const ids = Array.from({ length: 10 }, (_, i) => `${name}${i + 1}_${side}`);
    if (!axes || !ids.every((id) => ctx.atlas.landmarks.has(id))) return;
    let path = ids.map((id) => {
      const meta = ctx.atlas.landmark(id).meta as { w: number; h: number };
      return { p: v3(ctx.local(id)), w: meta.w, h: meta.h };
    });
    const f = follow ? limbAxes(ctx.atlas, `humerus_${side}`) : null;
    if (f) {
      // 腱の先は、折れて動いた大結節 (肩甲下筋は小結節) に付いていく
      const home = ctx.segmentFor(`scapula_${side}`, path[4].p.toArray());
      const seg = ctx.segmentFor(`humerus_${side}`, fromLocal(f, name === "subscapularis" ? LESSER_TUBEROSITY_CENTER : [22, 10, -4]));
      home.updateWorldMatrix(true, false);
      seg.updateWorldMatrix(true, false);
      const share = [0, 0, 0, 0, 0, 0.1, 0.35, 0.7, 1, 1];
      path = path.map((q, i) => ({ ...q, p: q.p.clone().lerp(home.worldToLocal(seg.localToWorld(q.p.clone())), share[i]) }));
    }
    const h = filled ? limbAxes(ctx.atlas, `humerus_${side}`) : null;
    if (h) {
      // レンプリサージュ: 腱をくぼみの底へ引き込む (深さは推定)
      const into = (r: number) => v3(fromLocal(h, HILL_SACHS.dir.map((x) => x * r) as Vec3));
      path = [...path.slice(0, 7), { ...path[7], p: path[7].p.clone().lerp(into(19), 0.35) }, { ...path[8], p: into(17.8) }, path[9]];
    }
    if (torn) {
      // 端数は、最後の区間の途中で切れた状態
      const last = Math.ceil(torn) - 1;
      const share = torn - last;
      path = path.slice(0, last + 1).map((q, i) => (i === last && share < 1 ? { ...q, p: path[last - 1].p.clone().lerp(q.p, share) } : q));
    }
    else if (follow && name === "subscapularis") path = path.slice(0, 9); // 骨片が見えるように、腱を手前で終える
    const deposit = calcium ? this.calcificSite(ctx, side) : null;
    if (deposit) {
      // 石灰のある所で腱をふくらませる
      const mid = { p: deposit.p.clone().addScaledVector(deposit.up, 1.6 * calcium), w: 8, h: 2.1 + 1.6 * calcium };
      path = [...path.slice(0, 8), mid, ...path.slice(8)];
    }
    const across = v3(name === "supraspinatus" ? axes.ant : axes.up);
    const g = new THREE.Group();
    g.name = `${name}-${side}`;
    const part = (q: BellyPoint[], material: THREE.Material, end: [number, number], grow = 1) => g.add(new THREE.Mesh(bellyTube(q, across, end, grow), material));
    part(path.slice(0, 6), this.materials.muscle, [12, 14]);
    part(path.slice(3), deposit ? Object.assign(this.materials.tendon.clone(), { transparent: true, opacity: 0.5, depthWrite: false }) : this.materials.tendon, [14, torn ? 5 : 3], 0.97);
    if (deposit) {
      const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 5), this.materials.cement);
      const at = m.geometry.getAttribute("position");
      // なめらかなこぶを重ねて、白墨のような不整な塊にする (形と大きさは推定)
      for (let i = 0; i < at.count; i++) {
        const [x, y, z] = [at.getX(i), at.getY(i), at.getZ(i)];
        const r = 1 + 0.09 * Math.sin(4 * x + 1) * Math.cos(5 * z) + 0.06 * Math.sin(7 * y + 3 * x);
        at.setXYZ(i, x * r * 5.5 * calcium, y * r * 2.9 * Math.sqrt(calcium), z * r * 4.5 * calcium);
      }
      m.geometry.computeVertexNormals();
      m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(deposit.along, deposit.up, new THREE.Vector3().crossVectors(deposit.along, deposit.up)));
      m.position.copy(deposit.p).addScaledVector(deposit.up, 1.6 * calcium);
      m.name = `calcific-deposit-${side}`;
      g.add(m);
    }
    if (clear) for (const m of (g.children as THREE.Mesh[]).slice(1)) m.material = Object.assign((m.material as THREE.Material).clone(), { transparent: true, opacity: 0.5, depthWrite: false });
    this.attach(ctx, `scapula_${side}`, path[4].p.toArray(), g);
  }

  /** 棘上筋腱の石灰の場所: 付着部から約 1.5 cm 手前 */
  private calcificSite(ctx: SceneContext, side: Side): { p: THREE.Vector3; along: THREE.Vector3; up: THREE.Vector3 } | null {
    const [axes, a, b] = [limbAxes(ctx.atlas, `glenoid_${side}`), ...["8", "9"].map((i) => ctx.atlas.landmarks.has(`supraspinatus${i}_${side}`) ? v3(ctx.local(`supraspinatus${i}_${side}`)) : null)] as const;
    if (!axes || !a || !b) return null;
    const along = b.clone().sub(a).normalize();
    const up = v3(axes.ant).cross(along).normalize();
    if (up.y < 0) up.negate();
    return { p: a.clone().lerp(b, 0.5), along, up };
  }

  /** 石灰に刺した針。肩峰の前外側の下から入る (向きは推定) */
  private addCalcificNeedle(ctx: SceneContext, side: Side): void {
    const site = this.calcificSite(ctx, side);
    if (!site) return;
    const tip = site.p.clone().addScaledVector(site.up, 1);
    const out = new THREE.Vector3(side === "L" ? 0.72 : -0.72, 0.22, 0.66).normalize();
    const hub = tip.clone().addScaledVector(out, 34);
    const g = new THREE.Group();
    g.name = `calcific-needle-${side}`;
    g.userData.axis = out;
    g.add(cylinderBetween(tip, hub, 0.7, this.materials.ti));
    g.add(cylinderBetween(hub, hub.clone().addScaledVector(out, 9), 2.2, this.materials.polyethylene, 3));
    this.attach(ctx, `scapula_${side}`, tip.toArray(), g);
  }

  private sheetPath(ctx: SceneContext, key: string, side: Side, n = 9): SheetPoint[] {
    return this.bellyPath(ctx, key, n, side).map((q, i) => {
      const m = ctx.atlas.landmark(`${key}${i + 1}_${side}`).meta as { ax: number; ay: number; az: number };
      return { ...q, across: new THREE.Vector3(m.ax, m.ay, m.az) };
    });
  }

  /** 下部僧帽筋。棘突起から起こる筋腹と、肩甲棘に付く三角形の腱。released: 腱を外して、まだ引き寄せていない状態 */
  private addLowerTrapezius(ctx: SceneContext, side: Side, state: "native" | "released" | "moved"): void {
    let q = this.sheetPath(ctx, state === "native" ? "lower_trapezius" : "trapezius_moved", side);
    if (!q.length) return;
    if (state === "released") q = q.slice(0, 8);
    const g = new THREE.Group();
    g.name = `lower-trapezius-${side}`;
    g.add(new THREE.Mesh(sheetTube(q.slice(0, 7)), this.materials.muscle));
    g.add(new THREE.Mesh(sheetTube(q.slice(6), 1.01), this.materials.tendon));
    this.attach(ctx, `scapula_${side}`, q[q.length - 1].p.toArray(), g);
  }

  /** 下部僧帽筋の腱と大結節をつなぐアキレス腱の移植腱 */
  private addTrapeziusGraft(ctx: SceneContext, side: Side): void {
    const q = this.sheetPath(ctx, "trapezius_graft", side);
    if (!q.length) return;
    const mesh = new THREE.Mesh(sheetTube(q), this.materials.graft);
    mesh.name = `trapezius-graft-${side}`;
    this.attach(ctx, `scapula_${side}`, q[0].p.toArray(), mesh);
  }

  /** 筋の腱と移植腱を縫い合わせる糸 (本数と位置は推定) */
  private addTrapeziusWeave(ctx: SceneContext, side: Side): void {
    const q = this.sheetPath(ctx, "trapezius_moved", side);
    const graft = this.sheetPath(ctx, "trapezius_graft", side);
    if (!q.length || !graft.length) return;
    const g = new THREE.Group();
    g.name = `trapezius-weave-${side}`;
    for (const i of [1, 2]) {
      const c = graft[i];
      const t = THREE.MathUtils.clamp((c.p.x - q[7].p.x) / (q[8].p.x - q[7].p.x), 0, 1);
      const back = Math.min(THREE.MathUtils.lerp(q[7].p.z - q[7].h, q[8].p.z - q[8].h, t), c.p.z - c.h) - 0.8;
      const along = graft[i + 1].p.clone().sub(graft[i - 1].p).normalize();
      for (const d of [-1, 1]) {
        const pts = [-0.8, 0, 0.8].map((t) => c.p.clone().addScaledVector(c.across, t * c.w).addScaledVector(along, t * d * 4).setZ(back));
        g.add(new THREE.Mesh(buildTube(pts, pts.map(() => 0.7), 8, 6), this.materials.polyethylene));
      }
    }
    this.attach(ctx, `scapula_${side}`, graft[1].p.toArray(), g);
  }

  /** 上方関節包再建術の移植した膜 */
  private addCapsuleGraft(ctx: SceneContext, side: Side): void {
    const path = this.bellyPath(ctx, "capsule_graft", 7, side);
    const axes = limbAxes(ctx.atlas, `glenoid_${side}`);
    if (!path.length || !axes) return;
    const g = new THREE.Group();
    g.name = `capsule-graft-${side}`;
    g.add(new THREE.Mesh(bellyTube(path, v3(axes.ant), [2, 2]), this.materials.graft));
    this.attach(ctx, `scapula_${side}`, path[0].p.toArray(), g);
  }

  private addCapsuleAnchors(ctx: SceneContext, side: Side): void {
    if (!ctx.atlas.landmarks.has(`capsule_anchor2_tip_${side}`)) return;
    const g = new THREE.Group();
    g.name = `capsule-anchors-${side}`;
    for (const i of [1, 2]) this.addThreadedAnchor(g, v3(ctx.local(`capsule_anchor${i}_${side}`)), v3(ctx.local(`capsule_anchor${i}_tip_${side}`)));
    this.attach(ctx, `scapula_${side}`, ctx.local(`capsule_anchor1_${side}`), g);
  }

  /** アキレス腱の通り道 (上から) と、断裂の高さ (踵骨の付着部の上端から 45 mm。文献の 2〜6 cm の中) と断端の間隔 (30 mm、推定) */
  private achillesPath(ctx: SceneContext, side: Side): { path: BellyPoint[]; rupture: number; gap: number } | null {
    const ids = Array.from({ length: 11 }, (_, i) => `achilles${i + 1}_${side}`);
    if (!ids.every((id) => ctx.atlas.landmarks.has(id))) return null;
    const path = ids.map((id) => ({ p: v3(ctx.local(id)), ...(ctx.atlas.landmark(id).meta as { w: number; h: number }) }));
    // 踵が下腿に対して動いているとき (内反足など) は、付着部が踵に付いて動き、上へ行くほど動きが小さくなる
    const tibia = ctx.segmentFor(`tibia_${side}`, ctx.local(ids[6]));
    tibia.updateWorldMatrix(true, false);
    const end = path[9].p.clone();
    const heel = ctx.segmentFor(`calcaneus_${side}`, ctx.local(ids[9]));
    if (heel !== tibia) {
      heel.updateWorldMatrix(true, false);
      const move = tibia.matrixWorld.clone().invert().multiply(heel.matrixWorld);
      for (const [i, w] of [[3, 0.04], [4, 0.12], [5, 0.24], [6, 0.38], [7, 0.55], [8, 0.78], [9, 1], [10, 1]] as const) path[i].p.lerp(path[i].p.clone().applyMatrix4(move), w);
    }
    return { path, rupture: end.y + 45, gap: 30 };
  }

  /** 下腿三頭筋とアキレス腱。断裂では近位の断端が引き上げられ、両方の端がほつれる (形は推定) */
  private addAchilles(ctx: SceneContext, side: Side, torn: boolean, insertional = false, cut = false): void {
    const a = this.achillesPath(ctx, side);
    if (!a) return;
    // 皮下腱切り: 付着部の 25 mm ほど上を横に切る。端はほつれず、足を起こした分だけ離れる (量は推定)
    if (cut) Object.assign(a, { rupture: a.rupture - 20, gap: 14 });
    if (insertional) {
      // 付着部症: 突出に押されてうしろへ張り出し、付着部の近くが太くなる (量は推定)
      const mid = tendonAt(a.path, a.path[9].p.y + 9);
      a.path.splice(9, 0, mid);
      for (const [i, back, thick] of [[8, 2.6, 1.25], [9, 4.6, 1.6], [10, 1.8, 1.9], [11, 0.6, 1.7]] as const) {
        const q = a.path[i];
        a.path[i] = { p: q.p.clone().add(new THREE.Vector3(0, 0, -back)), w: q.w * 1.08, h: q.h * thick };
      }
    }
    const across = new THREE.Vector3(1, 0, 0);
    const g = new THREE.Group();
    g.name = `achilles-${side}`;
    const part = (q: BellyPoint[], material: THREE.Material, end: [number, number], grow = 1) => g.add(new THREE.Mesh(bellyTube(q, across, end, grow, 400), material));
    part(a.path.slice(0, 7), this.materials.muscle, [30, 40]);
    const tendon = a.path.slice(4);
    if (!torn) part(tendon, this.materials.tendon, [40, 3], 0.97);
    else {
      const top = tendonAt(a.path, a.rupture + a.gap);
      const low = tendonAt(a.path, a.rupture);
      part([...tendon.filter((x) => x.p.y > top.p.y + 4), top], this.materials.tendon, [40, 5], 0.97);
      part([low, ...tendon.filter((x) => x.p.y < low.p.y - 4)], this.materials.tendon, [5, 3], 0.97);
      if (!cut) {
        this.addFrays(g, top, -1);
        this.addFrays(g, low, 1);
      }
    }
    if (insertional) {
      // 腱の中の石灰化 (うしろの面からわずかに見える。数と大きさは推定)
      for (const [x, y, r] of [[0.1, -1, 2.6], [-0.35, -6, 2.1], [0.45, -8, 1.8]]) {
        const q = tendonAt(a.path, a.path[10].p.y + y);
        const spot = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), this.materials.paleTendon);
        spot.scale.set(1, 1.5, 0.8);
        spot.position.copy(q.p).add(new THREE.Vector3(x * q.w, 0, -q.h * 0.45));
        g.add(spot);
      }
    }
    this.attach(ctx, `tibia_${side}`, a.path[7].p.toArray(), g);
  }

  /** アキレス腱断裂の Kuwada 分類。断端が離れるほど、筋も上へ引き上げられる */
  private addKuwada(ctx: SceneContext, side: Side, type: "I" | "II" | "III" | "IV"): void {
    const a = this.achillesPath(ctx, side);
    if (!a) return;
    const gap = KUWADA_GAP[type];
    const across = new THREE.Vector3(1, 0, 0);
    const g = new THREE.Group();
    g.name = `kuwada-${side}`;
    const part = (q: BellyPoint[], material: THREE.Material, end: [number, number], grow = 1) => g.add(new THREE.Mesh(bellyTube(q, across, end, grow, 400), material));
    const tendon = a.path.slice(4);
    const top = tendonAt(a.path, a.rupture + gap);
    const low = tendonAt(a.path, a.rupture);
    const upper = [...tendon.filter((x) => x.p.y > top.p.y + 4), top];
    const lower = [low, ...tendon.filter((x) => x.p.y < low.p.y - 4)];
    if (type === "I") {
      part(a.path.slice(0, 7), this.materials.muscle, [30, 40]);
      // 内側の 45% だけが切れ、外側はつながっている。帯に分けるのは切れ目の近くだけ
      const cut: [number, number] = side === "L" ? [-1, 0] : [0, 1];
      const kept: [number, number] = side === "L" ? [-0.15, 1] : [-1, 0.15];
      const [high, deep] = [tendonAt(a.path, a.rupture + gap + 26), tendonAt(a.path, a.rupture - 20)];
      part([...tendon.filter((x) => x.p.y > high.p.y + 4), high], this.materials.tendon, [40, 1], 0.97);
      part([deep, ...tendon.filter((x) => x.p.y < deep.p.y - 4)], this.materials.tendon, [1, 3], 0.97);
      const between = (from: BellyPoint, to: BellyPoint, m: number) => Array.from({ length: m + 1 }, (_, k) => tendonAt(a.path, from.p.y + ((to.p.y - from.p.y) * k) / m));
      const lap = tendonAt(a.path, high.p.y + 3);
      const under = tendonAt(a.path, deep.p.y - 3);
      part(bellyStrip(between(lap, under, 6), across, ...kept), this.materials.tendon, [1, 1], 0.97);
      part(bellyStrip(between(lap, top, 3), across, ...cut), this.materials.tendon, [1, 5], 0.97);
      part(bellyStrip(between(low, under, 3), across, ...cut), this.materials.tendon, [5, 1], 0.97);
      this.addFrays(g, bellyStrip([top], across, ...cut)[0], -1);
      this.addFrays(g, bellyStrip([low], across, ...cut)[0], 1);
    } else {
      // 筋の下の端も、断端が 3 cm を超えて離れた分だけ上がる
      const lift = Math.max(0, gap - 30);
      const muscle = a.path.slice(0, 7).map((q, i) => ({ ...q, p: q.p.clone().add(new THREE.Vector3(0, (lift * i) / 6, 0)) }));
      part(muscle, this.materials.muscle, [30, 40]);
      part(upper, this.materials.tendon, [Math.min(40, 0.5 * (upper[0].p.y - top.p.y)), 5], lift ? 1.07 : 0.97);
      part(lower, this.materials.tendon, [5, 3], 0.97);
      this.addFrays(g, top, -1);
      this.addFrays(g, low, 1);
    }
    this.attach(ctx, `tibia_${side}`, a.path[7].p.toArray(), g);
  }

  /** アキレス腱延長 (3 か所の半切。下から内側・外側・内側)。slid: 足を起こして、切れ目の間で線維が滑り、すき間が開いた状態 (量は推定) */
  private addAchillesLengthening(ctx: SceneContext, side: Side, slid: boolean): void {
    const a = this.achillesPath(ctx, side);
    if (!a) return;
    const across = new THREE.Vector3(1, 0, 0);
    const g = new THREE.Group();
    g.name = `achilles-${side}`;
    const part = (q: BellyPoint[], material: THREE.Material, end: [number, number]) => g.add(new THREE.Mesh(bellyTube(q, across, end, 0.97, 400), material));
    part(a.path.slice(0, 7), this.materials.muscle, [30, 40]);
    const tendon = a.path.slice(4);
    const foot = a.path[9].p.y;
    const [top, low] = [tendonAt(a.path, foot + 76), tendonAt(a.path, foot + 6)];
    part([...tendon.filter((x) => x.p.y > top.p.y + 4), top], this.materials.tendon, [40, 1]);
    part([low, ...tendon.filter((x) => x.p.y < low.p.y - 4)], this.materials.tendon, [1, 3]);
    const gap = slid ? 9 : 1.6;
    const medial = side === "L" ? -1 : 1;
    // 半分ずつの帯。切れ目の高さで途切れさせる
    for (const [half, cuts] of [[medial, [18, 62]], [-medial, [40]]] as const) {
      const ends = [4, ...cuts.flatMap((c) => [c - gap / 2, c + gap / 2]), 78];
      for (let i = 0; i < ends.length; i += 2) {
        const [from, to] = [foot + ends[i], foot + ends[i + 1]];
        const line = Array.from({ length: 7 }, (_, k) => tendonAt(a.path, to + ((from - to) * k) / 6));
        part(bellyStrip(line, across, half < 0 ? -1 : 0.02, half < 0 ? -0.02 : 1), this.materials.tendon, [1, 1]);
      }
    }
    this.attach(ctx, `tibia_${side}`, a.path[7].p.toArray(), g);
  }

  /** 踵骨の後上方の角とアキレス腱の間の、腫れた滑液包 (大きさは推定) */
  private addHeelBursa(ctx: SceneContext, side: Side): void {
    const f = limbAxes(ctx.atlas, `heel_${side}`);
    const a = this.achillesPath(ctx, side);
    if (!f || !a) return;
    const at = tendonAt(a.path, a.path[9].p.y + 14);
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), this.materials.inflamed);
    mesh.name = `heel-bursa-${side}`;
    mesh.scale.set(7.5, 9, 3);
    mesh.position.copy(at.p).add(new THREE.Vector3(0, 0, at.h - 0.6));
    this.attach(ctx, `calcaneus_${side}`, mesh.position.toArray(), mesh);
  }

  /** アキレス腱の付着部を留める 2 列・4 本のアンカーと、上の列から下の列へ腱のうしろで交差して掛ける糸 */
  private addHeelFixation(ctx: SceneContext, side: Side, sutures: boolean): void {
    if (!ctx.atlas.landmarks.has(`heel_anchor4_tip_${side}`)) return;
    const at = (i: number, x = "") => v3(ctx.local(`heel_anchor${i}${x}_${side}`));
    const g = new THREE.Group();
    g.name = `heel-${sutures ? "sutures" : "anchors"}-${side}`;
    if (!sutures) for (const i of [1, 2, 3, 4]) this.addThreadedAnchor(g, at(i), at(i, "_tip"));
    else {
      const a = this.achillesPath(ctx, side)!;
      // 腱のうしろの面の点 (腱の端より下では、そのまま骨の面へ)
      const over = (p: THREE.Vector3) => {
        const q = tendonAt(a.path, Math.max(p.y, a.path[10].p.y));
        const v = Math.max(-0.95, Math.min(0.95, (p.x - q.p.x) / q.w));
        return new THREE.Vector3(p.x, p.y, q.p.z - q.h * Math.sqrt(1 - v * v) - 0.6);
      };
      for (const i of [1, 2])
        for (const j of [3, 4]) {
          const [p, q] = [at(i), at(j)];
          const line = [0, 0.25, 0.5, 0.75].map((t) => over(p.clone().lerp(q, t)));
          g.add(new THREE.Mesh(buildTube([p, ...line, q], Array(6).fill(0.6), 8, 6), this.materials.polyethylene));
        }
    }
    this.attach(ctx, `calcaneus_${side}`, ctx.local(`heel_anchor1_${side}`), g);
  }

  /** 断端からほつれた線維 (dir: 上へ 1、下へ -1) */
  private addFrays(g: THREE.Group, end: BellyPoint, dir: 1 | -1): void {
    for (let i = 0; i < 9; i++) {
      const x = (i - 4) / 4;
      const z = i % 2 ? 0.35 : -0.35;
      const len = 6 + ((i * 5) % 7);
      const root = end.p.clone().add(new THREE.Vector3(x * end.w * 0.75, -dir * 4, z * end.h));
      const tip = root.clone().add(new THREE.Vector3(x * 3, dir * (4 + len), z * 5));
      const mid = root.clone().lerp(tip, 0.5).add(new THREE.Vector3(0, 0, z * 2));
      g.add(new THREE.Mesh(buildTube([root, mid, tip], [1.2, 1, 0.3], 7, 6), this.materials.tendon));
    }
  }

  private bellyPath(ctx: SceneContext, key: string, n: number, side: Side): BellyPoint[] {
    const ids = Array.from({ length: n }, (_, i) => `${key}${i + 1}_${side}`);
    if (!ids.every((id) => ctx.atlas.landmarks.has(id))) return [];
    return ids.map((id) => ({ p: v3(ctx.local(id)), ...(ctx.atlas.landmark(id).meta as { w: number; h: number }) }));
  }

  /** core: 膝蓋腱炎。腱を透かし、"sick" では膝蓋骨の下の端のすぐ下でうしろへ厚くなり、中に傷んだ所がある (大きさと位置は推定)。
   * 膝蓋腱と、膝蓋骨といっしょに動く大腿四頭筋。torn: 切れた腱。膝蓋腱は膝蓋骨の下端で、大腿四頭筋腱は膝蓋骨の 12 mm 上で切れて筋が 28 mm 縮む (太さと筋の形、高さと量は推定) */
  private addExtensorTendons(ctx: SceneContext, side: Side, torn: "patellar" | "quadriceps" | null, swollen = false, core?: "sick" | "clear", /** 膝蓋骨か粗面が横へ動いているので、間の点を両端の動きでならす */ smooth = false): void {
    // 切れていない膝蓋腱は、膝蓋骨と、脛骨結節 (裂離していればその骨片) のいまの位置を結ぶ
    const tendon = this.bellyPath(ctx, "patellar_tendon", 6, side).map((q, i, all) => {
      if (torn) return q;
      const base = ctx.segmentFor(`tibia_${side}`, all[4].p.toArray());
      // 膝蓋骨の下の端が分かれていれば (スリーブ骨折)、その骨片に付いたまま残る
      const seg = ctx.segmentFor(i < 2 ? `patella_${side}` : `tibia_${side}`, all[i < 2 ? 1 : 4].p.toArray());
      for (const x of [seg, base]) x.updateWorldMatrix(true, false);
      if (smooth) {
        const knee = ctx.segmentFor(`patella_${side}`, all[1].p.toArray());
        knee.updateWorldMatrix(true, false);
        const t = THREE.MathUtils.clamp((all[1].p.y - q.p.y) / (all[1].p.y - all[4].p.y), 0, 1);
        return { ...q, p: base.worldToLocal(knee.localToWorld(q.p.clone())).lerp(q.p, t).add(new THREE.Vector3(0, 0, [0, 2.8, 1.8, 0.5, 0, 0][i])) };
      }
      return { ...q, p: base.worldToLocal(seg.localToWorld(q.p.clone())).add(new THREE.Vector3(0, 0, swollen ? [0, 2.5, 6, 4, 1, 0][i] : core === "sick" ? [0, -1.7, -1.1, 0, 0, 0][i] : 0)), h: q.h + (core === "sick" ? [0.3, 2, 1.3, 0.2, 0, 0][i] : 0) };
    });
    const quad = this.bellyPath(ctx, "quadriceps", 6, side);
    if (!tendon.length || !quad.length) return;
    const across = new THREE.Vector3(1, 0, 0);
    const mesh = (q: BellyPoint[], material: THREE.Material, end: [number, number], grow = 1) => new THREE.Mesh(bellyTube(q, across, end, grow, 400), material);
    const above = new THREE.Group();
    above.name = `quadriceps-${side}`;
    if (torn === "quadriceps") {
      const cut = quad[5].p.y + 12;
      const pulled = quad.map((x) => ({ ...x, p: x.p.clone().add(new THREE.Vector3(0, 28, 0)) }));
      const top = tendonAt(pulled, cut + 28);
      const stump = tendonAt(quad, cut);
      const retracted = new THREE.Group();
      retracted.name = `quadriceps-retracted-${side}`;
      retracted.add(mesh(pulled.slice(0, 4), this.materials.muscle, [20, 22]), mesh([...pulled.slice(2).filter((x) => x.p.y > top.p.y + 2), top], this.materials.tendon, [25, 4], 0.97));
      this.addFrays(retracted, top, -1);
      this.attach(ctx, `femur_${side}`, quad[2].p.toArray(), retracted);
      above.add(mesh([stump, ...quad.slice(2).filter((x) => x.p.y < stump.p.y - 0.5)], this.materials.tendon, [4, 3], 0.97));
      this.addFrays(above, stump, 1);
    } else above.add(mesh(quad.slice(0, 4), this.materials.muscle, [20, 22]), mesh(quad.slice(2), this.materials.tendon, [25, 3], 0.97));
    const below = new THREE.Group();
    below.name = `patellar-tendon-${side}`;
    if (torn === "patellar") {
      const low = tendonAt(tendon, tendon[1].p.y - 5);
      below.add(mesh([low, ...tendon.slice(2)], this.materials.tendon, [4, 3]));
      this.addFrays(below, low, 1);
    } else {
      // 大腿四頭筋腱が切れると膝蓋骨が下がるので (量は推定)、膝蓋骨に付く端もいっしょに下げてたるませる
      const slack = new THREE.Vector3(0, -4, 1);
      below.add(mesh(torn ? tendon.map((q, i) => (i < 2 ? { ...q, p: q.p.clone().add(slack) } : q)) : tendon, core ? Object.assign(this.materials.paleTendon.clone(), { transparent: true, opacity: 0.45, depthWrite: false }) : this.materials.tendon, [3, 3]));
      if (core === "sick") below.add(this.tendonCore(tendon));
      if (swollen) below.add(mesh(tendon.slice(2, 5), this.materials.inflamed, [6, 6], 1.12));
    }
    this.attach(ctx, `patella_${side}`, ctx.local(`patella_center_${side}`), above);
    this.attach(ctx, `tibia_${side}`, tendon[4].p.toArray(), below);
  }

  /** 膝蓋腱炎で傷んだ所。腱の付け根の、うしろ寄りの中央 */
  private tendonCore(tendon: BellyPoint[]): THREE.Mesh {
    const geo = new THREE.SphereGeometry(1, 40, 30);
    const p = geo.getAttribute("position");
    const [a, b] = [tendon[1].p, tendon[2].p];
    const along = b.clone().sub(a).normalize();
    const deep = new THREE.Vector3(1, 0, 0).cross(along).normalize();
    if (deep.z > 0) deep.negate();
    const c = a.clone().lerp(b, 0.15).addScaledVector(deep, 1.3);
    for (let i = 0; i < p.count; i++) {
      const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
      const k = 1 + 0.1 * Math.sin(4 * x + 2 * y) * Math.cos(3 * y) + 0.06 * Math.sin(6 * y + z);
      const q = c.clone().add(new THREE.Vector3(6 * x * k, 0, 0)).addScaledVector(along, -7.5 * y * k).addScaledVector(deep, -2.3 * z * k);
      p.setXYZ(i, q.x, q.y, q.z);
    }
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, Object.assign(this.materials.inflamed.clone(), { side: THREE.DoubleSide }));
    mesh.name = "patellar-tendon-core";
    return mesh;
  }

  /** 上腕二頭筋の長頭・短頭。長頭腱は関節窩の上縁から溝を通る。torn: 切れて筋腹が下がる、fixed: 溝の下に縫い付けて関節の中の部分は切り取る (形は推定) */
  /**
   * 上腕二頭筋の長頭腱 (関節の中から溝まで) と、溝の入り口で内側から支える上関節上腕靱帯 (青緑)。
   * type 1 以上では靱帯が切れ、腱が溝から内側・前へずれる。肩甲下筋腱も切れる 3・4 で大きくずれる。靱帯の通り道と、ずれる量は推定
   */
  private addBicepsPulley(ctx: SceneContext, side: Side, type: 0 | 1 | 2 | 3 | 4): void {
    const s = side === "L" ? 1 : -1;
    const long = this.bellyPath(ctx, "biceps_long", 16, side).slice(0, 11);
    if (!long.length) return;
    const out = PULLEY_SHIFT[type];
    const share = [0, 0, 0.2, 0.6, 1, 1, 0.85, 0.6, 0.3, 0, 0];
    const tendon = long.map((q, i) => ({ ...q, p: q.p.clone().add(new THREE.Vector3(-s * out * share[i], 0, out * 0.75 * share[i])) }));
    const g = new THREE.Group();
    g.name = `biceps-pulley-${side}`;
    const across = new THREE.Vector3(1, 0, 0);
    g.add(new THREE.Mesh(bellyTube(tendon, across, [3, 3]), this.materials.tendon));
    const at = (i: number, x: number, y: number, z: number): BellyPoint => ({ p: long[i].p.clone().add(new THREE.Vector3(s * x, y, z)), w: 3.4, h: 0.9 });
    const band = [at(0, 1, -3.5, 3), at(1, 1, -5, 4), at(2, 1, -5.5, 4.5), at(3, 1, -5, 5), at(4, 0, -4.5, 5), at(5, -1.5, -2, 5.5), at(5, 2, 0, 5)];
    const material = Object.assign(this.materials.tendon.clone(), { color: new THREE.Color(PULLEY_TINT) });
    const up = new THREE.Vector3(0, 1, 0);
    if (!type) g.add(new THREE.Mesh(bellyTube(band, up, [2, 2]), material));
    else g.add(new THREE.Mesh(bellyTube([...band.slice(0, 3), { ...band[3], p: band[2].p.clone().lerp(band[3].p, 0.35) }], up, [2, 4]), material));
    this.attach(ctx, `humerus_${side}`, long[7].p.toArray(), g);
  }

  private addLongBiceps(ctx: SceneContext, side: Side, state: "whole" | "torn" | "fixed"): void {
    const long = this.bellyPath(ctx, "biceps_long", 16, side);
    const short = this.bellyPath(ctx, "biceps_short", 7, side);
    const distal = this.bellyPath(ctx, "biceps", 10, side).slice(4);
    if (!long.length || !short.length || !distal.length) return;
    const across = new THREE.Vector3(1, 0, 0);
    const mesh = (q: BellyPoint[], material: THREE.Material, end: [number, number], grow = 1) => new THREE.Mesh(bellyTube(q, across, end, grow, 60), material);
    const g = new THREE.Group();
    g.name = `long-biceps-${side}`;
    // 短頭は烏口突起から。遠位の腱は両方の頭に共通
    g.add(mesh(short.slice(2), this.materials.muscle, [22, 14]), mesh(short.slice(0, 4), this.materials.tendon, [3, 12], 0.97));
    g.add(mesh([short[5], ...distal], this.materials.tendon, [20, 2], 0.97));
    let belly = long.slice(11);
    let tendon = long.slice(0, 13);
    if (state === "torn") {
      // 遠位の端は動かず、筋腹が短く太くなって下がる。腱は溝の下に残る
      const [top, bottom] = [belly[0].p.y, belly[4].p.y];
      belly = belly.map((q, i) => ({ p: q.p.clone().setY(bottom + (q.p.y - bottom) * 0.7).add(new THREE.Vector3(0, 0, [0, 5, 6, 3, 0][i])), w: q.w * [0.8, 1.2, 1.3, 1.2, 1][i], h: q.h * [0.9, 1.4, 1.5, 1.3, 1][i] }));
      const end = belly[0].p.clone().setY(belly[0].p.y + (top - belly[0].p.y) * 0.6);
      const stump = { p: end, w: 2.8, h: 2 };
      tendon = [stump, belly[0], belly[1]];
      this.addFrays(g, stump, 1);
    } else if (state === "fixed" && ctx.atlas.landmarks.has(`biceps_tenodesis_${side}`)) {
      const at = v3(ctx.local(`biceps_tenodesis_${side}`)).add(new THREE.Vector3(0, 0, 1.9));
      const above = at.clone().add(new THREE.Vector3(0, 9, 0));
      const below = at.clone().add(new THREE.Vector3(0, -10, 1.5));
      belly = [{ ...belly[0], p: belly[0].p.clone().lerp(belly[1].p, 0.65) }, ...belly.slice(1)];
      tendon = [{ p: above, w: 2.8, h: 1.6 }, { p: at, w: 2.8, h: 1.6 }, { p: below, w: 2.8, h: 1.8 }, belly[0], belly[1]];
    }
    g.add(mesh(belly, this.materials.muscle, [22, 14]), mesh(tendon, this.materials.tendon, [3, 12], 0.97));
    this.attach(ctx, `humerus_${side}`, long[13].p.toArray(), g);
  }

  /** 長頭腱を上腕骨に留めるアンカー (suture でなければ) と、腱を巻いて結ぶ糸 (掛け方は模式) */
  private addBicepsTenodesis(ctx: SceneContext, side: Side, suture: boolean): void {
    if (!ctx.atlas.landmarks.has(`biceps_tenodesis_tip_${side}`)) return;
    const [p, tip] = ["", "_tip"].map((k) => v3(ctx.local(`biceps_tenodesis${k}_${side}`)));
    const out = p.clone().sub(tip).normalize();
    const g = new THREE.Group();
    g.name = `biceps-tenodesis-${suture ? "suture" : "anchor"}-${side}`;
    g.userData.axis = out;
    if (!suture) this.addThreadedAnchor(g, p, tip);
    else for (const dy of [-4, 0, 4]) {
      // 腱 (半分の太さ 2.8 × 1.6) を囲む輪
      const ring = Array.from({ length: 17 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2;
        return p.clone().add(new THREE.Vector3(Math.cos(a) * 3.3, dy, 1.9 + Math.sin(a) * 2.2));
      });
      g.add(new THREE.Mesh(buildTube(ring, ring.map(() => 0.5), 8, 6), this.materials.polyethylene));
      const knot = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), this.materials.polyethylene);
      knot.position.copy(p).add(new THREE.Vector3(0, dy, 4.2));
      g.add(knot);
    }
    this.attach(ctx, `humerus_${side}`, p.toArray(), g);
  }

  /** 上腕二頭筋の筋腹と遠位の腱。torn: 橈骨粗面から剥がれ、筋腹が 45 mm 縮んで太くなる (推定)。docked: 端を橈骨の孔に引き込んだ状態 */
  private addDistalBiceps(ctx: SceneContext, side: Side, torn: boolean, docked: boolean): void {
    const path = this.bellyPath(ctx, "biceps", 10, side);
    if (!path.length) return;
    const across = new THREE.Vector3(1, 0, 0);
    const mesh = (q: BellyPoint[], material: THREE.Material, end: [number, number], grow = 1) => new THREE.Mesh(bellyTube(q, across, end, grow, 400), material);
    const g = new THREE.Group();
    g.name = `biceps-${side}`;
    let line = path;
    if (torn) {
      const [top, bottom] = [path[0].p.y, path[4].p.y];
      // 腱は長さを保って上がり、筋腹だけが縮む
      const free = [...path.slice(0, 8), { ...path[7], p: path[7].p.clone().add(new THREE.Vector3(0, -14, 0)) }];
      line = free.map((q, i) => {
        const t = Math.min(1, (top - q.p.y) / (top - bottom));
        const swell = i > 0 && i < 4 ? 1.12 : 1;
        return { p: q.p.clone().add(new THREE.Vector3(0, 45 * t, 0)), w: q.w * swell, h: q.h * swell };
      });
    } else if (docked && ctx.atlas.landmarks.has(`biceps_tunnel_${side}`)) {
      const [a, b] = [`biceps_tunnel_${side}`, `biceps_tunnel_tip_${side}`].map((id) => v3(ctx.local(id)));
      line = [...path.slice(0, 8), { p: a, w: 2.6, h: 2.2 }, { p: a.clone().lerp(b, 0.6), w: 2.6, h: 2.2 }];
    }
    g.add(mesh(line.slice(0, 5), this.materials.muscle, [25, 20]), mesh(line.slice(3), this.materials.tendon, [45, torn ? 4 : 2], 0.97));
    if (torn) this.addFrays(g, line[line.length - 1], -1);
    const [bone, at] = torn ? [`humerus_${side}`, path[2]] : [`radius_${side}`, path[8]];
    this.attach(ctx, bone, at.p.toArray(), g);
  }

  /**
   * 手首と指の伸筋。長橈側手根伸筋は短橈側手根伸筋の付け根を覆うので半透明にする。
   * torn: 付け根の深い側が傷んで色が変わり、骨から浮く。debrided: 付け根の 14 mm を取り除き、骨を削る (範囲は推定)
   */
  private addWristExtensors(ctx: SceneContext, side: Side, state: "whole" | "torn" | "debrided"): void {
    const k = side === "L" ? 1 : -1;
    const g = new THREE.Group();
    g.name = `wrist-extensors-${side}`;
    const muscle = (key: string, deg: number, clear: boolean) => {
      const q = this.bellyPath(ctx, key, 10, side);
      if (!q.length) return;
      const a = THREE.MathUtils.degToRad(deg);
      const across = new THREE.Vector3(Math.sin(a) * k, 0, Math.cos(a)); // 筋の幅の向き (骨の面に沿う)
      const add = (name: string, pts: BellyPoint[], material: THREE.Material, end: [number, number], grow = 1) => {
        const mesh = new THREE.Mesh(bellyTube(pts, across, end, grow), material);
        mesh.name = `${key}-${name}-${side}`;
        g.add(mesh);
      };
      const [belly, tendon] = clear ? [this.materials.veiledMuscle, this.materials.veiledTendon] : [this.materials.muscle, this.materials.paleTendon];
      add("belly", q.slice(clear ? 0 : 2, 7), belly, [clear ? 3 : 6, 34]); // 長橈側手根伸筋は筋のまま骨から起こる
      add("distal", q.slice(5), tendon, [30, 2], 0.97);
      if (clear) return;
      if (key !== "ecrb" || state === "whole") return add("origin", q.slice(0, 4), tendon, [1, 34], 0.9);
      const [from, to] = [q[0], q[1]];
      const part = (t: number): BellyPoint => ({ p: from.p.clone().lerp(to.p, t), w: from.w + (to.w - from.w) * t, h: from.h + (to.h - from.h) * t });
      add("origin", [part(0.5), ...q.slice(1, 4)], tendon, [1.5, 34], 0.9);
      if (state === "torn") {
        const out = new THREE.Vector3(Math.cos(a) * k, 0, -Math.sin(a));
        const thick = (x: BellyPoint, lift: number, grow: number): BellyPoint => ({ p: x.p.clone().addScaledVector(out, lift), w: x.w * grow, h: x.h * grow });
        add("degenerated", [thick(part(0), 0.8, 1.1), thick(part(0.25), 1.1, 1.35), thick(part(0.62), 0.2, 1.1)], this.materials.inflamed, [2, 3]);
      } else {
        const spot = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), this.materials.inflamed);
        spot.scale.set(1.2, 4, 3.2);
        spot.position.copy(from.p).addScaledVector(new THREE.Vector3(k, 0, 0), -0.9);
        spot.name = `epicondyle-bed-${side}`;
        g.add(spot);
      }
    };
    muscle("edc", 78, false);
    muscle("ecrb", 40, false);
    muscle("ecrl", 14, true);
    this.attach(ctx, `radius_${side}`, ctx.local(`ecrb5_${side}`), g);
  }

  /** 上腕三頭筋の下の端と腱。torn: 肘頭から剥がれて縮み、端に骨の薄片が付いた状態 (形と量は推定) */
  private addTriceps(ctx: SceneContext, side: Side, torn: boolean): void {
    const f = limbAxes(ctx.atlas, `elbow_${side}`);
    if (!f) return;
    const at = (p: Local) => v3(fromLocal(f, p));
    const across = at([1, 0, 0]).sub(at([0, 0, 0])).normalize();
    const line = (torn ? TRICEPS.torn : TRICEPS.whole).map((x): SheetPoint => ({ p: at(x.at), w: x.w, h: x.h, across }));
    const g = new THREE.Group();
    g.name = `triceps-${side}`;
    g.add(new THREE.Mesh(sheetTube(line.slice(0, TRICEPS.belly + 1), 1), this.materials.muscle));
    g.add(new THREE.Mesh(sheetTube(line.slice(TRICEPS.belly), 1.01), this.materials.paleTendon));
    if (torn) {
      const flake = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), this.materials.ossicle);
      flake.name = `triceps-flake-${side}`;
      flake.scale.set(5, 2.6, 2.4);
      flake.position.copy(line.at(-1)!.p);
      flake.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), across);
      g.add(flake);
    }
    this.attach(ctx, `humerus_${side}`, at([0, 60, 0]).toArray(), g);
  }

  /** 肘頭を貫いて交差する 2 本の孔 (暗い管で描く) */
  private addTricepsTunnels(ctx: SceneContext, side: Side): void {
    const f = limbAxes(ctx.atlas, `elbow_${side}`);
    if (!f) return;
    const g = new THREE.Group();
    g.name = `triceps-tunnels-${side}`;
    for (const ends of TRICEPS_TUNNELS) {
      const [a, b] = ends.map((p) => v3(fromLocal(f, p)));
      const d = b.clone().sub(a).normalize();
      g.add(cylinderBetween(a.clone().addScaledVector(d, -2.5), b.clone().addScaledVector(d, 2.5), 1.3, this.materials.vacuum));
    }
    this.attach(ctx, `ulna_${side}`, fromLocal(f, [0, -15, -5]), g);
  }

  /** 腱の両側をかがり、交差する孔に通して尺骨のうしろで結ぶ糸 (掛け方は模式) */
  private addTricepsSutures(ctx: SceneContext, side: Side): void {
    const f = limbAxes(ctx.atlas, `elbow_${side}`);
    if (!f) return;
    const at = (l: number, u: number, a: number) => v3(fromLocal(f, [l, u, a]));
    const g = new THREE.Group();
    g.name = `triceps-sutures-${side}`;
    const thread = (line: THREE.Vector3[]) => g.add(new THREE.Mesh(buildTube(line, line.map(() => 0.6), 8, 8), this.materials.meniscus));
    TRICEPS_TUNNELS.forEach(([a, b], i) => {
      const s = i ? -1 : 1;
      // 腱のうしろの面を、縁をまたぎながら下りる
      const lock = [44, 37, 30, 23, 16].flatMap((u) => [at(s * 2.5, u + 2, -18.9), at(s * 7, u, -18.5), at(s * 7, u - 3, -18.5)]);
      thread([...lock, at(s * 4, 8, -18), at(a[0], 5, -16), at(...a), at(...b), at(b[0], b[1] - 2, b[2] - 4)]);
    });
    const [p, q] = TRICEPS_TUNNELS.map(([, b]) => at(b[0], b[1] - 2, b[2] - 4));
    thread([p, p.clone().lerp(q, 0.5).add(at(0, 0, -1.5).sub(at(0, 0, 0))), q]);
    const knot = new THREE.Mesh(new THREE.SphereGeometry(1.5, 14, 10), this.materials.meniscus);
    knot.position.copy(p.clone().lerp(q, 0.5)).add(at(0, 0, -1.5).sub(at(0, 0, 0)));
    g.add(knot);
    this.attach(ctx, `ulna_${side}`, fromLocal(f, [0, -15, -5]), g);
  }

  /** 鵞足: 膝の内側のうしろから前へ回り込む 3 本と、その下の滑液包 (形と量は推定) */
  private addPesAnserinus(ctx: SceneContext, side: Side, swollen: boolean): void {
    const f = limbAxes(ctx.atlas, `tibia_${side}`);
    if (!f) return;
    const at = (p: Local) => v3(fromLocal(f, p));
    const dir = (p: Local) => at(p).sub(at([0, 0, 0])).normalize();
    const g = new THREE.Group();
    g.name = `pes-anserinus-${side}`;
    for (const [key, { points, belly }] of Object.entries(PES_ANSERINUS)) {
      const line = points.map((x): BellyPoint => ({ p: at(x.at), w: x.w, h: x.h }));
      const sheet = line.map((x, i): SheetPoint => ({ ...x, across: dir([1, 0, 0]).cross(line[Math.min(i + 1, line.length - 1)].p.clone().sub(line[Math.max(i - 1, 0)].p)).normalize() }));
      const add = (q: SheetPoint[], material: THREE.Material, grow: number) => {
        const mesh = new THREE.Mesh(sheetTube(q, grow), material);
        mesh.name = `${key}-${side}`;
        g.add(mesh);
      };
      if (belly) add(sheet.slice(0, belly + 1), this.materials.muscle, 1);
      add(sheet.slice(belly), this.materials.paleTendon, belly ? 1.01 : 1);
    }
    if (swollen) {
      const bursa = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), this.materials.inflamed);
      bursa.name = `anserine-bursa-${side}`;
      const n = dir([-0.93, -0.33, 0.16]);
      const up = dir([0, 1, 0]).addScaledVector(n, -dir([0, 1, 0]).dot(n)).normalize();
      bursa.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(n, up, n.clone().cross(up)));
      bursa.scale.set(4.5, 17, 14);
      bursa.position.copy(at([-18, -44, 3]));
      g.add(bursa);
    }
    this.attach(ctx, `tibia_${side}`, at([0, 0, 0]).toArray(), g);
  }

  /** 大転子の上を通る腸脛靱帯の厚い部分 (弾発股)。形と量は推定 */
  private addSnappingBand(ctx: SceneContext, side: Side, front: boolean, swollen: boolean, released: boolean): void {
    const f = limbAxes(ctx.atlas, `hip_${side}`);
    if (!f) return;
    const at = (p: Local) => v3(fromLocal(f, p));
    const dir = (p: Local) => at(p).sub(at([0, 0, 0])).normalize();
    const g = new THREE.Group();
    g.name = `snapping-band-${side}`;
    for (const key of released ? (["openFront", "openBack"] as const) : ([front ? "front" : "behind"] as const)) {
      // 幅の向きは、体の外側から見て帯の進む向きに直角にする
      const line = SNAPPING_BAND[key].map((x) => ({ p: at(x.at), w: x.w, h: x.h }));
      const sheet = line.map((x, i): SheetPoint => ({ ...x, across: dir([1, 0, 0]).cross(line[Math.min(i + 1, line.length - 1)].p.clone().sub(line[Math.max(i - 1, 0)].p)).normalize() }));
      const band = new THREE.Mesh(sheetTube(sheet), this.materials.veiledBand);
      band.name = `snapping-band-${key}-${side}`;
      g.add(band);
    }
    if (swollen) {
      const place = (p: Local) => (front ? snapped(p) : p);
      const o = at(place([0, 0, 0]));
      const [x, y] = [at(place([1, 0, 0])).sub(o).normalize(), at(place([0, 1, 0])).sub(o).normalize()];
      const sore = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), this.materials.inflamed);
      sore.name = `trochanteric-bursa-${side}`;
      sore.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, x.clone().cross(y)));
      sore.scale.set(3, 13, 8);
      sore.position.copy(at(place([60, -28, -5])));
      g.add(sore);
    }
    this.attach(ctx, `hip_${side}`, at([0, 0, 0]).toArray(), g);
  }

  /** 腸脛靱帯の下半分。下の組織が見えるように透かす。released: 外側上顆の上で、うしろの縁を三角に切り取る (大きさは推定) */
  private addIliotibialBand(ctx: SceneContext, side: Side, bent: boolean, swollen: boolean, released: boolean): void {
    const f = limbAxes(ctx.atlas, `tibia_${side}`);
    if (!f) return;
    const at = (p: Local) => v3(fromLocal(f, p));
    const dir = (p: Local) => at(p).sub(at([0, 0, 0])).normalize();
    const g = new THREE.Group();
    g.name = `iliotibial-band-${side}`;
    const points = ILIOTIBIAL_BAND[bent ? "bent" : "straight"].map((x) => ({ ...x }));
    // 三角の切り取り: いちばん深い所 (33 mm の高さ) で、前の 1/3 だけを残す
    if (released) for (const x of points) if (x.at[1] === 33) [x.at, x.w] = [[x.at[0], x.at[1], x.at[2] + x.w * 0.65], x.w * 0.35];
    const band = new THREE.Mesh(bellyTube(points.map((x): BellyPoint => ({ p: at(x.at), w: x.w, h: x.h })), dir([0, 0, 1]), [1, 1]), this.materials.veiledBand);
    band.name = `iliotibial-band-sheet-${side}`;
    g.add(band);
    if (swollen) {
      const sore = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), this.materials.inflamed);
      sore.name = `iliotibial-sore-${side}`;
      sore.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(dir([1, 0, 0]), dir([0, 1, 0]), dir([1, 0, 0]).cross(dir([0, 1, 0]))));
      sore.scale.set(2.2, 9, 7.5);
      sore.position.copy(at([39.6, 33, -5]));
      g.add(sore);
    }
    this.attach(ctx, `femur_${side}`, at([0, 0, 0]).toArray(), g);
  }

  /**
   * 肘の橈骨神経の枝と回外筋。pressed: 後骨間神経が回外筋の入口でつぶれ、手前がふくらむ。
   * released: 入口の帯と浅い頭を神経に沿って切り開いた状態 (形と量は推定)
   */
  private addRadialForearm(ctx: SceneContext, side: Side, state: "normal" | "pressed" | "released"): void {
    const f = limbAxes(ctx.atlas, `elbow_${side}`);
    if (!f) return;
    const at = (p: Local) => v3(fromLocal(f, p));
    const dir = (p: Local) => at(p).sub(at([0, 0, 0])).normalize();
    const g = new THREE.Group();
    g.name = `radial-forearm-${side}`;
    const line = (points: FlexorPoint[]) => points.map((x): BellyPoint => ({ p: at(x.at), w: x.w, h: x.h }));
    const add = (name: string, q: BellyPoint[], across: Local, material: THREE.Material) => {
      const mesh = new THREE.Mesh(bellyTube(q, dir(across), [1, 1]), material);
      mesh.name = `${name}-${side}`;
      g.add(mesh);
    };
    const pressed = state === "pressed";
    add("radial-nerve", line(RADIAL_FOREARM.trunk), [1, 0, 0], this.materials.nerve);
    add("superficial-branch", line(RADIAL_FOREARM.superficial), [1, 0, 0], this.materials.nerve);
    const nerve = line(RADIAL_FOREARM.interosseous);
    if (pressed) for (const [i, w, h] of [[1, 2, 1.7], [2, 2.5, 1.9], [3, 1, 0.8], [4, 1.1, 0.8]] as const) [nerve[i].w, nerve[i].h] = [w, h];
    add("posterior-interosseous-nerve", nerve, [0.8, 0, -0.6], pressed ? this.materials.pressedNerve : this.materials.nerve);
    // 筋の幅は前腕の軸に沿う
    const along: Local = [-0.2, 0.98, 0];
    add("supinator-deep", line(RADIAL_FOREARM.deepHead), along, this.materials.muscle);
    const roof = line(RADIAL_FOREARM.superficialHead);
    const arcade = line(RADIAL_FOREARM.arcade);
    if (state !== "released") {
      add("supinator-superficial", roof, along, this.materials.veiledMuscle);
      add("arcade", arcade, along, this.materials.paleTendon);
    } else {
      // 神経の上で切り開いた浅い頭: うしろの部分と、前の部分に分かれる
      add("supinator-superficial-back", roof.slice(0, 4), along, this.materials.veiledMuscle);
      add("supinator-superficial-front", roof.slice(6), along, this.materials.veiledMuscle);
      const mid = arcade[0].p.clone().lerp(arcade[1].p, 0.6);
      add("arcade-a", [arcade[0], { ...arcade[0], p: arcade[0].p.clone().lerp(mid, 0.5) }, { ...arcade[1], p: mid }], along, this.materials.paleTendon);
    }
    this.attach(ctx, `radius_${side}`, at([0, 0, 0]).toArray(), g);
  }

  /**
   * 肘の正中神経。pressed: 円回内筋の 2 つの頭の間でつぶれ、手前がふくらむ。interosseous: 前骨間神経だけが傷む。
   * released: 上腕二頭筋腱膜と浅指屈筋のアーチを切り開き、円回内筋の尺骨頭を外した状態 (形と量は推定)
   */
  private addMedianForearm(ctx: SceneContext, side: Side, state: "normal" | "pressed" | "interosseous" | "released"): void {
    const f = limbAxes(ctx.atlas, `elbow_${side}`);
    if (!f) return;
    const at = (p: Local) => v3(fromLocal(f, p));
    const dir = (p: Local) => at(p).sub(at([0, 0, 0])).normalize();
    const g = new THREE.Group();
    g.name = `median-forearm-${side}`;
    const line = (points: FlexorPoint[]) => points.map((x): BellyPoint => ({ p: at(x.at), w: x.w, h: x.h }));
    const add = (name: string, q: BellyPoint[], across: Local, material: THREE.Material, end: [number, number] = [1, 1]) => {
      const mesh = new THREE.Mesh(bellyTube(q, dir(across), end), material);
      mesh.name = `${name}-${side}`;
      g.add(mesh);
    };
    const nerve = line(MEDIAN_FOREARM.nerve);
    if (state === "pressed") for (const [i, w, h] of [[3, 2.8, 2.3], [4, 3.3, 2.6], [5, 1.4, 1.1], [6, 1.3, 0.9], [7, 1.9, 1.4]] as const) [nerve[i].w, nerve[i].h] = [w, h];
    add("median-nerve", nerve, [1, 0, 0], state === "pressed" ? this.materials.pressedNerve : this.materials.nerve);
    const branch = line(MEDIAN_FOREARM.interosseous);
    if (state === "interosseous") for (const [i, k] of [[1, 1.7], [2, 1.5], [3, 1.3]] as const) [branch[i].w, branch[i].h] = [branch[i].w * k, branch[i].h * k];
    add("interosseous-nerve", branch, [1, 0, 0], state === "normal" || state === "released" ? this.materials.nerve : this.materials.pressedNerve);
    // 帯: 切り開いたあとは、中央が開いて両端だけが残る
    const cut = state === "released";
    for (const [name, across] of [["aponeurosis", [-0.45, 0.85, 0]], ["arch", [0.4, 0.9, 0]]] as ["aponeurosis" | "arch", Local][]) {
      const q = line(MEDIAN_FOREARM[name]);
      if (!cut) add(name, q, across, this.materials.paleTendon);
      else {
        const part = (a: BellyPoint, b: BellyPoint, t: number): BellyPoint => ({ p: a.p.clone().lerp(b.p, t), w: a.w + (b.w - a.w) * t, h: a.h });
        add(`${name}-a`, [q[0], part(q[0], q[1], 0.3), part(q[0], q[1], 0.6)], across, this.materials.paleTendon);
        add(`${name}-b`, [part(q[2], q[3], 0.35), part(q[2], q[3], 0.7), q[3]], across, this.materials.paleTendon);
      }
    }
    if (!cut) add("ulnar-head", line(MEDIAN_FOREARM.ulnarHead), [0.86, 0.5, 0.1], this.materials.muscle, [2, 4]);
    for (const key of ["pronatorTeres", "flexorCarpiRadialis"] as const) add(key, line(FLEXORS[key].points), key === "pronatorTeres" ? [0.86, 0.5, 0.1] : [0.95, 0.32, 0], this.materials.veiledMuscle, [1, 3]);
    this.attach(ctx, `ulna_${side}`, at([0, 0, 0]).toArray(), g);
  }

  /**
   * 円回内筋と橈側手根屈筋。torn: 2 本の付け根の間の深い側が傷む。debrided: 傷んだ所を取り除き、骨の面を削る。
   * sutured: 残った 2 本の腱を縫い合わせて骨に戻す (範囲・糸の数は推定)
   */
  private addElbowFlexors(ctx: SceneContext, side: Side, state: "whole" | "torn" | "debrided" | "sutured"): void {
    const f = limbAxes(ctx.atlas, `elbow_${side}`);
    if (!f) return;
    const at = (p: Local) => v3(fromLocal(f, p));
    const dir = (p: Local) => at(p).sub(at([0, 0, 0])).normalize();
    const g = new THREE.Group();
    g.name = `elbow-flexors-${side}`;
    const across = { pronatorTeres: dir([0.86, 0.5, 0.1]), flexorCarpiRadialis: dir([0.95, 0.32, 0]) };
    const lines = {} as Record<keyof typeof FLEXORS, BellyPoint[]>;
    for (const key of ["pronatorTeres", "flexorCarpiRadialis"] as const) {
      const { points, belly } = FLEXORS[key];
      const q = points.map((x): BellyPoint => ({ p: at(x.at), w: x.w, h: x.h }));
      lines[key] = q;
      const add = (name: string, pts: BellyPoint[], material: THREE.Material, end: [number, number], grow = 1) => {
        const mesh = new THREE.Mesh(bellyTube(pts, across[key], end, grow), material);
        mesh.name = `${key}-${name}-${side}`;
        g.add(mesh);
      };
      // 取り除いたあとは、付け根の深い側が薄く残る
      const root = state === "debrided" ? [{ ...q[0], w: q[0].w * 0.55, h: q[0].h * 0.6 }, { ...q[1], w: q[1].w * 0.75 }, ...q.slice(2, 4)] : q.slice(0, 4);
      add("origin", root, this.materials.paleTendon, [1, 26], 0.92);
      add("belly", q.slice(1, belly), this.materials.muscle, [8, 22]);
      add("tendon", q.slice(belly - 2), this.materials.paleTendon, [26, 2], 0.95);
    }
    const [pt, fcr] = [lines.pronatorTeres, lines.flexorCarpiRadialis];
    const mid = (i: number, lift: number) => pt[i].p.clone().lerp(fcr[i].p, 0.5).add(dir([-0.6, 0, 0.8]).multiplyScalar(lift));
    if (state === "torn") {
      const spot = bellyTube([{ p: mid(0, 0.6), w: 4.6, h: 2.6 }, { p: mid(0, 0.8).lerp(mid(1, 1.6), 0.5), w: 5, h: 3.2 }, { p: mid(1, 1.4), w: 3.4, h: 2.2 }], across.flexorCarpiRadialis, [3, 4]);
      g.add(new THREE.Mesh(spot, this.materials.inflamed));
    } else if (state === "debrided") {
      const bed = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), this.materials.inflamed);
      bed.scale.set(3, 4, 2);
      bed.position.copy(mid(0, -1.4));
      g.add(bed);
    } else if (state === "sutured") {
      for (const t of [0.25, 0.6, 0.95]) {
        const on = (line: BellyPoint[], side2: number) => line[0].p.clone().lerp(line[1].p, t).addScaledVector(across.flexorCarpiRadialis, side2).add(dir([-0.6, 0, 0.8]).multiplyScalar(2.4 + t));
        g.add(cylinderBetween(on(pt, 1.4), on(fcr, -1.4), 0.4, this.materials.polyethylene));
      }
    }
    this.attach(ctx, `ulna_${side}`, at([0, 0, 0]).toArray(), g);
  }

  /**
   * 小さなアンカー (suture でなければ)。suture なら、アンカーから膜の靱帯の途中まで通して折り返した糸と結び目 (掛け方は模式)。
   * bone の 2 つ目の値は、アンカーの側が靱帯の始まり (0) か終わり (1) か
   */
  private addAnchorRepair(ctx: SceneContext, side: Side, anchor: string, ligament: string, [bone, from]: [string, 0 | 1], suture: boolean, lift = 1.4): void {
    const [entry, tip] = [`${anchor}_${side}`, `${anchor}_tip_${side}`];
    const lines = ["upper", "lower"].map((k) => this.ligamentLine(ctx, `${ligament}_${k}`, side));
    if (!ctx.atlas.landmarks.has(entry) || !lines[0].length) return;
    const [p, end] = [v3(ctx.local(entry)), v3(ctx.local(tip))];
    const out = p.clone().sub(end).normalize();
    const g = new THREE.Group();
    g.name = `${anchor.replaceAll("_", "-")}-${suture ? "suture" : "body"}-${side}`;
    g.userData.axis = out;
    if (suture) {
      const [a, b] = lines.map((l) => new THREE.CatmullRomCurve3(l, false, "centripetal"));
      const on = (t: number, v: number) => a.getPoint(from ? 1 - t : t).lerp(b.getPoint(from ? 1 - t : t), v).addScaledVector(out, lift);
      const loop = [on(0.08, 0.5), on(0.15, 0.3), on(0.4, 0.22), on(0.6, 0.3), on(0.64, 0.5), on(0.6, 0.7), on(0.4, 0.78), on(0.15, 0.7), on(0.08, 0.5)];
      g.add(new THREE.Mesh(buildTube(loop, loop.map(() => 0.28), 8, 8), this.materials.polyethylene));
      const knot = new THREE.Mesh(new THREE.SphereGeometry(0.7, 14, 10), this.materials.polyethylene);
      knot.position.copy(loop[0]);
      g.add(knot);
    } else g.add(cylinderBetween(p, end, 0.9, this.materials.ti));
    this.attach(ctx, `${bone}_${side}`, p.toArray(), g);
  }

  /** 前腕の骨軸の、遠位の向き */
  private forearmDistal(ctx: SceneContext, side: Side): THREE.Vector3 {
    const [prox, dist] = ["prox", "dist"].map((k) => v3(ctx.local(`radial_shaft_${k}_${side}`)));
    return dist.sub(prox).normalize();
  }

  /** 尺骨の尺側から小窩へ抜ける 2 本の細い骨孔 (suture でなければ)。suture なら、骨孔から円板を通って戻り、骨の外で結んだ糸 */
  private bonePole(ctx: SceneContext, bone: string, dir: THREE.Vector3): THREE.Vector3 | null {
    const g = ctx.geometry?.(bone);
    if (!g) return null;
    let [best, most] = [0, -Infinity];
    for (let i = 0; i < g.positions.length; i += 3) {
      const d = g.positions[i] * dir.x + g.positions[i + 1] * dir.y + g.positions[i + 2] * dir.z;
      if (d > most) [best, most] = [i, d];
    }
    return new THREE.Vector3(g.positions[best], g.positions[best + 1], g.positions[best + 2]);
  }

  /** 三角線維軟骨の円板・尺骨手根靱帯・月状三角骨靱帯と、Palmer 分類の型ごとの傷み */
  private addPalmer(ctx: SceneContext, side: Side, type: PalmerType): void {
    const lines = ["upper", "lower"].map((k) => this.ligamentLine(ctx, `tfcc_${k}`, side));
    if (lines[0].length < 2) return;
    const { hole, torn, wear, cartilage, ulnocarpalTorn, lunotriquetralTorn } = PALMER[type];
    const out = this.forearmDistal(ctx, side);
    const [a, b] = lines.map((l) => new THREE.CatmullRomCurve3(l, false, "centripetal"));
    const at = ([t, v]: [number, number]) => a.getPoint(Math.min(1, Math.max(0, t))).lerp(b.getPoint(Math.min(1, Math.max(0, t))), v);
    if (hole) {
      const rows = Array.from({ length: 65 }, (_, j) => Array.from({ length: 11 }, (_, i) => at(aroundHole(hole, j / 16, i / 10))));
      const mesh = new THREE.Mesh(sheet(rows, 0, 1.6, out), this.materials.membrane);
      mesh.name = `tfcc-disc-${side}`;
      this.attach(ctx, `radius_${side}`, rows[0][0].toArray(), mesh);
    } else this.addSheetLigament(ctx, "tfcc", ["radius", "ulna"], side, torn ?? null, [0, 1.6], out);
    if (wear) {
      const rows = Array.from({ length: 21 }, (_, j) => Array.from({ length: 21 }, (_, i) => at(insidePatch(wear, i / 10 - 1, j / 10 - 1))));
      const mesh = new THREE.Mesh(sheet(rows, 1.55, 1.8, out), this.materials.inflamed);
      mesh.name = `tfcc-wear-${side}`;
      this.attach(ctx, `radius_${side}`, rows[0][0].toArray(), mesh);
    }
    const drawn = this.attached.length;
    const volar = b.getPoint(0.5).sub(a.getPoint(0.5)).normalize();
    // 円板の掌側の縁から、月状骨と三角骨の掌側の面へ
    for (const [name, t0, t1, bone] of [["ulnolunate", 0.42, 0.66, "lunate"], ["ulnotriquetral", 0.72, 0.96, "triquetrum"]] as const) {
      const pole = this.bonePole(ctx, `${bone}_${side}`, volar.clone().addScaledVector(out, 0.5));
      if (!pole) continue;
      const [p, q] = [t0, t1].map((t) => b.getPoint(t).addScaledVector(out, 0.8));
      const half = q.clone().sub(p).normalize().multiplyScalar(2);
      const line = (s: THREE.Vector3, k: number) => {
        const e = pole.clone().addScaledVector(half, k).addScaledVector(volar, 0.4);
        return [s, s.clone().lerp(e, 0.5).addScaledVector(volar, 1.2), e];
      };
      this.addBand(ctx, `tfcc-${name}`, ["ulna", bone], side, ulnocarpalTorn ? [0.62, 0.9] : null, [line(p, -1), line(q, 1)], [0, 1.1], volar);
    }
    this.addSheetLigament(ctx, "lt_ligament", ["triquetrum", "lunate"], side, lunotriquetralTorn ? [0.3, 0.52] : null, [0.2, 1.8]);
    // 円板を隠さないように靱帯は白く透かし、その型で切れる靱帯だけを濃くする
    for (const o of this.attached.slice(drawn)) if (o instanceof THREE.Mesh) o.material = (o.name.startsWith("lt_") ? lunotriquetralTorn : ulnocarpalTorn) ? this.materials.fascia : this.materials.carpalLigament;
    if (!cartilage) return;
    const center = at([0.5, 0.5]);
    const { lunate, ulna, triquetrum } = cartilage;
    for (const [bone, r, dir] of [["lunate", lunate, -1], ["triquetrum", triquetrum, -1], ["ulna", ulna, 1]] as const) {
      if (!r) continue;
      // 円板に向き合う面のうち、円板の中ほどにいちばん近い点
      const g = ctx.geometry?.(`${bone}_${side}`);
      if (!g) continue;
      const p = new THREE.Vector3();
      let near: Vec3 = [0, 0, 0];
      let least = Infinity;
      for (let i = 0; i < g.positions.length; i += 3) {
        const d = p.set(g.positions[i], g.positions[i + 1], g.positions[i + 2]).distanceTo(center);
        if (d < least) [near, least] = [[p.x, p.y, p.z], d];
      }
      this.addWornSpot(ctx, `${bone}_${side}`, near, `palmer-${bone}-${side}`, r, out.clone().multiplyScalar(dir).toArray() as Vec3);
      const spot = this.attached.at(-1);
      if (spot instanceof THREE.Mesh) spot.material = dir > 0 ? this.materials.cartilageWear : this.materials.cartilageWearFar; // 手根骨の側は、手前から円板が透けて見えるように
    }
  }

  /** シャルコー足の骨のかけら (1 期は角ばった形) と、骨に付いたかたまり */
  private addCharcotPieces(ctx: SceneContext, side: Side, stage: 1 | 2 | 3): void {
    const f = limbAxes(ctx.atlas, `heel_${side}`);
    if (!f) return;
    const o = v3(fromLocal(f, [0, 0, 0]));
    CHARCOT_PIECES[stage].forEach((c, i) => {
      const bone = `${c.bone}_${side}`;
      const dir = v3(fromLocal(f, c.dir)).sub(o).normalize();
      const p = this.bonePole(ctx, bone, dir);
      if (!p) return;
      const m = stage === 1 ? new THREE.Mesh(new THREE.DodecahedronGeometry(c.size, 0), this.materials.spur) : this.spurLump(c.size, i + 2);
      if (stage === 1) m.scale.set(1, 0.65 + 0.12 * (i % 3), 1.3 - 0.15 * (i % 4));
      else m.scale.set(...c.ratio);
      if (stage === 1) m.rotation.set(i * 1.3, i * 0.7, i * 2.1);
      m.position.copy(p).addScaledVector(dir, c.lift);
      m.name = `charcot-piece${i + 1}-${side}`;
      this.attach(ctx, bone, p.toArray(), m);
    });
  }

  private addTfccRepair(ctx: SceneContext, side: Side, suture: boolean): void {
    if (!ctx.atlas.landmarks.has(`tfcc_tunnel_tip_${side}`)) return;
    const [entry, tip] = ["tfcc_tunnel", "tfcc_tunnel_tip"].map((id) => v3(ctx.local(`${id}_${side}`)));
    const [a, b] = ["upper", "lower"].map((k) => new THREE.CatmullRomCurve3(this.ligamentLine(ctx, `tfcc_${k}`, side), false, "centripetal"));
    const across = b.getPoint(1).sub(a.getPoint(1)).normalize();
    const distal = tip.clone().sub(entry).normalize();
    const out = this.forearmDistal(ctx, side);
    const g = new THREE.Group();
    g.name = `tfcc-${suture ? "suture" : "tunnel"}-${side}`;
    g.userData.axis = distal.clone().negate();
    const lane = (p: THREE.Vector3, k: number) => p.clone().addScaledVector(across, k * 1.5);
    if (suture) {
      const on = (t: number, v: number) => a.getPoint(t).lerp(b.getPoint(t), v).addScaledVector(out, 2);
      const [e, w] = [entry.clone().addScaledVector(distal, -0.8), tip.clone().addScaledVector(distal, 0.5)];
      const loop = [lane(e, 0), lane(e, -1), lane(w, -1), on(0.82, 0.2), on(0.68, 0.3), on(0.64, 0.5), on(0.68, 0.7), on(0.82, 0.8), lane(w, 1), lane(e, 1), lane(e, 0)];
      g.add(new THREE.Mesh(buildTube(loop, loop.map(() => 0.3), 8, 8), this.materials.polyethylene));
      const knot = new THREE.Mesh(new THREE.SphereGeometry(0.9, 14, 10), this.materials.polyethylene);
      knot.position.copy(e);
      g.add(knot);
    } else for (const k of [-1, 1]) g.add(cylinderBetween(lane(entry, k), lane(tip, k), 0.75, this.materials.tube));
    this.attach(ctx, `ulna_${side}`, entry.toArray(), g);
  }

  /** 手根骨どうしを留める、太さ 1.2 mm の鋼線 (`<prefix>N` から `<prefix>N_tip` へ) */
  private addCarpalWires(ctx: SceneContext, bone: string, prefix: string, count: number, side: Side): void {
    if (!ctx.atlas.landmarks.has(`${prefix}${count}_tip_${side}`)) return;
    const g = new THREE.Group();
    g.name = `${prefix.replaceAll("_", "-")}-${side}`;
    for (let i = 1; i <= count; i++) {
      const [a, b] = [`${prefix}${i}_${side}`, `${prefix}${i}_tip_${side}`].map((id) => v3(ctx.local(id)));
      g.userData.axis ??= a.clone().sub(b).normalize();
      g.add(cylinderBetween(a, b, 0.6, this.materials.ti));
    }
    this.attach(ctx, `${bone}_${side}`, ctx.local(`${prefix}1_${side}`), g);
  }

  /** 橈骨粗面の太い孔と反対側の皮質の細い孔。button なら、反対側に掛けたボタンと、腱につなぐ糸 (太さは推定) */
  private addBicepsFixation(ctx: SceneContext, side: Side, button: boolean): void {
    if (!ctx.atlas.landmarks.has(`biceps_tunnel_${side}`)) return;
    const [a, b] = [`biceps_tunnel_${side}`, `biceps_tunnel_tip_${side}`].map((id) => v3(ctx.local(id)));
    const d = b.clone().sub(a).normalize();
    const g = new THREE.Group();
    g.name = `biceps-${button ? "button" : "tunnel"}-${side}`;
    if (button) {
      // ボタンは橈骨の長軸に沿わせて、反対側の皮質に掛ける
      const plate = new THREE.Mesh(new THREE.BoxGeometry(4, 12, 1.5), this.materials.ti);
      const y = new THREE.Vector3(0, 1, 0).addScaledVector(d, -d.y).normalize();
      plate.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(y.clone().cross(d), y, d));
      plate.position.copy(b).addScaledVector(d, 0.8);
      g.add(plate);
      for (const s of [-1, 1]) g.add(cylinderBetween(a.clone().lerp(b, 0.5).addScaledVector(y, s * 0.8), b.clone().addScaledVector(d, 1.7).addScaledVector(y, s * 1.4), 0.45, this.materials.polyethylene));
    } else {
      g.add(cylinderBetween(a.clone().addScaledVector(d, -0.5), a.clone().lerp(b, 0.7), 3.5, this.materials.tube));
      g.add(cylinderBetween(a.clone().lerp(b, 0.7), b, 1.6, this.materials.tube));
    }
    this.attach(ctx, `radius_${side}`, a.toArray(), g);
  }

  private addPatellarTunnels(ctx: SceneContext, side: Side): void {
    if (!ctx.atlas.landmarks.has(`patellar_tunnel1_${side}`)) return;
    const g = new THREE.Group();
    g.name = `patellar-tunnels-${side}`;
    for (const i of [1, 2]) g.add(cylinderBetween(v3(ctx.local(`patellar_tunnel${i}_${side}`)), v3(ctx.local(`patellar_tunnel${i}_tip_${side}`)), 1.25, this.materials.tube));
    this.attach(ctx, `patella_${side}`, ctx.local(`patella_center_${side}`), g);
  }

  /** 膝蓋腱か大腿四頭筋腱の両わきをかがり、膝蓋骨の孔を通って、反対の端で結んだ糸 (掛け方は模式) */
  private addPatellarSuture(ctx: SceneContext, side: Side, which: "patellar" | "quadriceps"): void {
    const quad = which === "quadriceps";
    const tendon = this.bellyPath(ctx, quad ? "quadriceps" : "patellar_tendon", 6, side);
    const knotId = `patellar_knot${quad ? "_low" : ""}_${side}`;
    if (!tendon.length || !ctx.atlas.landmarks.has(knotId)) return;
    const g = new THREE.Group();
    g.name = `${which}-suture-${side}`;
    const knot = v3(ctx.local(knotId)).add(new THREE.Vector3(0, 0, 1));
    const k = side === "L" ? 1 : -1;
    const end = tendon[quad ? 5 : 1].p.y;
    // 腱から見て手前の口 (near) から入り、反対の口 (far) から出る。dir: 進む向き
    const dir = quad ? -1 : 1;
    for (const [i, v] of [[1, -k], [2, k]] as const) {
      const ends = [v3(ctx.local(`patellar_tunnel${i}_${side}`)), v3(ctx.local(`patellar_tunnel${i}_tip_${side}`))];
      const [near, far] = quad ? ends.reverse() : ends;
      const loops = Array.from({ length: 8 }, (_, n) => {
        const q = tendonAt(tendon, end - dir * (25 - n * 3));
        const x = v * (n % 2 ? 0.8 : 0.45);
        return q.p.clone().add(new THREE.Vector3(x * q.w, 0, q.h * Math.sqrt(1 - x * x) + 0.5));
      });
      const y = (p: THREE.Vector3, d: number) => p.clone().add(new THREE.Vector3(0, dir * d, 0));
      // 下端では、膝蓋腱の前へ回してから結ぶ
      const round = quad ? [new THREE.Vector3((far.x + knot.x) / 2, far.y + 3, knot.z + 1.5)] : [new THREE.Vector3((far.x + knot.x) / 2, far.y - 1, knot.z)];
      const pts = [...loops, y(near, -1.5), near.clone().lerp(far, 0.1), near.clone().lerp(far, 0.5), near.clone().lerp(far, 0.95), y(far, 1), ...round, knot];
      g.add(new THREE.Mesh(buildTube(pts, pts.map(() => 0.5), 8, 6), this.materials.polyethylene));
    }
    const ball = new THREE.Mesh(new THREE.SphereGeometry(1.4, 14, 10), this.materials.polyethylene);
    ball.position.copy(knot);
    g.add(ball);
    this.attach(ctx, `patella_${side}`, ctx.local(`patella_center_${side}`), g);
  }

  /** 腱の後ろの面の両わきを、かがりながら進む 2 本の糸。断端の間は腱の中を渡し、断裂の高さで結ぶ (掛け方は模式) */
  private addAchillesSuture(ctx: SceneContext, side: Side, apart: boolean): void {
    const a = this.achillesPath(ctx, side);
    if (!a) return;
    const g = new THREE.Group();
    g.name = `achilles-suture-${side}`;
    const on = (y: number, v: number, lift = 0.5) => {
      const q = tendonAt(a.path, y);
      return q.p.clone().add(new THREE.Vector3(v * q.w, 0, -q.h * Math.sqrt(1 - v * v) - lift));
    };
    const thread = (pts: THREE.Vector3[]) => g.add(new THREE.Mesh(buildTube(pts, pts.map(() => 0.5), 8, 6), this.materials.polyethylene));
    for (const dir of [1, -1]) {
      const end = a.rupture + (dir > 0 && apart ? a.gap : 0);
      for (const v of [-1, 1]) {
        // 結び目から離れる向きに、縁をかがって進む
        const loops = Array.from({ length: 9 }, (_, i) => on(end + dir * (7 + i * 3), v * (i % 2 ? 0.88 : 0.45)));
        const tail = apart ? [on(end + dir, v * 0.35, 1), on(end + dir, v * 0.35, 1).add(new THREE.Vector3(v * 2, -dir * 11, -3))] : [on(end, v * 0.4, 0.8)];
        thread([...tail.reverse(), ...loops]);
      }
    }
    if (!apart) {
      for (const v of [-1, 1]) {
        const knot = new THREE.Mesh(new THREE.SphereGeometry(1.3, 14, 10), this.materials.polyethylene);
        knot.position.copy(on(a.rupture, v * 0.4, 0.8));
        g.add(knot);
      }
    }
    this.attach(ctx, `tibia_${side}`, a.path[7].p.toArray(), g);
  }

  private cuffPoints(ctx: SceneContext, side: Side) {
    const get = (name: string) => [1, 2].map((i) => v3(ctx.local(`cuff_${name.replace("#", String(i))}_${side}`)));
    if (!ctx.atlas.landmarks.has(`cuff_medial1_${side}`)) return null;
    return { medial: get("medial#"), medialTip: get("medial#_tip"), lateral: get("lateral#"), lateralTip: get("lateral#_tip"), edge: get("edge#") };
  }

  /** 腱板のねじ式のアンカー */
  private addThreadedAnchor(g: THREE.Group, p: THREE.Vector3, tip: THREE.Vector3): void {
    const dir = tip.clone().sub(p).normalize();
    g.add(cylinderBetween(p.clone().addScaledVector(dir, 0.5), tip, 1.7, this.materials.ti));
    for (let x = 2; x < p.distanceTo(tip) - 0.5; x += 2) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.35, 6, 20), this.materials.ti);
      ring.position.copy(p).addScaledVector(dir, x);
      ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
      g.add(ring);
    }
  }

  /** 小結節に打つ 2 本のアンカー */
  private addSubscapularisAnchors(ctx: SceneContext, side: Side): void {
    if (!ctx.atlas.landmarks.has(`subscapularis_anchor2_tip_${side}`)) return;
    const g = new THREE.Group();
    g.name = `subscapularis-anchors-${side}`;
    for (const i of [1, 2]) {
      const [p, tip] = ["", "_tip"].map((k) => v3(ctx.local(`subscapularis_anchor${i}${k}_${side}`)));
      this.addThreadedAnchor(g, p, tip);
      g.userData.axis ??= p.clone().sub(tip).normalize();
    }
    this.attach(ctx, `humerus_${side}`, ctx.local(`subscapularis_anchor1_${side}`), g);
  }

  /** アンカーごとに、腱を後ろから前へ通して前の面で結んだマットレス縫合 (掛け方は模式) */
  private addSubscapularisSutures(ctx: SceneContext, side: Side): void {
    const axes = limbAxes(ctx.atlas, `glenoid_${side}`);
    const ids = [8, 9, 10].map((i) => `subscapularis${i}_${side}`);
    if (!axes || ![...ids, `subscapularis_anchor2_${side}`].every((id) => ctx.atlas.landmarks.has(id))) return;
    const [up, ant] = [v3(axes.up), v3(axes.ant)];
    const path = ids.map((id) => ({ p: v3(ctx.local(id)), h: (ctx.atlas.landmark(id).meta as { h: number }).h }));
    // 腱の前の面: t は 8 点目から 10 点目まで 0〜2
    const front = (t: number, q: THREE.Vector3, dv: number) => {
      const k = Math.min(1, Math.floor(t));
      const [a, b] = [path[k], path[k + 1]];
      const p = a.p.clone().lerp(b.p, t - k);
      return p.addScaledVector(up, q.clone().sub(p).dot(up) + dv).addScaledVector(ant, a.h + (b.h - a.h) * (t - k) + 0.4);
    };
    const g = new THREE.Group();
    g.name = `subscapularis-sutures-${side}`;
    for (const i of [1, 2]) {
      const q = v3(ctx.local(`subscapularis_anchor${i}_${side}`));
      const loop = [q, front(0.35, q, 2.4).addScaledVector(ant, -4), front(0.35, q, 2.4), front(0.9, q, 1.9), front(1.5, q, 0), front(0.9, q, -1.9), front(0.35, q, -2.4), front(0.35, q, -2.4).addScaledVector(ant, -4), q.clone()];
      g.add(new THREE.Mesh(buildTube(loop, loop.map(() => 0.55), 8, 8), this.materials.polyethylene));
      const knot = new THREE.Mesh(new THREE.SphereGeometry(1.3, 14, 10), this.materials.polyethylene);
      knot.position.copy(front(1.5, q, 0));
      g.add(knot);
    }
    g.userData.axis = ant.clone();
    this.attach(ctx, `humerus_${side}`, ctx.local(`subscapularis_anchor1_${side}`), g);
  }

  /** 大結節骨折の suture bridge。内側列は骨片の内側の骨頭の縁、外側列は骨折線より下の骨幹に打ち、糸で骨片を面で押さえる (位置は推定) */
  private addTuberosityRepair(ctx: SceneContext, side: Side, suture: boolean): void {
    const f = limbAxes(ctx.atlas, `humerus_${side}`);
    if (!f) return;
    const at = (q: readonly number[]) => v3(fromLocal(f, q as Vec3));
    const g = new THREE.Group();
    g.name = `tuberosity-${suture ? "sutures" : "anchors"}-${side}`;
    const medial = [[4, 21.5, -7], [3.5, 21.5, 4]];
    const lateral = [[23.6, -17, -7], [22.5, -17, 4]];
    if (!suture) {
      for (const q of medial) this.addThreadedAnchor(g, at(q), at([q[0] - 4, q[1] - 14, q[2]]));
      for (const q of lateral) this.addThreadedAnchor(g, at(q), at([q[0] - 14, q[1] - 2, q[2]]));
    } else {
      for (const a of medial) for (const b of lateral) {
        const mix = (t: number) => a[2] + (b[2] - a[2]) * t;
        const pts = [a, [4.6, 25.6, mix(0.04)], [12, 22.8, mix(0.25)], [18.2, 19, mix(0.4)], [23.4, 11, mix(0.6)], [25.4, 0, mix(0.78)], [25, -9, mix(0.92)], b].map(at);
        g.add(new THREE.Mesh(buildTube(new THREE.CatmullRomCurve3(pts, false, "centripetal").getSpacedPoints(40), Array.from({ length: 41 }, () => 0.6), 8, 2), this.materials.polyethylene));
      }
    }
    g.userData.axis = at([1, 0, 0]).sub(at([0, 0, 0]));
    this.attach(ctx, `humerus_${side}`, fromLocal(f, [0, -20, 0]), g);
  }

  private addCuffAnchors(ctx: SceneContext, side: Side): void {
    const c = this.cuffPoints(ctx, side);
    if (!c) return;
    const g = new THREE.Group();
    g.name = `cuff-anchors-${side}`;
    for (const [from, to] of [[c.medial, c.medialTip], [c.lateral, c.lateralTip]]) {
      for (const [i, p] of from.entries()) this.addThreadedAnchor(g, p, to[i]);
    }
    g.userData.axis = c.medial[0].clone().sub(c.medialTip[0]).normalize();
    this.attach(ctx, `humerus_${side}`, c.medial[0].toArray(), g);
  }

  /** 内側のアンカーの糸を腱に通し、腱の上で交差させて外側のアンカーで留める (suture bridge) */
  private addCuffSutures(ctx: SceneContext, side: Side, over = ["supraspinatus9", "supraspinatus10"], name = "cuff-sutures"): void {
    const c = this.cuffPoints(ctx, side);
    const axes = limbAxes(ctx.atlas, `glenoid_${side}`);
    const [prev, last] = over.map((x) => `${x}_${side}`);
    if (!c || !axes || !ctx.atlas.landmarks.has(last)) return;
    const up = v3(axes.up);
    const g = new THREE.Group();
    g.name = `${name}-${side}`;
    // 腱の上の面の高さ (腱の中心線から厚さの半分だけ上)
    const lift = (id: string, q: THREE.Vector3) => {
      const p = v3(ctx.local(id));
      const h = (ctx.atlas.landmark(id).meta as { h: number }).h;
      return q.clone().addScaledVector(up, p.clone().sub(q).dot(up) + h + 0.2);
    };
    const tubes: [number, number][] = [[0, 0], [0, 1], [1, 0], [1, 1]];
    for (const [i, j] of tubes) {
      const from = lift(prev, c.medial[i]);
      const mid = c.medial[i].clone().lerp(c.edge[j], 0.65);
      const pts = [c.medial[i], from, lift(last, mid), c.edge[j], c.lateral[j]];
      g.add(new THREE.Mesh(buildTube(pts, pts.map(() => 0.6), 8, 6), this.materials.polyethylene));
    }
    g.userData.axis = up.clone();
    this.attach(ctx, `humerus_${side}`, c.medial[0].toArray(), g);
  }

  /** 十字靱帯の付着部と骨孔の口 (骨の局所座標) と、下腿の座標系。足りなければ null */
  private cruciatePoints(ctx: SceneContext, which: "acl" | "pcl", side: Side) {
    const ids = ["femur", "tibia", "femur_exit", "tibia_entry"].map((x) => `${which}_${x}_${side}`);
    const axes = limbAxes(ctx.atlas, `tibia_${side}`);
    if (!axes || !ids.every((id) => ctx.atlas.landmarks.has(id))) return null;
    const [femur, tibia, exit, entry] = ids.map((id) => v3(ctx.local(id)));
    return { femur, tibia, exit, entry, left: v3(axes.left), up: v3(axes.up), ant: v3(axes.ant) };
  }

  /**
   * 前十字靱帯。前内側束は大腿骨の近位と脛骨の前内側、後外側束は遠位と後外側に付く。
   * 後十字靱帯は、太い前外側束が大腿骨の前寄りと脛骨の外側、後内側束が大腿骨の後ろ寄りと脛骨の内側に付く。太さは推定
   */
  private addCruciate(ctx: SceneContext, which: "acl" | "pcl", side: Side, torn: boolean): void {
    const p = this.cruciatePoints(ctx, which, side);
    if (!p) return;
    const [femur, tibia] = [`femur_${side}`, `tibia_${side}`];
    for (const [i, s] of [1, -1].entries()) {
      const acl = which === "acl";
      const a = acl ? p.femur.clone().addScaledVector(p.up, 2.4 * s).addScaledVector(p.ant, -0.8 * s) : p.femur.clone().addScaledVector(p.ant, 3.2 * s).addScaledVector(p.up, 0.8 * s);
      const b = acl ? p.tibia.clone().addScaledVector(p.ant, 2.6 * s).addScaledVector(p.left, -1.6 * s) : p.tibia.clone().addScaledVector(p.left, 2.2 * s).addScaledVector(p.up, 0.8 * s);
      const d = acl ? 5.6 : 6.6 + 0.8 * s;
      const dir = b.clone().sub(a).normalize();
      if (!torn) {
        const band = new Strut({ a: { bone: femur, p: a.addScaledVector(dir, -1).toArray() }, b: { bone: tibia, p: b.addScaledVector(dir, 1.5).toArray() }, normal: [0, 0, 1], width: d, thickness: d, material: this.materials.ligament, round: true });
        band.mesh.name = `${which}-${side}-${i}`;
        this.struts.push(band);
        this.addHeld(band.mesh);
        continue;
      }
      // 大腿骨側に短い断端、脛骨側に前へ倒れた長い断端
      const stump = (bone: string, from: THREE.Vector3, pts: THREE.Vector3[], radii: number[]) => {
        const g = new THREE.Group();
        g.name = `${which}-stump-${bone}-${i}`;
        g.add(new THREE.Mesh(buildTube(pts, radii), this.materials.ligament));
        this.attach(ctx, bone, from.toArray(), g);
      };
      const at = (q: THREE.Vector3, along: number, up: number, inner: number) => q.clone().addScaledVector(dir, along).addScaledVector(p.up, up).addScaledVector(p.left, acl ? -inner : inner);
      stump(femur, a, [at(a, -1, 0, -4), at(a, 3, 0, 1.5), at(a, 6, -2 - i, 3), at(a, 7, -7 - i, 4)], [2.8, 2.8, 2.2, 0.8]);
      if (!acl) {
        // 後十字靱帯は短いので、脛骨側の断端も短い
        stump(tibia, b, [at(b, 1.5, 0, 0), at(b, -4, 0, 0), at(b, -8, -0.5, 0), at(b, -11 + 2 * i, -3.5, 0)], [d / 2, d / 2, d * 0.42, 0.8]);
        continue;
      }
      stump(tibia, b, [at(b, 1.5, 0, 0), at(b, -6, 0, 0), at(b, -13, -2.5, 0), at(b, -19 + 3 * i, -7.5, 0)], [2.8, 2.9, 2.6, 0.8]);
    }
  }

  private addCruciateTunnels(ctx: SceneContext, which: "acl" | "pcl", side: Side): void {
    const p = this.cruciatePoints(ctx, which, side);
    if (!p) return;
    for (const [bone, inner, outer] of [["femur", p.femur, p.exit], ["tibia", p.tibia, p.entry]] as const) {
      const g = new THREE.Group();
      g.name = `${which}-tunnel-${bone}-${side}`;
      g.add(cylinderBetween(inner, outer, 4, this.materials.tube));
      this.attach(ctx, `${bone}_${side}`, inner.toArray(), g);
    }
  }

  /** 大腿骨の骨孔には腱を 20 mm 入れ、そこから外側のボタンまでは細いひもでつなぐ。脛骨は骨孔の中のスクリューで留める (推定) */
  /** 失敗した前十字靱帯の再建: 広がった古い骨孔、切れた移植腱と金具、詰めた骨 */
  private addAclRevision(ctx: SceneContext, side: Side, stage: AclRevisionStage): void {
    const p = this.cruciatePoints(ctx, "acl", side);
    const f = limbAxes(ctx.atlas, `femur_${side}`);
    if (!p || !f) return;
    const m = this.materials;
    const [inner, exit] = [OLD_FEMORAL.inner, OLD_FEMORAL.exit].map((q) => v3(fromLocal(f, q)));
    const between = exit.clone().lerp(p.entry, 0.5);
    const middle = p.tibia.clone().sub(inner).normalize();
    for (const [bone, a, b] of [["femur", inner, exit], ["tibia", p.tibia, p.entry]] as const) {
      const g = new THREE.Group();
      g.name = `acl-revision-${bone}-${side}`;
      const steps = Array.from({ length: 21 }, (_, i) => i / 20);
      const path = steps.map((t) => a.clone().lerp(b, t));
      const radii = steps.map((t) => (stage === "vertical" ? DRILLED : widenedRadius(bone, t)));
      const filled = stage === "grafted" || stage === "healed";
      g.add(new THREE.Mesh(buildTube(path, radii, 28), stage === "healed" ? m.healedGraft : filled ? m.graft : m.tube));
      const out = b.clone().sub(a).normalize();
      if (stage === "vertical" || stage === "torn") {
        if (bone === "femur") {
          g.add(cylinderBetween(a, a.clone().addScaledVector(out, 24), 3.5, m.ligament), cylinderBetween(a.clone().addScaledVector(out, 24), b, 0.8, m.polyethylene));
          const along = p.up.clone().addScaledVector(out, -p.up.dot(out)).normalize();
          const seat = b.clone().addScaledVector(out, 1.2);
          g.add(cylinderBetween(seat.clone().addScaledVector(along, -6), seat.clone().addScaledVector(along, 6), 1.8, m.ti));
        } else {
          const low = b.clone().addScaledVector(out, -2);
          const beside = between.clone().sub(b);
          beside.addScaledVector(out, -beside.dot(out)).normalize().multiplyScalar(3.4);
          g.add(cylinderBetween(a, low, 3.5, m.ligament), cylinderBetween(low.clone().add(beside), low.clone().add(beside).addScaledVector(out, -22), 3.5, m.peek, 3));
        }
      }
      if (stage === "torn") {
        // 断端: 大腿骨側は短く、脛骨側は前へ倒れる
        const to = bone === "femur" ? middle : middle.clone().negate();
        const at = (along: number, down: number, ahead: number) => a.clone().addScaledVector(to, along).addScaledVector(p.up, -down).addScaledVector(p.ant, ahead);
        const pts = bone === "femur" ? [at(-1, 0, 0), at(5, 0, 0), at(9, 1, 1), at(12, 4, 2)] : [at(-1, 0, 0), at(7, 0, 0), at(13, 2, 3), at(17, 7, 7)];
        g.add(new THREE.Mesh(buildTube(pts, [3.5, 3.5, 2.8, 0.9]), m.ligament));
      }
      this.attach(ctx, `${bone}_${side}`, a.toArray(), g);
    }
    if (stage !== "vertical") return;
    const band = new Strut({ a: { bone: `femur_${side}`, p: inner.toArray() }, b: { bone: `tibia_${side}`, p: p.tibia.toArray() }, normal: [0, 0, 1], width: 7, thickness: 7, material: m.ligament, round: true });
    band.mesh.name = `acl-revision-graft-${side}`;
    this.struts.push(band);
    this.addHeld(band.mesh);
  }

  private addCruciateGraft(ctx: SceneContext, which: "acl" | "pcl", side: Side): void {
    const p = this.cruciatePoints(ctx, which, side);
    if (!p) return;
    const [femur, tibia] = [`femur_${side}`, `tibia_${side}`];
    const out = p.exit.clone().sub(p.femur).normalize();
    const down = p.entry.clone().sub(p.tibia).normalize();
    const g = new THREE.Group();
    g.name = `${which}-graft-femur-${side}`;
    const end = p.femur.clone().addScaledVector(out, 20);
    g.add(cylinderBetween(p.femur, end, 3.5, this.materials.ligament), cylinderBetween(end, p.exit, 0.8, this.materials.polyethylene));
    // ボタンは骨の面に沿って上下に長い
    const along = p.up.clone().addScaledVector(out, -p.up.dot(out)).normalize();
    const seat = p.exit.clone().addScaledVector(out, 1.2);
    g.add(cylinderBetween(seat.clone().addScaledVector(along, -6), seat.clone().addScaledVector(along, 6), 1.8, this.materials.ti));
    this.attach(ctx, femur, p.femur.toArray(), g);
    const t = new THREE.Group();
    t.name = `${which}-graft-tibia-${side}`;
    const [a, b] = [p.tibia, p.entry.clone().addScaledVector(down, -2)];
    t.add(cylinderBetween(a, b, 3.5, this.materials.ligament));
    // 固定のスクリューは骨孔の中で、移植腱と骨孔の壁の間に入る
    const beside = p.left.clone().addScaledVector(down, -p.left.dot(down)).normalize().multiplyScalar(2);
    t.add(cylinderBetween(b.clone().add(beside), b.clone().add(beside).addScaledVector(down, -22), 2.6, this.materials.peek, 2.2));
    this.attach(ctx, tibia, p.tibia.toArray(), t);
    const middle = new Strut({ a: { bone: femur, p: p.femur.toArray() }, b: { bone: tibia, p: p.tibia.toArray() }, normal: [0, 0, 1], width: 7, thickness: 7, material: this.materials.ligament, round: true });
    middle.mesh.name = `${which}-graft-${side}`;
    this.struts.push(middle);
    this.addHeld(middle.mesh);
    // 骨孔の口で折れ曲がる所を丸める
    for (const [bone, q] of [[femur, p.femur], [tibia, p.tibia]] as const) {
      const ball = new THREE.Group();
      ball.name = `${which}-graft-bend-${bone}`;
      const m = new THREE.Mesh(new THREE.SphereGeometry(3.5, 20, 14), this.materials.ligament);
      m.position.copy(q);
      ball.add(m);
      this.attach(ctx, bone, q.toArray(), ball);
    }
  }

  /** 烏口鎖骨間の固定: 鎖骨の上と烏口突起の下のボタンを、孔に通したテープでつなぐ */
  private addCoracoclavicularButtons(ctx: SceneContext, side: Side): void {
    const [clavicle, scapula] = [`clavicle_${side}`, `scapula_${side}`];
    const [top, under] = [`cc_clavicle_top_${side}`, `cc_coracoid_under_${side}`];
    if (![top, under].every((id) => ctx.atlas.landmarks.has(id))) return;
    const [a, b] = [ctx.local(top), ctx.local(under)];
    for (const [bone, p, up] of [[clavicle, a, 1], [scapula, b, -1]] as const) {
      const g = new THREE.Group();
      g.name = `cc-button-${bone}`;
      g.add(cylinderBetween(v3(p).add(new THREE.Vector3(0, -0.4 * up, 0)), v3(p).add(new THREE.Vector3(0, 1.4 * up, 0)), 5, this.materials.ti));
      this.attach(ctx, bone, p, g);
    }
    const tape = new Strut({ a: { bone: clavicle, p: a }, b: { bone: scapula, p: b }, normal: [0, 0, 1], width: 2.4, thickness: 2.4, material: this.materials.polyethylene, round: true });
    tape.mesh.name = `cc-tape-${side}`;
    this.struts.push(tape);
    this.addHeld(tape.mesh);
  }

  /** 近位脛腓関節をまたぐ糸と、両端のボタン (大きさは推定) */
  private addTibiofibularButton(ctx: SceneContext, side: Side): void {
    const f = limbAxes(ctx.atlas, `tibia_${side}`);
    if (!f) return;
    const [a, b] = TIBIOFIBULAR_BUTTON.map((p) => fromLocal(f, p));
    const d = v3(b).sub(v3(a)).normalize();
    const [fibula, tibia] = [`fibula_${side}`, `tibia_${side}`];
    for (const [bone, p, out, r] of [[fibula, a, -1, 3.2], [tibia, b, 1, 2.6]] as const) {
      const g = new THREE.Group();
      g.name = `tibiofibular-button-${bone}`;
      g.add(cylinderBetween(v3(p).addScaledVector(d, -0.4 * out), v3(p).addScaledVector(d, 1.4 * out), r, this.materials.ti));
      this.attach(ctx, bone, p, g);
    }
    const cord = new Strut({ a: { bone: fibula, p: a }, b: { bone: tibia, p: b }, normal: [0, 1, 0], width: 2, thickness: 2, material: this.materials.polyethylene, round: true });
    cord.mesh.name = `tibiofibular-cord-${side}`;
    this.struts.push(cord);
    this.addHeld(cord.mesh);
  }

  private addTibialPlate(ctx: SceneContext, side: Side): void {
    const ids = [1, 2, 3, 4].map((i) => `tibial_plate${i}_${side}`);
    if (!ids.every((id) => ctx.atlas.landmarks.has(id)) || !ctx.atlas.landmarks.has(`knee_center_${side}`)) return;
    const bone = `tibia_${side}`;
    const p = ids.map((id) => ctx.local(id));
    const out = new THREE.Vector3(side === "L" ? -0.94 : 0.94, 0, 0.34).normalize();
    const strut = new Strut({ a: { bone, p: p[0] }, b: { bone, p: p[3] }, normal: out.toArray(), width: 15, thickness: 3.5, offset: 2, radius: 5, material: this.materials.plate });
    strut.mesh.name = `tibial-plate-${side}`;
    this.struts.push(strut);
    this.addHeld(strut.mesh);
    // 近位は関節面に平行に長く、遠位は短く (反対側の皮質まで)
    const side1 = new THREE.Vector3(out.z, 0, -out.x);
    // 開いたあとのプレートの上に頭が並ぶよう、いまの位置で決めてから骨片の座標に戻す
    const [top, bottom] = [p[0], p[3]].map((q) => anchorWorld(ctx, { bone, p: q }));
    const line = bottom.sub(top);
    p.forEach((q, i) => {
      const seg = ctx.segmentFor(bone, q);
      seg.updateWorldMatrix(true, false);
      const back = seg.matrixWorld.clone().invert().multiply(ctx.root.matrixWorld);
      const head = top.clone().addScaledVector(line, [0, 0.13, 0.75, 1][i]).addScaledVector(out, 2);
      for (const s of i < 1 ? [-5, 5] : [0]) {
        const a = head.clone().addScaledVector(side1, s);
        const m = cylinderBetween(a, a.clone().addScaledVector(out, i < 2 ? -46 : -22), 2, this.materials.ti);
        m.applyMatrix4(back);
        m.userData.axis = out.clone();
        this.attach(ctx, bone, q, m);
      }
    });
  }
  /** 髄腔の弯曲に沿う長い髄内釘。ids: 近位から順に通る点、top: 近位の太い所の半径 (骨幹部は 5 mm) */
  /** 上腕骨の髄内釘。上の 45 mm は太い */
  private addHumeralNail(ctx: SceneContext, side: Side, short = false): void {
    const f = limbAxes(ctx.atlas, `humerus_${side}`);
    if (!f) return;
    const pts = new THREE.CatmullRomCurve3(HUMERAL_NAIL.slice(0, short ? SHORT_HUMERAL_NAIL : undefined).map((p) => v3(fromLocal(f, p)))).getSpacedPoints(80);
    const { top, shaft } = HUMERAL_NAIL_RADIUS;
    const g = new THREE.Group();
    g.name = `humeral-nail-${side}`;
    g.userData.axis = pts[0].clone().sub(pts[6]).normalize();
    g.add(new THREE.Mesh(buildTube(pts, pts.map((_, i) => (i > 77 ? shaft - (i - 77) * 0.6 : shaft + (top - shaft) * Math.max(0, Math.min(1, ((short ? 30 : 20) - i) / 6)))), 24, 2), this.materials.ti));
    this.attach(ctx, `humerus_${side}`, fromLocal(f, HUMERAL_NAIL[1]), g);
  }

  private addHumeralNailLocks(ctx: SceneContext, side: Side, short = false): void {
    const f = limbAxes(ctx.atlas, `humerus_${side}`);
    if (!f) return;
    for (const [at, list] of Object.entries(short ? SHORT_HUMERAL_NAIL_LOCKS : HUMERAL_NAIL_LOCKS)) list.forEach(([a, b], i) => this.addLagScrewAlong(ctx, `humerus_${side}`, v3(fromLocal(f, a)), v3(fromLocal(f, b)), at === "proximal" ? 4.5 : 4, `humeral-lock-${at}-${i + 1}-${side}`));
  }

  private addLongNail(ctx: SceneContext, bone: string, ids: string[], name: string, top: number, shaft = 5): void {
    if (!ids.every((id) => ctx.atlas.landmarks.has(id))) return;
    const pts = new THREE.CatmullRomCurve3(ids.map((id) => v3(ctx.local(id)))).getSpacedPoints(60);
    const n = pts.length - 1;
    const radius = (i: number) => (i === n ? shaft - 2 : shaft + (top - shaft) * Math.max(0, Math.min(1, (18 - i) / 6)));
    const g = new THREE.Group();
    for (let i = 0; i < n; i++) g.add(cylinderBetween(pts[i], pts[i + 1], radius(i), this.materials.ti, radius(i + 1)));
    const mesh = new THREE.Group();
    mesh.name = name;
    mesh.userData.axis = pts[0].clone().sub(pts[6]).normalize();
    mesh.add(mergeParts(g, this.materials.ti));
    this.attach(ctx, bone, ctx.local(ids[ids.length - 1]), mesh);
  }
  /** 弾性髄内釘 (太さ 3.6 mm)。先端は骨に入りやすいように、わずかに細い */
  /** 鎖骨の弾性髄内釘。内側の端の前の孔から入れ、S 字の髄腔に沿わせる。通り道は、骨の断面でいちばん深い点をつないだもの (推定) */
  private addClavicleNail(ctx: SceneContext, side: Side): void {
    const path: Vec3[] = [[17, 511.5, 68], [21, 513.4, 62.5], [30.3, 516, 59], [46.3, 517, 57], [54.3, 519, 53.4], [62.3, 520.3, 47.3], [70.3, 522.4, 39.6], [78.3, 526, 28.9], [86.3, 530.3, 15], [94.3, 533, 2.6], [102.3, 534.2, -8.5], [110.3, 535.2, -13.6], [118.3, 536, -15.4]];
    const pts = new THREE.CatmullRomCurve3(path.map(([x, y, z]) => new THREE.Vector3(side === "R" ? -x : x, y, z)), false, "centripetal").getSpacedPoints(90);
    const g = new THREE.Group();
    g.name = `clavicle-nail-${side}`;
    g.userData.axis = pts[0].clone().sub(pts[6]).normalize();
    g.add(new THREE.Mesh(buildTube(pts, pts.map(() => 1.4), 14, 1), this.materials.ti));
    this.attach(ctx, `clavicle_${side}`, pts[20].toArray() as Vec3, g);
  }

  private addElasticNail(ctx: SceneContext, side: Side, from: "lateral" | "medial"): void {
    const ids = Array.from({ length: 15 }, (_, i) => `femoral_esin_${from}${i + 1}_${side}`);
    if (!ids.every((id) => ctx.atlas.landmarks.has(id))) return;
    const pts = new THREE.CatmullRomCurve3(ids.map((id) => v3(ctx.local(id)))).getSpacedPoints(80);
    const g = new THREE.Group();
    g.name = `elastic-nail-${from}-${side}`;
    g.userData.axis = pts[0].clone().sub(pts[6]).normalize();
    g.add(new THREE.Mesh(buildTube(pts, pts.map((_, i) => (i > 77 ? 1.2 : 1.8)), 14, 1), this.materials.ti));
    this.attach(ctx, `femur_${side}`, ctx.local(ids[1]), g);
  }
  private addFemoralScrew(ctx: SceneContext, side: Side, which: string, d: number, anchor = `femoral_nail_end_${side}`): void {
    this.addLimbScrew(ctx, `femur_${side}`, `femoral_${which}`, side, d, anchor);
  }

  /** 骨端の中心を通り、先端が骨頭の面から 8 mm のスクリュー。骨端に付けるので、すべった位置のまま前寄りの皮質へ出る。 */
  private addEpiphysisScrew(ctx: SceneContext, side: Side, length: number): void {
    const [head, neck, apex] = ["femoral_head_center", "femoral_neck_center", "femoral_head_apex"].map((x) => v3(ctx.local(`${x}_${side}`)));
    const out = neck.sub(head).normalize();
    const at = (d: number) => apex.clone().addScaledVector(out, d);
    const g = new THREE.Group();
    g.name = "epiphysis-screw";
    g.userData.axis = out;
    g.add(cylinderBetween(at(8), at(8 + length), 2.4, this.materials.ti));
    for (let d = 9; d < 24; d += 1.8) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(3, 0.55, 6, 20), this.materials.ti);
      ring.position.copy(at(d));
      ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), out);
      g.add(ring);
    }
    g.add(cylinderBetween(at(8 + length - 1), at(8 + length + 3), 4.4, this.materials.ti));
    this.attach(ctx, `femur_${side}`, ctx.local(`femoral_head_center_${side}`), g);
  }

  /** 頭のない圧迫スクリュー。両端だけにねじがあり、手前 (entry) の方が太い */
  private addHeadlessScrew(ctx: SceneContext, bone: string, prefix: string, side: Side, d: number): void {
    const [eid, tid] = [`${prefix}_entry_${side}`, `${prefix}_tip_${side}`];
    if (!ctx.atlas.landmarks.has(eid)) return;
    this.addHeadlessAlong(ctx, bone, v3(ctx.local(eid)), v3(ctx.local(tid)), d, `headless-screw-${bone}`);
  }
  /** 足根洞に入れる、先の細いねじ山つきの筒 (距骨下関節制動術) */
  private addSinusTarsiImplant(ctx: SceneContext, bone: string, entry: THREE.Vector3, tip: THREE.Vector3, name: string): void {
    const dir = tip.clone().sub(entry).normalize();
    const len = entry.distanceTo(tip);
    const [r0, r1] = [SINUS_TARSI.d[0] / 2, SINUS_TARSI.d[1] / 2];
    const at = (x: number) => entry.clone().addScaledVector(dir, x);
    const radius = (x: number) => r0 + ((r1 - r0) * x) / len;
    const g = new THREE.Group();
    g.add(cylinderBetween(entry, tip, r0 * 0.8, this.materials.rod, r1 * 0.8));
    for (let x = 0.8; x < len - 0.4; x += 2) {
      const r = radius(x);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 0.84, r * 0.16, 8, 28), this.materials.rod);
      ring.position.copy(at(x));
      ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
      g.add(ring);
    }
    g.name = name;
    g.userData.axis = dir.clone().negate();
    this.attach(ctx, bone, entry.toArray() as Vec3, g);
  }
  private addHeadlessAlong(ctx: SceneContext, bone: string, entry: THREE.Vector3, tip: THREE.Vector3, d: number, name: string): void {
    const dir = tip.clone().sub(entry).normalize();
    const len = entry.distanceTo(tip);
    const at = (x: number) => entry.clone().addScaledVector(dir, x);
    const g = new THREE.Group();
    g.add(cylinderBetween(entry, tip, d * 0.33, this.materials.rod));
    const thread = (from: number, to: number, r: number) => {
      g.add(cylinderBetween(at(from), at(to), r * 0.78, this.materials.rod));
      for (let x = from + 0.3; x < to; x += 0.9) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 0.86, r * 0.14, 6, 20), this.materials.rod);
        ring.position.copy(at(x));
        ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
        g.add(ring);
      }
    };
    thread(0, len * 0.25, (d / 2) * 1.2);
    thread(len * 0.65, len, d / 2);
    g.name = name;
    g.userData.axis = dir.clone().negate();
    this.attach(ctx, bone, entry.toArray() as Vec3, g);
  }
  /** 四肢の骨のスクリュー。which: ランドマークの名前 (`${which}_entry_L` から `${which}_tip_L` へ) */
  private addLimbScrew(ctx: SceneContext, bone: string, which: string, side: Side, d: number, anchor: string): void {
    const [eid, tid] = [`${which}_entry_${side}`, `${which}_tip_${side}`];
    if (!ctx.atlas.landmarks.has(eid) || !ctx.atlas.landmarks.has(tid)) return;
    const [entry, tip] = [v3(ctx.local(eid)), v3(ctx.local(tid))];
    const dir = tip.clone().sub(entry).normalize();
    const len = entry.distanceTo(tip);
    const at = (x: number) => entry.clone().addScaledVector(dir, x);
    const lag = !which.includes("lock");
    const g = new THREE.Group();
    g.add(cylinderBetween(at(-3), at(len - d * 0.25), d * 0.42, this.materials.rod));
    g.add(cylinderBetween(at(len - d * 0.25), tip, d * 0.42, this.materials.rod, d * 0.25));
    for (let x = lag ? len - (d > 8 ? 26 : 17) : 1; x < len - 2; x += lag ? 3 : 2) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(d * 0.43, d * 0.08, 6, 20), this.materials.rod);
      ring.position.copy(at(x));
      ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
      g.add(ring);
    }
    if (d < 8) g.add(cylinderBetween(at(-3), at(0), d * 0.8, this.materials.rod));
    const body = new THREE.Group();
    body.name = `${which.replaceAll("_", "-")}-${side}`;
    body.userData.axis = dir.clone().negate();
    body.add(mergeParts(g, this.materials.rod));
    this.attach(ctx, bone, ctx.local(anchor), body);
  }

  // ------------------------------------------------------------ 人工骨頭

  /** ステムの座標系: 原点は首の付け根 (骨幹の軸の上)、x: 内側 (骨頭のほう)、y: 骨幹の軸 (上)。 */
  private hipFrame(ctx: SceneContext, side: Side) {
    const ids = ["nail_bend", "nail_end", "head_center"].map((x) => `femoral_${x}_${side}`);
    if (!ids.every((id) => ctx.atlas.landmarks.has(id))) return null;
    // 骨頭中心はもとの位置 (骨折で動いた骨頭ではなく、骨幹から見た位置) を使う
    const [bend, end, head] = ids.map((id) => v3(ctx.local(id)));
    const y = bend.clone().sub(end).normalize();
    const origin = bend.clone().addScaledVector(y, 46);
    const x = head.clone().sub(origin);
    x.addScaledVector(y, -x.dot(y)).normalize();
    return { origin, head, axis: y, at: ctx.local(ids[1]), upper: origin.clone().addScaledVector(y, -60).toArray() as Vec3, basis: new THREE.Matrix4().makeBasis(x, y, x.clone().cross(y)).setPosition(origin) };
  }

  /** 先細りのステム。形と寸法は代表的なものに近い推定で、このモデルの髄腔 (骨幹の太さ) に合わせた。 */
  private addHipStem(ctx: SceneContext, side: Side, loose?: boolean, proximal?: boolean): void {
    const f = this.hipFrame(ctx, side);
    if (!f) return;
    const T = 9;
    const shape = new THREE.Shape();
    shape.moveTo(-6, 3);
    shape.lineTo(3, 1);
    shape.lineTo(17, -13);
    shape.quadraticCurveTo(9, -28, 6.5, -55);
    shape.lineTo(3.5, -128);
    shape.quadraticCurveTo(0, -134, -3.5, -128);
    shape.lineTo(-6.5, -40);
    shape.closePath();
    const body = new THREE.ExtrudeGeometry(shape, { depth: T, bevelEnabled: true, bevelThickness: 1.8, bevelSize: 1.8, bevelOffset: -0.5, bevelSegments: 4, curveSegments: 16 }).translate(0, 0, -T / 2);
    const g = new THREE.Group();
    const stem = new THREE.Mesh(body, this.materials.plate);
    stem.applyMatrix4(f.basis);
    const neck = cylinderBetween(new THREE.Vector3(4, -4, 0).applyMatrix4(f.basis), f.head, 7.5, this.materials.plate, 5.5);
    g.add(stem, neck);
    g.name = `hip-stem-${side}`;
    g.userData.axis = f.axis.clone();
    this.attach(ctx, `${loose ? "hip" : "femur"}_${side}`, proximal ? f.upper : f.at, g);
  }

  /** 手関節背側のガングリオン。舟状月状骨靱帯の背側から茎が出て、皮下で袋になる (大きさと形は推定)。stalkOnly: 袋だけを取った状態 */
  private addWristGanglion(ctx: SceneContext, side: Side, stalkOnly: boolean): void {
    const f = limbAxes(ctx.atlas, `radius_${side}`);
    if (!f) return;
    const at = (l: number, u: number, a: number) => v3(fromLocal(f, [l, u, a]));
    const g = new THREE.Group();
    g.name = `wrist-ganglion-${side}`;
    const path = [at(-17.2, -52.5, 0), at(-17.4, -52.8, -3), at(-16.4, -54, -5.5), at(-15.5, -55, -8)];
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path), 24, 2, 14), this.materials.ganglion));
    if (stalkOnly) {
      const end = new THREE.Mesh(new THREE.SphereGeometry(2, 16, 12), this.materials.ganglion);
      end.position.copy(path[3]);
      g.add(end);
    } else {
      const geo = new THREE.SphereGeometry(1, 64, 44);
      const p = geo.getAttribute("position");
      for (let i = 0; i < p.count; i++) {
        const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
        const r = 1 + 0.07 * Math.sin(3.2 * x + 1.5 * y) + 0.06 * Math.sin(4 * y - 2 * z);
        p.setXYZ(i, ...fromLocal(f, [-15 + 9.5 * x * r, -56.5 + 11 * y * r, -11.5 + 6 * z * r]));
      }
      if (side === "R") geo.setIndex(Array.from(geo.index!.array).reverse()); // 座標系が鏡映しなので面の向きを直す
      geo.computeVertexNormals();
      g.add(new THREE.Mesh(geo, this.materials.ganglion));
    }
    this.attach(ctx, `lunate_${side}`, ctx.local(`sl_gap_lunate_${side}`), g);
  }

  /** ゆるんだステム (骨盤の側に残る) を包む、骨が溶けたすき間と線維の膜。厚さは推定で、近位と先端で厚い */
  private addStemMembrane(ctx: SceneContext, side: Side): void {
    const f = this.hipFrame(ctx, side);
    if (!f) return;
    const shape = new THREE.Shape();
    shape.moveTo(-10, -4);
    shape.lineTo(9, -9);
    shape.lineTo(20, -17);
    shape.quadraticCurveTo(13.5, -30, 10, -55);
    shape.lineTo(8, -125);
    shape.quadraticCurveTo(0, -145, -8, -125);
    shape.lineTo(-9.5, -40);
    shape.closePath();
    const body = new THREE.ExtrudeGeometry(shape, { depth: 13, bevelEnabled: true, bevelThickness: 2.5, bevelSize: 2.5, bevelOffset: -1.5, bevelSegments: 5, curveSegments: 16 }).translate(0, 0, -6.5);
    const mesh = new THREE.Mesh(body, this.materials.stemMembrane);
    mesh.applyMatrix4(f.basis);
    mesh.name = `stem-membrane-${side}`;
    this.attach(ctx, `hip_${side}`, f.at, mesh);
  }

  /**
   * 再置換用の長いステム。溝のある先細りの軸が、骨折を越えて骨幹の髄腔 (髄内釘と同じ通り道) に収まる。長さ・太さ・溝の形は、このモデルの骨に合わせた推定。
   */
  private addLongHipStem(ctx: SceneContext, side: Side): void {
    const f = this.hipFrame(ctx, side);
    const [prox, dist] = ["prox", "dist"].map((x) => `femoral_shaft_${x}_${side}`);
    if (!f || !ctx.atlas.landmarks.has(prox)) return;
    const [bend, end, p, d] = [`femoral_nail_bend_${side}`, `femoral_nail_end_${side}`, prox, dist].map((id) => v3(ctx.local(id)));
    const curve = new THREE.CatmullRomCurve3([f.origin.clone().addScaledVector(f.axis, -2), bend, p, end, end.clone().lerp(d, 0.5)]);
    const pts = curve.getSpacedPoints(48);
    const g = new THREE.Group();
    const m = this.materials.plate;
    const radius = (i: number) => (i < 14 ? 9.5 - i * 0.12 : 7.2 - ((i - 14) / 34) * 2.4);
    for (let i = 0; i < 48; i++) {
      const [a, b] = [pts[i], pts[i + 1]];
      g.add(cylinderBetween(a, b, radius(i), m, radius(i + 1)));
      if (i < 15 || i > 45) continue;
      // 骨に食い込んで回旋を止める縦のひれ
      const along = b.clone().sub(a).normalize();
      const x = new THREE.Vector3(1, 0, 0).addScaledVector(along, -along.x).normalize();
      const y = along.clone().cross(x);
      for (let k = 0; k < 8; k++) {
        const t = (k * Math.PI) / 4;
        const out = x.clone().multiplyScalar(Math.cos(t)).addScaledVector(y, Math.sin(t)).multiplyScalar(radius(i) + 0.2);
        g.add(cylinderBetween(a.clone().add(out), b.clone().add(out), 0.75, m));
      }
    }
    g.add(cylinderBetween(pts[0].clone().addScaledVector(f.axis, -6), f.head, 7.5, m, 5.5));
    const mesh = new THREE.Group();
    mesh.name = `hip-stem-long-${side}`;
    mesh.userData.axis = f.axis.clone();
    mesh.add(mergeParts(g, m));
    this.attach(ctx, `femur_${side}`, ctx.local(`femoral_shaft_dist_${side}`), mesh);
  }

  private addHipHead(ctx: SceneContext, side: Side, diameter?: number, loose?: boolean, dual?: number, proximal?: boolean): void {
    const f = this.hipFrame(ctx, side);
    if (!f) return;
    const r = diameter ? diameter / 2 : ctx.atlas.landmark(`femoral_head_center_${side}`).meta?.radius ?? 23;
    // 首の側は平らに開いた球
    const geom = new THREE.SphereGeometry(r, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.74);
    const rim = r * Math.sin(Math.PI * 0.74);
    const floor = new THREE.CircleGeometry(rim, 48).rotateX(Math.PI / 2).translate(0, r * Math.cos(Math.PI * 0.74), 0);
    const dir = f.head.clone().sub(f.origin).normalize();
    const g = new THREE.Group();
    for (const m of [new THREE.Mesh(geom, this.materials.rod), new THREE.Mesh(floor, this.materials.plate)]) {
      m.position.copy(f.head);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      g.add(m);
    }
    if (dual) {
      // 骨頭を半分より深く包んで外れないようにした球。首の側に口が開く
      const [outer, inner, open] = [dual / 2, r + 0.1, Math.PI * 0.68];
      const arc = (q: number, from: number, to: number) => Array.from({ length: 33 }, (_, i) => from + ((to - from) * i) / 32).map((t) => new THREE.Vector2(Math.max(0, q * Math.sin(t)), q * Math.cos(t)));
      const ball = new THREE.Mesh(toCreasedNormals(new THREE.LatheGeometry([...arc(inner, 0, open), ...arc(outer, open, 0)], 64), Math.PI / 5), this.materials.polyethylene);
      ball.position.copy(f.head);
      ball.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      g.add(ball);
    }
    g.name = `hip-head-${side}`;
    g.userData.axis = dir;
    this.attach(ctx, `${loose ? "hip" : "femur"}_${side}`, proximal ? f.upper : f.at, g);
  }

  /** 関節窩のベースプレート: 円盤と中央の支柱、上下のスクリュー。 */
  private addBaseplate(ctx: SceneContext, side: Side): void {
    const id = (x: string) => `${x}_${side}`;
    if (!ctx.atlas.landmarks.has(id("glenosphere_center"))) return;
    const p = (x: string) => v3(ctx.local(id(x)));
    const [c, peg] = [p("glenosphere_center"), p("glenosphere_peg_tip")];
    const n = c.clone().sub(peg).normalize();
    const g = new THREE.Group();
    g.add(cylinderBetween(c.clone().addScaledVector(n, -1.5), c.clone().addScaledVector(n, 1.5), 13, this.materials.plate));
    g.add(cylinderBetween(c, peg, 4, this.materials.plate, 3.2));
    for (const s of ["superior", "inferior"]) {
      const [head, tip] = [p(`baseplate_screw_${s}`), p(`baseplate_screw_${s}_tip`)];
      const out = head.clone().sub(tip).normalize();
      g.add(cylinderBetween(head.clone().addScaledVector(out, 1), tip, 2.2, this.materials.ti));
      g.add(cylinderBetween(head.clone().addScaledVector(out, 0.8), head.clone().addScaledVector(out, 2.6), 3.4, this.materials.ti));
    }
    g.name = `glenoid-baseplate-${side}`;
    g.userData.axis = n;
    this.attach(ctx, `scapula_${side}`, ctx.local(id("glenosphere_center")), g);
  }

  /** 関節窩に付ける半球。中心は関節窩の面の上 (回転の中心が内側へ移る)。 */
  private addGlenosphere(ctx: SceneContext, side: Side): void {
    const id = `glenosphere_center_${side}`;
    if (!ctx.atlas.landmarks.has(id)) return;
    const c = v3(ctx.local(id));
    const n = c.clone().sub(v3(ctx.local(`glenosphere_peg_tip_${side}`))).normalize();
    const half = Math.PI / 2;
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.SphereGeometry(RSA.radius, 48, 24, 0, Math.PI * 2, 0, half), this.materials.rod));
    g.add(new THREE.Mesh(new THREE.CircleGeometry(RSA.radius, 48).rotateX(half), this.materials.plate));
    for (const m of g.children) {
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n);
      m.position.copy(c);
    }
    g.name = `glenosphere-${side}`;
    g.userData.axis = n;
    this.attach(ctx, `scapula_${side}`, ctx.local(id), g);
  }

  /** 上腕骨のステムと、球を受けるポリエチレンの受け皿。上腕骨の座標系で作る。 */
  private addReverseStem(ctx: SceneContext, side: Side): void {
    const f = limbAxes(ctx.atlas, `humerus_${side}`);
    if (!f) return;
    const at = (l: number, u: number, a = 0) => v3(f.origin).addScaledVector(v3(f.left), l).addScaledVector(v3(f.up), u).addScaledVector(v3(f.ant), a);
    const prox = v3(ctx.atlas.landmark(`humeral_shaft_prox_${side}`).position).sub(v3(f.origin));
    const axis = prox.dot(v3(f.left));
    const tray = at(...RSA.tray);
    const open = at(...RSA_OPENING).sub(v3(f.origin));
    const g = new THREE.Group();
    g.add(cylinderBetween(at(axis, -36), at(axis, -112), 6.5, this.materials.plate, 4.2));
    for (const [u, r] of [[-36, 6.5], [-112, 4.2]] as const) {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 16), this.materials.plate);
      cap.position.copy(at(axis, u));
      g.add(cap);
    }
    g.add(cylinderBetween(tray, at(axis, -36), 13, this.materials.plate, 6.5));
    g.add(cylinderBetween(tray.clone().addScaledVector(open, -2), tray.clone().addScaledVector(open, 1.5), 17, this.materials.plate));
    // 受け皿: 球の中心を原点、開口を +y とする回転体
    const [R, edge] = [RSA.radius + 0.2, (57 * Math.PI) / 180];
    const floor = -(RSA.radius + RSA.thickness) + 1.5;
    const arc = Array.from({ length: 25 }, (_, i) => edge * (1 - i / 24)).map((t) => new THREE.Vector2(R * Math.sin(t), -R * Math.cos(t)));
    const profile = [new THREE.Vector2(0, floor), new THREE.Vector2(17, floor), new THREE.Vector2(17, -R * Math.cos(edge)), ...arc];
    const cup = new THREE.Mesh(toCreasedNormals(new THREE.LatheGeometry(profile, 64), Math.PI / 5), this.materials.polyethylene);
    cup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), open);
    cup.position.copy(tray).addScaledVector(open, RSA.radius + RSA.thickness);
    g.add(cup);
    g.name = `reverse-stem-${side}`;
    g.userData.axis = v3(f.up);
    this.attach(ctx, `humerus_${side}`, ctx.local(`humeral_shaft_dist_${side}`), g);
  }

  /** 大結節と小結節をステムの首に束ねる 2 本の糸 */
  private addTuberosityCerclage(ctx: SceneContext, side: Side): void {
    const f = limbAxes(ctx.atlas, `humerus_${side}`);
    if (!f) return;
    const g = new THREE.Group();
    g.name = `tuberosity-cerclage-${side}`;
    g.userData.axis = v3(f.up);
    for (const ring of TUBEROSITY_CERCLAGE) {
      const pts = ring.map(([l, u, a]) => v3(f.origin).addScaledVector(v3(f.left), l).addScaledVector(v3(f.up), u).addScaledVector(v3(f.ant), a));
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 128, 0.9, 8, true), this.materials.polyethylene));
    }
    this.attach(ctx, `humerus_${side}`, ctx.local(`humeral_shaft_dist_${side}`), g);
  }

  /** 解剖学的人工肩関節の上腕骨側: もとの骨頭と同じ大きさ・向きの球の一部と、髄腔に入るステム。 */
  private addAnatomicHead(ctx: SceneContext, side: Side): void {
    const f = limbAxes(ctx.atlas, `humerus_${side}`);
    if (!f) return;
    const at = (l: number, u: number, a = 0) => v3(fromLocal(f, [l, u, a]));
    const c = at(0, 0);
    const n = at(...TSA.neck).sub(c);
    const axis = v3(ctx.atlas.landmark(`humeral_shaft_prox_${side}`).position).sub(c).dot(v3(f.left));
    const g = new THREE.Group();
    const from = Math.acos(TSA.cut / TSA.radius);
    const arc = Array.from({ length: 33 }, (_, i) => from * (1 - i / 32)).map((t) => new THREE.Vector2(TSA.radius * Math.sin(t), TSA.radius * Math.cos(t)));
    const head = new THREE.Mesh(toCreasedNormals(new THREE.LatheGeometry([new THREE.Vector2(0, TSA.cut), ...arc], 64), Math.PI / 5), this.materials.rod);
    head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n);
    head.position.copy(c);
    g.add(head);
    const collar = c.clone().addScaledVector(n, TSA.cut);
    g.add(cylinderBetween(collar, at(axis, -36), 11, this.materials.plate, 6.5));
    g.add(cylinderBetween(at(axis, -36), at(axis, -100), 6.5, this.materials.plate, 4.5));
    for (const [u, r] of [[-36, 6.5], [-100, 4.5]] as const) {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 16), this.materials.plate);
      cap.position.copy(at(axis, u));
      g.add(cap);
    }
    g.name = `anatomic-head-${side}`;
    g.userData.axis = n;
    this.attach(ctx, `humerus_${side}`, ctx.local(`humeral_shaft_dist_${side}`), g);
  }

  /**
   * 連結型の人工肘関節。上腕骨側はステムと、軸をはさむ 2 本の腕。尺骨側はステムと、軸を通す輪 (内側はポリエチレン)。
   * 位置は肘の軸と髄腔のランドマーク、太さと形は推定。
   */
  private addElbowProsthesis(ctx: SceneContext, side: Side, part: "humeral" | "ulnar"): void {
    if (!ctx.atlas.landmarks.has(`elbow_canal_ulna3_${side}`)) return;
    const at = (id: string) => v3(ctx.atlas.landmark(`${id}_${side}`).position);
    const c = at("elbow_axis");
    const d = at("elbow_axis_lateral").sub(c).normalize();
    const g = new THREE.Group();
    g.name = `elbow-${part}-${side}`;
    const ball = (p: THREE.Vector3, radius: number, material: THREE.Material) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(radius, 24, 16), material);
      m.position.copy(p);
      g.add(m);
    };
    const { plate, rod, polyethylene } = this.materials;
    if (part === "humeral") {
      const canal = [1, 2, 3].map((i) => at(`elbow_canal_humerus${i}`));
      const neck = c.clone().lerp(canal[0], 0.62);
      const stem = [neck, ...canal];
      g.add(new THREE.Mesh(buildTube(stem, [5.5, 4.8, 4.6, 3.6], 20, 8), plate));
      ball(canal[2], 3.6, plate);
      for (const k of [-1, 1]) {
        const arm = [neck.clone().addScaledVector(d, k * 3), neck.clone().lerp(c, 0.35).addScaledVector(d, k * 9.2), c.clone().addScaledVector(d, k * 9.2)];
        g.add(new THREE.Mesh(buildTube(arm, [4, 3, 3], 16, 8), plate));
        g.add(cylinderBetween(c.clone().addScaledVector(d, k * 7.4), c.clone().addScaledVector(d, k * 11.2), 6, plate));
      }
      g.add(cylinderBetween(c.clone().addScaledVector(d, -12), c.clone().addScaledVector(d, 12), 2.6, rod));
    } else {
      const canal = [1, 2, 3].map((i) => at(`elbow_canal_ulna${i}`));
      g.add(cylinderBetween(c.clone().addScaledVector(d, -6.8), c.clone().addScaledVector(d, 6.8), 7.6, plate));
      for (const k of [-1, 1]) g.add(cylinderBetween(c.clone().addScaledVector(d, k * 6.8), c.clone().addScaledVector(d, k * 7.3), 5.4, polyethylene));
      g.add(new THREE.Mesh(buildTube([c.clone().lerp(canal[0], 0.18), ...canal], [5.2, 4.2, 3.4, 2.6], 20, 10), plate));
      ball(canal[2], 2.6, plate);
    }
    this.attach(ctx, `${part === "humeral" ? "humerus" : "ulna"}_${side}`, ctx.local(`elbow_canal_${part === "humeral" ? "humerus" : "ulna"}3_${side}`), g);
  }

  /** 関節窩のポリエチレンの部品: うしろが平ら、前が骨頭よりすこしゆるい凹面の楕円の板と、4 本の支柱。 */
  private addGlenoidLiner(ctx: SceneContext, side: Side): void {
    const [c, base, peg] = ["glenoid_center", "glenosphere_center", "glenosphere_peg_tip"].map((x) => v3(ctx.local(`${x}_${side}`)));
    const n = base.clone().sub(peg).normalize();
    const u = new THREE.Vector3(0, 1, 0).addScaledVector(n, -n.y).normalize();
    const v = new THREE.Vector3().crossVectors(n, u); // 左では前、右では後ろ
    const ant = side === "L" ? 1 : -1;
    const at = (h: number, w: number, d: number) => c.clone().addScaledVector(u, h).addScaledVector(v, w * ant).addScaledVector(n, d);
    const R = TSA.radius + 3; // 骨頭よりゆるい曲がり (推定)
    const back = 3 - TSA.liner;
    const [N, M] = [12, 64];
    // 前の面 (内から外へ) → 縁 → うしろの面 (外から内へ)
    const rings = [...Array.from({ length: N + 1 }, (_, i) => [i / N, 1]), ...Array.from({ length: N + 1 }, (_, i) => [1 - i / N, 0])];
    const pos: number[] = [];
    for (const [r, front] of rings) {
      for (let j = 0; j < M; j++) {
        const t = (2 * Math.PI * j) / M;
        const [h, w] = [14 * r * Math.sin(t), 11.5 * r * Math.cos(t) * (1 - 0.14 * Math.sin(t))]; // 下が広い
        pos.push(...at(0.9 + h, -0.8 + w, front ? 3 + R - Math.sqrt(R * R - h * h - w * w) : back).toArray());
      }
    }
    const idx: number[] = [];
    for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < M; j++) {
      const [a, b, p, q] = [i * M + j, i * M + ((j + 1) % M), (i + 1) * M + j, (i + 1) * M + ((j + 1) % M)];
      idx.push(a, p, b, b, p, q);
    }
    const geom = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)).setIndex(idx);
    const g = new THREE.Group();
    const material = this.materials.polyethylene.clone();
    material.side = THREE.DoubleSide;
    g.add(new THREE.Mesh(toCreasedNormals(geom, Math.PI / 5), material));
    for (const [h, w, l] of [[0.5, -0.5, 12], [8.5, 0, 8], [-7, 4, 8], [-7, -5, 8]]) g.add(cylinderBetween(at(h, w, back + 0.5), at(h, w, back - l), 2.4, this.materials.polyethylene, 2));
    g.name = `glenoid-liner-${side}`;
    g.userData.axis = n;
    this.attach(ctx, `scapula_${side}`, ctx.local(`glenoid_center_${side}`), g);
  }

  /** 臼蓋カップ (金属の殻) とライナー (ポリエチレン)。中心はもとの骨頭の中心。大きさはこのモデルの臼蓋に合わせた推定。 */
  private addCup(ctx: SceneContext, spec: Extract<ImplantSpec, { kind: "acetabularCup" }>): void {
    const { side, inclination = CUP_INCLINATION, anteversion = CUP_ANTEVERSION, shift = [0, 0, 0] } = spec;
    const id = `femoral_head_center_${side}`;
    if (!ctx.atlas.landmarks.has(id)) return;
    const head = ctx.atlas.landmark(id);
    const outer = (head.meta?.radius ?? 23) + HIP_JOINT_SPACE + 0.5;
    const inner = spec.head / 2 + 0.2;
    // 開口のほうを +y とする半球の殻
    const bowl = (r1: number, r0: number, lip: number, material: THREE.Material) => {
      const arc = (r: number, from: number, to: number) => Array.from({ length: 25 }, (_, i) => from + ((to - from) * i) / 24).map((t) => new THREE.Vector2(Math.max(0, r * Math.sin(t)), -r * Math.cos(t)));
      const profile = [...arc(r1, 0, Math.PI / 2), new THREE.Vector2(r1, lip), new THREE.Vector2(r0, lip), ...arc(r0, Math.PI / 2, 0)];
      return new THREE.Mesh(toCreasedNormals(new THREE.LatheGeometry(profile, 64), Math.PI / 5), material);
    };
    const g = new THREE.Group();
    const middle = outer - 3.5;
    const shell = spec.dual ? [bowl(outer, inner, 1.5, this.materials.rod)] : [bowl(outer, middle, 0, this.materials.ti), bowl(middle, inner, 1.5, this.materials.polyethylene)];
    for (const m of shell) g.add(m);
    const open = v3(cupOpening(side, inclination, anteversion));
    for (const m of g.children) {
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), open);
      m.position.copy(v3(head.position));
    }
    if (spec.label) {
      const el = document.createElement("div");
      el.className = "bone-atlas-label";
      el.textContent = this.locale === "ja" ? `カップ 外転角 ${inclination}°・前捻角 ${anteversion}°` : `Cup: inclination ${inclination}°, anteversion ${anteversion}°`;
      Object.assign(el.style, { font: "500 13px/1.3 system-ui, sans-serif", color: "#fff", background: "rgba(0,0,0,.55)", padding: "2px 6px", borderRadius: "4px", whiteSpace: "nowrap" });
      const lbl = new CSS2DObject(el);
      lbl.position.copy(v3(head.position)).add(new THREE.Vector3(side === "R" ? -34 : 34, 30, 0));
      this.labels.push(lbl);
      g.add(lbl);
    }
    g.position.set(shift[0] * (side === "R" ? -1 : 1), shift[1], shift[2]);
    g.name = `cup-${side}`;
    g.userData.axis = open;
    this.attach(ctx, `hip_${side}`, head.position, g);
  }

  /** 股関節の表面置換の骨頭側。頸部の軸に合わせた覆い (縁は半球より 15° 深い) と細い芯。寸法は推定 */
  private addResurfacingHead(ctx: SceneContext, side: Side): void {
    const [c, n] = [`femoral_head_center_${side}`, `femoral_neck_center_${side}`];
    if (![c, n].every((id) => ctx.atlas.landmarks.has(id))) return;
    const center = v3(ctx.atlas.landmark(c).position);
    const neck = v3(ctx.atlas.landmark(n).position).sub(center).normalize();
    const r = (ctx.atlas.landmark(c).meta?.radius as number ?? 23) + 0.3;
    const arc = (q: number, from: number, to: number) => Array.from({ length: 33 }, (_, i) => from + ((to - from) * i) / 32).map((t) => new THREE.Vector2(Math.max(0, q * Math.sin(t)), -q * Math.cos(t)));
    const lip = (105 * Math.PI) / 180;
    const cap = new THREE.Mesh(toCreasedNormals(new THREE.LatheGeometry([...arc(r + 1, 0, lip), ...arc(r, lip, 0)], 64), Math.PI / 5), this.materials.rod);
    cap.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), neck);
    cap.position.copy(center);
    const g = new THREE.Group();
    g.name = `resurfacing-head-${side}`;
    g.userData.axis = neck;
    g.add(cap, cylinderBetween(center.clone().addScaledVector(neck, -r), center.clone().addScaledVector(neck, 44), 3.5, this.materials.rod, 4.5));
    this.attach(ctx, `femur_${side}`, center.toArray() as Vec3, g);
  }

  /** 寛骨臼底突出の底とカップのあいだを埋める移植骨。カップの球と、ずれた臼の球にはさまれた形 */
  private addProtrusioGraft(ctx: SceneContext, side: Side): void {
    const f = limbAxes(ctx.atlas, `hip_${side}`);
    if (!f) return;
    const head = ctx.atlas.landmark(`femoral_head_center_${side}`);
    const cup = (head.meta?.radius ?? 23) + HIP_JOINT_SPACE + 0.8;
    const d = PROTRUSIO.depth;
    const dir = v3(PROTRUSIO.dir);
    const e1 = new THREE.Vector3(0, 0, 1).cross(dir).normalize();
    const e2 = dir.clone().cross(e1);
    const M = 24;
    const N = 48;
    const END = (60 * Math.PI) / 180;
    const at = (t: number, k: number, r: number) => {
      const q = dir.clone().multiplyScalar(Math.cos(t)).addScaledVector(e1, Math.sin(t) * Math.cos((2 * Math.PI * k) / N)).addScaledVector(e2, Math.sin(t) * Math.sin((2 * Math.PI * k) / N)).multiplyScalar(r);
      return v3(fromLocal(f, [q.x, q.y, q.z]));
    };
    // 臼の内面より 0.8 mm 骨の中まで入れて、すき間が見えないようにする
    const floor = (t: number) => d * Math.cos(t) + Math.sqrt(Math.max(0, (cup + 0.8) ** 2 - (d * Math.sin(t)) ** 2));
    // カップの底 → 縁 → 臼の底 の順にまわる輪
    const rings = [...Array.from({ length: M + 1 }, (_, j) => ({ t: (END * j) / M, r: cup })), ...Array.from({ length: M + 1 }, (_, j) => ({ t: END * (1 - j / M), r: floor(END * (1 - j / M)) }))];
    const pos = rings.flatMap(({ t, r }) => Array.from({ length: N }, (_, k) => at(t, k, r).toArray()).flat());
    const index: number[] = [];
    for (let j = 0; j < rings.length - 1; j++) for (let k = 0; k < N; k++) {
      const [a, b, c2, e] = [j * N + k, j * N + ((k + 1) % N), (j + 1) * N + k, (j + 1) * N + ((k + 1) % N)];
      index.push(a, b, c2, b, e, c2);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(index);
    geo.computeVertexNormals();
    const g = new THREE.Group();
    g.name = `protrusio-graft-${side}`;
    g.add(new THREE.Mesh(geo, this.materials.graft));
    this.attach(ctx, `hip_${side}`, head.position, g);
  }

  // ------------------------------------------------------------ 仙腸関節固定

  /** 腸骨の外板から仙腸関節を貫いて仙骨翼へ、横向きの三角柱を 3 本 (S1・S1/2・S2 の高さ)。 */
  /** 腸骨の外側から仙腸関節を越えて S1 の椎体へ入るスクリュー (座金つき)。ねじ山は先端側だけで、骨折部を締める。 */
  private addIliosacralScrew(ctx: SceneContext, side: Side, d: number): void {
    const [e, t] = [`iliosacral_screw_entry_${side}`, `iliosacral_screw_tip_${side}`];
    if (!ctx.atlas.landmarks.has(e) || !ctx.atlas.landmarks.has(t)) return;
    const [entry, tip] = [v3(ctx.local(e)), v3(ctx.local(t))];
    const out = entry.clone().sub(tip).normalize();
    const at = (x: number) => tip.clone().addScaledVector(out, x);
    const g = new THREE.Group();
    g.name = `iliosacral-screw-${side}`;
    g.userData.axis = out.clone();
    const total = tip.distanceTo(entry);
    g.add(cylinderBetween(at(d * 0.8), tip, d / 2, this.materials.ti, 0.3));
    g.add(cylinderBetween(at(total + 2), at(d * 0.8), d * 0.36, this.materials.ti));
    g.add(cylinderBetween(at(32), at(d * 0.8), d * 0.42, this.materials.ti));
    for (let x = d * 0.8 + 1; x < 32; x += 2.8) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(d * 0.42, d * 0.08, 6, 18), this.materials.ti);
      ring.position.copy(at(x));
      ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), out);
      g.add(ring);
    }
    g.add(cylinderBetween(at(total + 0.5), at(total + 2), d * 0.95, this.materials.ti));
    g.add(cylinderBetween(at(total + 2), at(total + 6), d * 0.62, this.materials.ti));
    this.attach(ctx, `hip_${side}`, ctx.local(e), g);
  }

  /** 左の腸骨から S1 を通って右の腸骨まで。頭とワッシャーは左、右はねじの先が 3 mm 出る。 */
  private addTranssacralScrew(ctx: SceneContext, d: number, level: "" | "2"): void {
    const [l, r] = [`transsacral_screw${level}_L`, `transsacral_screw${level}_R`];
    if (!ctx.atlas.landmarks.has(l) || !ctx.atlas.landmarks.has(r)) return;
    const [entry, exit] = [v3(ctx.local(l)), v3(ctx.local(r))];
    const out = entry.clone().sub(exit).normalize();
    const total = entry.distanceTo(exit);
    const at = (x: number) => exit.clone().addScaledVector(out, x);
    const g = new THREE.Group();
    g.name = `transsacral-screw${level}`;
    g.userData.axis = out.clone();
    g.add(cylinderBetween(at(total + 2), at(-3), d * 0.42, this.materials.ti));
    for (let x = -2; x < 40; x += 2.8) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(d * 0.42, d * 0.08, 6, 18), this.materials.ti);
      ring.position.copy(at(x));
      ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), out);
      g.add(ring);
    }
    g.add(cylinderBetween(at(total + 0.5), at(total + 2), d * 0.95, this.materials.ti));
    g.add(cylinderBetween(at(total + 2), at(total + 6), d * 0.62, this.materials.ti));
    this.attach(ctx, "hip_L", ctx.local(l), g);
  }

  /** まっすぐなスクリュー (頭つき)。stick を与えると、頭のかわりに刺入点から外へ出した鋼線にする (mm)。 */
  private addPin(ctx: SceneContext, bone: string, entry: string, tip: string, radius: number, name: string, stick = 0): void {
    if (!ctx.atlas.landmarks.has(entry) || !ctx.atlas.landmarks.has(tip)) return;
    const [a, b] = [v3(ctx.local(entry)), v3(ctx.local(tip))];
    const out = a.clone().sub(b).normalize();
    const g = new THREE.Group();
    g.name = name;
    g.userData.axis = out;
    g.add(cylinderBetween(a.clone().addScaledVector(out, stick || 1), b, radius, this.materials.ti));
    if (!stick) g.add(cylinderBetween(a.clone().addScaledVector(out, -0.5), a.clone().addScaledVector(out, 1.8), radius * 1.8, this.materials.ti));
    this.attach(ctx, bone, ctx.local(tip), g);
  }

  /** 引き寄せ締結法。ピンの手前の端は曲げ、鋼線は骨の面に沿う閉じた輪にする。 */
  private addTensionBand(ctx: SceneContext, at: "patella" | "olecranon", side: Side): void {
    const wire: THREE.Vector3[] = [];
    for (let i = 1; ctx.atlas.landmarks.has(`${at}_band${i}_${side}`); i++) wire.push(v3(ctx.local(`${at}_band${i}_${side}`)));
    if (!wire.length) return;
    const g = new THREE.Group();
    g.name = `tension-band-${at}-${side}`;
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(wire, true, "centripetal"), 240, 0.6, 8, true), this.materials.ti));
    for (const i of [1, 2]) {
      const [entry, tip] = [v3(ctx.local(`${at}_pin${i}_${side}`)), v3(ctx.local(`${at}_pin${i}_tip_${side}`))];
      const out = entry.clone().sub(tip).normalize();
      g.userData.axis ??= out;
      // 手前は 3 mm 出して鋼線の上へ曲げ、先は反対の皮質から 1.5 mm 出す
      const bend = entry.clone().addScaledVector(out, 3);
      const hook = v3(ctx.local(`${at}_band${i === 1 ? wire.length / 2 : wire.length / 2 + 1}_${side}`)).sub(bend).normalize();
      g.add(cylinderBetween(bend, tip.clone().addScaledVector(out, -1.5), 0.8, this.materials.ti));
      g.add(cylinderBetween(bend, bend.clone().addScaledVector(hook, 5), 0.8, this.materials.ti));
    }
    const bone = `${at === "patella" ? "patella" : "ulna"}_${side}`;
    this.attach(ctx, bone, ctx.local(`${at}_pin1_${side}`), g);
  }

  private addSiImplants(ctx: SceneContext, side: Side): void {
    const f = ctx.frame("sacrum");
    const hip = ctx.geometry?.(`hip_${side}`);
    if (!f || !hip) return;
    const s = side === "R" ? -1 : 1;
    // 仙骨の局所座標 (上, 前)。関節面のある範囲から選んだ位置で、寸法とも推定
    for (const [u, a, medial] of [[-13, -4, 28], [-26, -10, 27], [-39, -14, 27]]) {
      const inner = fromLocal(f, [s * medial, u, a]);
      const out = dirFromLocal(f, [s, 0, 0]);
      const hits = rayDistances(hip, inner, out);
      if (!hits.length) continue;
      const p = v3(inner);
      const q = p.clone().addScaledVector(v3(out), hits[hits.length - 1] + 3);
      const len = p.distanceTo(q);
      const m = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.2, len, 3, 1), this.materials.ti);
      m.name = `si-implant-${side}`;
      m.position.copy(p).add(q).multiplyScalar(0.5);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v3(out));
      this.attach(ctx, "sacrum", inner, m);
    }
  }

  // ------------------------------------------------------------ セメント

  private addCement(ctx: SceneContext, bone: string, fill: number): void {
    const f = ctx.frame(bone);
    if (!f) return;
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), this.materials.cement);
    m.name = `cement-${bone}`;
    m.quaternion.setFromRotationMatrix(localBasis(f));
    this.cements.push({ mesh: m, bone, fill });
    this.attach(ctx, bone, f.origin, m);
  }

  /** 椎体の (潰れた) 高さに合わせて置く。ふくらんでいる途中 (growth < 1) は小さくする。 */
  private updateCements(ctx: SceneContext): void {
    for (const { mesh, bone, fill } of this.cements) {
      const f = ctx.frame(bone);
      if (!f) continue;
      const a = (f.aAnt + f.aPost) / 2 + 1;
      const [top, bottom] = [f.uSup, f.uInf].map((u) => v3(ctx.morph ? ctx.morph(bone, fromLocal(f, [0, u, a])) : fromLocal(f, [0, u, a])));
      const k = fill * Math.cbrt(this.growing.has(mesh) ? Math.max(this.growth, 1e-3) : 1);
      mesh.scale.set(f.halfWidth * 0.62 * k, top.distanceTo(bottom) * 0.36 * k, f.depth * 0.36 * k);
      mesh.position.copy(top.add(bottom).multiplyScalar(0.5));
    }
  }

  // ------------------------------------------------------------ 内視鏡・レトラクター

  private target(ctx: SceneContext, joint: string, kind: ApproachKind, side?: Side): { ds: NonNullable<ReturnType<typeof discSpace>>; at: THREE.Vector3; dir: THREE.Vector3; offsets: THREE.Vector3[] } | null {
    const ds = discSpace(ctx, joint);
    if (!ds) return null;
    const { dir, offsets } = approachDirection(kind, side);
    const f = ds.f;
    let at = ds.center.clone();
    // 後方系は椎弓の高さ、経椎間孔は椎間孔に向ける
    if (kind === "interlaminar") at = v3(fromLocal(f, [0, toLocal(f, [at.x, at.y, at.z])[1], f.aCanalPost - TUBE.back]));
    if (kind === "transforaminal") at = v3(fromLocal(f, [(side === "R" ? -1 : 1) * f.halfWidth * 0.55, toLocal(f, [at.x, at.y, at.z])[1], f.aPost + 2]));
    return { ds, at, dir: v3(dirFromLocal(f, dir)).normalize(), offsets: offsets.map((o) => v3(dirFromLocal(f, o))) };
  }

  private addTube(ctx: SceneContext, joint: string, kind: ApproachKind, side: Side | undefined, diameter: number): void {
    const t = this.target(ctx, joint, kind, side);
    if (!t) return;
    const start = t.at.clone().add(t.offsets[0]).addScaledVector(t.dir, kind === "transforaminal" ? 6 : 10);
    const end = start.clone().addScaledVector(t.dir, 75);
    const m = cylinderBetween(start, end, diameter / 2, this.materials.tube);
    m.name = `tube-${kind}`;
    t.ds.seg.add(m);
    this.attached.push(m);
  }

  private addArrow(ctx: SceneContext, a: ArrowSpec): void {
    const t = this.target(ctx, a.joint, a.approach, a.side);
    if (!t) return;
    for (const [i, off] of t.offsets.entries()) {
      const tip = t.at.clone().add(off).addScaledVector(t.dir, 14);
      const tail = tip.clone().addScaledVector(t.dir, regionOf(a.joint) === "cervical" ? 55 : 90);
      const mat = new LineMaterial({ color: 0xffa940, linewidth: 4, depthTest: false, transparent: true });
      // 進入路は断面より上を通ることがあるので、断面で切らない
      mat.clipping = false;
      this.lineMaterials.push(mat);
      const geom = new LineGeometry();
      geom.setPositions([tail.x, tail.y, tail.z, tip.x, tip.y, tip.z]);
      const line = new Line2(geom, mat);
      line.renderOrder = 12;
      const cone = new THREE.Mesh(new THREE.ConeGeometry(4, 12, 16), markMaterial(0xffa940));
      cone.renderOrder = 12;
      cone.position.copy(tip);
      cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), t.dir.clone().negate());
      const g = new THREE.Group();
      g.name = `arrow-${a.approach}`;
      g.add(line, cone);
      if (i === 0) {
        const el = document.createElement("div");
        el.className = "bone-atlas-label bone-atlas-label--approach";
        el.textContent = a.label ?? APPROACH_NAME[this.locale][a.approach];
        Object.assign(el.style, { font: "600 13px/1.3 system-ui, sans-serif", color: "#111", background: "#ffa940", padding: "2px 6px", borderRadius: "4px", whiteSpace: "nowrap" });
        const lbl = new CSS2DObject(el);
        lbl.position.copy(tail);
        this.labels.push(lbl);
        g.add(lbl);
      }
      t.ds.seg.add(g);
      this.attached.push(g);
    }
  }

  /** 断面で切り口に面を張るもの (ケージ・人工椎間板・骨どうしをつなぐ帯)。 */
  get sectionMeshes(): THREE.Mesh[] {
    const out: THREE.Mesh[] = [];
    for (const { mesh } of this.struts) {
      mesh.updateWorldMatrix(true, false); // 帯は毎回合わせ直すので、切る前に今の位置にする
      out.push(mesh);
    }
    for (const o of this.attached) {
      if (o.name.startsWith("arrow-") || o.name.startsWith("tube-")) continue;
      o.traverseVisible((m) => {
        const mesh = m as THREE.Mesh;
        if (mesh.isMesh && mesh.geometry.index && !mesh.name.startsWith("sleeve-")) out.push(mesh);
      });
    }
    return out;
  }

  update(ctx: SceneContext): void {
    this.updateRods(ctx);
    this.updateTethers(ctx);
    this.updateCements(ctx);
    for (const s of this.struts) s.update(ctx);
    for (const update of this.vessels) update(ctx);
  }

  dispose(): void {
    const dispose = (o: THREE.Object3D) =>
      o.traverse((x) => {
        if (x instanceof CSS2DObject) x.element.remove();
        if (!(x as THREE.Mesh).isMesh) return;
        const m = x as THREE.Mesh;
        m.geometry.dispose();
        // 材料はどれもこのインスタンスのもの (複製したものも含めてここで捨てる)
        (m.material as THREE.Material).dispose();
      });
    for (const o of this.attached) {
      dispose(o);
      o.removeFromParent();
    }
    dispose(this.group);
    this.group.removeFromParent();
    for (const m of Object.values(this.materials)) m.dispose();
    for (const m of this.lineMaterials) m.dispose();
  }
}

function mid(a: Vec3, b: Vec3): Vec3 {
  return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
}

