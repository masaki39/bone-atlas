import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { CSS2DObject } from "three/addons/renderers/CSS2DRenderer.js";
import { below, discInfo, endplateKey, fromLocal, regionOf, toLocal, VERTEBRAE, vertebraRange } from "../anatomy";
import type { Locale } from "../i18n";
import type { PfirrmannGrade, SoftTissueSpec } from "../scene";
import { blendSoft, discState, spanAt, type DiscState, type SoftBlend } from "../softBlend";
import type { Vec3 } from "../types";
import { FLAVUM_COVER, flavumColumns, flavumEdge, flavumHalf, flavumLateralProfile, lastExit } from "../flavum";
import { EPIDURAL_HALF_WIDTH, epiduralMass, OPLL_HALF_WIDTH, opllMasses, opllSection, opllTaper } from "../opll";
import { anchorDir, anchorWorld, buildTube, MATERIALS, type Anchor, type SceneContext } from "./context";
import { blendHips, type HipShape } from "../hip";
import { HipJoints } from "./hip";
import { HERNIA_BASE, NerveRoots, type HerniaBody } from "./roots";

const RING = 28;

/**
 * 硬膜管の半径 (mm)。level は椎骨 ID か "top" (延髄側) / "bottom" (仙骨側)、squeeze は圧迫後に残る径の割合。
 * 頸椎・胸椎・腰椎とも脊柱管の壁から 0.5 mm 以上離して、正常では脊柱管が開いて見えるようにする
 * (頸椎は C4/5 の椎弓上縁が中心線から 4.8 mm、胸椎は T3/4 で 6.3 mm しかない)。
 */
export function duraRadius(level: string, squeeze = 1): number {
  const region = regionOf(level === "top" ? "C1" : level === "bottom" ? "sacrum" : level);
  const base = region === "lumbar" || region === "thoracic" || level === "bottom" ? 5.5 : 4.2;
  return base * Math.max(0.45, squeeze);
}

/**
 * 脊髄の半径 (mm、圧迫前)。頸髄 (頸膨大) は前後径 7 mm ほどで、硬膜管 (4.2 mm) の中に収まる。
 * 胸髄はそれより細く (前後径 6.5 mm ほど)、T11–T12 の腰膨大でまた太くなり、L1 で脊髄円錐として終わる。
 */
export function cordRadius(level: string): number {
  if (level === "top" || level.startsWith("C")) return 3.6;
  if (level === "T11" || level === "T12") return 3.6;
  return 3.3;
}
/**
 * 断面の左右の半径 (mm、圧迫前)。脊髄・硬膜管は左右に長い楕円で、圧迫は前後径だけを減らす (扁平化)。
 * 頸髄は横径 11–12 mm・前後径 7 mm ほど、胸髄は横径 8 mm・前後径 6.5 mm ほど。
 * 硬膜管の横は脊柱管の外側の壁から 0.5 mm 以上離す (頸椎で 7.5 mm、胸椎で 6.3 mm の余裕)。
 */
export function cordWidth(level: string): number {
  if (level === "top" || level.startsWith("C")) return cordRadius(level) * 1.6;
  return cordRadius(level) * 1.25;
}
export function duraWidth(level: string): number {
  const region = regionOf(level === "top" ? "C1" : level === "bottom" ? "sacrum" : level);
  return duraRadius(level) * (region === "cervical" ? 1.5 : 1);
}

/** 硬膜の内の腫瘍 (size 1) の、横への位置と半径 (左右・上下・前後)、脊髄を押す距離、脊髄が細くなる割合、硬膜管がふくらむ割合。すべて推定 */
const INTRADURAL = { at: 3.1, half: [3.4, 9.5, 4.4] as Vec3, push: 3, thin: 0.3, swell: 0.33 };

/** 仙骨の腫瘍を書く座標系 (体の軸。長さは使わないので 0) */
const SACRAL_FRAME = { origin: [0, 0, 0] as Vec3, left: [1, 0, 0] as Vec3, up: [0, 1, 0] as Vec3, ant: [0, 0, 1] as Vec3, uSup: 0, uInf: 0, aAnt: 0, aPost: 0, halfWidth: 0, depth: 0, laminaHalf: 0 };
/** 棘突起の間の袋: 棘突起の先のランドマークからの位置 (上・前) と、半径 (左右・上下・前後)。推定 */
const INTERSPINOUS = { at: [-6, 6], half: [7, 3.5, 9] };
/** S4 から尾骨にかけての腫瘍。骨から前の骨盤の中へ張り出す (位置と大きさは推定) */
const SACRAL_TUMOR = { center: [-1, -3, -57] as Vec3, half: [23, 20, 22] as Vec3 };

/** 脊髄の中心の傷の半径 (左右・上下・前後、mm)。推定 */
const CONTUSION: Vec3 = [2.8, 6.5, 1.2];

/** 空洞のある高さで脊髄がふくらむ割合 (width 1 のとき)。推定 */
const SYRINX_SWELL = 0.14;
/** 小脳扁桃の左右それぞれの半径 (左右・長さ・前後)、正中からの距離、先端の前後の位置 (atlas の Z)、上へ行くほど後ろへ傾く量。推定 */
const TONSIL = { half: [6, 15, 5.4] as Vec3, at: 3.4, z: -28, lean: 0.24 };
/** 小脳扁桃のある所の硬膜管の、前後の半径・左右の半径・後ろへずらす距離 (大後頭孔、環椎)。plasty: 継ぎ当てで広がったとき。推定 */
const CISTERN = { tight: { top: [12.5, 14, 6.5], C1: [8, 10.5, 2.5] }, plasty: { top: [14.5, 14.5, 8.5], C1: [10.5, 11.5, 5] } };

/** ヘルニアの位置と大きさ。椎骨の座標系の向きで扁平な楕円体にする (下位椎のローカル座標)。 */
export function herniaBody(ctx: Pick<SceneContext, "atlas" | "frame" | "local">, h: NonNullable<SoftTissueSpec["hernias"]>[number]): HerniaBody | null {
  const info = discInfo(ctx.atlas, h.joint);
  const lower = below(h.joint);
  const f = lower ? ctx.frame(lower) : null;
  if (!info || !lower || !f) return null;
  const post = toLocal(f, ctx.local(`${endplateKey(lower)}_sup_post`));
  const size = h.size ?? 8;
  const s = h.side === "R" ? -1 : 1;
  const outer = h.location === "foraminal" || h.location === "extraforaminal";
  // 頸椎では根が硬膜管のすぐ横から出るので、傍正中の突出も外側 (鉤状突起の内側) に置く (推定)
  const cervical = regionOf(h.joint) === "cervical";
  const paracentral = cervical ? 0.55 : 0.32;
  const lOff = { central: 0, paracentral, foraminal: 0.78, extraforaminal: 1.08 }[h.location] * f.halfWidth * s;
  const u = post[1] + info.posteriorHeight / 2 + (h.migration ?? 0);
  const a = post[2] - size * 0.25 + (outer && !cervical ? 3 : 0);
  const mul = (v: Vec3, k: number): Vec3 => [v[0] * k, v[1] * k, v[2] * k];
  return {
    bone: lower,
    // 正中は左右どちらの根にも当たりうる
    side: h.location === "central" ? undefined : h.side ?? "L",
    center: fromLocal(f, [lOff, u, a]),
    axes: [mul(f.left, size * 0.6), mul(f.up, size * 0.55), mul(f.ant, size * 0.4)],
    push: outer ? "radial" : "back",
  };
}

/** 黄色靱帯の、上下の椎弓のあいだの制御点の数 */
const FLAVUM_SPAN = 6;
/** 黄色靱帯の面の分割数 (左右・上下) */
const FLAVUM_COLS = 32;
const FLAVUM_ROWS = 24;
/** 変形前のランドマーク (骨の変形には anchorWorld が毎回合わせる) */
const restPoint = (ctx: SceneContext, id: string): Vec3 => ctx.atlas.landmark(id).position;

/** 終板の縁に並ぶ点の中央。 */
function ringCenter(ring: Anchor[]): Anchor {
  const sum = ring.reduce<Vec3>((s, { p }) => [s[0] + p[0], s[1] + p[1], s[2] + p[2]], [0, 0, 0]);
  return { ...ring[0], p: [sum[0] / ring.length, sum[1] / ring.length, sum[2] / ring.length] };
}

/** 点の列を両端を残してならす。 */
function relax(pts: THREE.Vector3[], passes: number): THREE.Vector3[] {
  let q = pts;
  for (let k = 0; k < passes; k++) {
    q = q.map((p, i) => (i === 0 || i === q.length - 1 ? p : p.clone().multiplyScalar(0.5).addScaledVector(q[i - 1], 0.25).addScaledVector(q[i + 1], 0.25)));
  }
  return q;
}
/** 骨化巣 (OPLL) の面の分割数 (上下・左右) */
const OPLL_ROWS = 48;
const OPLL_COLS = 14;
/** 稜線をならす幅 (mm) */
const OPLL_SMOOTH = 7;

/** DISH: 椎体の上縁からの位置 (割合) と厚み (mm)。椎間で厚く椎体中央で薄い波形。厚み・幅は推定 */
const DISH_LEVELS: [number, number][] = [[0.04, 5], [0.27, 3.8], [0.5, 3], [0.73, 3.8], [0.96, 5]];
/** DISH: 椎体の軸から見た広がり (度、患者の右が負)。大動脈のある左側は避ける */
const DISH_ARC: [number, number] = [-88, 22];
const DISH_COLS = 20;
/** 行のあいだの分割数 */
const DISH_SUB = 4;

/** 椎間板の膨らみ (mm) */
/** 血管腫の縦の骨梁の半径と間隔 (mm。推定) */
const TRABECULA = 0.9;
const TRABECULA_GAP = 5;
/** 楕円体 (半径 r) の中に縦の骨梁を並べる: [左右, 前後, 半分の長さ] */
export function trabeculae(r: Vec3): Vec3[] {
  const out: Vec3[] = [];
  const [nx, nz] = [r[0], r[2]].map((x) => Math.floor(x / TRABECULA_GAP));
  for (let i = -nx; i <= nx; i++)
    for (let j = -nz; j <= nz; j++) {
      const [x, z] = [i * TRABECULA_GAP, j * TRABECULA_GAP];
      const d = (x / r[0]) ** 2 + (z / r[2]) ** 2;
      if (d <= 1.02) out.push([x, z, r[1] * (0.35 + 0.72 * Math.sqrt(Math.max(0, 1 - d)))]);
    }
  return out;
}
const DISC_BULGE: Record<DiscState, number> = { normal: 1.1, degenerated: 2.2, ankylosed: 0.4 };

/**
 * T2 強調像の信号を写した椎間板の濃淡 [線維輪, 境目, 髄核, 髄核の中の帯] と膨らみ (mm)。
 * 1: 髄核が一様に明るい、2: 帯が入る、3: 灰色で境がぼやける、4: 暗く境がない、5: 黒い。濃さは推定
 */
const DISC_SIGNAL: Record<PfirrmannGrade, { tones: [number, number, number, number]; bulge: number }> = {
  1: { tones: [0x4a4f59, 0x4a4f59, 0xf4f6f8, 0xf4f6f8], bulge: 1.1 },
  2: { tones: [0x4a4f59, 0x6b717b, 0xdfe3e7, 0x868d96], bulge: 1.3 },
  3: { tones: [0x4a4f59, 0x6f757e, 0x8f959d, 0x7d838b], bulge: 1.8 },
  4: { tones: [0x454a53, 0x484d56, 0x4f545d, 0x484d56], bulge: 2.4 },
  5: { tones: [0x26292f, 0x26292f, 0x26292f, 0x26292f], bulge: 3 },
};
/** 椎間板の中の部分: 半径と高さ (椎間板に対する割合)。推定 */
const DISC_CORE = [
  { radius: 0.74, height: 0.94 },
  { radius: 0.64, height: 0.76 },
  { radius: 0.56, height: 0.14 },
];
/** 終板の中央のへこみに合わせて、椎間板の上下の面を張り出す量 (mm。推定) */
const ENDPLATE_DOME = [4, 1.5];
/** 中の部分を高さ方向に分ける段 (−1〜1) */
const CORE_ROWS = [-1, -0.92, -0.7, -0.35, 0, 0.35, 0.7, 0.92, 1];

/** 次の状態で色と膨らみが変わる椎間板 */
interface DiscChange {
  material: THREE.MeshStandardMaterial;
  a: THREE.MeshStandardMaterial;
  b: THREE.MeshStandardMaterial;
  bulge: [number, number];
}

/**
 * 椎間板・脊髄・ヘルニア・靱帯骨化などをまとめて作り、毎フレーム骨に合わせる。
 * next を渡すと、next で現れるものも作っておき、setBlend(k) で少しずつ大きくする。
 */
export class SoftTissue {
  readonly group = new THREE.Group();
  private readonly discs: { geom: THREE.BufferGeometry; top: Anchor[]; bottom: Anchor[]; bulge: number; change?: DiscChange; core?: { geom: THREE.BufferGeometry; radius: number; height: number }[] }[] = [];
  private cord: { anchors: { a: Anchor; b: Anchor; level: string }[]; dura?: THREE.Mesh; cord?: THREE.Mesh; syrinx?: THREE.Mesh; filum?: THREE.Mesh[]; patch?: THREE.Mesh; key: string } | null = null;
  private readonly spec: SoftTissueSpec;
  private readonly materials: THREE.Material[] = [];

  private readonly roots: NerveRoots | null = null;

  private readonly hips: HipJoints | null = null;
  private readonly hipsAt: (k: number) => HipShape[];

  private readonly blend: SoftBlend | null;
  private k = 0;
  /** 大きさや濃さを変えるものの名前 (SoftBlend と同じ) → メッシュ */
  private readonly named = new Map<string, THREE.Mesh[]>();
  /** 行列で大きさを変えるもの。from は付け根 (メッシュの座標) */
  private readonly scaled: { name: string; mesh: THREE.Mesh; full: THREE.Matrix4; from: THREE.Vector3 }[] = [];
  private readonly herniaJoints: string[] = [];
  /** 椎間板の中の部分 (discSignal) のメッシュと、色の移り変わり */
  private readonly discCores: THREE.Mesh[] = [];
  private readonly signalTones: DiscChange[] = [];
  private readonly next?: SoftTissueSpec;
  private readonly tonsils: { mesh: THREE.Mesh; y: number }[] = [];

  constructor(ctx: SceneContext, from: SoftTissueSpec, boneMaterial: THREE.MeshStandardMaterial, locale: Locale = "en", next?: SoftTissueSpec) {
    this.next = next;
    this.blend = next ? blendSoft(from, next) : null;
    const spec = this.blend?.spec ?? from;
    this.spec = spec;
    this.group.name = "soft-tissue";
    if (spec.discs !== false) this.buildDiscs(ctx, boneMaterial);
    if (spec.cord !== false) this.buildCord(ctx);
    for (const h of spec.hernias ?? []) this.buildHernia(ctx, h);
    (spec.masses ?? []).forEach((m, i) => this.buildMass(ctx, m, `mass-${i}`));
    if (spec.tonsils) this.buildTonsils(ctx, spec.tonsils.descent);
    if (spec.opll) this.buildOpll(ctx, spec.opll);
    if (spec.epidural) this.buildEpidural(ctx, spec.epidural);
    for (const f of spec.flavum ?? []) this.buildFlavum(ctx, f, boneMaterial);
    if (spec.dish) this.buildDish(ctx, spec.dish);
    if (spec.roots?.length) {
      const bodies: HerniaBody[] = [];
      for (const h of spec.hernias ?? []) {
        const body = herniaBody(ctx, h);
        if (!body) continue;
        bodies.push(body);
        this.herniaJoints.push(h.joint);
      }
      this.roots = new NerveRoots(ctx, spec.roots, bodies, duraWidth, locale);
      this.group.add(this.roots.group);
    }
    this.hipsAt = (k) => blendHips(from, next, k);
    if (from.hips?.length || next?.hips?.length) {
      this.hips = new HipJoints(ctx, this.hipsAt(0));
      this.group.add(this.hips.group);
    }
    if (this.blend) this.setLeaving(this.blend.leaving);
    this.setBlend(0);
    this.update(ctx);
  }

  private leaving: { material: THREE.Material; opacity: number }[] = [];

  /** 名前が gone のもの (次の状態で無くなるもの) を、薄れさせる対象にする。 */
  private setLeaving(gone: Set<string>): void {
    for (const [name, meshes] of this.named) {
      if (!gone.has(name)) continue;
      for (const o of meshes) {
        const material = this.mat((o.material as THREE.Material).clone());
        material.transparent = true;
        o.material = material;
        this.leaving.push({ material, opacity: material.opacity });
      }
    }
  }

  /** 次の状態までの割合 k (0–1) の形にする。描くのは次の update */
  setBlend(k: number): void {
    const b = this.blend;
    if (!b) return;
    this.k = k;
    for (const l of this.leaving) l.material.opacity = l.opacity * (1 - k);
    for (const [name, span] of b.grow) {
      for (const o of this.named.get(name) ?? []) o.visible = spanAt(span, k) > 0.01;
    }
    for (const s of this.scaled) {
      const g = Math.max(1e-3, this.size(s.name));
      // from (付け根) を動かさずに大きくする
      s.mesh.matrix.copy(s.full).multiply(new THREE.Matrix4().makeScale(g, g, g).setPosition(s.from.clone().multiplyScalar(1 - g)));
    }
    if (b.descent) for (const t of this.tonsils) t.mesh.matrix.elements[13] = t.y - (spanAt(b.descent, k) - b.descent[0]);
    for (const d of this.discs) {
      if (!d.change) continue;
      const { material, a, b: next } = d.change;
      material.color.copy(a.color).lerp(next.color, k);
      material.emissive.copy(a.emissive).lerp(next.emissive, k);
      material.opacity = a.opacity + (next.opacity - a.opacity) * k;
      material.roughness = a.roughness + (next.roughness - a.roughness) * k;
      d.bulge = d.change.bulge[0] + (d.change.bulge[1] - d.change.bulge[0]) * k;
    }
    for (const t of this.signalTones) t.material.color.copy(t.a.color).lerp(t.b.color, k);
    this.hips?.set(this.hipsAt(k));
    this.roots?.setBlend(k, b.press, this.herniaSizes());
  }

  /** いまの大きさ (完成形に対する割合) */
  private size(name: string): number {
    return spanAt(this.blend?.grow.get(name), this.k);
  }

  private herniaSizes(): number[] {
    return this.herniaJoints.map((j) => Math.max(1e-3, this.size(`hernia-${j}`)));
  }

  private name(id: string, mesh: THREE.Mesh): void {
    this.named.set(id, [...(this.named.get(id) ?? []), mesh]);
  }

  private mat<T extends THREE.Material>(m: T): T {
    this.materials.push(m);
    return m;
  }

  // ------------------------------------------------------------ 椎間板

  private ring(ctx: SceneContext, bone: string, prefix: string, scaleW = 0.95): Anchor[] | null {
    const ids = ["ant", "post", "L", "R"].map((s) => `${prefix}_${s}`);
    if (!ids.every((id) => ctx.atlas.landmarks.has(id))) return null;
    const f = ctx.frame(bone);
    if (!f) return null;
    const [ant, post, L, R] = ids.map((id) => toLocal(f, restPoint(ctx, id)));
    const c = [(L[0] + R[0]) / 2, (ant[1] + post[1]) / 2, (ant[2] + post[2]) / 2];
    const halfW = Math.min((L[0] - R[0]) / 2, f.halfWidth) * scaleW;
    const front = ant[2] - c[2];
    const back = c[2] - post[2];
    const out: Anchor[] = [];
    for (let i = 0; i < RING; i++) {
      const th = (i / RING) * Math.PI * 2;
      const s = Math.sin(th);
      // 後縁は正中でわずかに凹む (腎臓形)
      const a = s >= 0 ? front * s : back * s * (1 - 0.15 * s * s);
      const u = c[1] + (s >= 0 ? (ant[1] - c[1]) * s : (post[1] - c[1]) * -s);
      out.push({ bone, rest: true, p: fromLocal(f, [c[0] + halfW * Math.cos(th), u, c[2] + a]) });
    }
    return out;
  }

  private buildDiscs(ctx: SceneContext, boneMaterial: THREE.MeshStandardMaterial): void {
    const removed = new Set(this.spec.removed ?? []);
    const fused = this.spec.ankylosedTint ? this.mat(boneMaterial.clone()) : boneMaterial;
    if (this.spec.ankylosedTint) fused.color.set(this.spec.ankylosedTint);
    const materials: Record<DiscState, THREE.MeshStandardMaterial> = { normal: this.mat(MATERIALS.disc()), degenerated: this.mat(MATERIALS.discDegenerated()), ankylosed: fused };
    for (const j of VERTEBRAE) {
      const lower = below(j)!;
      if (!discInfo(ctx.atlas, j) || !ctx.visible(j) || !ctx.visible(lower) || removed.has(j)) continue;
      const top = this.ring(ctx, j, `${j}_inf`);
      const bottom = this.ring(ctx, lower, `${endplateKey(lower)}_sup`, lower === "sacrum" ? 0.9 : 0.95);
      if (!top || !bottom) continue;
      const geom = new THREE.BufferGeometry();
      const n = RING;
      geom.setAttribute("position", new THREE.BufferAttribute(new Float32Array((3 * n + 2) * 3), 3));
      const idx: number[] = [];
      for (let r = 0; r < 2; r++) {
        for (let i = 0; i < n; i++) {
          const a = r * n + i;
          const b = r * n + ((i + 1) % n);
          idx.push(a, b, a + n, b, b + n, a + n);
        }
      }
      const ct = 3 * n;
      const cb = 3 * n + 1;
      for (let i = 0; i < n; i++) {
        idx.push(ct, (i + 1) % n, i);
        idx.push(cb, 2 * n + i, 2 * n + ((i + 1) % n));
      }
      geom.setIndex(idx);
      const states = this.blend?.discs.get(j);
      const state = discState(this.spec, j);
      let change: DiscChange | undefined;
      if (states) {
        const [a, b] = states.map((s) => materials[s]);
        const material = this.mat(a.clone());
        material.transparent = true;
        change = { material, a, b, bulge: [DISC_BULGE[states[0]], DISC_BULGE[states[1]]] };
      }
      const [grade, next] = [this.spec.discSignal?.[j], this.next?.discSignal?.[j]];
      if (grade) {
        const [a, b] = [DISC_SIGNAL[grade], DISC_SIGNAL[next ?? grade]];
        const tone = (i: number): DiscChange => {
          const [x, y] = [a, b].map((s) => this.mat(new THREE.MeshStandardMaterial({ color: s.tones[i], roughness: 0.9 })));
          return { material: this.mat(x.clone()), a: x, b: y, bulge: [a.bulge, b.bulge] };
        };
        const change = tone(0);
        const outer = new THREE.Mesh(geom, change.material);
        outer.name = `disc-${j}`;
        // 帯は、髄核と色が変わるときだけ作る
        const banded = [a, b].some((s) => s.tones[2] !== s.tones[3]);
        const core = DISC_CORE.slice(0, banded ? 3 : 2).map((c, i) => {
          const g = this.coreGeometry();
          const t = tone(i + 1);
          const mesh = new THREE.Mesh(g, t.material);
          mesh.name = `disc-${j}-core${i}`;
          // 内側ほど上に張る
          mesh.userData.drop = 0.27 - i * 0.03;
          mesh.frustumCulled = false;
          this.signalTones.push(t);
          this.discCores.push(mesh);
          this.group.add(mesh);
          return { geom: g, ...c };
        });
        outer.frustumCulled = false;
        this.name(outer.name, outer);
        this.group.add(outer);
        this.discs.push({ geom, top, bottom, bulge: a.bulge, change, core });
        continue;
      }
      const mesh = new THREE.Mesh(geom, change?.material ?? materials[state]);
      mesh.name = `disc-${j}`;
      this.name(mesh.name, mesh);
      mesh.frustumCulled = false;
      this.group.add(mesh);
      this.discs.push({ geom, top, bottom, bulge: DISC_BULGE[state], change });
    }
  }

  /** 椎間板の中の部分の面 (位置は updateDiscs が入れる) */
  private coreGeometry(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    const rows = CORE_ROWS.length;
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array((rows * RING + 2) * 3), 3));
    const idx: number[] = [];
    for (let r = 0; r < rows - 1; r++)
      for (let i = 0; i < RING; i++) {
        const [a, b] = [r * RING + i, r * RING + ((i + 1) % RING)];
        idx.push(a, b, a + RING, b, b + RING, a + RING);
      }
    const [ct, cb] = [rows * RING, rows * RING + 1];
    for (let i = 0; i < RING; i++) {
      const k = (i + 1) % RING;
      idx.push(ct, k, i, cb, (rows - 1) * RING + i, (rows - 1) * RING + k);
    }
    g.setIndex(idx);
    return g;
  }

  private updateDiscs(ctx: SceneContext): void {
    const v = new THREE.Vector3();
    for (const d of this.discs) {
      const pos = d.geom.getAttribute("position") as THREE.BufferAttribute;
      const n = RING;
      const tops = d.top.map((a) => anchorWorld(ctx, a, new THREE.Vector3()));
      const bots = d.bottom.map((a) => anchorWorld(ctx, a, new THREE.Vector3()));
      // 終板の中央。椎体の変形 (魚椎など) では縁と違う動きをする
      const ct = anchorWorld(ctx, ringCenter(d.top));
      const cb = anchorWorld(ctx, ringCenter(d.bottom));
      if (d.core) {
        // 髄核まで描く椎間板は、へこんだ終板まで届かせる (はみ出た所は骨の切り口が上になる)
        const axis = ct.clone().sub(cb).normalize();
        ct.addScaledVector(axis, ENDPLATE_DOME[0]);
        cb.addScaledVector(axis, -ENDPLATE_DOME[1]);
      }
      const cm = ct.clone().add(cb).multiplyScalar(0.5);
      for (let i = 0; i < n; i++) {
        pos.setXYZ(i, tops[i].x, tops[i].y, tops[i].z);
        v.copy(tops[i]).add(bots[i]).multiplyScalar(0.5);
        const out = v.clone().sub(cm);
        const len = out.length();
        if (len > 1e-3) v.addScaledVector(out, d.bulge / len);
        pos.setXYZ(n + i, v.x, v.y, v.z);
        pos.setXYZ(2 * n + i, bots[i].x, bots[i].y, bots[i].z);
      }
      pos.setXYZ(3 * n, ct.x, ct.y, ct.z);
      pos.setXYZ(3 * n + 1, cb.x, cb.y, cb.z);
      for (const core of d.core ?? []) {
        const p = core.geom.getAttribute("position") as THREE.BufferAttribute;
        const c = new THREE.Vector3();
        CORE_ROWS.forEach((s, r) => {
          const t = (1 + s * core.height) / 2;
          c.lerpVectors(ct, cb, t);
          const w = core.radius * Math.sqrt(1 - 0.75 * s ** 4);
          for (let i = 0; i < n; i++) {
            v.lerpVectors(tops[i], bots[i], t).sub(c).multiplyScalar(w).add(c);
            p.setXYZ(r * n + i, v.x, v.y, v.z);
          }
          if (Math.abs(s) === 1) p.setXYZ(CORE_ROWS.length * n + (s < 0 ? 0 : 1), c.x, c.y, c.z);
        });
        p.needsUpdate = true;
        core.geom.computeVertexNormals();
        core.geom.computeBoundingSphere();
      }
      pos.needsUpdate = true;
      d.geom.computeVertexNormals();
      d.geom.computeBoundingSphere();
    }
  }

  // ------------------------------------------------------------ 脊髄・硬膜管

  private buildCord(ctx: SceneContext): void {
    const anchors: { a: Anchor; b: Anchor; level: string }[] = [];
    for (const v of VERTEBRAE) {
      if (!ctx.atlas.landmarks.has(`${v}_canal_ant`) || !ctx.visible(v)) continue;
      anchors.push({ a: { bone: ctx.atlas.landmark(`${v}_canal_ant`).bone, rest: true, p: restPoint(ctx, `${v}_canal_ant`) }, b: { bone: v, rest: true, p: restPoint(ctx, `${v}_canal_post`) }, level: v });
    }
    if (anchors.length < 3) return;
    this.cord = { anchors, key: "" };
  }

  /** 脊髄の下端の高さが指定されたときの形。先の 28 mm を円錐に細くする (推定) */
  private lowCord(pts: THREE.Vector3[], ap: THREE.Vector3[], levels: string[], conus: number): THREE.BufferGeometry {
    const end = levels.indexOf("L1") + conus;
    const [i, k] = [Math.floor(end), end % 1];
    const nodes = [...pts.slice(0, i + 1), ...(k > 0.01 ? [pts[i].clone().lerp(pts[i + 1], k)] : [])];
    const path = new THREE.CatmullRomCurve3(nodes, false, "centripetal");
    // 太さを長さで決められるように、同じ間隔の点に直す
    const total = path.getLength();
    const n = Math.ceil(total / 5);
    const even = Array.from({ length: n + 1 }, (_, j) => path.getPointAt(j / n));
    const near = even.map((p) => pts.reduce((best, q, j) => (q.distanceToSquared(p) < pts[best].distanceToSquared(p) ? j : best), 0));
    const thin = even.map((_, j) => Math.max(0.12, Math.sqrt(Math.min(1, (total * (1 - j / n)) / 28))));
    return buildTube(even, near.map((x, j) => cordRadius(levels[x]) * thin[j]), 14, 3, { ap: near.map((x) => ap[x]), widths: near.map((x, j) => cordWidth(levels[x]) * thin[j]) });
  }

  /** 終糸。脊髄の先から、硬膜管のうしろ寄りを通って仙骨へ下りる (通り道は推定)。gap があれば L5 の高さで分かれる */
  private updateFilum(c: NonNullable<SoftTissue["cord"]>, pts: THREE.Vector3[], ap: THREE.Vector3[], duraR: number[], l1: number, f: { conus: number; radius: number; gap: number }, midline: number): void {
    const start = l1 + f.conus - 0.1;
    const last = pts.length - 1;
    const line = [start, ...pts.keys()].filter((x) => x >= start).map((x) => {
      const [i, j, k] = [Math.floor(x), Math.min(last, Math.ceil(x)), x % 1];
      const back = Math.min(1, (x - start) / 1.2) * (duraR[i] - f.radius - 1.2);
      const p = pts[i].clone().lerp(pts[j], k).addScaledVector(ap[i], -back);
      // 張った糸なので、椎骨ごとの左右のずれには沿わず、仙骨の正中へまっすぐ下りる
      return x === start ? p : p.setX(midline);
    });
    const path = new THREE.CatmullRomCurve3(line, false, "centripetal");
    const total = path.getLength();
    // 切る所: L5 の高さ
    const steps = 200;
    const l5 = pts[l1 + 4];
    let cut = 0;
    for (let i = 0, best = Infinity; i <= steps; i++) {
      const d = path.getPointAt(i / steps).distanceTo(l5);
      if (d < best) [best, cut] = [d, i / steps];
    }
    const half = f.gap / 2 / total;
    const spans: [number, number][] = f.gap > 0.05 ? [[0, cut - half], [cut + half, 1]] : [[0, 1]];
    if (!c.filum) {
      const material = this.mat(MATERIALS.filum());
      c.filum = [0, 1].map((i) => {
        const mesh = new THREE.Mesh(undefined, material);
        mesh.name = `filum-${i}`;
        this.group.add(mesh);
        return mesh;
      });
    }
    c.filum.forEach((mesh, i) => {
      const s = spans[i];
      mesh.visible = !!s;
      if (!s) return;
      const p = Array.from({ length: 25 }, (_, j) => path.getPointAt(s[0] + ((s[1] - s[0]) * j) / 24));
      mesh.geometry.dispose();
      mesh.geometry = buildTube(p, p.map(() => f.radius), 12, 3);
    });
  }

  private updateCord(ctx: SceneContext): void {
    const c = this.cord;
    if (!c) return;
    const shift: Record<string, number> = { ...this.spec.cordCompression };
    for (const [lv, span] of this.blend?.cord ?? []) shift[lv] = spanAt(span, this.k);
    const centers = c.anchors.map(({ a, b }) => anchorWorld(ctx, a).add(anchorWorld(ctx, b)).multiplyScalar(0.5));
    // OPLL があると、脊髄と硬膜管は後ろへ押される (椎弓との間が残る範囲で)
    const o = this.spec.opll;
    if (o) {
      const grown = this.size("opll");
      const at = new Map<string, number>();
      for (const mass of opllMasses(o.type, vertebraRange(o.from, o.to), o.thickness)) {
        const n = mass.stations.length - 1;
        mass.stations.forEach((st, i) => at.set(st.bone, Math.max(at.get(st.bone) ?? 0, st.thickness * opllTaper(i / n, mass.taper))));
      }
      c.anchors.forEach(({ a, b, level }, i) => {
        const t = at.get(level);
        if (!t) return;
        const back = anchorWorld(ctx, b).sub(anchorWorld(ctx, a));
        const half = back.length() / 2;
        const r = duraRadius(level, shift[level] ?? 1);
        const d = Math.min(t + 0.3 + r - half, half - r - 0.5);
        if (d > 0) centers[i].addScaledVector(back.normalize(), d * grown);
      });
    }
    // 歯突起の後ろのかたまりも、C1 の高さで後ろへ押す。後弓を切除していれば、もとの後弓の位置まで動ける
    (this.spec.masses ?? []).forEach((m, i) => {
      const k = c.anchors.findIndex((x) => x.level === "C1");
      if (m.site !== "dens" || k < 0) return;
      const back = anchorWorld(ctx, c.anchors[k].b).sub(anchorWorld(ctx, c.anchors[k].a));
      const half = back.length() / 2;
      const r = duraRadius("C1", shift.C1 ?? 1);
      const d = Math.min((m.size ?? 5) + 0.3 + r - half, half - r - 0.5);
      if (d > 0) centers[k].addScaledVector(back.normalize(), d * this.size(`mass-${i}`));
    });
    // 後方の血腫・膿瘍があると、逆に前へ押される
    const e = this.spec.epidural;
    if (e) {
      const grown = this.size("epidural");
      const at = new Map(epiduralMass(vertebraRange(e.from, e.to), e.thickness).map((x) => [x.bone, x.thickness]));
      c.anchors.forEach(({ a, b, level }, i) => {
        const t = at.get(level);
        if (!t) return;
        const ant = anchorWorld(ctx, a).sub(anchorWorld(ctx, b));
        const half = ant.length() / 2;
        const r = duraRadius(level, shift[level] ?? 1);
        const d = Math.min(t + 0.3 + r - half, half - r - 0.5);
        if (d > 0) centers[i].addScaledVector(ant.normalize(), d * grown);
      });
    }
    // 硬膜の内の腫瘍があると、脊髄だけが反対側へ押されて細くなり、硬膜管は少しふくらむ (動く量は推定)
    const aside: Record<string, number> = {};
    (this.spec.masses ?? []).forEach((m, i) => {
      if (m.site === "intradural") aside[m.bone] = (m.side === "R" ? -1 : 1) * this.size(`mass-${i}`) * (m.size ?? 1);
    });
    const push = c.anchors.map(({ level }) => aside[level] ?? 0);
    const cavity = this.spec.syrinx;
    const hollow = cavity ? cavity.width * this.size("syrinx") : 0;
    const [f0, f1] = this.blend?.filum ?? [this.spec.filum, this.spec.filum];
    const mix = (a = 0, b = 0) => a + (b - a) * this.k;
    const filum = f0 && f1 ? { conus: mix(f0.conus, f1.conus), radius: mix(f0.thickness, f1.thickness) / 2, gap: mix(f0.gap, f1.gap) } : null;
    const [open, wide] = [this.spec.tonsils ? this.size("tonsils") : 0, this.spec.duraplasty ? this.size("duraplasty") : 0];
    const key = [hollow, open, wide, filum?.conus, filum?.radius, filum?.gap].join() + push.join() + centers.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)},${p.z.toFixed(2)}`).join("|") + Object.values(shift).map((x) => x.toFixed(3)).join();
    if (key === c.key) return;
    c.key = key;
    // 上下に延長 (延髄側・仙骨側)。C1 があるときは C1–C3 の向きに延ばす (C1 だけのずれで大きく傾かないように)
    const first = centers[0].clone().add(centers[0].clone().sub(centers[c.anchors[0].level === "C1" ? 2 : 1]).setLength(22));
    const last = centers[centers.length - 1].clone().add(centers[centers.length - 1].clone().sub(centers[centers.length - 2]).setLength(30));
    const pts = [first, ...centers, last];
    const levels = ["top", ...c.anchors.map((x) => x.level), "bottom"];
    const squeeze = (lv: string) => shift[lv] ?? 1;
    const duraR = levels.map((lv) => duraRadius(lv, squeeze(lv)));
    const duraW = levels.map((lv) => duraWidth(lv) * (1 + INTRADURAL.swell * Math.abs(aside[lv] ?? 0)));
    // 断面の前方向 (各高位の脊柱管の後壁 → 前壁)。延長した両端は隣の高位と同じ
    const aps = c.anchors.map(({ a, b }) => anchorWorld(ctx, a).sub(anchorWorld(ctx, b)).normalize());
    const ap = [aps[0], ...aps, aps[aps.length - 1]];
    // 小脳扁桃のうしろまで硬膜を広げる
    const duraPts = pts.map((q) => q.clone());
    if (open && levels[1] === "C1") {
      (["top", "C1"] as const).forEach((lv, i) => {
        const [r, w, back] = CISTERN.tight[lv].map((x, j) => x + (CISTERN.plasty[lv][j] - x) * wide);
        duraR[i] += (r - duraR[i]) * open;
        duraW[i] += (w - duraW[i]) * open;
        duraPts[i].addScaledVector(ap[i], -back * open);
      });
    }
    const [holeFrom, holeTo] = cavity ? [levels.indexOf(cavity.from), levels.indexOf(cavity.to)] : [-1, -1];
    const swell = (i: number) => (holeFrom > 0 && i >= holeFrom && i <= holeTo ? 1 + SYRINX_SWELL * hollow : 1);
    if (filum && levels.includes("L1") && levels.includes("L5")) this.updateFilum(c, pts, ap, duraR, levels.indexOf("L1"), filum, anchorWorld(ctx, { bone: ctx.atlas.landmark("S1_sup_post").bone, rest: true, p: restPoint(ctx, "S1_sup_post") }).x);
    // 脊髄は L1 で終わる (脊髄円錐)
    const endIdx = levels.indexOf("L1") >= 0 ? levels.indexOf("L1") + 1 : levels.length - 1;
    const cordPts = pts.slice(0, endIdx + 1).map((q, i) => {
      const d = push[i - 1];
      const v = d ? ctx.frame(levels[i]) : null;
      if (!v) return q;
      return q.clone().addScaledVector(anchorDir(ctx, levels[i], c.anchors[i - 1].b.p, v.left), -INTRADURAL.push * d);
    });
    const cordR = levels.slice(0, endIdx + 1).map((lv, i) => {
      const base = cordRadius(lv);
      const taper = i === endIdx ? 0.6 : i === endIdx - 1 ? 2.8 : base;
      return taper * squeeze(lv) * swell(i);
    });
    if (!c.dura) {
      c.dura = new THREE.Mesh(undefined, this.mat(MATERIALS.dura()));
      c.dura.renderOrder = 2;
      c.cord = new THREE.Mesh(undefined, this.mat(MATERIALS.cord()));
      c.dura.name = "dura";
      c.cord.name = "spinal-cord";
      // 脊髄の中の傷があるときは、その切り口が上に見えるように脊髄の切り口を少し下げる
      if (cavity || this.spec.masses?.some((m) => m.site === "intramedullary")) c.cord.userData.drop = 0.1;
      this.group.add(c.cord, c.dura);
    }
    c.dura.geometry.dispose();
    c.cord!.geometry.dispose();
    const cordW = levels.slice(0, endIdx + 1).map((lv, i) => (i >= endIdx - 1 ? cordR[i] : cordWidth(lv) * (1 - INTRADURAL.thin * Math.abs(aside[lv] ?? 0))));
    c.dura.geometry = buildTube(duraPts, duraR, 14, 6, { ap, widths: duraW });
    c.cord!.geometry = filum && c.filum ? this.lowCord(pts, ap, levels, filum.conus) : buildTube(cordPts, cordR, 14, 6, { ap: ap.slice(0, endIdx + 1), widths: cordW });
    if (holeFrom > 0 && holeTo > holeFrom) {
      if (!c.syrinx) {
        c.syrinx = new THREE.Mesh(undefined, this.mat(MATERIALS.syrinx()));
        c.syrinx.name = "syrinx";
        this.name("syrinx", c.syrinx);
        this.group.add(c.syrinx);
      }
      c.syrinx.geometry.dispose();
      // 両端は細くとがらせる
      const thin = (r: number, i: number, all: number[]) => Math.max(0.05, r * hollow * (i === 0 || i === all.length - 1 ? 0.12 : 0.86));
      const range = [holeFrom, Math.min(holeTo, endIdx) + 1] as const;
      c.syrinx.geometry = buildTube(cordPts.slice(...range), cordR.slice(...range).map(thin), 14, 8, { ap: ap.slice(...range), widths: cordW.slice(...range).map(thin) });
    }
    if (wide > 0.01 && open) this.updatePatch(c, duraPts, duraR, duraW, ap, wide);
  }

  /** 硬膜の継ぎ当て: 大後頭孔から環椎の高さの、硬膜の後面に沿う木の葉形の面 */
  private updatePatch(c: NonNullable<typeof this.cord>, pts: THREE.Vector3[], radii: number[], widths: number[], ap: THREE.Vector3[], k: number): void {
    if (!c.patch) {
      c.patch = new THREE.Mesh(undefined, this.mat(MATERIALS.duraPatch()));
      c.patch.name = "dura-patch";
      this.group.add(c.patch);
    }
    const curve = new THREE.CatmullRomCurve3(pts, false, "centripetal");
    const [rows, cols, last] = [20, 12, pts.length - 1];
    // 切り口が見えるように、厚みのある閉じた形にする (実際はずっと薄い)
    const layers: number[][] = [[], []];
    for (let i = 0; i <= rows; i++) {
      // 硬膜管の面 (buildTube) と同じ取り方で、上の端から 1.4 高位分まで
      const f = 0.12 + (1.28 * i) / rows;
      const [j, w] = [Math.floor(f), f % 1];
      const p = curve.getPointAt(f / last);
      const tan = curve.getTangentAt(f / last);
      const front = ap[j].clone().lerp(ap[j + 1], w);
      front.addScaledVector(tan, -front.dot(tan)).normalize();
      const side = new THREE.Vector3().crossVectors(tan, front).normalize();
      const [r, h] = [radii, widths].map((a) => a[j] + (a[j + 1] - a[j]) * w);
      const arc = 1.05 * k * Math.sin((Math.PI * i) / rows);
      for (let m = 0; m <= cols; m++) {
        const th = Math.PI + arc * ((2 * m) / cols - 1);
        [0.2, 1.6].forEach((out, layer) => {
          const q = p.clone().addScaledVector(front, Math.cos(th) * (r + out)).addScaledVector(side, Math.sin(th) * (h + out));
          layers[layer].push(q.x, q.y, q.z);
        });
      }
    }
    const n = cols + 1;
    const size = (rows + 1) * n;
    const idx: number[] = [];
    const quad = (a: number, b: number, c2: number, d: number) => idx.push(a, b, c2, a, c2, d);
    for (let i = 0; i < rows; i++) {
      for (let m = 0; m < cols; m++) {
        const a = i * n + m;
        quad(a, a + n, a + n + 1, a + 1);
        quad(size + a, size + a + 1, size + a + n + 1, size + a + n);
      }
      const [a, b] = [i * n, i * n + cols];
      quad(a, size + a, size + a + n, a + n);
      quad(b, b + n, size + b + n, size + b);
    }
    for (let m = 0; m < cols; m++) {
      const b = rows * n + m;
      quad(m, m + 1, size + m + 1, size + m);
      quad(b, size + b, size + b + 1, b + 1);
    }
    c.patch.geometry.dispose();
    c.patch.geometry = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(layers.flat(), 3)).setIndex(idx);
    c.patch.geometry.computeVertexNormals();
  }

  /** 小脳扁桃: 大後頭孔から、脊髄のうしろを左右 1 つずつ下がる。後頭骨と同じく環椎と一緒に動く */
  private buildTonsils(ctx: SceneContext, descent: number): void {
    if (!ctx.atlas.landmarks.has("basion")) return;
    const [b, o] = [restPoint(ctx, "basion"), restPoint(ctx, "opisthion")];
    const line = b[1] + ((o[1] - b[1]) * (TONSIL.z - b[2])) / (o[2] - b[2]);
    const up = new THREE.Vector3(0, 1, -TONSIL.lean).normalize();
    const back = new THREE.Vector3(0, -TONSIL.lean, -1).normalize();
    const mat = this.mat(MATERIALS.cerebellum());
    for (const s of [1, -1]) {
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 24), mat);
      mesh.name = `tonsil-${s > 0 ? "L" : "R"}`;
      const at = new THREE.Vector3(b[0] + s * TONSIL.at, line - descent, TONSIL.z).addScaledVector(up, TONSIL.half[1]);
      mesh.matrixAutoUpdate = false;
      mesh.matrix.makeBasis(new THREE.Vector3(TONSIL.half[0], 0, 0), up.clone().multiplyScalar(TONSIL.half[1]), back.multiplyScalar(-TONSIL.half[2])).setPosition(at);
      back.multiplyScalar(-1 / TONSIL.half[2]);
      ctx.segmentFor("C1", at.toArray()).add(mesh);
      this.extra.push(mesh);
      this.name("tonsils", mesh);
      this.tonsils.push({ mesh, y: at.y });
      this.scaled.push({ name: "tonsils", mesh, full: mesh.matrix.clone(), from: new THREE.Vector3(0, 1, 0) });
    }
  }

  // ------------------------------------------------------------ ヘルニア

  private buildHernia(ctx: SceneContext, h: NonNullable<SoftTissueSpec["hernias"]>[number]): void {
    const body = herniaBody(ctx, h);
    if (!body) return;
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), this.mat(h.calcified ? MATERIALS.ossification() : MATERIALS.hernia()));
    mesh.name = `hernia-${h.joint}`;
    const [l, u, a] = body.axes.map((v) => new THREE.Vector3(...v));
    const basis = new THREE.Matrix4().makeBasis(l, u, a).setPosition(...body.center);
    mesh.matrixAutoUpdate = false;
    mesh.matrix.copy(basis);
    ctx.segmentFor(body.bone, body.center).add(mesh);
    this.extra.push(mesh);
    this.name(mesh.name, mesh);
    this.scaled.push({ name: mesh.name, mesh, full: basis, from: new THREE.Vector3(0, 0, HERNIA_BASE) });
  }

  private readonly extra: THREE.Object3D[] = [];

  // ------------------------------------------------------------ 腫瘍・膿瘍

  /** でこぼこした楕円体を椎体に合わせて置く。椎体が潰れていれば (morph) その高さに合わせる。 */
  private buildMass(ctx: SceneContext, m: NonNullable<SoftTissueSpec["masses"]>[number], id: string): void {
    // 仙骨には椎体の座標系がないので、S1 上終板の前縁を通る体の軸で書く
    const f = m.site === "sacral" ? SACRAL_FRAME : ctx.frame(m.bone);
    if (!f) return;
    const u = (id: string) => (ctx.atlas.landmarks.has(`${m.bone}_${id}`) ? toLocal(f, ctx.local(`${m.bone}_${id}`))[1] : null);
    const sup = ((u("sup_ant") ?? f.uSup) + (u("sup_post") ?? f.uSup)) / 2;
    const inf = ((u("inf_ant") ?? f.uInf) + (u("inf_post") ?? f.uInf)) / 2;
    const h = sup - inf;
    const uc = (sup + inf) / 2;
    const ac = (f.aAnt + f.aPost) / 2;
    const s = m.side === "R" ? -1 : 1;
    const k = m.size ?? 1;
    /** yaw: 上下の軸のまわりに、前後の軸を左へ傾ける角度 (ラジアン) */
    const put = (c: Vec3, r: Vec3, yaw = 0) => {
      const g = new THREE.SphereGeometry(1, 36, 24);
      const pos = g.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        const [x, y, z] = [pos.getX(i), pos.getY(i), pos.getZ(i)];
        const w = 1 + 0.05 * (Math.sin(3 * x + 2 * y) + Math.sin(3 * z - 2 * x + 1) + Math.sin(4 * y + 2 * z));
        pos.setXYZ(i, x * w, y * w, z * w);
      }
      g.computeVertexNormals();
      const mesh = new THREE.Mesh(g, this.mat(MATERIALS[m.tissue]()));
      mesh.name = `${m.tissue}-${m.site}-${m.bone}`;
      const p = fromLocal(f, c);
      mesh.matrixAutoUpdate = false;
      const [left, up, ant] = [f.left, f.up, f.ant].map((v) => new THREE.Vector3(...v));
      for (const v of yaw ? [left, ant] : []) v.applyAxisAngle(up, yaw);
      mesh.matrix.makeBasis(left.multiplyScalar(r[0]), up.multiplyScalar(r[1]), ant.multiplyScalar(r[2])).setPosition(...p);
      ctx.segmentFor(m.bone, p).add(mesh);
      this.extra.push(mesh);
      this.name(id, mesh);
      // 脊柱管へ出るものは椎体の後面から、ほかは中心から大きくする
      this.scaled.push({ name: id, mesh, full: mesh.matrix.clone(), from: new THREE.Vector3(0, 0, m.site === "epidural" || m.site === "dens" ? 1 : 0) });
    };
    switch (m.site) {
      case "cleft":
        // 前壁がつぶれても骨の中に収まる高さに置く (推定)
        return put([0, inf + h * 0.36, ac + 0.03 * f.depth], [f.halfWidth * 0.72 * k, h * 0.15 * k, f.depth * 0.36 * k]);
      case "dumbbell": {
        const [w, a] = [inf + 5, f.aPost - 5]; // 椎間孔の中心 (推定)
        const [canal, waist, out] = [f.halfWidth * 0.54, f.halfWidth * 0.8, f.halfWidth * 1.38];
        put([s * canal, w, a - 1], [5.5 * k, 9 * k, 6 * k]);
        put([s * waist, w, a], [10, 5 * k, 4 * k]);
        put([s * out, w - 1, a + 3], [13 * k, 14 * k, 12 * k]);
        return;
      }
      case "interspinous": {
        // 棘突起の下の縁に、左右へはみ出す平たい袋として置く (大きさと形は推定)
        const [l, w, a] = toLocal(f, ctx.local(`${m.bone}_spinous`));
        return put([l, w + INTERSPINOUS.at[0], a + INTERSPINOUS.at[1]], INTERSPINOUS.half.map((r) => r * k) as Vec3);
      }
      case "sacral":
        return put(SACRAL_TUMOR.center, SACRAL_TUMOR.half.map((r) => r * k) as Vec3);
      case "body": {
        const [c, r]: Vec3[] = [[0, uc, ac - 0.12 * f.depth], [f.halfWidth * 0.72 * k, h * 0.42 * k, f.depth * 0.38 * k]];
        put(c, r);
        if (m.tissue === "hemangioma") {
          // 横の骨梁が吸収されて残った、太い縦の骨梁。病巣の面から少し出して見えるようにする (本数と太さは推定)
          const rods = trabeculae(r).map(([x, z, half]) => new THREE.CylinderGeometry(TRABECULA, TRABECULA, half * 2, 10).translate(x, 0, z));
          const mesh = new THREE.Mesh(mergeGeometries(rods), this.mat(new THREE.MeshStandardMaterial({ color: 0xf1e6cf, roughness: 0.7 })));
          for (const x of rods) x.dispose();
          mesh.name = `trabeculae-${m.bone}`;
          const p = fromLocal(f, c);
          mesh.matrixAutoUpdate = false;
          mesh.matrix.makeBasis(new THREE.Vector3(...f.left), new THREE.Vector3(...f.up), new THREE.Vector3(...f.ant)).setPosition(...p);
          ctx.segmentFor(m.bone, p).add(mesh);
          this.extra.push(mesh);
          this.name(id, mesh);
          this.scaled.push({ name: id, mesh, full: mesh.matrix.clone(), from: new THREE.Vector3() });
        }
        return;
      }
      case "epidural": {
        const t = m.size ?? 5;
        return put([0, uc, f.aPost + 1 - t / 2], [f.laminaHalf * 0.85, h * 0.5, t / 2 + 1]);
      }
      case "intramedullary": {
        const [a, b] = ["canal_ant", "canal_post"].map((x) => toLocal(f, restPoint(ctx, `${m.bone}_${x}`)));
        return put([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], CONTUSION.map((r) => r * k) as Vec3);
      }
      case "dens": {
        // 歯突起の後面 (環椎横靱帯の所) から後ろへ張り出す。上下・左右の広がりは推定
        if (!ctx.atlas.landmarks.has("C1_canal_ant")) return;
        const t = m.size ?? 5;
        const [l, w, a] = toLocal(f, ctx.local("C1_canal_ant"));
        return put([l, w - 1, a + 1 - t / 2], [8.5, 9.5, t / 2 + 1]);
      }
      case "paravertebral":
        for (const side of m.side ? [s] : [1, -1]) put([side * (f.halfWidth + 3 * k), inf, ac - 2], [7 * k, h * 0.8 * k, f.depth * 0.36 * k]);
        return;
      case "intradural": {
        const [a, b] = ["canal_ant", "canal_post"].map((x) => toLocal(f, restPoint(ctx, `${m.bone}_${x}`)));
        return put([s * INTRADURAL.at * k, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], INTRADURAL.half.map((r) => r * k) as Vec3);
      }
      case "facet":
        // 椎間関節の内側の縁から、外側陥凹と硬膜管の後外側へ張り出す (位置と形は推定)
        return put([s * 9.5, inf + 1, f.aPost - 12.5], [5 * k, 8 * k, 5.5 * k]);
      case "paraspinal":
        // 関節のすき間にたまった分と、関節包を破って後ろの多裂筋の中へ広がった分 (位置と形は推定)
        put([s * 20.5, inf - 2, f.aPost - 16.5], [2 * k, 9 * k, 9 * k], -s * 0.75);
        return put([s * 25, inf - 3, f.aPost - 28.5], [8.5 * k, 15 * k, 7 * k]);
      case "disc": {
        const info = discInfo(ctx.atlas, m.bone);
        return put([0, inf - (info?.height ?? 6) * 0.3, ac + 1], [f.halfWidth * 0.8 * k, (info?.height ?? 6) * 0.75 * k, f.depth * 0.46 * k]);
      }
    }
  }

  // ------------------------------------------------------------ 後縦靱帯骨化 (OPLL)

  /** 骨化巣: 椎体後面に沿う隆起 (形は opll.ts)。毎フレーム骨に合わせて張り直す。 */
  private readonly opll: { geom: THREE.BufferGeometry; anchors: Anchor[]; frames: { back: Vec3; left: Vec3 }[]; thickness: number[]; taper: number; id: "opll" | "epidural"; half: number; wall: number }[] = [];

  private buildOpll(ctx: SceneContext, o: NonNullable<SoftTissueSpec["opll"]>): void {
    const mat = this.mat(MATERIALS.ossification());
    for (const mass of opllMasses(o.type, vertebraRange(o.from, o.to), o.thickness)) {
      const anchors: Anchor[] = [];
      const frames: { back: Vec3; left: Vec3 }[] = [];
      const thickness: number[] = [];
      for (const st of mass.stations) {
        const f = ctx.frame(st.bone);
        // C2 の上縁は歯突起なので使わない
        const id = `${st.bone}_${st.at === "mid" ? "canal_ant" : `${st.at}_post`}`;
        if (!f || !ctx.atlas.landmarks.has(id)) continue;
        const [l, u, a] = toLocal(f, restPoint(ctx, id));
        anchors.push({ bone: st.bone, rest: true, p: fromLocal(f, [l, u + (st.at === "inf" ? 1 : -1) * (st.inset ?? 0), a]) });
        frames.push({ back: [-f.ant[0], -f.ant[1], -f.ant[2]], left: f.left });
        thickness.push(st.thickness);
      }
      this.addRidge({ anchors, frames, thickness, taper: mass.taper, id: "opll", half: OPLL_HALF_WIDTH, wall: 0 }, mat, "ossification");
    }
  }

  /** 硬膜外の血腫・膿瘍: 椎弓の前面に沿い、前へふくらむ。形の作り方は骨化巣と同じで、前後を逆にする。 */
  private buildEpidural(ctx: SceneContext, e: NonNullable<SoftTissueSpec["epidural"]>): void {
    const verts = vertebraRange(e.from, e.to);
    const anchors: Anchor[] = [];
    const frames: { back: Vec3; left: Vec3 }[] = [];
    const thickness: number[] = [];
    for (const { bone, thickness: t } of epiduralMass(verts, e.thickness)) {
      const f = ctx.frame(bone);
      const id = `${bone}_canal_post`;
      if (!f || !ctx.atlas.landmarks.has(id)) continue;
      const [l, u, a] = toLocal(f, restPoint(ctx, id));
      const half = f.height * 0.3;
      for (const k of [half, -half]) {
        anchors.push({ bone, rest: true, p: fromLocal(f, [l, u + k, a]) });
        frames.push({ back: f.ant, left: [-f.left[0], -f.left[1], -f.left[2]] });
        thickness.push(t);
      }
    }
    const half = regionOf(verts[0]) === "cervical" ? EPIDURAL_HALF_WIDTH.cervical : EPIDURAL_HALF_WIDTH.other;
    const mat = this.mat(e.tissue === "hematoma" ? MATERIALS.hematoma() : MATERIALS.abscess());
    this.addRidge({ anchors, frames, thickness, taper: 0.7 / verts.length, id: "epidural", half, wall: 0.35 }, mat, `epidural-${e.tissue}`);
  }

  private addRidge(o: Omit<SoftTissue["opll"][number], "geom">, mat: THREE.Material, name: string): void {
      if (o.anchors.length < 2) return;
      const [R, C] = [OPLL_ROWS + 1, OPLL_COLS + 1];
      const geom = new THREE.BufferGeometry();
      geom.setAttribute("position", new THREE.BufferAttribute(new Float32Array(2 * R * C * 3), 3));
      const idx: number[] = [];
      const quad = (p: number, q: number, r: number, t: number) => idx.push(p, q, r, q, t, r);
      for (let i = 0; i < R - 1; i++) {
        for (let j = 0; j < C - 1; j++) {
          const k = i * C + j;
          quad(k, k + C, k + 1, k + C + 1); // 後面
          const m = R * C + k;
          quad(m, m + 1, m + C, m + C + 1); // 椎体側の面
        }
      }
      // 2 つの面の縁をふさいで閉じた形にする (開いていると、断面の切り口が 2 枚に分かれて間に線が出る)
      const rim = [...Array.from({ length: C - 1 }, (_, j) => j), ...Array.from({ length: R - 1 }, (_, i) => i * C + C - 1), ...Array.from({ length: C - 1 }, (_, j) => R * C - 1 - j), ...Array.from({ length: R - 1 }, (_, i) => (R - 1 - i) * C)];
      rim.forEach((p, i) => quad(p, rim[(i + 1) % rim.length], R * C + p, R * C + rim[(i + 1) % rim.length]));
      geom.setIndex(idx);
      const mesh = new THREE.Mesh(geom, mat);
      mesh.name = name;
      this.name(o.id, mesh);
      mesh.frustumCulled = false;
      this.group.add(mesh);
      this.opll.push({ ...o, geom });
  }

  private updateOpll(ctx: SceneContext): void {
    for (const o of this.opll) {
      const grown = this.size(o.id);
      const pts = o.anchors.map((a) => anchorWorld(ctx, a));
      const backs = o.anchors.map((a, i) => anchorDir(ctx, a.bone, a.p, o.frames[i].back));
      const lefts = o.anchors.map((a, i) => anchorDir(ctx, a.bone, a.p, o.frames[i].left));
      const curve = new THREE.CatmullRomCurve3(pts, false, "centripetal");
      const pos = o.geom.getAttribute("position") as THREE.BufferAttribute;
      const C = OPLL_COLS + 1;
      const front = (OPLL_ROWS + 1) * C;
      const p = new THREE.Vector3();
      // 稜線は椎体後面の段差 (終板の縁・椎間のずれ) を拾わないよう、経路をならしたものに沿わせる
      const base = curve.getSpacedPoints(OPLL_ROWS);
      const sigma = Math.min(OPLL_SMOOTH, curve.getLength() / 5) / (curve.getLength() / OPLL_ROWS);
      const smooth = base.map((_, i) => {
        const q = new THREE.Vector3();
        let sum = 0;
        for (let j = 0; j <= OPLL_ROWS; j++) {
          const g = Math.exp(-0.5 * ((i - j) / sigma) ** 2);
          q.addScaledVector(base[j], g);
          sum += g;
        }
        return q.divideScalar(sum);
      });
      for (let i = 0; i <= OPLL_ROWS; i++) {
        const k = i / OPLL_ROWS;
        // 弧長で等間隔に並べ、向きと厚みは隣り合う点のあいだで補間する
        const t = curve.getUtoTmapping(k, 0) * (pts.length - 1);
        const s = Math.min(pts.length - 2, Math.floor(t));
        const w = t - s;
        const c = base[i];
        const back = backs[s].clone().lerp(backs[s + 1], w).normalize();
        const left = lefts[s].clone().lerp(lefts[s + 1], w).normalize();
        const end = opllTaper(k, o.taper);
        const t0 = o.thickness[s] + (o.thickness[s + 1] - o.thickness[s]) * w;
        const h = Math.max(0.4 * t0, t0 + p.copy(smooth[i]).sub(c).dot(back)) * end * grown;
        const half = o.half * (0.15 + 0.85 * end) * (0.3 + 0.7 * grown);
        for (let j = 0; j < C; j++) {
          const x = (j / OPLL_COLS) * 2 - 1;
          // 縁と裏面は椎体の中へわずかに沈めて、すき間を見せない
          // 椎弓の前面は、外へ行くほど前にある
          const wall = o.wall * half * Math.abs(x) ** 1.5;
          p.copy(c).addScaledVector(left, -x * half).addScaledVector(back, wall + h * opllSection(x) - 0.4);
          pos.setXYZ(i * C + j, p.x, p.y, p.z);
          p.copy(c).addScaledVector(left, -x * half).addScaledVector(back, wall - 0.5);
          pos.setXYZ(front + i * C + j, p.x, p.y, p.z);
        }
      }
      pos.needsUpdate = true;
      o.geom.computeVertexNormals();
      o.geom.computeBoundingSphere();
    }
  }

  // ------------------------------------------------------------ 黄色靱帯

  private buildFlavum(ctx: SceneContext, spec: NonNullable<SoftTissueSpec["flavum"]>[number], boneMaterial: THREE.Material): void {
    const lower = below(spec.joint);
    const fu = ctx.frame(spec.joint);
    const fl = lower ? ctx.frame(lower) : null;
    const gu = ctx.geometry?.(spec.joint);
    const gl = lower ? ctx.geometry?.(lower) : null;
    if (!lower || !fu || !fl || !gu || !gl) return;
    const cols = flavumHalf(flavumColumns(fu, gu, fl, gl), spec.side);
    if (cols.length < 3) return;
    const [R, C] = [FLAVUM_ROWS + 1, FLAVUM_COLS + 1];
    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.BufferAttribute(new Float32Array(2 * C * R * 3), 3));
    const idx: number[] = [];
    // 前面と後面は縁で厚み 0 になって閉じる
    for (let i = 0; i < C - 1; i++) {
      for (let j = 0; j < R - 1; j++) {
        // 列は患者の左へ、行は下へ並ぶ: (列 × 行) は後ろ向き
        const b = i * R + j;
        const f = C * R + b;
        idx.push(f, f + 1, f + R, f + R, f + 1, f + R + 1);
        idx.push(b, b + R, b + 1, b + R, b + R + 1, b + 1);
      }
    }
    geom.setIndex(idx);
    const mesh = new THREE.Mesh(geom, this.mat(spec.ossified ? MATERIALS.ossification() : MATERIALS.flavum()));
    mesh.name = `${spec.ossified ? "oyl" : "flavum"}-${spec.joint}`;
    this.name(`flavum-${spec.joint}`, mesh);
    mesh.frustumCulled = false;
    this.group.add(mesh);
    this.flavum.push({
      geom,
      joint: spec.joint,
      upperBone: spec.joint,
      lowerBone: lower,
      ant: fu.ant,
      thickness: spec.thickness,
      cols: cols.map((c) => {
        const edge = c.upper[c.upper.length - 1];
        return { s: c.s, upper: c.upper, lower: c.lower, rest: Math.hypot(edge[0] - c.lower[0], edge[1] - c.lower[1], edge[2] - c.lower[2]) };
      }),
    });
  }

  private readonly flavum: { geom: THREE.BufferGeometry; joint: string; upperBone: string; lowerBone: string; ant: Vec3; thickness: number; cols: { s: number; upper: Vec3[]; lower: Vec3; rest: number }[] }[] = [];

  /** 黄色靱帯: 上位椎弓の前面と下位椎弓の上縁に付き、間は脊柱管へたわむ。縮むほど (椎間板高の減少・伸展) 前へ張り出す。 */
  private updateFlavum(ctx: SceneContext): void {
    const p = new THREE.Vector3();
    const n = new THREE.Vector3();
    for (const fl of this.flavum) {
      const thickness = fl.thickness * this.size(`flavum-${fl.joint}`);
      anchorDir(ctx, fl.upperBone, fl.cols[0].upper[0], fl.ant, n);
      const pos = fl.geom.getAttribute("position") as THREE.BufferAttribute;
      const R = FLAVUM_ROWS + 1;
      const last = FLAVUM_COVER - 1;
      // 列ごとの経路 (後面): 上位椎弓の前面 → 脊柱管へたわむ部分 → 下位椎弓の上縁
      const paths = fl.cols.map((c) => {
        const up = c.upper.map((q) => anchorWorld(ctx, { bone: fl.upperBone, p: q }));
        const lo = anchorWorld(ctx, { bone: fl.lowerBone, p: c.lower });
        const slack = Math.max(0, c.rest - up[last].distanceTo(lo));
        const buckle = 0.2 * thickness * flavumLateralProfile(c.s) + 0.5 * slack;
        const span = Array.from({ length: FLAVUM_SPAN }, (_, m) => {
          const t = (m + 1) / (FLAVUM_SPAN + 1);
          return up[last].clone().lerp(lo, t).addScaledVector(n, buckle * Math.sin(Math.PI * t));
        });
        return relax([...up, ...span, lo], 2);
      });
      const [s0, s1] = [fl.cols[0].s, fl.cols[fl.cols.length - 1].s];
      const across = paths[0].map((_, m) => new THREE.CatmullRomCurve3(paths.map((q) => q[m])));
      // 列の間は曲線で補間しておき、上下の端では幅を狭めて角を丸くする
      const FINE = 64;
      const alongs = Array.from({ length: FINE + 1 }, (_, i) => new THREE.CatmullRomCurve3(across.map((c) => c.getPoint(i / FINE))));
      const grid = alongs.map((c) => Array.from({ length: R }, (_, j) => c.getPoint(j / FLAVUM_ROWS)));
      const wide = Math.max(Math.abs(s0), Math.abs(s1));
      for (let j = 0; j < R; j++) {
        const k = j / FLAVUM_ROWS;
        const narrow = 0.62 + 0.38 * flavumEdge(k, 0.35) * flavumEdge(1 - k, 0.35);
        for (let i = 0; i <= FLAVUM_COLS; i++) {
          const x = i / FLAVUM_COLS;
          const s = (s0 + (s1 - s0) * x) * narrow;
          const g = ((s - s0) / (s1 - s0)) * FINE;
          const g0 = Math.min(FINE - 1, Math.max(0, Math.floor(g)));
          p.copy(grid[g0][j]).lerp(grid[g0 + 1][j], g - g0);
          pos.setXYZ(i * R + j, p.x, p.y, p.z);
          const t0 = thickness * flavumLateralProfile(s / wide) * flavumEdge(Math.min(x, 1 - x) * (s1 - s0), 0.35);
          p.addScaledVector(n, t0 * flavumEdge(k, 0.3) * flavumEdge(1 - k, 0.25) * (1 - 0.3 * k * k));
          pos.setXYZ((FLAVUM_COLS + 1) * R + i * R + j, p.x, p.y, p.z);
        }
      }
      pos.needsUpdate = true;
      fl.geom.computeVertexNormals();
      fl.geom.computeBoundingSphere();
    }
  }

  // ------------------------------------------------------------ DISH

  /** 前縦靱帯の骨化: 椎体の右前方の面に沿って流れる、なだらかな山形の隆起。 */
  private dish: { geom: THREE.BufferGeometry; rows: { at: Anchor; out: Vec3 }[][]; thickness: number[] } | null = null;

  private buildDish(ctx: SceneContext, d: { from: string; to: string }): void {
    const rows: { at: Anchor; out: Vec3 }[][] = [];
    const thickness: number[] = [];
    for (const v of vertebraRange(d.from, d.to)) {
      const f = ctx.frame(v);
      const g = ctx.geometry?.(v);
      if (!f || !g) continue;
      const [sup, inf] = ["sup", "inf"].map((e) => toLocal(f, restPoint(ctx, `${v}_${e}_ant`))[1]);
      const ac = (f.aAnt + f.aPost) / 2;
      DISH_LEVELS.forEach(([t, h], i) => {
        const u = sup + (inf - sup) * t;
        const row: { at: Anchor; out: Vec3 }[] = [];
        for (let j = 0; j <= DISH_COLS; j++) {
          // 椎体の軸から放射状に見た角度 (前方 0、患者の右が負)
          const th = THREE.MathUtils.degToRad(DISH_ARC[0] + ((DISH_ARC[1] - DISH_ARC[0]) * j) / DISH_COLS);
          const out: Vec3 = [Math.sin(th), 0, Math.cos(th)];
          const ellipse = 1 / Math.hypot(out[0] / f.halfWidth, out[2] / (f.depth / 2));
          const dir = [0, 1, 2].map((k) => f.left[k] * out[0] + f.ant[k] * out[2]) as Vec3;
          const r = lastExit(g, fromLocal(f, [0, u, ac]), dir, ellipse * 1.35) ?? ellipse;
          row.push({ at: { bone: v, rest: true, p: fromLocal(f, [out[0] * r, u, ac + out[2] * r]) }, out: dir });
        }
        rows.push(row);
        thickness.push(h);
        // 上端・下端の椎体では、半分の高さで終わる
        if (v === d.from && i < 2) rows.pop(), thickness.pop();
        if (v === d.to && i > 2) rows.pop(), thickness.pop();
      });
    }
    if (rows.length < 4) return;
    const [R, C] = [(rows.length - 1) * DISH_SUB + 1, DISH_COLS + 1];
    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.BufferAttribute(new Float32Array(2 * R * C * 3), 3));
    const idx: number[] = [];
    for (let i = 0; i < R - 1; i++) {
      for (let j = 0; j < C - 1; j++) {
        // 列は患者の左へ、行は下へ並ぶ
        const k = i * C + j;
        idx.push(k, k + C, k + 1, k + 1, k + C, k + C + 1);
        const m = R * C + k;
        idx.push(m, m + 1, m + C, m + 1, m + C + 1, m + C);
      }
    }
    geom.setIndex(idx);
    const mesh = new THREE.Mesh(geom, this.mat(MATERIALS.ossification()));
    mesh.name = "dish";
    this.name("dish", mesh);
    mesh.frustumCulled = false;
    this.group.add(mesh);
    this.dish = { geom, rows, thickness };
  }

  private updateDish(ctx: SceneContext): void {
    const d = this.dish;
    if (!d) return;
    const pos = d.geom.getAttribute("position") as THREE.BufferAttribute;
    const S = d.rows.length;
    const R = (S - 1) * DISH_SUB + 1;
    const C = DISH_COLS + 1;
    const p = new THREE.Vector3();
    const grown = this.size("dish");
    for (let j = 0; j < C; j++) {
      const pts = d.rows.map((r) => anchorWorld(ctx, r[j].at));
      const outs = d.rows.map((r) => anchorDir(ctx, r[j].at.bone, r[j].at.p, r[j].out));
      const curve = new THREE.CatmullRomCurve3(pts);
      const base = Array.from({ length: R }, (_, i) => curve.getPoint(i / (R - 1)));
      // 表面は椎体のくびれや終板の縁を拾わず、なだらかに流れる
      const smooth = relax(base, 24);
      const section = opllSection((j / DISH_COLS) * 2 - 1);
      for (let i = 0; i < R; i++) {
        const x = i / DISH_SUB;
        const s = Math.min(S - 2, Math.floor(x));
        const w = x - s;
        const out = outs[s].clone().lerp(outs[s + 1], w).normalize();
        const e = w * w * (3 - 2 * w);
        const t = d.thickness[s] + (d.thickness[s + 1] - d.thickness[s]) * e;
        const h = Math.max(0.3 * t, t + p.copy(smooth[i]).sub(base[i]).dot(out)) * section * opllTaper(i / (R - 1), 0.12) * grown;
        // 縁は骨の中へわずかに沈めて、すき間を見せない
        p.copy(base[i]).addScaledVector(out, h - 0.4);
        pos.setXYZ(i * C + j, p.x, p.y, p.z);
        p.copy(base[i]).addScaledVector(out, -0.6);
        pos.setXYZ(R * C + i * C + j, p.x, p.y, p.z);
      }
    }
    pos.needsUpdate = true;
    d.geom.computeVertexNormals();
    d.geom.computeBoundingSphere();
  }

  /** 神経根の名前 (重ならないようにビューアが置き直す)。 */
  get labels(): CSS2DObject[] {
    return this.roots?.labels ?? [];
  }

  /** 水平断で、半透明でも切り口を不透明に張るもの (椎間板・ヘルニア・黄色靱帯・膿瘍)。 */
  get solidSectionMeshes(): THREE.Mesh[] {
    return [...(this.hips?.cartilage ?? []), ...this.group.children, ...this.extra].filter((o): o is THREE.Mesh => /^(disc|hip-cartilage|hernia|flavum|oyl|epidural-abscess|abscess)-?/.test(o.name));
  }

  /** 水平断で、ほかの切り口の下に張るもの (硬膜管)。 */
  get underSectionMeshes(): THREE.Mesh[] {
    return this.cord?.dura ? [this.cord.dura] : [];
  }

  /** 水平断で切り口に面を張るもの (脊髄・神経根・骨化巣・嚢腫・硬膜の内の腫瘍)。 */
  get sectionMeshes(): THREE.Mesh[] {
    const opll = this.group.children.filter((o): o is THREE.Mesh => (o.name === "ossification" || o.name === "epidural-hematoma") && this.opll.some((x) => x.geom === (o as THREE.Mesh).geometry));
    return [...(this.hips?.spurs ?? []), ...(this.cord?.cord ? [this.cord.cord] : []), ...(this.cord?.syrinx ? [this.cord.syrinx] : []), ...(this.cord?.filum ?? []).filter((x) => x.visible), ...(this.cord?.patch ? [this.cord.patch] : []), ...opll, ...this.group.children.filter((o): o is THREE.Mesh => o.name === "dish"), ...this.extra.filter((o): o is THREE.Mesh => /^(cyst-|pannus-|contusion-|tumor-intradural|tumor-sacral|tumor-dumbbell|vacuum-|tonsil-)/.test(o.name)), ...(this.roots?.meshes ?? [])];
  }

  update(ctx: SceneContext): void {
    this.updateDiscs(ctx);
    this.updateCord(ctx);
    this.updateFlavum(ctx);
    this.updateOpll(ctx);
    this.roots?.update(ctx);
    this.hips?.update(ctx);
    this.updateDish(ctx);
  }

  dispose(): void {
    this.roots?.dispose();
    this.hips?.dispose();
    this.group.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).geometry.dispose();
    });
    for (const e of this.extra) {
      e.removeFromParent();
      (e as THREE.Mesh).geometry?.dispose();
    }
    this.group.removeFromParent();
    for (const m of this.materials) m.dispose();
  }
}

