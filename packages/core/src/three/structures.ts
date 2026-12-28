import * as THREE from "three";
import { CSS2DObject } from "three/addons/renderers/CSS2DRenderer.js";
import type { Atlas } from "../atlas";
import type { CutPlane, CutTree, PieceLabel } from "../deform";
import { VERTEBRAE } from "../anatomy";
import type { Locale } from "../i18n";
import type { StructureId } from "../scene";
import { firstRibCut } from "../thoracicOutlet";
import type { Side, Vec3 } from "../types";
import { alongMuscle, insertionShift, INSERTIONS, type MovedMuscle } from "../trapeziusPalsy";
import { STERNUM_SHIFT, sternumCut, sternumPlates, type SternumSpec } from "../sternum";
import { type RibPlate, flailCut, type FlailSpec, PLATE, ribPlates, splitRibs, SUNKEN } from "../flail";
import { isScm, retracted, scmFollow, type TorticollisSpec } from "../torticollis";
import { clavicleAxis, type ClaviclePoint, pressedBehindClavicle } from "../mediastinum";
import { ALAR, CONDYLE_CHIP, mirrorAtDens } from "../upperCervical";
import { buildTube, MATERIALS, type SceneContext } from "./context";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { faceOutward } from "./outward";
import { cutSolid } from "./solid";

const COLOR = { muscle: 0xa8483f, artery: 0xd0332f, vein: 0x3f62b8, bone: 0xe9dfc9, airway: 0x9fc4c9 };
const LABEL_COLOR = { muscle: "#7d2f28", artery: "#a81f1c", vein: "#2b4893", bone: "#6b5a36", airway: "#3f6b72" };
/** 後頭骨の名前を付ける点 (後ろの左寄り。プレートとロッドを隠さない所) */
const OCCIPUT_LABEL: Vec3 = [40, 690, -66];
const PARALYSED = 0xcfa79c;
/** 線維になってかたく縮んだ筋 */
const FIBROTIC = 0xe0905a;
/** 動揺胸郭で、胸郭から離れて動く骨片 */
const FLAIL_COLOR = 0xf0a860;
/** ラベルを付ける高さの椎体 (point があればその点) と、短い名前 */
const LABEL: Record<StructureId, { at: string; en: string; ja: string; point?: Vec3 }> = {
  psoas_L: { at: "L3", en: "Psoas major", ja: "大腰筋" },
  psoas_R: { at: "L3", en: "Psoas major", ja: "大腰筋" },
  iliacus_L: { at: "L5", en: "Iliacus", ja: "腸骨筋", point: [112, 126, 24] },
  sartorius_L: { at: "L5", en: "Sartorius", ja: "縫工筋", point: [88, -85, 58] },
  arteries: { at: "L4", en: "Aorta", ja: "大動脈" },
  veins: { at: "L4", en: "Vena cava", ja: "下大静脈" },
  vertebral_artery_L: { at: "C5", en: "Vertebral artery", ja: "椎骨動脈" },
  vertebral_artery_R: { at: "C5", en: "Vertebral artery", ja: "椎骨動脈" },
  occiput: { at: "C1", en: "Occipital bone", ja: "後頭骨", point: OCCIPUT_LABEL },
  sternum: { at: "T3", en: "Sternum", ja: "胸骨", point: [-8, 480, 97] },
  first_ribs: { at: "T1", en: "First rib", ja: "第1肋骨", point: [46, 500, 57] },
  trachea: { at: "T1", en: "Trachea", ja: "気管", point: [0, 584, 12] },
  chest_arteries: { at: "T2", en: "Common carotid", ja: "総頸動脈", point: [18, 562, 14] },
  chest_veins: { at: "T2", en: "Brachiocephalic vein", ja: "腕頭静脈", point: [-24, 538, 34] },
  ribs: { at: "T7", en: "Ribs", ja: "肋骨", point: [-122, 340, -40] },
  serratus_L: { at: "T7", en: "Serratus anterior", ja: "前鋸筋", point: [139, 330, 0] },
  skull: { at: "C1", en: "Skull", ja: "頭蓋骨", point: [0, 790, 88] },
  sternocleidomastoid_L: { at: "C4", en: "Sternocleidomastoid", ja: "胸鎖乳突筋", point: [34, 585, 40] },
  sternocleidomastoid_R: { at: "C4", en: "Sternocleidomastoid", ja: "胸鎖乳突筋", point: [-36, 585, 40] },
  teres_minor_L: { at: "T4", en: "Teres minor", ja: "小円筋", point: [140, 461, -58] },
  teres_major_L: { at: "T4", en: "Teres major", ja: "大円筋", point: [134, 432, -46] },
  triceps_long_L: { at: "T4", en: "Triceps, long head", ja: "上腕三頭筋長頭", point: [168, 432, -52] },
  circumflex_artery_L: { at: "T4", en: "Posterior circumflex humeral artery", ja: "後上腕回旋動脈", point: [192, 479, -12] },
  levator_L: { at: "C4", en: "Levator scapulae", ja: "肩甲挙筋", point: [35, 590, -20] },
  rhomboid_minor_L: { at: "C7", en: "Rhomboid minor", ja: "小菱形筋", point: [10, 552, -62] },
  rhomboid_major_L: { at: "T4", en: "Rhomboid major", ja: "大菱形筋", point: [18, 455, -76] },
};

const SUBCLAVIAN = { en: "Subclavian artery", ja: "鎖骨下動脈", point: [84, 524, 22] as Vec3 };

/** 大後頭孔の減圧で後頭骨を切り取る範囲 (mm): 正中からの幅の半分、後縁から後ろへの長さ。3 cm × 3 cm (PMC6126299) */
export const CRANIECTOMY = { half: 15, length: 30 };

/** 後頭骨を、残る部分と切り取る部分に分ける。後縁 (opisthion) から骨の面に沿って後ろへ測る */
export function craniectomy(atlas: Atlas, geom: THREE.BufferGeometry): Map<string, THREE.BufferGeometry> {
  const o = atlas.landmark("opisthion").position;
  // 後縁からプレートを置く面へ向かう向き (正中の骨の面の傾き)
  const n: Vec3 = [0, 0.437, -0.9];
  const along = n[1] * o[1] + n[2] * o[2];
  const { half, length } = CRANIECTOMY;
  return cutSolid(
    geom.getAttribute("position").array,
    geom.getAttribute("normal").array,
    geom.index!.array,
    {
      plane: { n, k: along - 14 },
      below: "keep",
      above: {
        plane: { n, k: along + length },
        below: { plane: { n: [1, 0, 0], k: o[0] - half }, below: "keep", above: { plane: { n: [1, 0, 0], k: o[0] + half }, below: "removed", above: "keep" } },
        above: "keep",
      },
    },
    { origin: [0, 0, 0], left: [1, 0, 0], up: [0, 1, 0], ant: [0, 0, 1] },
  );
}

/** 後頭骨を、残る部分と、翼状靱帯に引かれてはがれる後頭顆の内側の骨片に分ける。骨片 (removed) はずらした位置で返す */
export function condyleAvulsion(geom: THREE.BufferGeometry, side: Side): Map<PieceLabel, THREE.BufferGeometry> {
  const c = CONDYLE_CHIP;
  const s = side === "L" ? 1 : -1;
  const mx = side === "L" ? 0 : -1.5;
  const front: CutTree = { plane: { n: [0, 0, 1] as Vec3, k: c.front }, below: "removed", above: "keep" };
  const back: CutTree = { plane: { n: [0, 0, 1] as Vec3, k: c.back }, below: "keep", above: front };
  const top: CutTree = { plane: { n: [0, 1, 0] as Vec3, k: c.y }, below: back, above: "keep" };
  // 右は x → −1.5 − x に映した面で切る
  const inner: CutTree = { plane: { n: [s, 0, 0] as Vec3, k: c.x - mx }, below: "keep", above: top };
  const parts = cutSolid(
    geom.getAttribute("position").array,
    geom.getAttribute("normal").array,
    geom.index!.array,
    { plane: { n: [s * c.n[0], c.n[1], c.n[2]], k: c.k - c.n[0] * mx }, below: "keep", above: inner },
    { origin: [0, 0, 0], left: [1, 0, 0], up: [0, 1, 0], ant: [0, 0, 1] },
  );
  parts.get("removed")?.translate(s * c.shift[0], c.shift[1], c.shift[2]);
  return parts;
}

/** 後頭顆のつぶれた範囲の上の面と前後・外側の限り、骨片どうしの境目、骨片のずれ (左。atlas 座標 mm。推定) */
const CONDYLE_CRUSH = { y: 676, back: -20, front: 4, lateral: 29, gap: 1.2, at: [17.5, 22], shift: [[-2, 0.6, 0], [0, 0.3, 0], [2, 0.8, 0]] as Vec3[] };
/** 頭蓋底から後頭顆の関節面へ抜ける骨折面と、その前後の限り、ずれ (左。推定) */
const CONDYLE_SPLIT = { n: [0.96, 0.28, 0] as Vec3, k: 206.6, back: -20, shift: [1.6, 0.3, 0] as Vec3 };

/** 後頭顆骨折の Anderson–Montesano 分類。1: 後頭顆の下がつぶれて割れる、2: 頭蓋底の骨折が後頭顆を縦に割る、3: 翼状靱帯に引かれた裂離 */
export function condyleFracture(geom: THREE.BufferGeometry, side: Side, type: 1 | 2 | 3): Map<PieceLabel, THREE.BufferGeometry> {
  if (type === 3) return condyleAvulsion(geom, side);
  // 右は x → −1.5 − x に映した面で切る
  const at = (n: Vec3, k: number): CutPlane => (side === "L" ? { n, k } : { n: [-n[0], n[1], n[2]], k: k + 1.5 * n[0] });
  const above = (n: Vec3, k: number, inside: CutTree): CutTree => ({ plane: at(n, k), below: "keep", above: inside });
  const cut = (tree: CutTree) => cutSolid(geom.getAttribute("position").array, geom.getAttribute("normal").array, geom.index!.array, tree, { origin: [0, 0, 0], left: [1, 0, 0], up: [0, 1, 0], ant: [0, 0, 1] });
  const move = (g: THREE.BufferGeometry, [x, y, z]: Vec3) => g.translate(side === "L" ? x : -x, y, z);
  if (type === 2) {
    const c = CONDYLE_SPLIT;
    const parts = cut(above(c.n, c.k, above([0, 0, 1], c.back, "removed")));
    if (parts.has("removed")) move(parts.get("removed")!, c.shift);
    return parts;
  }
  const c = CONDYLE_CRUSH;
  // 上の面の下に、つぶれて失われた薄い層 (upper) をはさんで、下を 3 つに分ける
  const pieces: CutTree = { plane: at([1, 0, 0], c.at[0]), below: "frag0", above: { plane: at([1, 0, 0], c.at[1]), below: "frag1", above: "frag2" } };
  const parts = cut(above([0, -1, 0], -c.y, above([0, 0, 1], c.back, above([0, 0, -1], -c.front, above([-1, 0, 0], -c.lateral, above([1, 0, 0], 2, { plane: at([0, -1, 0], -c.y + c.gap), below: "upper", above: pieces }))))));
  const moved = ([0, 1, 2] as const).flatMap((i) => (parts.has(`frag${i}`) ? [move(parts.get(`frag${i}`)!, c.shift[i])] : []));
  return new Map<PieceLabel, THREE.BufferGeometry>([["keep", parts.get("keep")!], ["removed", mergeGeometries(moved)]]);
}

/** 前鋸筋が付く、肩甲骨の内側の縁の点 */
const SERRATUS_INSERTION: Vec3 = [58, 480, -68];
/** 後ろへ外れた鎖骨の内側端に押される血管 */
const PRESSED: StructureId[] = ["chest_arteries", "chest_veins"];

/** 第1肋骨を、残る部分と切り取る部分に分ける */
export function ribResection(geom: THREE.BufferGeometry, side: Side): Map<string, THREE.BufferGeometry> {
  return cutSolid(geom.getAttribute("position").array, geom.getAttribute("normal").array, geom.index!.array, firstRibCut(side), { origin: [0, 0, 0], left: [1, 0, 0], up: [0, 1, 0], ant: [0, 0, 1] });
}

/** 動揺胸郭: 折れた肋骨の間の骨片 (removed) を、残りの胸郭と分ける */
export function flailSegment(geom: THREE.BufferGeometry): Map<string, THREE.BufferGeometry> {
  const [pos, nor, index] = [geom.getAttribute("position").array, geom.getAttribute("normal").array, geom.index!.array];
  const { ribs, rest } = splitRibs(pos, index);
  const parts = { keep: { p: [] as number[], n: [] as number[] }, removed: { p: [] as number[], n: [] as number[] } };
  for (const v of rest) for (const k of [0, 1, 2]) {
    parts.keep.p.push(pos[v * 3 + k]);
    parts.keep.n.push(nor[v * 3 + k]);
  }
  ribs.forEach((tris, i) => {
    for (const [label, g] of cutSolid(pos, nor, tris, flailCut(i), { origin: [0, 0, 0], left: [1, 0, 0], up: [0, 1, 0], ant: [0, 0, 1] })) {
      const to = parts[label as "keep" | "removed"];
      const [p, n] = [g.getAttribute("position").array, g.getAttribute("normal").array];
      for (let j = 0; j < p.length; j++) {
        to.p.push(p[j]);
        to.n.push(n[j]);
      }
    }
  });
  return new Map(Object.entries(parts).map(([k, { p, n }]) => [k, new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(p, 3)).setAttribute("normal", new THREE.Float32BufferAttribute(n, 3))]));
}

/** 胸骨体を、折れた所で上 (keep) と下 (removed) に分ける */
export function sternumParts(geom: THREE.BufferGeometry): Map<string, THREE.BufferGeometry> {
  return cutSolid(geom.getAttribute("position").array, geom.getAttribute("normal").array, geom.index!.array, sternumCut(), { origin: [0, 0, 0], left: [1, 0, 0], up: [0, 1, 0], ant: [0, 0, 1] });
}

/** 肋骨のプレートとスクリュー */
function ribPlateGroup(geom: THREE.BufferGeometry): THREE.Group {
  const pos = restOf(geom);
  return plateGroup("rib-plates", splitRibs(pos, geom.index!.array).ribs.flatMap((tris, i) => ribPlates(i, pos, tris)));
}

/** 面に沿う点の列から、プレートとスクリューの頭を作る */
function plateGroup(name: string, plates: RibPlate[]): THREE.Group {
  const g = new THREE.Group();
  g.name = name;
  const mat = MATERIALS.rod();
  for (const { path, screws } of plates) {
    const at = (x: (typeof path)[number], w: number, h: number) => x.p.map((v, k) => v + x.wide[k] * w + x.out[k] * h);
    const [w, lo, hi] = [PLATE.width / 2, 0.3, 0.3 + PLATE.thick];
    const verts = path.flatMap((x) => [at(x, -w, lo), at(x, w, lo), at(x, w, hi), at(x, -w, hi)]);
    const idx: number[] = [0, 1, 2, 0, 2, 3];
    const last = (path.length - 1) * 4;
    idx.push(last, last + 2, last + 1, last, last + 3, last + 2);
    for (let j = 0; j + 1 < path.length; j++) for (let k = 0; k < 4; k++) {
      const [a, b, c, d] = [j * 4 + k, j * 4 + ((k + 1) % 4), (j + 1) * 4 + k, (j + 1) * 4 + ((k + 1) % 4)];
      idx.push(a, c, b, b, c, d);
    }
    const plate = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(verts.flat(), 3)).setIndex(idx);
    faceOutward(plate);
    const flat = plate.toNonIndexed();
    flat.computeVertexNormals();
    plate.dispose();
    g.add(new THREE.Mesh(flat, mat));
    for (const s of screws) {
      const x = path[s];
      const screw = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 2.2, 1.6, 16), mat);
      screw.position.set(...(at(x, 0, hi + 0.7) as Vec3));
      screw.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...x.out));
      g.add(screw);
    }
  }
  return g;
}

type Opened = { craniectomy?: boolean; occiputShift?: Vec3; condyles?: { fractured?: Side; type?: 1 | 2 | 3 }; ribResection?: Side; paralysed?: StructureId[]; transferred?: MovedMuscle[]; torticollis?: TorticollisSpec; flail?: FlailSpec; sternum?: SternumSpec; showResected?: boolean };

interface Item {
  id: StructureId;
  rest: Float32Array;
  mesh: THREE.Mesh;
  label: CSS2DObject;
  labelAt: Vec3;
  /** 切り分ける前の後頭骨と、切り分けたもの (はじめて使うときに作る)。part は切り取る部分か骨片 */
  whole?: THREE.BufferGeometry;
  cuts?: Map<string, { keep: THREE.BufferGeometry; part: THREE.Mesh }>;
}

const restOf = (g: THREE.BufferGeometry): Float32Array => (g.userData.rest ??= new Float32Array(g.getAttribute("position").array));

/**
 * 点を椎体に結び付ける重み。上下の椎体中心の間で、高さに応じてなめらかに移る (姿勢が変わっても折れ目ができない)。
 * levels は上から順の椎体の高さ。範囲の外は端の椎体 (仙骨) と一緒に動く。
 */
export function levelWeights(levels: number[], y: number): [index: number, weight: number][] {
  if (y >= levels[0]) return [[0, 1]];
  for (let i = 1; i < levels.length; i++) {
    if (y < levels[i]) continue;
    const t = (levels[i - 1] - y) / (levels[i - 1] - levels[i]);
    const w = t * t * (3 - 2 * t);
    return [[i - 1, 1 - w], [i, w]];
  }
  return [[levels.length - 1, 1]];
}

/** 高さの代表点。C1 には椎体がないので外側塊の点を使う */
/** うしろから見る図だけで使い、名前の向きもそれに合わせてあるもの */
const POSTERIOR_ONLY = new Set<StructureId>(["circumflex_artery_L"]);

const centerOf = (bone: string) => (bone === "sacrum" ? "S1_sup_ant" : bone === "C1" ? "C1_lateral_mass_L" : `${bone}_body_center`);

/** 大腰筋・大血管・椎骨動脈。はじめて使うときに読み込み、姿勢に合わせて椎体と一緒に動かす。 */
export class Structures {
  readonly group = new THREE.Group();
  private readonly items = new Map<StructureId, Item>();
  private readonly loading = new Set<StructureId>();
  private shown: StructureId[] = [];
  private labelLevel?: string;
  private behind = false;
  private key = "";
  private opened: Opened = {};
  /** 翼状靱帯。名前は `L`・`R`・骨片と一緒にずれた `L-moved` など */
  private readonly alar = new Map<string, THREE.Mesh>();

  private plates: THREE.Group | null = null;
  private sternumPlates: THREE.Group | null = null;

  constructor(
    private readonly atlas: Atlas,
    private readonly parse: (id: string) => Promise<THREE.BufferGeometry | null>,
    private readonly onLoad: () => void,
  ) {
    this.group.name = "structures";
  }

  /** labelLevel: 名前を付ける高さの椎骨。省くと構造ごとの既定 */
  show(ids: StructureId[], locale: Locale, labelLevel?: string, opened: Opened = {}): void {
    this.shown = ids;
    this.opened = opened;
    this.labelLevel = labelLevel;
    // 左右の両方を出すときは、ラベルは左だけ
    const labelled = (id: StructureId) =>
      // 胸郭の全体を出すときは、骨の名前は見れば分かるので付けない
      // 頭蓋骨は見れば分かるので付けない
      id !== "skull" &&
      !(ids.includes("skull") && id === "occiput") &&
      // 斜頸では、縮んだ側の筋にだけ付ける
      !(opened.torticollis && isScm(id) && !id.endsWith(opened.torticollis.side)) &&
      !(ids.includes("ribs") && this.atlas.structure(id)?.kind === "bone") && !(id.endsWith("_R") && !(opened.torticollis?.side === "R" && isScm(id)) && ids.includes(id.replace(/_R$/, "_L") as StructureId));
    for (const it of this.items.values()) {
      it.mesh.visible = ids.includes(it.id);
      if (this.atlas.structure(it.id)!.kind === "muscle") {
        const weak = !!opened.paralysed?.includes(it.id);
        const mat = it.mesh.material as THREE.MeshStandardMaterial;
        const tight = isScm(it.id) && !!opened.torticollis && it.id.endsWith(opened.torticollis.side);
        mat.color.setHex(tight ? FIBROTIC : weak ? PARALYSED : COLOR.muscle);
        mat.opacity = tight ? 1 : weak ? 0.5 : 0.72;
      }
      it.label.visible = it.mesh.visible && labelled(it.id);
      // 静脈を出さない胸郭出口の図では、総頸動脈は背骨に隠れるので、見えている鎖骨下動脈の名前にする
      const outlet = it.id === "chest_arteries" && !ids.includes("chest_veins");
      it.label.element.textContent = (outlet ? SUBCLAVIAN : LABEL[it.id])[locale];
      const labelAt = outlet ? SUBCLAVIAN.point : LABEL[it.id].point ?? this.frontPoint(it.rest, labelLevel ?? LABEL[it.id].at);
      if (labelAt.some((x, i) => x !== it.labelAt[i])) {
        it.labelAt = labelAt;
        this.key = "";
      }
    }
    this.open();
    this.showAlar();
    for (const id of ids) {
      if (this.items.has(id) || this.loading.has(id) || !this.atlas.structure(id)) continue;
      this.loading.add(id);
      void this.parse(id)
        .then((geom) => {
          if (!geom) return;
          this.add(id, geom);
          this.show(this.shown, locale, this.labelLevel, this.opened);
          this.onLoad();
        })
        .catch((e) => console.error(e))
        .finally(() => this.loading.delete(id));
    }
  }

  /** 切除や骨折のある構造を、切り分けた形に替える */
  private open(): void {
    const { craniectomy: open, condyles, ribResection: rib } = this.opened;
    this.openItem("occiput", open ? "craniectomy" : condyles?.fractured ? `condyle_${condyles.fractured}${condyles.type ?? 3}` : "", !!open, (g) => (open ? craniectomy(this.atlas, g) : condyleFracture(g, condyles!.fractured!, condyles!.type ?? 3)));
    this.shiftOcciput(this.opened.occiputShift ?? [0, 0, 0]);
    const { flail } = this.opened;
    this.openItem("ribs", flail ? "flail" : "", false, flailSegment, FLAIL_COLOR);
    this.sinkFlail(flail?.stage === "sunken" ? 1 : 0);
    const thorax = this.items.get("ribs");
    const plated = flail?.stage === "plated" && !!thorax?.mesh.visible;
    if (plated && !this.plates) this.group.add((this.plates = ribPlateGroup(thorax!.whole!)));
    if (this.plates) this.plates.visible = plated;
    const { sternum } = this.opened;
    this.openItem("sternum", sternum ? "broken" : "", false, sternumParts, FLAIL_COLOR);
    this.slideSternum(sternum?.stage === "displaced" ? 1 : 0);
    const held = sternum?.stage === "plated" && !!this.items.get("sternum")?.mesh.visible;
    if (held && !this.sternumPlates) this.group.add((this.sternumPlates = plateGroup("sternal-plates", sternumPlates())));
    if (this.sternumPlates) this.sternumPlates.visible = held;
    this.openItem("first_ribs", rib ? `resection_${rib}` : "", true, (g) => ribResection(g, rib!));
  }

  /** 後頭骨を環椎からずらす (mm) */
  shiftOcciput(by: Vec3): void {
    this.items.get("occiput")?.mesh.position.set(...by);
  }

  /** 胸骨の下の骨片を後ろへずらす。k: 0 = 元の位置 */
  slideSternum(k: number): void {
    this.items.get("sternum")?.cuts?.get("broken")?.part.position.set(...(STERNUM_SHIFT.map((x) => x * k) as Vec3));
  }

  /** 動揺胸郭の骨片を内側へ動かす。k: 0 = 元の位置、1 = 息を吸ったとき */
  sinkFlail(k: number): void {
    this.items.get("ribs")?.cuts?.get("flail")?.part.position.set(...(SUNKEN.map((x) => x * k) as Vec3));
  }

  /** key: 切り方の名前 (空なら切らない)。resected: 分けた部分が切除されるか (骨片として残るか) */
  private openItem(id: StructureId, key: string, resected: boolean, cut: (g: THREE.BufferGeometry) => Map<string, THREE.BufferGeometry>, color?: number): void {
    const it = this.items.get(id);
    if (!it) return;
    if (key && !it.cuts?.has(key)) {
      const whole = (it.whole ??= it.mesh.geometry);
      // 姿勢で動かす前の位置で切る
      const src = new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(restOf(whole), 3)).setIndex(whole.index);
      src.computeVertexNormals();
      const parts = cut(src);
      const [keep, part] = [parts.get("keep"), parts.get("removed")];
      if (!keep || !part) return;
      for (const g of [keep, part]) {
        restOf(g);
        g.userData.normal = new Float32Array(g.getAttribute("normal").array);
      }
      const mesh = new THREE.Mesh(part, resected ? MATERIALS.resected() : color ? new THREE.MeshStandardMaterial({ color, roughness: 0.65, side: THREE.DoubleSide }) : it.mesh.material);
      mesh.name = resected ? `${id}-removed` : `${id}-fragment`;
      if (!resected) mesh.userData.bony = true;
      mesh.frustumCulled = false;
      this.group.add(mesh);
      (it.cuts ??= new Map()).set(key, { keep, part: mesh });
    }
    if (!it.cuts) return;
    const geom = it.cuts.get(key)?.keep ?? it.whole!;
    if (it.mesh.geometry !== geom) {
      it.mesh.geometry = geom;
      it.rest = restOf(geom);
      this.key = "";
    }
    for (const [k, c] of it.cuts) c.part.visible = k === key && it.mesh.visible && (!resected || this.opened.showResected !== false);
  }

  /** 翼状靱帯。骨折した側は、骨片に付いたまま一緒にずれる */
  private showAlar(): void {
    const { condyles } = this.opened;
    const want = condyles ? (["L", "R"] as Side[]).map((s) => (condyles.fractured === s && (condyles.type ?? 3) === 3 ? `${s}-moved` : s)) : [];
    for (const key of want) {
      if (this.alar.has(key)) continue;
      const end = key.endsWith("-moved") ? (ALAR.to.map((x, i) => x + CONDYLE_CHIP.shift[i]) as Vec3) : ALAR.to;
      const pts = [ALAR.from, end].map((x) => new THREE.Vector3(...(key[0] === "L" ? x : mirrorAtDens(x))));
      const geom = buildTube([pts[0], pts[0].clone().lerp(pts[1], 0.5), pts[1]], [ALAR.radius, ALAR.radius * 0.85, ALAR.radius]);
      restOf(geom);
      const mesh = new THREE.Mesh(geom, MATERIALS.ligament());
      mesh.name = `alar-${key}`;
      mesh.frustumCulled = false;
      this.group.add(mesh);
      this.alar.set(key, mesh);
      this.key = "";
    }
    for (const [k, m] of this.alar) {
      const visible = want.includes(k);
      if (visible && !m.visible) this.key = "";
      m.visible = visible;
    }
  }

  /** モデルを読み込んでいる間は true */
  get busy(): boolean {
    return this.loading.size > 0;
  }

  get labels(): CSS2DObject[] {
    return [...this.items.values()].filter((i) => i.label.visible).map((i) => i.label);
  }

  private add(id: StructureId, geom: THREE.BufferGeometry): void {
    const { kind } = this.atlas.structure(id)!;
    const muscle = kind === "muscle";
    const mat = new THREE.MeshStandardMaterial({ color: COLOR[kind], roughness: muscle ? 0.8 : kind === "bone" ? 0.65 : 0.45, side: THREE.DoubleSide, transparent: muscle, opacity: muscle ? 0.72 : 1 });
    const rest = restOf(geom);
    const mesh = new THREE.Mesh(geom, mat);
    mesh.name = id;
    if (kind === "bone") mesh.userData.bony = true;
    mesh.frustumCulled = false;
    const el = document.createElement("div");
    el.className = "bone-atlas-label bone-atlas-label--structure";
    Object.assign(el.style, { font: "600 12px/1.3 system-ui, sans-serif", color: "#fff", background: LABEL_COLOR[kind], padding: "1px 5px", borderRadius: "3px", whiteSpace: "nowrap" });
    const label = new CSS2DObject(el);
    // 左右に並ぶ大動脈と下大静脈のラベルが重ならないよう、それぞれ外側へ出す
    label.center.set(id === "vertebral_artery_L" ? -0.3 : id === "vertebral_artery_R" ? 1.3 : kind === "vein" || id === "circumflex_artery_L" ? 1.1 : kind === "artery" ? -0.1 : 0.5, 0.5);
    if (this.behind && !POSTERIOR_ONLY.has(id)) label.center.x = 1 - label.center.x;
    const labelAt = LABEL[id].point ?? this.frontPoint(rest, LABEL[id].at);
    this.group.add(mesh, label);
    this.items.set(id, { id, rest, mesh, label, labelAt });
    this.key = "";
  }

  /** 患者の左右を画面の左右とそろえて名前を外側へ出しているので、うしろから見るときは出す向きを逆にする */
  faceCamera(camera: THREE.Camera): void {
    const behind = camera.matrixWorld.elements[0] < 0;
    if (behind === this.behind) return;
    this.behind = behind;
    for (const { id, label } of this.items.values()) if (!POSTERIOR_ONLY.has(id)) label.center.x = 1 - label.center.x;
  }

  /** ラベルを付ける点: その椎骨の高さでいちばん前にある点。C1 では動脈が正中へ回り込むので、いちばん外側の点 */
  private frontPoint(rest: Float32Array, level: string): Vec3 {
    const y = this.atlas.point(centerOf(level))[1];
    if (level === "C1") {
      let out: Vec3 = [0, y, 0];
      for (let i = 0; i < rest.length; i += 3) if (Math.abs(rest[i + 1] - y) < 6 && Math.abs(rest[i]) > Math.abs(out[0])) out = [rest[i], rest[i + 1], rest[i + 2]];
      return out;
    }
    let at: Vec3 = [0, y, -Infinity];
    for (let i = 0; i < rest.length; i += 3) if (Math.abs(rest[i + 1] - y) < 12 && rest[i + 2] > at[2]) at = [rest[i], rest[i + 1], rest[i + 2]];
    return at;
  }

  /** 断面に面を張る対象。椎骨動脈と後頭骨だけ (大きな血管は管のまま切り口を見せる) */
  get sectionMeshes(): THREE.Mesh[] {
    return [...this.items.values()].filter((i) => i.mesh.visible && (i.id.startsWith("vertebral_artery") || i.id === "occiput" || i.id === "sternum" || i.id === "first_ribs")).flatMap((i) => [i.mesh, ...[...(i.cuts?.values() ?? [])].map((c) => c.part).filter((m) => m.visible && m.userData.bony)]);
  }

  update(ctx: SceneContext): void {
    const items = [...this.items.values()].filter((i) => i.mesh.visible);
    if (!items.length) return;
    const bones = [...VERTEBRAE.slice(VERTEBRAE.indexOf("C1")), "sacrum"];
    const centers = bones.map((b) => this.atlas.point(centerOf(b)));
    const inv = new THREE.Matrix4().copy(ctx.root.matrixWorld).invert();
    const mats = bones.map((b, i) => {
      const seg = ctx.segmentFor(b, centers[i]);
      seg.updateWorldMatrix(true, false);
      return new THREE.Matrix4().multiplyMatrices(inv, seg.matrixWorld);
    });
    const press = items.some((i) => PRESSED.includes(i.id)) ? this.clavicles(ctx, inv) : [];
    // 前鋸筋は、肋骨に付く前の側は動かさず、肩甲骨に付くうしろの側だけ肩甲骨と一緒に動かす
    const scapula = items.some((i) => i.id === "serratus_L" || i.id in INSERTIONS) ? ctx.segmentFor("scapula_L", SERRATUS_INSERTION) : null;
    scapula?.updateWorldMatrix(true, false);
    const drag = scapula && new THREE.Matrix4().multiplyMatrices(inv, scapula.matrixWorld);
    const torticollis = this.opened.torticollis;
    const key = (torticollis ? torticollis.side + torticollis.stage : "") + (this.opened.transferred ?? []).join() + (drag?.elements.map((x) => x.toFixed(3)).join() ?? "") + press.flat(2).map((c) => c.p.map((x) => x.toFixed(2)).join()).join("|") + items.map((i) => i.id).join() + mats.map((m) => m.elements.map((x) => x.toFixed(3)).join()).join("|");
    if (key === this.key) return;
    this.key = key;
    const ys = centers.map((c) => c[1]);
    const p = new THREE.Vector3();
    const place = (x: number, y: number, z: number, out: THREE.Vector3) => {
      out.set(0, 0, 0);
      for (const [i, w] of levelWeights(ys, y)) out.addScaledVector(p.set(x, y, z).applyMatrix4(mats[i]), w);
      return out;
    };
    const q = new THREE.Vector3();
    const s = new THREE.Vector3();
    const chest = bones.indexOf("T1");
    const move = (geom: THREE.BufferGeometry, id?: StructureId) => {
      const cut = !!id && isScm(id) && torticollis?.stage === "released" && id.endsWith(torticollis.side);
      const pressed = !!id && PRESSED.includes(id);
      const rest = restOf(geom);
      const attr = geom.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < rest.length; i += 3) {
        if (id === "skull") {
          // 下顎は中位の頸椎の高さにあるが、頭と一緒に動く
          attr.setXYZ(i / 3, ...(q.set(rest[i], rest[i + 1], rest[i + 2]).applyMatrix4(mats[0]).toArray() as Vec3));
          continue;
        }
        if (id && isScm(id)) {
          const at: Vec3 = [rest[i], rest[i + 1], rest[i + 2]];
          const from = cut ? retracted(at, torticollis!.side) : at;
          q.set(...from).applyMatrix4(mats[chest]).lerp(s.set(...from).applyMatrix4(mats[0]), scmFollow(from[1]));
          attr.setXYZ(i / 3, q.x, q.y, q.z);
          continue;
        }
        place(rest[i], rest[i + 1], rest[i + 2], q);
        if (pressed) for (const c of press) q.set(...pressedBehindClavicle([q.x, q.y, q.z], c));
        if (drag && id === "serratus_L") {
          const t = Math.min(1, Math.max(0, (-5 - rest[i + 2]) / 60));
          q.lerp(s.set(rest[i], rest[i + 1], rest[i + 2]).applyMatrix4(drag), t * t * (3 - 2 * t));
        }
        if (drag && id && id in INSERTIONS) {
          const rests: Vec3 = [rest[i], rest[i + 1], rest[i + 2]];
          const { t, v } = alongMuscle(id as MovedMuscle, rests);
          const d = this.opened.transferred?.includes(id as MovedMuscle) ? insertionShift(id as MovedMuscle, v) : [0, 0, 0];
          q.lerp(s.set(rests[0] + d[0], rests[1] + d[1], rests[2] + d[2]).applyMatrix4(drag), t);
        }
        attr.setXYZ(i / 3, q.x, q.y, q.z);
      }
      attr.needsUpdate = true;
      const normal = geom.userData.normal as Float32Array | undefined;
      if (!normal) return geom.computeVertexNormals();
      // 切り分けた後頭骨は頂点を共有しないので、もとの法線を環椎と一緒に回す
      const out = geom.getAttribute("normal") as THREE.BufferAttribute;
      for (let i = 0; i < normal.length; i += 3) {
        q.set(normal[i], normal[i + 1], normal[i + 2]).transformDirection(mats[0]);
        out.setXYZ(i / 3, q.x, q.y, q.z);
      }
      out.needsUpdate = true;
    };
    for (const it of items) {
      move(it.mesh.geometry, it.id);
      for (const c of it.cuts?.values() ?? []) if (c.part.visible) move(c.part.geometry);
      place(...it.labelAt, it.label.position);
    }
    for (const m of this.alar.values()) if (m.visible) move(m.geometry);
  }

  /** 左右の鎖骨の芯のいまの位置と、初期の位置から後ろへ動いた量 */
  private clavicles(ctx: SceneContext, inv: THREE.Matrix4): ClaviclePoint[][] {
    return (["L", "R"] as Side[]).map((s) =>
      clavicleAxis(this.atlas, s).map((rest) => {
        const seg = ctx.segmentFor(`clavicle_${s}`, rest);
        seg.updateWorldMatrix(true, false);
        const p = new THREE.Vector3(...rest).applyMatrix4(seg.matrixWorld).applyMatrix4(inv).toArray() as Vec3;
        return { p, back: rest[2] - p[2] };
      }),
    );
  }

  dispose(): void {
    this.group.removeFromParent();
    for (const it of this.items.values()) {
      for (const g of [it.whole ?? it.mesh.geometry, ...[...(it.cuts?.values() ?? [])].flatMap((c) => [c.keep, c.part.geometry])]) g.dispose();
      for (const c of it.cuts?.values() ?? []) (c.part.material as THREE.Material).dispose();
      (it.mesh.material as THREE.Material).dispose();
      it.label.element.remove();
    }
    this.items.clear();
    for (const m of this.alar.values()) {
      m.geometry.dispose();
      (m.material as THREE.Material).dispose();
    }
    this.alar.clear();
    for (const plates of [this.plates, this.sternumPlates]) plates?.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      o.geometry.dispose();
      o.material.dispose();
    });
    this.plates = this.sternumPlates = null;
  }
}
