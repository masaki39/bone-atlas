import { DISTALIZATION } from "./patellaHeight";
import type { GustiloType } from "./compartments";
import { KNEE_FLEXION_PIVOT } from "./flexors";
import { patellaShift } from "./kneeContracture";
import { fromLocal, toLocal, vertebraFrame, type Axes, type Local } from "./anatomy";
import type { Atlas } from "./atlas";
import type { CutPlane, CutTree, PieceLabel } from "./deform";
import { forearmAxes } from "./measures";
import type { FragmentSpec, FractureSpec } from "./scene";
import type { Side, Vec3 } from "./types";
import { add, cross, distance, dot, normalize, scale, sub } from "./vec";

/*
 * 椎骨以外の骨 (四肢・骨盤) の骨折。骨の局所座標 (l: 外側, u: 近位, a: 前) で骨折面と骨片の動きを書く。
 * 右の骨では l を裏返すので、左右とも同じ数で書ける。three.js に依存しない純関数。
 */

const cache = new WeakMap<Atlas, Map<string, Axes | null>>();

/** 四肢の骨の局所座標系。ランドマークが足りなければ null。大腿骨と、膝から下 (脛骨・腓骨・足の骨。どれも同じ座標系: 原点は膝の中心)、寛骨 (原点は骨頭の中心、向きは体の軸)、前腕と手 (原点は橈骨の遠位端から 5 cm。a は掌側)、上腕骨 (原点は骨頭の中心。正面は骨頭の後捻に合わせる)、鎖骨 (原点は骨幹の中央。l は肩峰端へ、u は上へ)。"heel_L" は骨ではなく、踵骨の骨折を書くための座標系 (原点は後距踵関節面の最高点、a は足の前)。 */
export function limbAxes(atlas: Atlas, bone: string): Axes | null {
  let m = cache.get(atlas);
  if (!m) cache.set(atlas, (m = new Map()));
  if (!m.has(bone)) m.set(bone, computeAxes(atlas, bone));
  return m.get(bone)!;
}

/** 骨折の骨片の動きを書いた座標系。 */
export const fractureAxes = (atlas: Atlas, spec: FractureSpec): Axes | null => limbAxes(atlas, spec.frame ?? spec.bone);

function computeAxes(atlas: Atlas, bone: string): Axes | null {
  // 椎骨は椎体の中心を原点とする局所座標 (l: 左, u: 上, a: 前)
  const vertebra = /^[CTL]\d+$/.test(bone) ? vertebraFrame(atlas, bone) : null;
  if (vertebra) return { origin: vertebra.origin, left: vertebra.left, up: vertebra.up, ant: vertebra.ant };
  const [name, side] = bone.split("_");
  if (name === "tibia" || name === "fibula" || atlas.bones.get(bone)?.group === "foot") return legAxes(atlas, side as Side);
  if (["forearm", "hand"].includes(atlas.bones.get(bone)?.group ?? "")) {
    const get = (id: string) => atlas.landmark(id).position;
    return atlas.landmarks.has(`radial_shaft_lateral_${side}`) ? forearmAxes(get, side as Side) : null;
  }
  // 手の骨の長軸に沿った座標系: 原点・近位・橈側の 3 点から作る (a は掌側)
  const ray = name === MC5_FRAME ? ["metacarpal5_head", "metacarpal5_base", "metacarpal5_radial"] : name === MC4_FRAME ? ["metacarpal4_head", "metacarpal4_base", "metacarpal4_radial"] : name === THUMB_FRAME ? ["thumb_mp", "thumb_axis", "thumb_radial"] : name === DIP_FRAME ? ["finger2_dip", "finger2_dip_axis", "finger2_dip_radial"] : name === PIP_FRAME ? ["finger2_pip", "finger2_pip_axis", "finger2_pip_radial"] : name === PP_FRAME ? ["finger2_pp", "finger2_pp_axis", "finger2_pp_radial"] : /^finger[2-5]Mp$/.test(name) ? ["mp", "mp_axis", "mp_radial"].map((x) => `${name.slice(0, 7)}_${x}`) : null;
  if (ray && atlas.landmarks.has(`${ray[0]}_${side}`)) {
    const [origin, base, radial] = ray.map((x) => atlas.landmark(`${x}_${side}`).position);
    const up = normalize(sub(base, origin));
    const w = sub(radial, origin);
    const left = normalize(sub(w, scale(up, dot(w, up))));
    return { origin, left, up, ant: scale(cross(left, up), side === "R" ? -1 : 1) };
  }
  // 橈骨頭: 原点は橈骨頭の中心、u は頸部の軸 (近位)、a は前、l は外側
  if (name === "radialHead" && atlas.landmarks.has(`radial_neck_axis_${side}`)) {
    const [c, neck] = ["head_center", "neck_axis"].map((x) => atlas.landmark(`radial_${x}_${side}`).position);
    const up = normalize(sub(c, neck));
    const ant = normalize(sub([0, 0, 1], scale(up, up[2])));
    return { origin: c, left: scale(cross(up, ant), side === "R" ? -1 : 1), up, ant };
  }
  if (name === "humerus" && atlas.landmarks.has(`humeral_shaft_prox_${side}`)) {
    const [head, prox, dist] = ["head_center", "shaft_prox", "shaft_dist"].map((x) => atlas.landmark(`humeral_${x}_${side}`).position);
    const up = normalize(sub(prox, dist));
    const w = sub(prox, head);
    const left = normalize(sub(w, scale(up, dot(w, up))));
    return { origin: head, left, up, ant: scale(cross(left, up), side === "R" ? -1 : 1) };
  }
  if (name === "heel" && atlas.landmarks.has(`calcaneal_facet_${side}`)) {
    const leg = legAxes(atlas, side as Side);
    if (!leg) return null;
    const [ant, facet, tub] = ["ant_process", "facet", "tuberosity"].map((x) => atlas.landmark(`calcaneal_${x}_${side}`).position);
    const w = sub(ant, tub);
    const fwd = normalize(sub(w, scale(leg.up, dot(w, leg.up))));
    return { origin: facet, left: scale(cross(leg.up, fwd), side === "R" ? -1 : 1), up: leg.up, ant: fwd };
  }
  // 母趾の MTP 関節 (強剛母趾を書く座標系): 原点は第1中足骨の骨頭の中心、a は中足骨の軸の遠位、u は背側
  if (name === "mtp1" && atlas.landmarks.has(`metatarsal1_head_${side}`)) {
    const [base, head] = ["base", "head"].map((x) => atlas.landmark(`metatarsal1_${x}_${side}`).position);
    const ant = normalize(sub(head, base));
    const left = normalize(sub([1, 0, 0], scale(ant, ant[0])));
    return { origin: head, left: scale(left, side === "R" ? -1 : 1), up: cross(ant, left), ant };
  }
  // 第2趾の座標系: 原点は第2中足骨の骨頭の中心、a は基節骨の長軸の遠位、u は背側
  if (name === "toe2Axis" && atlas.landmarks.has(`toe2_axis_${side}`)) {
    const [head, tip] = [`metatarsal2_head_${side}`, `toe2_axis_${side}`].map((x) => atlas.landmark(x).position);
    const ant = normalize(sub(tip, head));
    const left = normalize(sub([1, 0, 0], scale(ant, ant[0])));
    return { origin: head, left: scale(left, side === "R" ? -1 : 1), up: cross(ant, left), ant };
  }
  // 第5中足骨の長軸に沿った座標系: a は基部から骨頭へ、原点は基部の端
  if (name === "ray5" && atlas.landmarks.has(`metatarsal5_base_${side}`)) {
    const [base, head] = ["base", "head"].map((x) => atlas.landmark(`metatarsal5_${x}_${side}`).position);
    const ant = normalize(sub(head, base));
    const left = normalize(sub([1, 0, 0], scale(ant, ant[0])));
    const up = cross(ant, left);
    return { origin: base, left: scale(left, side === "R" ? -1 : 1), up, ant };
  }
  // 第2中足骨の長軸に沿った座標系: 原点は骨頭の中心、a は遠位、u は背側
  if (name === "ray2" && atlas.landmarks.has(`metatarsal2_head_${side}`)) {
    const [base, head] = ["base", "head"].map((x) => atlas.landmark(`metatarsal2_${x}_${side}`).position);
    const ant = normalize(sub(head, base));
    const left = normalize(sub([1, 0, 0], scale(ant, ant[0])));
    return { origin: head, left: scale(left, side === "R" ? -1 : 1), up: cross(ant, left), ant };
  }
  // 膝蓋骨と肘: 向きは体の軸、原点は膝蓋骨の中心と滑車切痕の底
  const center = name === "patella" ? `patella_center_${side}` : name === "elbow" ? `trochlear_notch_${side}` : "";
  if (center && atlas.landmarks.has(center)) {
    return { origin: atlas.landmark(center).position, left: [side === "R" ? -1 : 1, 0, 0], up: [0, 1, 0], ant: [0, 0, 1] };
  }
  // 関節窩 (肩甲骨の骨折を書く座標系): l は関節窩の面の外向き、a は前縁の向き
  if (name === "glenoid" && atlas.landmarks.has(`glenosphere_center_${side}`)) {
    const [c, ball, peg] = ["glenoid_center", "glenosphere_center", "glenosphere_peg_tip"].map((x) => atlas.landmark(`${x}_${side}`).position);
    const left = normalize(sub(ball, peg));
    const up = normalize(sub([0, 1, 0], scale(left, left[1])));
    return { origin: c, left, up, ant: scale(cross(left, up), side === "R" ? -1 : 1) };
  }
  if (name === "clavicle" && atlas.landmarks.has(`clavicle_mid_${side}`)) {
    const [med, lat, mid] = ["medial_end", "lateral_end", "mid"].map((x) => atlas.landmark(`clavicle_${x}_${side}`).position);
    const left = normalize(sub(lat, med));
    const up = normalize(sub([0, 1, 0], scale(left, left[1])));
    return { origin: mid, left, up, ant: scale(cross(left, up), side === "R" ? -1 : 1) };
  }
  if (name === "hip" && atlas.landmarks.has(`femoral_head_center_${side}`)) {
    return { origin: atlas.landmark(`femoral_head_center_${side}`).position, left: [side === "R" ? -1 : 1, 0, 0], up: [0, 1, 0], ant: [0, 0, 1] };
  }
  if (name !== "femur" || !atlas.landmarks.has(`femoral_shaft_prox_${side}`)) return null;
  const p = (id: string) => atlas.landmark(`${id}_${side}`).position;
  const [head, neck, prox, dist] = [p("femoral_head_center"), p("femoral_neck_center"), p("femoral_shaft_prox"), p("femoral_shaft_dist")];
  const up = normalize(sub(prox, dist));
  // 頸部の軸を含む面を「正面」とし、原点は骨幹の軸の上で頸部の軸にいちばん近い点にする
  const d = normalize(sub(neck, head));
  const left = normalize(sub(d, scale(up, dot(d, up))));
  const ant = scale(cross(left, up), (side as Side) === "R" ? -1 : 1);
  const w = sub(head, prox);
  const origin = add(prox, scale(up, dot(w, up) - (dot(w, left) * dot(d, up)) / dot(d, left)));
  return { origin, left, up, ant };
}

function legAxes(atlas: Atlas, side: Side): Axes | null {
  const ids = ["knee_center", "ankle_center", "tibial_plateau_medial", "tibial_plateau_lateral"].map((x) => `${x}_${side}`);
  if (!ids.every((id) => atlas.landmarks.has(id))) return null;
  const [knee, ankle, med, lat] = ids.map((id) => atlas.landmark(id).position);
  const up = normalize(sub(knee, ankle));
  const w = sub(lat, med);
  const left = normalize(sub(w, scale(up, dot(w, up))));
  return { origin: knee, left, up, ant: scale(cross(left, up), side === "R" ? -1 : 1) };
}

/** 骨を滑らかに曲げたあとの点 (`FractureSpec.bend` と `turn`、`bump`、`flatten`、`tether`、`twist`、`waist`、`protrude`)。 */
export function bendPoint(spec: FractureSpec, f: Axes, p: Vec3): Vec3 {
  const { bend: b, turn, bump, flatten, tether, twist, stretch, shrink, waist, neck, protrude, bow, hollow } = spec;
  if (shrink && (shrink.length !== 1 || shrink.width !== 1)) {
    const [l, u, a] = sub(toLocal(f, p), shrink.center);
    p = fromLocal(f, add(shrink.center, [l * shrink.width, u * shrink.length, a * shrink.width]));
  }
  if (stretch?.amount) {
    const [l, u, a] = toLocal(f, p);
    const longer = stretch.zones.reduce((sum, [from, to, mm]) => sum + mm * Math.max(0, Math.min(1, (from - u) / (from - to))), 0);
    if (longer) p = fromLocal(f, [l, u - longer * stretch.amount, a]);
  }
  if (waist?.amount) {
    const [l, u, a] = toLocal(f, p);
    const w = 1 - waist.amount * Math.max(0, 1 - ((u - waist.at[1]) / waist.half) ** 2) ** 2;
    if (w !== 1) p = fromLocal(f, [waist.at[0] + (l - waist.at[0]) * w, u, waist.at[2] + (a - waist.at[2]) * w]);
  }
  if (neck?.angle) {
    const q = sub(toLocal(f, p), neck.pivot);
    const t = Math.max(0, Math.min(1, (dot(q, neck.dir) - neck.from) / (neck.to - neck.from)));
    const r = (neck.angle * t * t * (3 - 2 * t) * Math.PI) / 180;
    if (r) p = fromLocal(f, add(neck.pivot, [q[0] * Math.cos(r) - q[1] * Math.sin(r), q[0] * Math.sin(r) + q[1] * Math.cos(r), q[2]]));
  }
  if (twist?.angle) {
    const [l, u, a] = toLocal(f, p);
    const r = (twist.angle * Math.max(0, Math.min(1, (twist.from - u) / (twist.from - twist.to))) * Math.PI) / 180;
    p = fromLocal(f, [l * Math.cos(r) + a * Math.sin(r), u, a * Math.cos(r) - l * Math.sin(r)]);
  }
  if (tether?.amount) {
    const [l, u, a] = toLocal(f, p);
    const t = Math.max(0, Math.min(1, (tether.from - u) / (tether.from - tether.to)));
    const rise = tether.slope[0] * Math.max(0, tether.edge[0] - l) + tether.slope[1] * Math.max(0, a - tether.edge[1]);
    p = fromLocal(f, [l, u + tether.amount * t * t * (3 - 2 * t) * rise, a]);
  }
  if (flatten?.amount) {
    const { center, base, loss, lateral, widen, amount } = flatten;
    const [l, u, a] = sub(toLocal(f, p), center);
    const smooth = (x: number) => Math.max(0, Math.min(1, x)) ** 2 * (3 - 2 * Math.max(0, Math.min(1, x)));
    // 骨頭 (半径 25 mm まで) に効かせ、頸部と大転子へ向けて消す
    const w = amount * smooth((38 - Math.hypot(l, u, a)) / 13);
    const shorter = 1 - w * (loss + lateral * smooth((l + 4) / 16));
    p = fromLocal(f, add(center, [l * (l > 0 ? 1 + widen * w : 1), u > base ? base + (u - base) * shorter : u, a * (1 + widen * w)]));
  }
  if (bump?.swell && (bump.amount || bump.twin?.amount)) {
    // 皮質の肥厚: center (骨の表面) から radius までを dir の向きへ厚くし、縁へ向けてなだらかに消す
    const w = Math.max(0, 1 - (Math.hypot(...sub(toLocal(f, p), bump.center ?? [0, 0, 0])) / bump.radius) ** 2) ** 2;
    const { twin } = bump;
    const v = twin?.amount ? Math.max(0, 1 - (Math.hypot(...sub(toLocal(f, p), twin.center)) / bump.radius) ** 2) ** 2 : 0;
    const rise = bump.rise * (bump.amount * w + (twin?.amount ?? 0) * v);
    if (rise) p = fromLocal(f, add(toLocal(f, p), scale(normalize(bump.dir), rise)));
  } else if (bump?.amount) {
    const c = bump.center ?? [0, 0, 0];
    const q = sub(toLocal(f, p), c);
    const r = Math.hypot(...q);
    if (r > 1 && r < 2 * bump.radius) {
      const psi = (Math.acos(Math.max(-1, Math.min(1, dot(q, bump.dir) / r / Math.hypot(...bump.dir)))) * 180) / Math.PI;
      const t = Math.max(0, 1 - psi / bump.half);
      const top = bump.radius - 4 + (4 + bump.rise) * t * t * (3 - 2 * t);
      // center を決めた膨らみは、範囲の外の点 (骨の中のアンカーなど) を動かさないように縁でならす
      const edge = bump.center ? Math.min(1, t * 4) : 1;
      if (top > r) p = fromLocal(f, add(c, scale(q, 1 + ((top - r) * bump.amount * edge) / r)));
    }
  }
  if (hollow?.amount) {
    const local = toLocal(f, p);
    if (Math.hypot(...sub(local, hollow.near.center)) < hollow.near.radius) {
      const [q, d] = [sub(local, hollow.center), normalize(hollow.dir)];
      const [along, inside] = [dot(q, d), hollow.radius ** 2 - dot(q, q)];
      if (inside > 0) p = fromLocal(f, add(local, scale(d, hollow.amount * (Math.sqrt(along * along + inside) - along))));
    }
  }
  if (protrude?.amount) {
    const q = toLocal(f, p);
    const r = Math.hypot(...q);
    const fade = (x: number) => 1 - Math.max(0, Math.min(1, x)) ** 2 * (3 - 2 * Math.max(0, Math.min(1, x)));
    const psi = r > 1 ? (Math.acos(Math.max(-1, Math.min(1, dot(q, protrude.dir) / r / Math.hypot(...protrude.dir)))) * 180) / Math.PI : 0;
    const w = protrude.amount * fade((psi - 66) / 34) * fade((r - 38) / 37);
    if (w) p = fromLocal(f, add(q, scale(normalize(protrude.dir), protrude.depth * w)));
  }
  if (turn?.angle) {
    const [l, u, a] = toLocal(f, p);
    const t = Math.max(0, Math.min(1, (turn.to - Math.hypot(l, u, a)) / (turn.to - turn.from)));
    const r = (turn.angle * t * t * (3 - 2 * t) * Math.PI) / 180;
    p = fromLocal(f, [l * Math.cos(r) - u * Math.sin(r), l * Math.sin(r) + u * Math.cos(r), a]);
  }
  for (const x of [bow, b]) {
    if (!x?.angle) continue;
    const [l, u, a] = toLocal(f, p);
    const t = Math.max(0, Math.min(1, (x.from - u) / (x.from - x.to)));
    const r = (x.angle * t * t * (3 - 2 * t) * Math.PI) / 180;
    const mid = (x.from + x.to) / 2;
    const at = "at" in x ? x.at : 0;
    p = fromLocal(f, [at + (l - at) * Math.cos(r) - (u - mid) * Math.sin(r), mid + (l - at) * Math.sin(r) + (u - mid) * Math.cos(r), a]);
  }
  return p;
}

const flip = ({ n, k }: CutPlane): CutPlane => ({ n: [-n[0], -n[1], -n[2]], k: -k });

/** 骨片を順に切り出す木。前にあるものほど優先し、planes が空の骨片は残り全部。whole の骨片は含めない。 */
export function fractureTree(spec: FractureSpec): CutTree {
  return spec.fragments.reduceRight<CutTree>(
    (rest, f, i) => f.whole ? rest : f.planes.reduceRight<CutTree>((tree, plane) => ({ plane: flip(plane), below: tree, above: rest }), `frag${i}`),
    "keep",
  );
}

/** 点が属する骨片の番号。どれでもなければ -1。 */
export function fragmentAt(spec: FractureSpec, f: Axes, p: Vec3): number {
  const q = toLocal(f, p);
  return spec.fragments.findIndex((x) => x.planes.every(({ n, k }) => n[0] * q[0] + n[1] * q[1] + n[2] * q[2] > k));
}

export const fragmentIndex = (label: PieceLabel): number => (label.startsWith("frag") ? Number(label.slice(4)) : -1);

/** 骨片の動きを骨の上の点に当てる。回転は u (回旋) → a (内外反) → l (屈曲) の順。 */
export function moveFragment(m: FragmentSpec, f: Axes, p: Vec3): Vec3 {
  const pivot = m.pivot ?? [0, 0, 0];
  let [l, u, a] = toLocal(f, p).map((v, i) => v - pivot[i]);
  const [rl, ru, ra] = (m.rotate ?? [0, 0, 0]).map((d) => (d * Math.PI) / 180);
  [l, a] = [l * Math.cos(ru) + a * Math.sin(ru), a * Math.cos(ru) - l * Math.sin(ru)];
  [l, u] = [l * Math.cos(ra) - u * Math.sin(ra), l * Math.sin(ra) + u * Math.cos(ra)];
  [u, a] = [u * Math.cos(rl) - a * Math.sin(rl), u * Math.sin(rl) + a * Math.cos(rl)];
  const s = m.shift ?? [0, 0, 0];
  return fromLocal(f, [l + pivot[0] + s[0], u + pivot[1] + s[1], a + pivot[2] + s[2]]);
}

/** 骨折 (と曲がり) のあとの点の位置。 */
export function fracturedPoint(specs: FractureSpec[], atlas: Atlas, bone: string, p: Vec3): Vec3 {
  const spec = specs.find((x) => x.bone === bone);
  const f = spec ? fractureAxes(atlas, spec) : null;
  if (!spec || !f) return p;
  const q = bendPoint(spec, f, p);
  const i = fragmentAt(spec, f, q);
  return i < 0 ? q : moveFragment(spec.fragments[i], f, q);
}

const mix = (a: Local | undefined, b: Local | undefined, t: number): Local => [0, 1, 2].map((i) => (a?.[i] ?? 0) + ((b?.[i] ?? 0) - (a?.[i] ?? 0)) * t) as Local;

/** 前と後の骨片の対応を決めるのに使う、骨の形。vertices は骨の頂点 (atlas 座標、x・y・z の並び) */
export interface FractureShapes {
  atlas: Atlas;
  vertices: (bone: string) => ArrayLike<number> | undefined;
}

const samePlanes = (a: FragmentSpec, b: FragmentSpec) => JSON.stringify(a.planes) === JSON.stringify(b.planes);

/**
 * base の骨片が、もう一方の状態 spec でどう動いているか (base の座標系で)。
 * 範囲が同じ骨片があればそれ。なければ、骨の頂点がいちばん多く入っている骨片。形が分からなければ、残り全部の骨片の一部だったとみなす。
 */
function motionIn(spec: FractureSpec | undefined, own: FractureSpec, i: number, shapes?: FractureShapes): FragmentSpec | undefined {
  if (!spec) return undefined;
  if (spec === own) return own.fragments[i];
  const rest = spec.fragments.find((x) => !x.planes.length);
  const same = spec.frame === own.frame ? spec.fragments.find((x) => samePlanes(x, own.fragments[i])) : undefined;
  const [f, g] = shapes ? [fractureAxes(shapes.atlas, spec), fractureAxes(shapes.atlas, own)] : [null, null];
  if (same || !f || !g) return same ?? rest;
  const points = shapes!.vertices(spec.bone) ?? [];
  const votes = spec.fragments.map(() => 0);
  // 粗く拾えば十分
  const step = 3 * Math.max(1, Math.floor(points.length / 3 / 4000));
  for (let k = 0; k + 2 < points.length; k += step) {
    const p: Vec3 = [points[k], points[k + 1], points[k + 2]];
    if (fragmentAt(own, g, p) !== i) continue;
    const j = fragmentAt(spec, f, p);
    if (j >= 0 && !spec.fragments[j].removed) votes[j]++;
  }
  const most = Math.max(...votes);
  const part = most > 0 ? spec.fragments[votes.indexOf(most)] : rest;
  if (!part || spec.frame === own.frame) return part;
  // 座標系が違うので、同じ動きを base の座標系で書き直す
  const at = (v: Local) => toLocal(g, moveFragment(part, f, fromLocal(g, v)));
  const o = at([0, 0, 0]);
  const axis = (v: Local) => at(v).map((x, k) => x - o[k]) as Vec3;
  return { ...part, pivot: [0, 0, 0], rotate: eulerOf(axis([1, 0, 0]), axis([0, 1, 0]), axis([0, 0, 1])), shift: o };
}

/** 骨片の対応は動きの間変わらないので覚えておく */
const matched = new WeakMap<FractureSpec, WeakMap<FractureSpec, (FragmentSpec | undefined)[]>>();
function motionsIn(spec: FractureSpec | undefined, own: FractureSpec, shapes?: FractureShapes): (FragmentSpec | undefined)[] {
  const find = () => own.fragments.map((_, i) => motionIn(spec, own, i, shapes));
  if (!spec || !shapes) return find();
  const by = matched.get(spec) ?? matched.set(spec, new WeakMap()).get(spec)!;
  return by.get(own) ?? by.set(own, find()).get(own)!;
}

/** 支点を変えても同じ動きになるずれ。前と後で支点が違う骨片が、動き始めに飛ばないようにする。 */
const repivot = (m: FragmentSpec, pivot: Local = [0, 0, 0]): Local | undefined => {
  const from = m.pivot ?? [0, 0, 0];
  if (!m.rotate || from.every((v, i) => v === pivot[i])) return m.shift;
  const to = composeTurns([m]).shift; // 原点を支点にしたときのずれ
  const back = composeTurns([{ pivot, rotate: m.rotate }]).shift;
  return [0, 1, 2].map((i) => to[i] - back[i]) as Local;
};

/** 2 つの状態の間。片方にしかない骨折は、転位のない所から (所へ) 動く。骨折線は to のもの。shapes を渡すと、骨折線が前と後で違っても、骨片が前にあった所から動く。 */
export function lerpFractures(from: FractureSpec[], to: FractureSpec[], t: number, shapes?: FractureShapes): FractureSpec[] {
  const bones = new Set([...from, ...to].map((x) => x.bone));
  return [...bones].map((bone) => {
    const [a, b] = [from.find((x) => x.bone === bone), to.find((x) => x.bone === bone)];
    const bend = b?.bend ?? a?.bend;
    const angle = (a?.bend?.angle ?? 0) + ((b?.bend?.angle ?? 0) - (a?.bend?.angle ?? 0)) * t;
    const bow = b?.bow ?? a?.bow;
    const turn = b?.turn ?? a?.turn;
    const turned = (a?.turn?.angle ?? 0) + ((b?.turn?.angle ?? 0) - (a?.turn?.angle ?? 0)) * t;
    const bump = b?.bump ?? a?.bump;
    const amount = (a?.bump?.amount ?? 0) + ((b?.bump?.amount ?? 0) - (a?.bump?.amount ?? 0)) * t;
    const twin = b?.bump?.twin ?? a?.bump?.twin;
    const twinned = (a?.bump?.twin?.amount ?? 0) + ((b?.bump?.twin?.amount ?? 0) - (a?.bump?.twin?.amount ?? 0)) * t;
    const tether = b?.tether ?? a?.tether;
    const twist = b?.twist ?? a?.twist;
    const stretch = b?.stretch ?? a?.stretch;
    const waist = b?.waist ?? a?.waist;
    const neck = b?.neck ?? a?.neck;
    const shrink = b?.shrink ?? a?.shrink;
    const size = (k: "length" | "width") => (a?.shrink?.[k] ?? 1) + ((b?.shrink?.[k] ?? 1) - (a?.shrink?.[k] ?? 1)) * t;
    const protrude = b?.protrude ?? a?.protrude;
    const [holeA, holeB] = [a?.hollow ?? b?.hollow, b?.hollow ?? a?.hollow];
    const [flatA, flatB] = [a?.flatten, b?.flatten];
    const flat = (k: "loss" | "lateral" | "widen") => {
      const [x, y] = [flatA, flatB].map((s) => (s ? s[k] * s.amount : 0));
      return x + (y - x) * t;
    };
    const own = (b ?? a)!;
    const frame = own.frame;
    const [before, after] = [motionsIn(a, own, shapes), motionsIn(b, own, shapes)];
    return {
      bone,
      ...(frame && { frame }),
      ...(bend && { bend: { ...bend, angle } }),
      ...(bow && { bow: { ...bow, angle: (a?.bow?.angle ?? 0) + ((b?.bow?.angle ?? 0) - (a?.bow?.angle ?? 0)) * t } }),
      ...(turn && { turn: { ...turn, angle: turned } }),
      ...(bump && { bump: { ...bump, amount, ...(twin && { twin: { ...twin, amount: twinned } }) } }),
      ...(stretch && { stretch: { ...stretch, amount: (a?.stretch?.amount ?? 0) + ((b?.stretch?.amount ?? 0) - (a?.stretch?.amount ?? 0)) * t } }),
      ...(waist && { waist: { ...waist, amount: (a?.waist?.amount ?? 0) + ((b?.waist?.amount ?? 0) - (a?.waist?.amount ?? 0)) * t } }),
      ...(shrink && { shrink: { ...shrink, length: size("length"), width: size("width") } }),
      ...(neck && { neck: { ...neck, angle: (a?.neck?.angle ?? 0) + ((b?.neck?.angle ?? 0) - (a?.neck?.angle ?? 0)) * t } }),
      ...(holeA && holeB && { hollow: { ...holeB, center: mix(holeA.center, holeB.center, t), radius: holeA.radius + (holeB.radius - holeA.radius) * t, amount: (a?.hollow?.amount ?? 0) + ((b?.hollow?.amount ?? 0) - (a?.hollow?.amount ?? 0)) * t } }),
      ...(protrude && { protrude: { ...protrude, amount: (a?.protrude?.amount ?? 0) + ((b?.protrude?.amount ?? 0) - (a?.protrude?.amount ?? 0)) * t } }),
      ...(twist && { twist: { ...twist, angle: (a?.twist?.angle ?? 0) + ((b?.twist?.angle ?? 0) - (a?.twist?.angle ?? 0)) * t } }),
      ...(tether && { tether: { ...tether, amount: (a?.tether?.amount ?? 0) + ((b?.tether?.amount ?? 0) - (a?.tether?.amount ?? 0)) * t } }),
      ...((flatA || flatB) && { flatten: { ...(flatB ?? flatA)!, loss: flat("loss"), lateral: flat("lateral"), widen: flat("widen"), amount: 1 } }),
      fragments: own.fragments.map((base, i): FragmentSpec => {
        const [p, q] = [before[i], after[i]];
        const pivot = q?.pivot ?? p?.pivot;
        return { ...base, pivot, rotate: mix(p?.rotate, q?.rotate, t), shift: mix(p && repivot(p, pivot), q?.shift, t), removed: p?.removed || q?.removed };
      }),
    };
  });
}

// ------------------------------------------------------------ 大腿骨近位部

/**
 * 大腿骨転子部骨折 (3 つの骨片: 骨頭・頸部、小転子、骨幹)。骨折線は大転子の内側から小転子へ向かう。
 * varus: 骨頭側の内反、external: 骨幹の外旋 (度)、shortening: 骨幹の上方への転位、lesser: 小転子の骨片のずれ (mm)。
 */
export function intertrochantericFracture(side: Side, m: { varus?: number; external?: number; shortening?: number; lateral?: number; lesser?: number } = {}): FractureSpec {
  const { varus = 0, external = 0, shortening = 0, lateral = 0, lesser = 0 } = m;
  return {
    bone: `femur_${side}`,
    fragments: [
      { planes: [{ n: [-0.906, 0.423, 0], k: 12 }], pivot: [-37, 32, 0], rotate: [0, 0, varus] },
      {
        planes: [{ n: [-0.6, 0, -0.8], k: 25 }, { n: [0, 1, 0], k: -52 }],
        shift: [-lesser * 0.8, lesser * 0.6, -lesser * 0.2],
      },
      { planes: [], rotate: [0, external, 0], shift: [lateral, shortening, 0] },
    ],
  };
}

/** 頸部骨折の面 (頸部の軸に直角) と、人工骨頭のための頸部の骨切り (小転子の上 1 cm あまり。大転子は残す) */
const NECK_FRACTURE: CutPlane = { n: [-0.761, 0.649, 0], k: 26.5 };
const NECK_OSTEOTOMY: CutPlane[] = [{ n: [-0.707, 0.707, 0], k: 3.5 }, { n: [-1, 0, 0], k: 4 }];

/**
 * 大腿骨頸部骨折 (骨頭と骨幹)。
 * tilt: 骨頭の内反 (+) / 外反 (−)、external: 骨幹の外旋 (度)、shortening: 骨幹の上方への転位、lateral: 外側への転位 (mm)。
 * resected: 人工骨頭のために、骨頭と頸部の残りを切除する。
 */
export function femoralNeckFracture(side: Side, m: { tilt?: number; external?: number; shortening?: number; lateral?: number; resected?: boolean } = {}): FractureSpec {
  const shaft: Pick<FragmentSpec, "rotate" | "shift"> = { rotate: [0, m.external ?? 0, 0], shift: [m.lateral ?? 0, m.shortening ?? 0, 0] };
  const removed = m.resected && { removed: true };
  return {
    bone: `femur_${side}`,
    fragments: [
      { planes: [NECK_FRACTURE], pivot: [-37, 32, 0], rotate: [0, 0, m.tilt ?? 0], ...removed },
      ...(m.resected ? [{ planes: NECK_OSTEOTOMY, ...shaft, removed: true }] : []),
      { planes: [], ...shaft },
    ],
  };
}

/** 頸部骨折の線を赤い薄い板で示す: 骨折の面から遠位へ 1.6 mm。I 型は内側の皮質がつながっているので、その手前で止める */
const NECK_LINE: CutPlane[] = [{ n: NECK_FRACTURE.n, k: NECK_FRACTURE.k - 1.6 }];
const NECK_LINE_END: CutPlane = { n: [0.649, 0.761, 0], k: -9 };

export type GardenType = 1 | 2 | 3 | 4;
/**
 * Garden 分類の 4 つの型 (正面像の分類)。骨頭は中心のまわりに回り、骨幹がずれる。
 * I: 骨頭が外反してはまり込む不完全な骨折。内側の皮質を支点にするので、骨幹もわずかに内側へ寄る。II: 完全な骨折で、ずれがない。
 * III: 骨頭が内反する (Garden index 160° → 135° は PMC10594693 の平均)。IV: 骨頭は寛骨臼の中で元の向きに戻り、骨幹だけがずれる。
 * I 型の外反と、骨幹のずれは推定。
 */
export function gardenFracture(side: Side, type: GardenType): FractureSpec {
  const m = {
    1: { tilt: -12, external: 0, shift: [-6.1, -0.4, 0] },
    2: { tilt: 0, external: 0, shift: [0, 0, 0] },
    3: { tilt: 25, external: 15, shift: [3, 10, 0] },
    4: { tilt: 0, external: 45, shift: [6, 24, 0] },
  }[type];
  const shaft: Pick<FragmentSpec, "rotate" | "shift"> = { rotate: [0, m.external, 0], shift: m.shift as Local };
  return {
    bone: `femur_${side}`,
    fragments: [
      { planes: [NECK_FRACTURE], pivot: [-37, 32, 0], rotate: [0, 0, m.tilt] },
      { planes: type === 1 ? [...NECK_LINE, NECK_LINE_END] : NECK_LINE, ...shaft, material: "stress" },
      { planes: [], ...shaft },
    ],
  };
}

export type PauwelsType = 1 | 2 | 3;
/** Pauwels 分類の図: 骨折線と水平のなす角 (度)。各型の範囲 (30° まで、30〜50°、50° 以上) から選んだ例 */
export const PAUWELS_ANGLES: Record<PauwelsType, number> = { 1: 25, 2: 40, 3: 65 };
/** 骨折線が通る、骨頭のすぐ下の頸部の点 (大腿骨の座標) */
export const PAUWELS_CENTER: Local = [-25.5, 21.7, 0];
/** 立った姿勢で、大腿骨の軸が鉛直から傾く角度 (度)。水平から測った角を大腿骨の座標に直すときに足す。モデルを測った値 */
export const FEMORAL_LEAN = 6.9;
/** Pauwels 分類の図で、骨頭の側に付ける色 */
export const PAUWELS_TINT = "#e9b949";
/**
 * 大腿骨頸部骨折の Pauwels 分類 (骨折線の傾き)。骨頭は動かず、骨幹が骨折線に沿って上と外側へずれる。
 * II 型は 2 mm、III 型は 9 mm ずれて内反する。ずれの量は推定
 */
export function pauwelsFracture(side: Side, type: PauwelsType): FractureSpec {
  const r = ((PAUWELS_ANGLES[type] + FEMORAL_LEAN) * Math.PI) / 180;
  const n: Local = [-Math.sin(r), Math.cos(r), 0];
  const slide = { 1: 0, 2: 2, 3: 9 }[type];
  return {
    bone: `femur_${side}`,
    fragments: [
      { planes: [{ n, k: n[0] * PAUWELS_CENTER[0] + n[1] * PAUWELS_CENTER[1] }], pivot: [-37, 32, 0], rotate: [0, 0, type === 3 ? 10 : 0], tint: PAUWELS_TINT },
      { planes: [], shift: [Math.cos(r) * slide - n[0] * 0.8, Math.sin(r) * slide - n[1] * 0.8, 0] },
    ],
  };
}

export type Ao31AType = "A1" | "A2" | "A3.1" | "A3.2" | "A3.3";
/** 転子部骨折の AO 分類の図の色: 骨頭の側・大転子の骨片・小転子の骨片 */
export const AO_31A_TINTS = ["#e9b949", "#5b9bd5", "#d9534f"] as const;
/**
 * 外側壁の厚さを測り始める点 (大腿骨の座標)。大転子の外側の隆起 (innominate tubercle) の 3 cm 下の外側の皮質。
 * 隆起の位置は、外側の皮質がいちばん張り出す高さとした (推定)。ここから骨幹に対して 135°、内側の上へ骨折線まで測る
 */
export const LATERAL_WALL: Local = [20, -22, 0];
const WALL_RISE: Local = [-Math.SQRT1_2, Math.SQRT1_2, 0];
/** 骨頭の側の主な骨折線。A2 は外側の皮質の低い所へ抜けるので、外側壁が薄くなる */
const PERTROCHANTERIC: CutPlane = { n: [-0.82, 0.5724, 0], k: 4 };
const THIN_WALL: CutPlane = { n: [-0.567, 0.8237, 0], k: -15.6 };
/** 逆斜: 小転子の上から、外側の下へ。横: 小転子の上を水平に */
const REVERSE_OBLIQUE: CutPlane = { n: [0.5547, 0.832, 0], k: -21.6 };
const TRANSVERSE: CutPlane = { n: [0, 1, 0], k: -20 };
/** 外側壁の厚さ (mm)。A3 は外側壁そのものが折れているので測らない */
export function lateralWallThickness(type: "A1" | "A2"): number {
  const { n, k } = type === "A1" ? PERTROCHANTERIC : THIN_WALL;
  const dot = (p: Local) => n[0] * p[0] + n[1] * p[1] + n[2] * p[2];
  return (k - dot(LATERAL_WALL)) / dot(WALL_RISE);
}
/** 骨折線まで測った線の端 (大腿骨の座標) */
export const lateralWallEnd = (type: "A1" | "A2"): Local => {
  const t = lateralWallThickness(type);
  return [LATERAL_WALL[0] + WALL_RISE[0] * t, LATERAL_WALL[1] + WALL_RISE[1] * t, 0];
};

/**
 * 大腿骨転子部骨折の AO/OTA 分類 (31A、2018 年版)。
 * A1: 2 つに割れ、外側壁が厚い。A2: 骨片が増え、外側壁が薄い。A3: 骨折線が外側壁を横切る (A3.1 逆斜、A3.2 横、A3.3 小転子の骨片もある)。
 * 骨片のずれは推定
 */
export function ao31AFracture(side: Side, type: Ao31AType): FractureSpec {
  const [HEAD, GREATER, LESSER] = AO_31A_TINTS;
  const pivot: Local = [-37, 32, 0];
  const lesser = (above: CutPlane): FragmentSpec => ({ planes: [{ n: [-0.6, 0, -0.8], k: 25 }, { n: [0, 1, 0], k: -52 }, flip(above)], shift: [-6, 6, -4], tint: LESSER });
  const fragments: FragmentSpec[] =
    type === "A1"
      ? [{ planes: [PERTROCHANTERIC], pivot, rotate: [0, 0, 5], shift: [-1, 1, 0], tint: HEAD }, { planes: [] }]
      : type === "A2"
        ? [
            { planes: [THIN_WALL, flip(PERTROCHANTERIC), { n: [1, 0, 0], k: -4 }], pivot: [12, 15, 0], rotate: [0, 0, -8], shift: [5, 5, -3], tint: GREATER },
            lesser(PERTROCHANTERIC),
            { planes: [THIN_WALL], pivot, rotate: [0, 0, 14], shift: [-1, 1, 0], tint: HEAD },
            { planes: [], shift: [0, 5, 0] },
          ]
        : [
            { planes: [type === "A3.2" ? TRANSVERSE : REVERSE_OBLIQUE], pivot, rotate: [0, 0, type === "A3.2" ? 0 : -4], shift: [2, 1, 0], tint: HEAD },
            ...(type === "A3.3" ? [{ ...lesser(REVERSE_OBLIQUE), shift: [-24, 14, -6] as Local }] : []),
            { planes: [], shift: type === "A3.2" ? [-8, -2, 0] : type === "A3.1" ? [-10, 3, 0] : [-14, 7, 0] },
          ];
  return { bone: `femur_${side}`, fragments };
}

export type EvansJensenType = 1 | 2 | 3 | 4 | 5;
/**
 * 大腿骨転子部骨折の Evans 分類 (Jensen の改変。骨片の数とずれで分ける)。色は AO 分類の図と同じ。
 * 1: 2 つに割れてずれがない。2: 2 つに割れてずれる。3: 大転子の骨片もある。4: 小転子の骨片もある。5: 4 つに割れる。骨折線の位置とずれは推定
 */
export function evansJensenFracture(side: Side, type: EvansJensenType): FractureSpec {
  const [HEAD, GREATER, LESSER] = AO_31A_TINTS;
  const pivot: Local = [-37, 32, 0];
  const greater = type === 3 || type === 5;
  const line = greater ? THIN_WALL : PERTROCHANTERIC;
  // 骨幹は骨折線に沿って上と外側へずれ、骨片どうしがめり込まないようにすこし離れる
  const slide = (d: number, gap: number): Local => [-line.n[0] * gap + line.n[1] * d, -line.n[1] * gap - line.n[0] * d, 0];
  const varus = { 1: 0, 2: 12, 3: 12, 4: 15, 5: 18 }[type];
  const fragments: FragmentSpec[] = [
    ...(greater ? [{ planes: [THIN_WALL, flip(PERTROCHANTERIC), { n: [1, 0, 0] as Local, k: 1 }], pivot: [12, 15, 0] as Local, rotate: [0, 0, -8] as Local, shift: [8, 6, -3] as Local, tint: GREATER }] : []),
    ...(type >= 4 ? [{ planes: [{ n: [-0.6, 0, -0.8] as Local, k: 25 }, { n: [0, 1, 0] as Local, k: -52 }, flip(PERTROCHANTERIC)], shift: [-9, 8, -5] as Local, tint: LESSER }] : []),
    { planes: [line], pivot, rotate: [0, 0, varus], shift: type === 1 ? [-0.7, 0.5, 0] : [-1, 1, 0], tint: HEAD },
    { planes: [], shift: type === 1 ? [0, 0, 0] : slide(type === 2 ? 9 : 6, greater ? 5 : 3.5) },
  ];
  return { bone: `femur_${side}`, fragments };
}

/** 主圧縮骨梁の向きを示す 3 本の線 (大腿骨の座標系。正面で骨幹の軸と 160° をなす)。u は骨盤・骨頭・頸部それぞれの下端と上端。本数と位置は模式 */
export const TRABECULAE = {
  depth: -9,
  slope: -Math.tan((20 * Math.PI) / 180),
  lines: [
    { at: -28.5, pelvis: [57, 76], head: [6.5, 45], neck: [-4, 2.5] },
    { at: -24, pelvis: [57, 84], head: [10, 48], neck: [-14, 6] },
    { at: -19.5, pelvis: [57, 84], head: [14, 49], neck: [-24, 10] },
  ],
} as const;
export const trabecula = (line: (typeof TRABECULAE.lines)[number], u: number): Local => [line.at + TRABECULAE.slope * (u + 1), u, TRABECULAE.depth];

/** 頸部の疲労骨折の線: 始まる縁の点と、骨折線の面に直角な向き・線の伸びる向き (前から見た面の中。位置と向きは推定) */
const NECK_STRESS = {
  /** 圧迫側: 下の縁 (内側皮質) から、斜め上へ */
  compression: { at: [-29.5, -3, 0], n: [-0.72, 0.694, 0], along: [0.694, 0.72, 0] },
  /** 緊張側: 上の縁から、縁にほぼ直角に下へ */
  tension: { at: [-7, 28, 0], n: [-0.927, 0.375, 0], along: [-0.375, -0.927, 0] },
} as const;
/** 大腿骨頸部の疲労骨折。length: 縁から線の先までの長さ (mm。この線に沿った頸部の幅は、圧迫側で約 40 mm) */
export function femoralNeckStress(side: Side, at: keyof typeof NECK_STRESS, length: number): FractureSpec {
  const line = NECK_STRESS[at];
  const [n, along] = [[...line.n], [...line.along]] as Local[];
  const [k, end] = [dot(n, line.at as unknown as Local), dot(along, line.at as unknown as Local) + length];
  const neg = (v: Local) => v.map((x) => -x) as Local;
  return {
    bone: `femur_${side}`,
    fragments: [{ planes: [{ n, k: k - 0.7 }, { n: neg(n), k: -k - 0.7 }, { n: neg(along), k: -end }], material: "stress" }, { planes: [] }],
  };
}

/** 骨頭の中心 */
export const HEAD_CENTER: Local = [-36.4, 31, -8.7];
/** 成長軟板: 頸部の軸の上に中心があり、骨頭へ向かってふくらんだドーム (位置と丸みは推定)。骨端はこの面に沿ってすべる */
const PHYSIS_RADIUS = 30;
const PHYSIS_CENTER: Local = [-9, 7.6, -8.7];
/** ドームを、軸と 2 段の輪の向きの平面で近似する。すべて満たす側が頸部 */
const PHYSIS: CutPlane[] = [[0, 1], [20, 6], [40, 9]].flatMap(([tilt, count]) =>
  Array.from({ length: count }, (_, i): CutPlane => {
    const [t, w] = [(tilt * Math.PI) / 180, (2 * Math.PI * i) / count];
    const [c, p, a] = [Math.cos(t), Math.sin(t) * Math.cos(w), Math.sin(t) * Math.sin(w)];
    const n: Local = [0.761 * c - 0.649 * p, -0.649 * c - 0.761 * p, -a]; // 頸部のほうを向く
    return { n, k: n[0] * PHYSIS_CENTER[0] + n[1] * PHYSIS_CENTER[1] + n[2] * PHYSIS_CENTER[2] - PHYSIS_RADIUS };
  }),
);

/**
 * 大腿骨頭すべり症。骨端は寛骨臼に残り、頸部が前・上へずれる (骨端からみれば後方・下方へのすべり)。
 * posterior・inferior: 骨端が頸部に対して後ろ・下へ傾く角度、external: 脚の外旋 (度)。
 */
export function slippedEpiphysis(side: Side, m: { posterior?: number; inferior?: number; external?: number } = {}): FractureSpec {
  const [p, f, e] = [m.posterior ?? 0, m.inferior ?? 0, m.external ?? 0].map((x) => (x * Math.PI) / 180);
  const about = (t: number, [l, u, a]: Local): Local => [l * Math.cos(t) + a * Math.sin(t), u, a * Math.cos(t) - l * Math.sin(t)];
  /** 骨端の動き: 後ろへ、下へ、そのあと脚と一緒に外へ回す */
  const slip = (q: Local): Local => {
    const [l, u, a] = about(-p, q);
    return about(e, [l * Math.cos(f) - u * Math.sin(f), l * Math.sin(f) + u * Math.cos(f), a]);
  };
  const [x, y, z] = [slip([1, 0, 0]), slip([0, 1, 0]), slip([0, 0, 1])];
  // 回旋 → 内外反 → 屈曲の順の角度に直す
  const rotate = [Math.atan2(y[2], y[1]), Math.atan2(z[0], x[0]), -Math.asin(y[0])].map((t) => (t * 180) / Math.PI) as Local;
  // 骨頭の中心がもとの位置に残るように、全体をずらす
  const arm = HEAD_CENTER.map((v, i) => v - PHYSIS_CENTER[i]) as Local;
  const shift = slip(arm).map((v, i) => arm[i] - v) as Local;
  return {
    bone: `femur_${side}`,
    fragments: [
      { planes: PHYSIS, pivot: PHYSIS_CENTER, rotate: [0, m.external ?? 0, 0], shift },
      { planes: [], pivot: PHYSIS_CENTER, rotate, shift },
    ],
  };
}

/** 骨端のすべり角 (Southwick、度) の分類の例。角度の境目は 30° と 50° */
export const SLIP_ANGLES = { mild: 20, moderate: 40, severe: 65 } as const;
/** すべり角の分類。大腿骨を止めて、骨端を後ろへ angle 度、下へその 1/4 すべらせる (下への割合は推定) */
export function slipSeverity(side: Side, angle: number): FractureSpec {
  const [neck, head] = slippedEpiphysis(side, { posterior: angle, inferior: angle / 4 }).fragments;
  return { bone: `femur_${side}`, osteotomy: true, fragments: [{ planes: neck.planes }, { planes: [], pivot: head.pivot, rotate: head.rotate, tint: HERRING_TINT }] };
}

/** 骨幹部骨折の高さ (局所座標 u) と、内側の楔状骨片の頂点 (l) */
const SHAFT_LEVEL = -160;
const WEDGE_APEX = -1;

/**
 * 大腿骨骨幹部骨折 (内側に楔状の第 3 骨片がある横骨折)。
 * flexion・abduction・external: 近位骨片の屈曲・外転・外旋 (度、骨頭が中心)、shortening: 遠位骨片の上方への転位、posterior: 後方への転位、wedge: 楔状骨片の内側へのずれ (mm)。
 */
export function femoralShaftFracture(side: Side, m: { flexion?: number; abduction?: number; external?: number; shortening?: number; posterior?: number; wedge?: number } = {}): FractureSpec {
  // 頂点から内側へ、上下 35° ずつ開く
  const [s, c] = [Math.sin((35 * Math.PI) / 180), Math.cos((35 * Math.PI) / 180)];
  const edge = (up: 1 | -1): CutPlane => ({ n: [-s, up * c, 0], k: -s * WEDGE_APEX + up * c * SHAFT_LEVEL });
  const { shortening = 0, posterior = 0, wedge = 0 } = m;
  return {
    bone: `femur_${side}`,
    fragments: [
      { planes: [edge(1), edge(-1)], shift: [-wedge, shortening / 2, -posterior / 2] },
      { planes: [{ n: [0, 1, 0], k: SHAFT_LEVEL }], pivot: [-37, 32, 0], rotate: [-(m.flexion ?? 0), m.external ?? 0, m.abduction ?? 0] },
      { planes: [], shift: [0, shortening, -posterior] },
    ],
  };
}

/** 非定型大腿骨骨折の高さ (小転子の数 cm 下。推定)。外側は横に、中央から内側は下へ 35° 傾く (内側のとげは近位の骨片に付く) */
const ATYPICAL_LEVEL = -110;
const ATYPICAL: CutPlane[] = [{ n: [0, -1, 0], k: -ATYPICAL_LEVEL }, { n: [Math.sin((35 * Math.PI) / 180), -Math.cos((35 * Math.PI) / 180), 0], k: Math.cos((35 * Math.PI) / 180) * -ATYPICAL_LEVEL }];

/**
 * 非定型大腿骨骨折。beak: 外側の皮質の限局した肥厚 (0〜1)、crack: 外側の皮質だけの不完全骨折 (横の裂け目)。
 * broken: 完全骨折。flexion・abduction・external は近位骨片の角度 (度)、shortening・medial は遠位骨片のずれ (mm)。
 */
export function atypicalFemoralFracture(side: Side, m: { beak?: number; crack?: boolean; broken?: { flexion?: number; abduction?: number; external?: number; shortening?: number; medial?: number } } = {}): FractureSpec {
  const b = m.broken;
  const crack: FragmentSpec = { planes: [{ n: [0, 1, 0], k: ATYPICAL_LEVEL - 0.7 }, { n: [0, -1, 0], k: -ATYPICAL_LEVEL - 0.7 }, { n: [1, 0, 0], k: 8 }], material: "stress" };
  return {
    bone: `femur_${side}`,
    bump: { center: [14, ATYPICAL_LEVEL, 0], dir: [1, 0, 0], half: 90, radius: 22, rise: 4, swell: true, amount: m.beak ?? 1, fine: true },
    fragments: b
      ? [
          { planes: ATYPICAL, shift: [-(b.medial ?? 0), b.shortening ?? 0, 0] },
          { planes: [], pivot: [-37, 32, 0], rotate: [-(b.flexion ?? 0), b.external ?? 0, b.abduction ?? 0] },
        ]
      : [...(m.crack ? [crack] : []), { planes: [] }],
  };
}

/** 小児の骨幹部骨折の面: 骨幹の中ほどの、ほぼ横の骨折 (推定)。高さは pipeline/femoral_esin.py の FRACTURE と同じ */
const CHILD_SHAFT: CutPlane = { n: [0.22, 0.975, 0], k: -186 };

/**
 * 小児の大腿骨骨幹部骨折 (第 3 骨片のない横骨折)。
 * flexion・abduction・external: 近位の骨片の屈曲・外転・外旋 (度)、shortening・posterior: 遠位の骨片が上・うしろへずれる量 (mm)。
 */
export function pediatricFemoralShaftFracture(side: Side, m: { flexion?: number; abduction?: number; external?: number; shortening?: number; posterior?: number } = {}): FractureSpec {
  return {
    bone: `femur_${side}`,
    fragments: [
      { planes: [CHILD_SHAFT], pivot: [-37, 32, 0], rotate: [-(m.flexion ?? 0), m.external ?? 0, m.abduction ?? 0] },
      { planes: [], shift: [0, m.shortening ?? 0, -(m.posterior ?? 0)] },
    ],
  };
}

/** 転子下骨折の面: 小転子の下 1〜4 cm を、外側の上から内側の下へ斜めに走る (推定) */
const SUBTROCHANTERIC: CutPlane = { n: [-0.6, 0.76, 0.25], k: -51 };

/**
 * 大腿骨転子下骨折。近位の骨片は骨頭を中心に動く。
 * flexion・abduction・external: 近位骨片の屈曲・外転・外旋 (度)、shortening: 遠位骨片の上方への転位、medial: 内側への転位 (mm)。
 */
export function subtrochantericFracture(side: Side, m: { flexion?: number; abduction?: number; external?: number; shortening?: number; medial?: number } = {}): FractureSpec {
  return {
    bone: `femur_${side}`,
    fragments: [
      { planes: [SUBTROCHANTERIC], pivot: [-37, 32, 0], rotate: [-(m.flexion ?? 0), m.external ?? 0, m.abduction ?? 0] },
      { planes: [], shift: [-(m.medial ?? 0), m.shortening ?? 0, 0] },
    ],
  };
}

/** 遠位部骨折の高さ (局所座標 u) と、膝の中心 */
const DISTAL_LEVEL = -343;
const KNEE: Local = [4.6, -416.9, -24.9];

/**
 * 大腿骨遠位部骨折 (顆上部)。遠位の骨片は腓腹筋に引かれ、膝を中心に近位の端が後ろへ傾く。脛骨・腓骨・膝蓋骨は骨片と一緒に動く。
 * extension: 傾く角度 (度)、shortening: 上への転位、posterior: 後ろへの転位 (mm)。
 */
export function distalFemurFracture(side: Side, m: { extension?: number; shortening?: number; posterior?: number } = {}): FractureSpec[] {
  const { extension = 0, shortening = 0, posterior = 0 } = m;
  const shift: Local = [0, shortening, -posterior];
  const frame = `femur_${side}`;
  return [
    { bone: frame, fragments: [{ planes: [{ n: [0.17, 0.985, 0], k: DISTAL_LEVEL }] }, { planes: [], pivot: KNEE, rotate: [-extension, 0, 0], shift }] },
    ...["tibia", "fibula", "patella"].map((b): FractureSpec => ({ bone: `${b}_${side}`, frame, fragments: [{ planes: [], shift }] })),
  ];
}

/** 大腿骨の逆行性髄内釘 (左の骨の atlas 座標。顆間窩から骨幹の中央まで) と、遠位は外側から、近位は前から入れる横止めスクリュー [入口, 先]。推定 */
export const RETROGRADE_NAIL = {
  path: [[73, -431, 9], [78, -405, 11.5], [84, -370, 15], [88, -310, 17.5], [93, -250, 17.5], [100, -205, 16.5], [105, -152, 14]] as Vec3[],
  radius: 5.5,
  distal: [[[111, -410, 6], [35, -410, 6]], [[106, -395, 9], [43, -395, 9]]] as [Vec3, Vec3][],
  proximal: [[[102.5, -185, 29], [102.5, -185, -1]], [[104, -167, 28], [104, -167, -2]]] as [Vec3, Vec3][],
};

/** 骨の色に紛れる骨片の色 */
export const SMALL_FRAGMENT = "#e9b949";

/** 外側顆の後ろの骨片の範囲 (下腿の局所座標): 冠状面に近い面の後ろで、顆間窩より外側 (推定) */
const HOFFA_PLANES: CutPlane[] = [{ n: [0.05, -0.23, -0.972], k: 4.6 }, { n: [1, 0, 0], k: 2 }, { n: [0, -1, 0], k: -66 }];
/** 前から後ろへ入れる 2 本のスクリューの入口と先 (下腿の局所座標。骨の中に収まることをメッシュで確かめた推定) */
export const HOFFA_SCREWS: Record<1 | 2, [Local, Local]> = { 1: [[30, 30, 26.5], [23.5, 28, -24]], 2: [[29.5, 41.5, 24], [23.5, 35.6, -24]] };
/** 大腿骨外側顆の冠状面の骨折 (Hoffa 骨折)。amount: 1 で後ろの骨片が上へ 7 mm・後ろへ 5 mm ずれる (推定)。0 で整復位 */
export function hoffaFracture(side: Side, amount = 1): FractureSpec {
  const t = amount;
  return { bone: `femur_${side}`, frame: `tibia_${side}`, fragments: [{ planes: HOFFA_PLANES, tint: SMALL_FRAGMENT, pivot: [22, 28, -18], rotate: [-10 * t, 0, 0], shift: [1.5 * t, 7 * t, -5 * t] }, { planes: [] }] };
}

export type Ao33Type = "A1" | "A2" | "A3" | "B1" | "B2" | "B3" | "C1" | "C2" | "C3";
/** 大腿骨遠位部骨折の AO 分類の図の色: 主な骨片、内側の顆、3 つめの関節面の骨片、骨幹端の粉砕した骨片 */
export const AO_33_TINTS = ["#e9b949", "#5b9bd5", "#7fb069", "#d9534f"] as const;
/** 顆間窩から外側・内側の骨幹端の皮質へ抜ける面 (B1・B2)、顆間窩を通る縦の面 (C)。位置は推定 */
const AO33_LATERAL: CutPlane = { n: [0.917, -0.398, 0], k: 163 };
const AO33_MEDIAL: CutPlane = { n: [-0.917, -0.398, 0], k: 159.3 };
const CONDYLE_SPLIT: CutPlane = { n: [1, 0, 0], k: 2 };
/** 骨幹端の粉砕の上の端 */
const DISTAL_CRUSH = -322;

/**
 * 大腿骨遠位部骨折の AO/OTA 分類 (33、2018 年版)。A: 関節外 (A1 裂離、A2 単純、A3 骨幹端の粉砕)。
 * B: 関節面の一部 (B1 外側顆、B2 内側顆、B3 冠状面)。C: 関節面が骨幹からすべて離れる (C1 どちらも単純、C2 骨幹端が粉砕、C3 関節面も粉砕)。
 * 膝から下は、A2 以降の骨幹から離れた骨片に付いて動く。骨片の形とずれは推定
 */
export function ao33Fracture(side: Side, type: Ao33Type): FractureSpec[] {
  const [MAIN, MEDIAL, THIRD, CRUSHED] = AO_33_TINTS;
  const bone = `femur_${side}`;
  const one = (piece: FragmentSpec): FractureSpec[] => [{ bone, fragments: [{ ...piece, tint: MAIN }, { planes: [] }] }];
  if (type === "A1") return one({ planes: [{ n: [-1, 0, 0], k: 32 }, { n: [0, 1, 0], k: -391 }, { n: [0, -1, 0], k: 362 }], shift: [-5, -5, 0] });
  if (type === "B1") return one({ planes: [AO33_LATERAL], pivot: [25, -385, -20], rotate: [0, 0, 5], shift: [4, 6, 0] });
  if (type === "B2") return one({ planes: [AO33_MEDIAL], pivot: [-25, -385, -20], rotate: [0, 0, -5], shift: [-4, 6, 0] });
  if (type === "B3") {
    const hoffa = hoffaFracture(side, 1);
    return [{ ...hoffa, fragments: [{ ...hoffa.fragments[0], tint: MAIN }, ...hoffa.fragments.slice(1)] }];
  }
  const crushed = type === "A3" || type === "C2" || type === "C3";
  const shift: Local = [0, crushed ? 6 : 3, crushed ? -4 : -3];
  const distal: Omit<FragmentSpec, "planes"> = { pivot: KNEE, rotate: [-(crushed ? 10 : 7), 0, 0], shift };
  const beside = (l: number, u: number, a = 0): Omit<FragmentSpec, "planes"> => ({ ...distal, shift: [shift[0] + l, shift[1] + u, shift[2] + a] });
  const across: Local = [0.17, 0.985, 0];
  const below: CutPlane = { n: across, k: DISTAL_LEVEL - 4 };
  const pieces: FragmentSpec[] = crushed
    ? [
        { planes: [below, { n: [0.94, 0.34, 0], k: -112 }], pivot: [16, -335, -8], rotate: [0, 0, -14], shift: [6, 1, -3], tint: CRUSHED },
        { planes: [below, { n: [0, 0, -1], k: 6 }], pivot: [-10, -335, -16], rotate: [12, 0, 10], shift: [-5, 0, -6], tint: CRUSHED },
        { planes: [below], pivot: [-10, -335, 2], rotate: [0, 0, 10], shift: [-5, 1, 4], tint: CRUSHED },
      ]
    : [];
  const joint: FragmentSpec[] =
    type[0] === "A"
      ? [{ planes: [], ...distal, tint: MAIN }]
      : type === "C3"
        ? [
            { planes: [CONDYLE_SPLIT, { n: [0, 0, -1], k: 26 }], ...beside(5, 5, -3), tint: THIRD },
            { planes: [CONDYLE_SPLIT], ...beside(3.5, 0), tint: MAIN },
            { planes: [], ...beside(-3.5, 2), tint: MEDIAL },
          ]
        : [{ planes: [CONDYLE_SPLIT], ...beside(3, 0), tint: MAIN }, { planes: [], ...beside(-3, 2), tint: MEDIAL }];
  return [
    { bone, fragments: [{ planes: [{ n: across, k: crushed ? DISTAL_CRUSH : DISTAL_LEVEL }] }, ...pieces, ...joint] },
    ...["tibia", "fibula", "patella"].map((b): FractureSpec => ({ bone: `${b}_${side}`, frame: bone, fragments: [{ planes: [], shift }] })),
  ];
}

/** 小児の大腿骨遠位の成長軟骨 (下腿の座標系での近位の面の高さと、厚さ。推定)。実際の面は波打つが、平らに描く */
export const DISTAL_FEMORAL_PHYSIS = { level: 53, thickness: 2 };

/**
 * 小児の大腿骨遠位骨端線損傷 (Salter-Harris II 型)。成長軟骨の近位の面で離れ、外側に三角形の骨幹端の骨片が付く。下腿と足は骨端と一緒に動く。
 * valgus: 外反 (度。内側が開く)、lateral: 外側へのずれ (mm)。骨片の形は推定
 */
export function distalFemoralPhysealFracture(side: Side, m: { valgus?: number; lateral?: number } = {}): FractureSpec[] {
  const { level } = DISTAL_FEMORAL_PHYSIS;
  const frame = `tibia_${side}`;
  const distal: FragmentSpec = { planes: [], pivot: [26, level, 5], rotate: [0, 0, m.valgus ?? 0], shift: [m.lateral ?? 0, 0, 0] };
  const shaft: CutPlane[] = [{ n: [0, 1, 0], k: level }, { n: [-0.853, 0.521, 0], k: 0.521 * level - 0.853 * 6 }];
  return [
    { bone: `femur_${side}`, frame, fragments: [{ planes: shaft }, distal] },
    ...["tibia", "fibula", "patella", ...FOOT_BONES].map((b): FractureSpec => ({ bone: `${b}_${side}`, frame, fragments: [distal] })),
  ];
}

/** 骨端の外側だけを縦に分ける面 (III 型) と、関節面から骨幹端へ斜めに抜ける面 (IV 型)。位置と向きは推定 */
const EPIPHYSEAL_SPLIT: CutPlane = { n: [1, 0, 0], k: 3 };
const THROUGH_SPLIT: CutPlane = { n: [0.929, -0.369, 0], k: -6.4 };
/** Salter-Harris 分類の図で、離れた骨片に付ける色 */
export const SALTER_TINT = "#e9b949";

/**
 * 骨端線損傷の Salter-Harris 分類を、大腿骨の遠位で示す。
 * 1: 成長軟骨だけで離れる、2: 骨幹端の三角の骨片が付く、3: 骨端が割れて関節面へ抜ける、4: 骨幹端から関節面まで縦に割れる、5: 成長軟骨がつぶれる (骨はずれない)。動きの量は推定。
 */
export function salterHarrisFracture(side: Side, type: 1 | 2 | 3 | 4 | 5): FractureSpec[] {
  if (type === 5) return [];
  const frame = `tibia_${side}`;
  const { level } = DISTAL_FEMORAL_PHYSIS;
  if (type > 2) {
    const piece: FragmentSpec = type === 3 ? { planes: [{ n: [0, -1, 0], k: -level }, EPIPHYSEAL_SPLIT], pivot: [22, level, 0], rotate: [0, 0, 3], shift: [6, -1, 0] } : { planes: [THROUGH_SPLIT], pivot: [22, level, 0], rotate: [0, 0, -3], shift: [4, 6, 0] };
    return [{ bone: `femur_${side}`, frame, fragments: [{ ...piece, tint: SALTER_TINT }, { planes: [] }] }];
  }
  return distalFemoralPhysealFracture(side, { valgus: type === 1 ? 0 : 7, lateral: 7 }).map((x) => {
    if (x.bone !== `femur_${side}`) return x;
    const [shaft, distal] = x.fragments;
    return { ...x, fragments: [type === 1 ? { ...shaft, planes: shaft.planes.slice(0, 1) } : shaft, { ...distal, tint: SALTER_TINT }] };
  });
}

/** 成長が曲がりに変わる範囲と、骨の橋の内側の縁、橋を削る深さの範囲 (膝の座標系。mm。推定) */
const BAR = { from: 72, to: 56, edge: 16, top: 56, bottom: 47 };

/** 大腿骨遠位の外側にできた骨の橋 (成長軟骨をまたぐ所) の範囲。valgus だけ曲がったあとの向きに合わせる */
export function physealBarPlanes(valgus = 0): CutPlane[] {
  const r = (valgus * Math.PI) / 180;
  const mid = (BAR.from + BAR.to) / 2;
  return [{ n: [1, 0, 0], k: BAR.edge }, { n: [0, 1, 0], k: BAR.bottom }, { n: [0, -1, 0], k: -BAR.top }].map(({ n, k }) => {
    const n2: Local = [n[0] * Math.cos(r) - n[1] * Math.sin(r), n[0] * Math.sin(r) + n[1] * Math.cos(r), 0];
    return { n: n2, k: k - n[1] * mid + n2[1] * mid };
  });
}

/**
 * 大腿骨遠位の外側の成長が骨の橋で止まり、内側だけが伸びて外反した膝。
 * valgus: 外反 (度)、resected: 橋を外側から削り取ったあと。角度と範囲は推定
 */
export function physealBar(side: Side, m: { valgus?: number; resected?: boolean } = {}): FractureSpec[] {
  const { valgus = 0, resected } = m;
  const bend = { from: BAR.from, to: BAR.to, angle: valgus };
  const frame = `tibia_${side}`;
  return [
    { bone: `femur_${side}`, frame, bend, osteotomy: true, fragments: [...(resected ? [{ planes: physealBarPlanes(valgus), removed: true }] : []), { planes: [] }] },
    ...["tibia", "fibula", "patella", ...FOOT_BONES].map((b): FractureSpec => ({ bone: `${b}_${side}`, frame, bend, osteotomy: true, fragments: [{ planes: [] }] })),
  ];
}

/** 大腿骨遠位の内側の成長軟骨をまたぐ 2 穴プレートのスクリュー (骨端・骨幹端の入口と先。膝の座標系。推定) */
export const FEMORAL_GROWTH_SCREWS: [Local, Local][] = [[[-39.5, 40, 4], [-14, 40, 4]], [[-23.5, 67, 4], [1, 67, 4]]];

/** 外側に置くとき (内反を治す) のスクリュー。大腿骨遠位と脛骨近位 (推定) */
export const LATERAL_GROWTH_SCREWS: Record<"femur" | "tibia", [Local, Local][]> = {
  femur: [[[39.5, 40, 4], [14, 40, 4]], [[31.6, 67, 6], [6.1, 67, 6]]],
  tibia: [[[35, -8.5, 13], [9.5, -8.5, 13]], [[24.5, -38.5, 13], [-1, -38.5, 13]]],
};

/** くる病の曲がりの範囲と角度、骨幹端の広がり (大腿骨の座標系。推定) */
const RICKETS = {
  femur: { from: -90, to: -345, angle: -13 },
  shin: { from: -440, to: -715, angle: -15, at: 26 },
  flare: { femur: { at: [3, -352, -10] as Local, half: 48, amount: -0.3 }, tibia: { at: [9, -447, -15] as Local, half: 42, amount: -0.25 } },
};

/**
 * くる病の下肢変形 (O 脚)。大腿骨と脛骨の骨幹が外へ弓なりに曲がり、膝の上下の骨幹端が広がる。
 * bow: 骨幹の曲がり (0〜1)、flare: 骨幹端の広がり (0〜1)
 */
export function ricketsLeg(side: Side, { bow = 0, flare = 0 }: { bow?: number; flare?: number } = {}): FractureSpec[] {
  const frame = `femur_${side}`;
  const { femur, shin } = RICKETS;
  const bend = { ...femur, angle: femur.angle * bow };
  const lower = { ...shin, angle: shin.angle * bow };
  const wide = (b: "femur" | "tibia") => ({ waist: { ...RICKETS.flare[b], amount: RICKETS.flare[b].amount * flare } });
  const whole: FragmentSpec[] = [{ planes: [] }];
  return [
    { bone: frame, bend, ...wide("femur"), osteotomy: true, fragments: whole },
    { bone: `patella_${side}`, frame, bend, osteotomy: true, fragments: whole },
    { bone: `tibia_${side}`, frame, bend, bow: lower, ...wide("tibia"), osteotomy: true, fragments: whole },
    ...["fibula", ...FOOT_BONES].map((b): FractureSpec => ({ bone: `${b}_${side}`, frame, bend, bow: lower, osteotomy: true, fragments: whole })),
  ];
}

/** 小児の脛骨近位の成長軟骨 (下腿の座標系での近位の面の高さと、厚さ。推定)。結節のうしろへ舌のように続く */
export const PROXIMAL_TIBIAL_PHYSIS = { level: -15, thickness: 2 };
/** 脛骨結節の裂離で外れる部分: 結節のうしろを斜めに上がる面と、骨端を縦に割って関節面へ抜ける面 (推定) */
const TUBERCLE: CutPlane[] = [{ n: [0, 0.54, 1], k: 8 }, { n: [0, 0, 1], k: 9 }];

/**
 * 小児の脛骨結節の裂離骨折 (Ogden III 型)。結節と骨端の前方がひとかたまりで、関節面の前の縁をちょうつがいに起き上がり、膝蓋骨も引き上げられる。
 * amount: 0 で整復位。動きの量は推定
 */
export function tibialTubercleFracture(side: Side, amount = 1): FractureSpec[] {
  const t = amount;
  return [
    { bone: `tibia_${side}`, fragments: [{ planes: TUBERCLE, pivot: [14, -2, 9], rotate: [-16 * t, 0, 0], shift: [0, 3 * t, 6 * t] }] },
    patellaAlta(side, { up: 11 * t, forward: 4 * t }),
  ];
}

/** 脛骨粗面の移行術の面: 膝蓋腱の付着部のすぐ上から約 6 cm。内側の前から外側のうしろへ 35° 傾き、遠位ほど薄くなって前の皮質へ抜ける (推定) */
const TUBERCLE_TRANSFER: CutPlane[] = [{ n: [0.574, 0.13, 0.819], k: 24.1 }, { n: [0, -1, 0], k: 17 }, { n: [0, 1, 0], k: -85 }];
const TRANSFER_HINGE: Local = [14, -76, 29];
/** 移した粗面を前から後ろの皮質へ留める 2 本のスクリュー (入口, 先)。粗面の頂の前後の位置が 34 mm の骨での値 (推定) */
export const TRANSFER_SCREWS: Record<1 | 2, [Local, Local]> = { 1: [[6.5, -43, 37.8], [9, -44, -3]], 2: [[10, -58, 34.8], [10.5, -58.5, -2]] };

/**
 * 膝蓋骨の外側への片寄りと、脛骨粗面の内側前方への移行 (Fulkerson 法)。
 * lateral: 膝蓋骨の外側へのずれ (mm)、tilt: 膝蓋骨の外側への傾き (度)、turn: 遠位の蝶番を支点に、骨切りの面に沿って粗面を内側へ回す角度 (度。省くと切らない)
 */
export function tubercleTransfer(side: Side, m: { lateral?: number; tilt?: number; turn?: number } = {}): FractureSpec[] {
  const patella: FractureSpec = { bone: `patella_${side}`, fragments: [{ planes: [], rotate: [0, m.tilt ?? 0, 0], shift: [m.lateral ?? 0, 0, 0] }] };
  if (m.turn === undefined) return [patella];
  const M = turnMatrix(TUBERCLE_TRANSFER[0].n, m.turn);
  const [x, y, z] = [0, 1, 2].map((j) => M.map((row) => row[j]) as Local);
  return [patella, { bone: `tibia_${side}`, osteotomy: true, fragments: [{ planes: TUBERCLE_TRANSFER, pivot: TRANSFER_HINGE, rotate: eulerOf(x, y, z) }, { planes: [] }] }];
}

/** 膝蓋骨高位に対する脛骨粗面の遠位への移行。切った粗面を面に沿って下げ、行き先の骨は薄く取り除く。lift: 膝蓋骨の高さ (mm)、down: 下げた量 (mm。省くと切らない) */
export function tubercleDistalization(side: Side, m: { lift: number; down?: number }): FractureSpec[] {
  const patella = patellaAlta(side, { up: m.lift - (m.down ?? 0) });
  if (m.down === undefined) return [patella];
  const [slope, top, bottom] = TUBERCLE_TRANSFER;
  return [patella, { bone: `tibia_${side}`, osteotomy: true, fragments: [{ planes: [slope, top, bottom], shift: [0, -m.down, (m.down * slope.n[1]) / slope.n[2]] }, { planes: [slope, { n: [0, -1, 0], k: 85 }, { n: [0, 1, 0], k: -85 - DISTALIZATION }], removed: true }, { planes: [] }] }];
}

/** 脛骨の顆間隆起骨折で外れる骨片: 前十字靱帯の付着部を含む、下がすぼまった浅いかたまり (大きさは推定) */
const EMINENCE: CutPlane[] = [{ n: [0, 1, 0.08], k: 4.2 }, { n: [0, 0.5, 1], k: -3.5 }, { n: [0, 0.8, -1], k: -11.8 }, { n: [1, 0.8, 0], k: -2.6 }, { n: [-1, 0.8, 0], k: -0.4 }, { n: [1, 0.8, -1], k: -16 }, { n: [-1, 0.8, -1], k: -13.5 }];

/** 小児の脛骨顆間隆起骨折 (Meyers–McKeever III 型)。amount: 1 で前十字靱帯に引かれて浮き上がり、前の縁が起きる。0 で整復位 (動きの量は推定) */
export function tibialEminenceFracture(side: Side, amount = 1): FractureSpec {
  return { bone: `tibia_${side}`, fragments: [{ planes: EMINENCE, pivot: [-1, 5, -8], rotate: [-20 * amount, 0, 0], shift: [0, 4.5 * amount, 0] }] };
}

/** 顆間隆起の骨片のうしろの縁 (II 型の蝶番。推定) */
const EMINENCE_HINGE: Local = [-1, 4, -22];
/** 顆間隆起骨折の Meyers–McKeever 分類 (IV は Zaricznyj の追加)。I: ほとんどずれない、II: うしろを蝶番に前が起きる、III: 完全に離れる、IV: 粉砕。動きの量は推定 */
export function meyersFracture(side: Side, type: 1 | 2 | 3 | 4): FractureSpec {
  const bone = `tibia_${side}`;
  if (type === 3) return { bone, fragments: [{ planes: EMINENCE, pivot: [-1, 5, -8], rotate: [-13, 0, 0], shift: [0, 8, 0] }, { planes: [] }] };
  if (type === 1) return { bone, fragments: [{ planes: EMINENCE, shift: [0, 1, 0] }, { planes: [] }] };
  if (type === 2) return { bone, fragments: [{ planes: EMINENCE, pivot: EMINENCE_HINGE, rotate: [-17, 0, 0] }, { planes: [] }] };
  const lift: Pick<FragmentSpec, "pivot" | "rotate"> = { pivot: [-1, 5, -8], rotate: [-20, 0, 0] };
  return {
    bone,
    fragments: [
      { planes: [...EMINENCE, { n: [0.3, 0, 0.95], k: -3 }, { n: [1, 0, 0.1], k: -1 }], ...lift, rotate: [-26, 0, -12], shift: [2.5, 5.5, 2] },
      { planes: [...EMINENCE, { n: [0.3, 0, 0.95], k: -3 }], ...lift, rotate: [-12, 10, 14], shift: [-2.5, 6.5, 1] },
      { planes: EMINENCE, ...lift, rotate: [-14, 0, 0], shift: [0, 3.5, -1] },
      { planes: [] },
    ],
  };
}

/**
 * 小児の脛骨近位骨端線損傷 (過伸展型。骨幹端の骨片のない Salter-Harris I 型)。骨端は結節とひとかたまりで残り、
 * 骨幹が腓骨・足といっしょにうしろへずれて反る (前の縁がちょうつがい)。
 * posterior: うしろへのずれ (mm)、hyper: 過伸展の角度 (度)
 */
export function proximalTibialPhysealFracture(side: Side, m: { posterior?: number; hyper?: number } = {}): FractureSpec[] {
  const base = PROXIMAL_TIBIAL_PHYSIS.level - PROXIMAL_TIBIAL_PHYSIS.thickness;
  const shaft: FragmentSpec = { planes: [], pivot: [12, base, 16], rotate: [-(m.hyper ?? 0), 0, 0], shift: [0, 0, -(m.posterior ?? 0)] };
  return [
    { bone: `tibia_${side}`, fragments: [{ planes: [{ n: [0, 1, 0], k: base }] }, { planes: [TUBERCLE[0]] }, shaft] },
    ...["fibula", ...FOOT_BONES].map((b): FractureSpec => ({ bone: `${b}_${side}`, frame: `tibia_${side}`, fragments: [shaft] })),
  ];
}

/** 脛骨近位の骨幹端の骨折の高さ (結節の高さ) と、折れずに残る外側の皮質 (推定) */
/** 骨延長と骨移送: 脛骨の骨切りの高さ、腓骨の骨切り、切除する感染部の範囲 (u。推定) */
export const CORTICOTOMY = -82;
const FIBULAR_OSTEOTOMY: CutPlane = { n: [-0.5, 0.866, 0], k: -219 };
export const BONE_DEFECT = { top: -215, bottom: -255 };

/** 下腿の骨延長。脛骨の近位骨幹端と腓骨の遠位 1/3 で切り、length mm だけ足といっしょに下げる。 */
export function tibialLengthening(side: Side, length = 0): FractureSpec[] {
  const distal: FragmentSpec = { planes: [], shift: [0, -length, 0] };
  return [
    { bone: `tibia_${side}`, osteotomy: true, fragments: [{ planes: [{ n: [0, 1, 0], k: CORTICOTOMY }] }, distal] },
    { bone: `fibula_${side}`, osteotomy: true, fragments: [{ planes: [FIBULAR_OSTEOTOMY] }, distal] },
    ...movedFoot(side, distal),
  ];
}

/**
 * 脛骨の感染した偽関節と、骨移送。moved を渡さない間は、近位の骨切りをしていない。
 * resected: 感染した部分を切除する、moved: 骨切りした中間の骨片を下へ運ぶ量 (mm。欠損の長さで遠位の骨に届く)
 */
export function tibialBoneTransport(side: Side, m: { resected?: boolean; moved?: number } = {}): FractureSpec[] {
  const { top, bottom } = BONE_DEFECT;
  const sick = m.resected ? { removed: true } : { material: "necrotic" as const };
  return [{
    bone: `tibia_${side}`,
    osteotomy: true,
    fragments: [
      ...(m.moved === undefined ? [] : [{ planes: [{ n: [0, 1, 0] as Local, k: CORTICOTOMY }] }]),
      { planes: [{ n: [0, -1, 0], k: -top }, { n: [0, 1, 0], k: bottom }], ...sick },
      { planes: [{ n: [0, 1, 0], k: (top + bottom) / 2 }], shift: [0, -(m.moved ?? 0), 0] },
      { planes: [] },
    ],
  }];
}

/**
 * 誘導膜法 (Masquelet 法)。切除した範囲に、骨セメントを詰めた段階と、移植骨を詰めた段階。骨移送と同じ範囲を切除する。
 * セメントと移植骨は、もとの骨の形のまま材料だけを変えて描く
 */
export function tibialDefectFill(side: Side, fill?: "cement" | "graft"): FractureSpec[] {
  const [spec] = tibialBoneTransport(side, { resected: true });
  if (!fill) return [spec];
  return [{ ...spec, fragments: spec.fragments.map((f) => (f.removed ? { planes: f.planes, material: fill } : f)) }];
}

/** 先天性脛骨偽関節の高さと、やせた範囲 (推定) */
export const CPT = { level: -255, half: 26, tibia: [3, -255, 11] as Local, fibula: [23.5, -255, -15.5] as Local };

/**
 * 先天性脛骨偽関節。骨端がやせて先細りになり、遠位が内側うしろへ傾いて、前外側に凸に曲がる。
 * angle: 前額面と矢状面で傾く角度 (度)、resected: 偽関節のまわり 16 mm を切り取る、gap: 切り取ったすき間を詰める量 (mm)
 */
export function congenitalTibialPseudarthrosis(side: Side, m: { angle?: number; resected?: boolean; closed?: number } = {}): FractureSpec[] {
  const { angle = 0, resected = false, closed = 0 } = m;
  const distal: FragmentSpec = { planes: [], pivot: CPT.tibia, rotate: [angle * 1.1, 0, -angle], shift: [0, closed, 0] };
  const cuts: FragmentSpec[] = resected
    ? [{ planes: [{ n: [0, 1, 0], k: CPT.level - 8 }, { n: [0, -1, 0], k: -(CPT.level + 8) }], removed: true }, { planes: [{ n: [0, 1, 0], k: CPT.level }] }]
    : [{ planes: [{ n: [0, 1, 0], k: CPT.level - 0.6 }, { n: [0, -1, 0], k: -(CPT.level + 0.6) }], removed: true }, { planes: [{ n: [0, 1, 0], k: CPT.level }] }];
  return [
    ...(["tibia", "fibula"] as const).map((b): FractureSpec => ({ bone: `${b}_${side}`, osteotomy: resected, waist: { at: CPT[b], half: CPT.half, amount: 0.72 }, fragments: [...cuts, distal] })),
    ...movedFoot(side, distal),
  ];
}

export type CrawfordType = 1 | 2 | 3 | 4;
/**
 * 先天性脛骨偽関節の Crawford 分類。angle: 前外側に凸の曲がり (度)、canal: 髄腔と見立てた帯の幅の半分 (mm)、cortex: 皮質が厚くなった太さの割合 (負の waist)、
 * cyst: 嚢胞の半径 (mm)、gap: 偽関節のすき間 (mm)。値はすべて推定
 */
export const CRAWFORD: Record<CrawfordType, { angle: number; canal: number; cortex: number; cyst?: number; gap?: number }> = {
  1: { angle: 14, canal: 4.2, cortex: 0.16 },
  2: { angle: 18, canal: 1.7, cortex: 0.2 },
  3: { angle: 20, canal: 3, cortex: 0.05, cyst: 8.2 },
  4: { angle: 28, canal: 3, cortex: -0.6, gap: 3 },
};
/** 脛骨の前の半分を外して中を見せる範囲 (u) と、骨幹の中心 (l, a)。モデルから測った値 */
const CRAWFORD_WINDOW = { top: -165, bottom: -330, l: 2.2, a: 11 };
/** 髄腔と嚢胞の色 */
export const CRAWFORD_TINTS = { canal: "#e58b84", cyst: "#7fb8e6" } as const;
export function crawfordTibia(side: Side, type?: CrawfordType): FractureSpec[] {
  const { angle, canal, cortex, cyst = 0, gap = 0 } = type ? CRAWFORD[type] : { angle: 0, canal: 5, cortex: 0 };
  const w = CRAWFORD_WINDOW;
  const level = CPT.level;
  // 曲がりは 3 か所に分ける (偽関節では 1 か所)。支点は凸の側 (前外側) の皮質
  const joints = type === 4 ? [level] : [level + 18, level, level - 18];
  const turn = (u: number) => ({ pivot: [w.l + 8, u, w.a + 8] as Local, rotate: [(angle * 0.8) / joints.length, 0, -angle / joints.length] as Local });
  const moves = joints.map((_, i) => composeTurns(joints.slice(0, i + 1).reverse().map(turn)));
  const still = { pivot: [0, 0, 0] as Local, rotate: [0, 0, 0] as Local, shift: [0, 0, 0] as Local };
  const above = (u: number): CutPlane => ({ n: [0, 1, 0], k: u });
  const below = (u: number): CutPlane => ({ n: [0, -1, 0], k: -u });
  const front: CutPlane = { n: [0, 0, 1], k: w.a };
  const deep: CutPlane = { n: [0, 0, 1], k: w.a - 6 };
  const band: CutPlane[] = [{ n: [1, 0, 0], k: w.l - canal }, { n: [-1, 0, 0], k: -(w.l + canal) }];
  const bubble: CutPlane[] = Array.from({ length: 12 }, (_, i) => {
    const t = (2 * Math.PI * i) / 12;
    const n: Local = [Math.cos(t), Math.sin(t) / 1.7, 0];
    const size = Math.hypot(n[0], n[1]);
    const m: Local = [n[0] / size, n[1] / size, 0];
    return { n: m, k: m[0] * w.l + m[1] * level - cyst / size };
  });
  const tibia: FragmentSpec[] = [];
  const pieces = [...joints, null];
  pieces.forEach((u, i) => {
    const m = i ? moves[i - 1] : still;
    const edge = u === null ? [] : [above(u)];
    tibia.push({ planes: [...edge, front, above(w.bottom), below(w.top)], removed: true, ...m });
    if (cyst) tibia.push({ planes: [...edge, deep, ...bubble], tint: CRAWFORD_TINTS.cyst, ...m });
    // 偽関節の端は、髄腔が骨でふさがる
    const [hi, lo] = gap ? (i ? [level - 20, w.bottom] : [w.top, level + 20]) : [w.top, w.bottom];
    tibia.push({ planes: [...edge, deep, ...band, below(hi), above(lo)], tint: CRAWFORD_TINTS.canal, ...m });
    tibia.push({ planes: edge, ...m });
  });
  if (gap) tibia.unshift({ planes: [above(level - gap / 2), below(level + gap / 2)], removed: true });
  const last = moves[moves.length - 1];
  const fibula: FragmentSpec[] = [];
  pieces.forEach((u, i) => fibula.push({ planes: u === null ? [] : [above(u)], ...(i ? moves[i - 1] : still) }));
  if (gap) fibula.unshift({ planes: [above(level - gap / 2), below(level + gap / 2)], removed: true });
  return [
    { bone: `tibia_${side}`, osteotomy: "shape", waist: { at: CPT.tibia, half: gap ? CPT.half : 45, amount: -cortex }, fragments: tibia },
    { bone: `fibula_${side}`, frame: `tibia_${side}`, osteotomy: "shape", waist: { at: CPT.fibula, half: CPT.half, amount: gap ? 0.6 : 0 }, fragments: fibula },
    ...movedFoot(side, { planes: [], ...last }),
  ];
}

const METAPHYSEAL_LEVEL = -40;
const LATERAL_CORTEX: Local = [24, METAPHYSEAL_LEVEL, 0];

/**
 * 小児の脛骨近位骨幹端骨折と、そのあとの外反 (Cozen 現象)。
 * opening: 若木骨折で内側の皮質が開く角度 (度。外側の皮質がちょうつがい)、valgus: 内側の成長が進んで曲がる角度 (度。成長軟骨のすぐ下で曲がる)
 */
export function proximalTibialValgus(side: Side, m: { opening?: number; valgus?: number } = {}): FractureSpec[] {
  const { opening, valgus = 0 } = m;
  const bend = { from: PROXIMAL_TIBIAL_PHYSIS.level - PROXIMAL_TIBIAL_PHYSIS.thickness, to: -37, angle: valgus };
  const shaft: FragmentSpec = { planes: [], pivot: LATERAL_CORTEX, rotate: [0, 0, opening ?? 0] };
  return [
    { bone: `tibia_${side}`, bend, fragments: opening === undefined ? [shaft] : [{ planes: [{ n: [0, 1, 0], k: METAPHYSEAL_LEVEL }] }, shaft] },
    ...["fibula", ...FOOT_BONES].map((b): FractureSpec => ({ bone: `${b}_${side}`, frame: `tibia_${side}`, bend, fragments: [shaft] })),
  ];
}

/** 骨頭壊死の範囲 (骨頭の中心を原点とする寛骨の座標): 荷重のかかる上・前・外側の、下へ細くなるくさび形 (推定)。大転子は含めない */
const NECROSIS = [[0.5, 0.82, 0.28], [-0.5, 0.82, 0.28]].map((n) => ({ n: n as Local, k: 5 }));
const ON_HEAD: CutPlane = { n: [-1, 0, 0], k: -21 };

/**
 * 大腿骨頭壊死症。壊死部は色を変えて描く。collapse: 関節面が落ち込む量 (mm)。つぶれた骨の層は消える。mri: X 線では見えず、MRI だけで分かる時期の色にする。up: すき間が狭まって大腿骨が上へ寄る量 (mm)。
 */
export function femoralHeadNecrosis(side: Side, m: { collapse?: number; mri?: boolean; up?: number } = {}): FractureSpec {
  const { collapse = 0, mri, up = 0 } = m;
  // 落ち込んだ壊死部が、残った骨に重ならないように、面をその分だけ下げた層を抜く
  const crushed = NECROSIS.map(({ n, k }) => ({ n, k: k - Math.max(collapse, 1) * n[1] }));
  return {
    bone: `femur_${side}`,
    frame: `hip_${side}`,
    fragments: [
      { planes: [...NECROSIS, ON_HEAD], ...(mri ? { tint: MRI_TINT } : { material: "necrotic" as const }), shift: [0, up - collapse, 0] },
      ...(collapse ? [{ planes: [...crushed, ON_HEAD], removed: true }] : []),
      { planes: [], ...(up && { shift: [0, up, 0] as Local }) },
    ],
  };
}

/** 軟骨下脆弱性骨折の線: 関節面に沿う面の、骨頭の中心からの距離 (mm。場所ごとに少しずらして不規則にする) と、垂線からの傾きの範囲 (度、外側が正)。推定 */
const INSUFFICIENCY = [
  { from: -14, to: 6, r: 18.2 },
  { from: 6, to: 26, r: 19 },
  { from: 26, to: 46, r: 17.9 },
];
const INSUFFICIENCY_HALF = 14;

/**
 * 大腿骨頭の軟骨下脆弱性骨折。関節面のすぐ下に、関節面に沿った線 (stress) が入る。collapse: 線より上の薄い骨がつぶれて、関節面がへこむ量 (mm)。
 */
export function insufficiencyFracture(side: Side, m: { collapse?: number } = {}): FractureSpec {
  const at = (deg: number): Local => [Math.sin((deg * Math.PI) / 180), Math.cos((deg * Math.PI) / 180), 0];
  const top = at(16);
  return {
    bone: `femur_${side}`,
    frame: `hip_${side}`,
    bump: { dir: [0, 1, 0], half: 0, center: [top[0] * 24, top[1] * 24, 0], radius: 19, rise: -(m.collapse ?? 0), amount: m.collapse ? 1 : 0, swell: true, fine: true },
    fragments: [
      ...INSUFFICIENCY.map(({ from, to, r }): FragmentSpec => {
        const [a, b, n] = [at(from), at(to), at((from + to) / 2)];
        return {
          planes: [
            { n, k: r - 1.3 },
            { n: [-n[0], -n[1], 0], k: -r },
            { n: [a[1], -a[0], 0], k: 0 },
            { n: [-b[1], b[0], 0], k: 0 },
            { n: [0, 0, 1], k: -INSUFFICIENCY_HALF },
            { n: [0, 0, -1], k: -INSUFFICIENCY_HALF },
          ],
          material: "stress",
        };
      }),
      { planes: [] },
    ],
  };
}

/** ペルテス病の骨端の柱の境目 (外側 15〜30% と、中央・内側。推定)。片側へ gap だけずらした面との間は、骨が吸収された隙間 */
const PILLARS = [-25, -43].map((k): CutPlane => ({ n: [1, 0, 0], k }));
const PILLAR_GAP = 1.6;
/** 内反骨切りの高さ (小転子のすぐ下) と、開かない内側の皮質 */
const VARUS_CUT: CutPlane = { n: [0, -1, 0], k: 50 };
const VARUS_HINGE: Local = [-15.6, -50, -6];

export type PerthesStage = "necrosis" | "fragmentation" | "healed";
const PERTHES_SHAPE: Record<PerthesStage, { loss: number; lateral: number; widen: number }> = {
  necrosis: { loss: 0, lateral: 0, widen: 0 },
  fragmentation: { loss: 0.17, lateral: 0.04, widen: 0.08 },
  healed: { loss: 0.24, lateral: 0.04, widen: 0.2 },
};

/**
 * ペルテス病の大腿骨。骨端 (成長軟板より上) が壊死し、分節化してつぶれ、平たく幅の広い骨頭で治る。
 * extrusion: 骨頭が外上方へ寄る量 (mm)、varus: 小転子の下で骨を切り、骨頭の中心のまわりに近位を内反させる角度 (度)。
 * 骨の減り方・柱の境目・寄る量は推定。
 */
export function perthesFemur(side: Side, m: { stage: PerthesStage; extrusion?: number; varus?: number }): FractureSpec {
  const { stage, extrusion = 0, varus } = m;
  const move = { pivot: HEAD_CENTER, rotate: [0, 0, varus ?? 0] as Local, shift: [extrusion, extrusion * 0.8, 0] as Local };
  const r = ((varus ?? 0) * Math.PI) / 180;
  const [l, u] = [VARUS_HINGE[0] - HEAD_CENTER[0], VARUS_HINGE[1] - HEAD_CENTER[1]];
  // 骨幹は向きを変えず、内側の皮質で近位の骨片に付いたまま動く
  const shaft: Local = [move.shift[0] + l * Math.cos(r) - u * Math.sin(r) - l, move.shift[1] + l * Math.sin(r) + u * Math.cos(r) - u, 0];
  const past = ({ n, k }: CutPlane): CutPlane[] => [{ n, k: k - PILLAR_GAP }];
  const epiphysis: FragmentSpec[] =
    stage === "fragmentation"
      ? [
          { planes: [PILLARS[0]], material: "necrotic", ...move },
          { planes: past(PILLARS[0]), removed: true, ...move },
          { planes: [PILLARS[1]], material: "necrotic", ...move },
          { planes: past(PILLARS[1]), removed: true, ...move },
          { planes: [], material: "necrotic", ...move },
        ]
      : [{ planes: [], ...(stage === "necrosis" && { material: "necrotic" as const }), ...move }];
  return {
    bone: `femur_${side}`,
    flatten: { center: HEAD_CENTER, base: -8, ...PERTHES_SHAPE[stage], amount: 1 },
    ...(varus !== undefined && { osteotomy: true }),
    fragments: [...(varus !== undefined ? [{ planes: [VARUS_CUT], shift: shaft }] : []), ...(stage === "healed" ? [] : [{ planes: PHYSIS, ...move }]), ...epiphysis],
  };
}

/** 外側の柱の色 */
export const HERRING_TINT = "#e9b949";
export type HerringGroup = "A" | "B" | "BC" | "C";
/** 外側の柱の上の面 (骨頭の外上方の面に平行な平面) の高さ。下げるほど柱が低い (推定) */
const LATERAL_PILLAR_TOP: Record<Exclude<HerringGroup, "A">, number> = { B: 21.4, BC: 20, C: 18.2 };
/**
 * ペルテス病の外側柱分類 (Herring)。分節期の骨端の、外側の柱がどれだけ低くなったかで分ける。骨の減り方と柱の境目は推定。
 */
export function herringFemur(side: Side, group: HerringGroup): FractureSpec {
  const past = ({ n, k }: CutPlane): CutPlane => ({ n, k: k - PILLAR_GAP });
  const top: CutPlane | null = group === "A" ? null : { n: [0.55, 0.835, 0], k: LATERAL_PILLAR_TOP[group] };
  return {
    bone: `femur_${side}`,
    flatten: { center: HEAD_CENTER, base: -8, ...PERTHES_SHAPE.fragmentation, amount: 1 },
    fragments: [
      { planes: PHYSIS },
      ...(top ? [{ planes: [PILLARS[0], top], removed: true }] : []),
      { planes: [PILLARS[0]], tint: HERRING_TINT },
      { planes: [past(PILLARS[0])], removed: true },
      { planes: [PILLARS[1]], material: "necrotic" },
      { planes: [past(PILLARS[1])], removed: true },
      { planes: [], material: "necrotic" },
    ],
  };
}

export type WaldenstromStage = "Ia" | "Ib" | "IIa" | "IIb" | "IIIa" | "IIIb" | "IV";
/** 新しい骨の色 (IIIa: まだ薄い骨、IIIb: しっかりした骨) */
export const NEW_BONE_TINT = { IIIa: "#d3e6b4", IIIb: "#8fbf6b" } as const;
interface WaldenstromShape { loss: number; lateral: number; widen: number; /** 骨端の割れ目の位置 (外側の端 0 〜 内側の端 1) */ cuts: number[]; /** 柱ごとの上の面の高さ (骨頭の中心から mm)。null は骨頭の面のまま */ tops?: (number | null)[]; /** 外側から新しい骨に置き換わった幅の割合 */ fresh?: number }
/** ペルテス病の病期 (改訂 Waldenström 分類) ごとの骨端の形。量はすべて推定 */
export const WALDENSTROM: Record<WaldenstromStage, WaldenstromShape> = {
  Ia: { loss: 0, lateral: 0, widen: 0, cuts: [] },
  Ib: { loss: 0.12, lateral: 0.02, widen: 0.02, cuts: [] },
  IIa: { loss: 0.14, lateral: 0.03, widen: 0.04, cuts: [0.42] },
  IIb: { loss: 0.2, lateral: 0.04, widen: 0.08, cuts: [0.24, 0.42, 0.6, 0.79], tops: [null, 13.5, null, 11.5, null] },
  IIIa: { loss: 0.22, lateral: 0.04, widen: 0.1, cuts: [0.24, 0.42, 0.6, 0.79], tops: [null, 12.5, null, 11, null], fresh: 0.24 },
  IIIb: { loss: 0.23, lateral: 0.04, widen: 0.14, cuts: [0.62, 0.8], tops: [null, 12.5, null], fresh: 0.62 },
  IV: { loss: 0.24, lateral: 0.04, widen: 0.18, cuts: [] },
};
/** 病期がなければ正常な骨端 */
export function waldenstromFemur(side: Side, stage?: WaldenstromStage): FractureSpec {
  const { loss, lateral, widen, cuts, tops = [], fresh = 0 } = WALDENSTROM[stage ?? "Ia"];
  const past = (f: number, gap = 0): CutPlane => ({ n: [1, 0, 0], k: HEAD_CENTER[0] + 23 - 46 * f - gap });
  const looks = (end: number): Partial<FragmentSpec> =>
    !stage || stage === "IV" ? {} : end <= fresh ? { tint: NEW_BONE_TINT[stage as "IIIa" | "IIIb"] } : { material: "necrotic" };
  const columns = [...cuts, 1].flatMap((f, i): FragmentSpec[] => {
    const last = i === cuts.length;
    const inside = last ? [] : [past(f)];
    const top = tops[i];
    return [
      ...(top != null ? [{ planes: [...inside, { n: [0, 1, 0] as Local, k: HEAD_CENTER[1] + top }], removed: true }] : []),
      { planes: inside, ...looks(f) },
      ...(last ? [] : [{ planes: [past(f, PILLAR_GAP)], removed: true }]),
    ];
  });
  return {
    bone: `femur_${side}`,
    flatten: { center: HEAD_CENTER, base: -8, loss, lateral, widen, amount: 1 },
    // 正常と治癒では、成長軟骨の所に切り口の線が出ないように分けない
    fragments: stage && stage !== "IV" ? [{ planes: PHYSIS }, ...columns] : columns,
  };
}

/** 軟骨の下の骨折 (三日月形の線) の、前の縁から数えた角度の範囲 (度。0 が前、90 が上)。骨端の弧 150° に対して A は 40%、B は 80% (推定) */
export const SALTER_THOMPSON = { start: 15, arc: 150, A: 0.4, B: 0.8 } as const;
export const SUBCHONDRAL_TINT = "#e0453a";
/** ペルテス病の Salter–Thompson 分類。骨頭を矢状面で切り、外側を外して見る。group がなければ骨折のない骨端 */
export function salterThompsonFemur(side: Side, group?: "A" | "B"): FractureSpec {
  const [l, u, a] = HEAD_CENTER;
  const rad = (d: number) => (d * Math.PI) / 180;
  const at = (n: Local, k: number): CutPlane => ({ n, k: n[0] * l + n[1] * u + n[2] * a + k });
  /** 角度 d より前 (sign = 1)・後ろ (-1) の側 */
  const split = (d: number, sign: 1 | -1): CutPlane => at([0, -Math.cos(rad(d)) * sign, Math.sin(rad(d)) * sign], 0);
  const { start, arc } = SALTER_THOMPSON;
  const end = group ? start + arc * SALTER_THOMPSON[group] : start;
  const step = 20;
  const line: FragmentSpec[] = Array.from({ length: Math.round((end - start) / step) }, (_, i) => {
    const d = start + i * step;
    const n: Local = [0, Math.sin(rad(d + step / 2)), Math.cos(rad(d + step / 2))];
    return { planes: [at(n, 18.6), at([0, -n[1], -n[2]], -20.6), split(d, -1), split(d + step, 1), at([1, 0, 0], -5)], tint: SUBCHONDRAL_TINT };
  });
  return {
    bone: `femur_${side}`,
    osteotomy: true,
    fragments: [
      { planes: [{ n: [1, 0, 0], k: l }, { n: [0, 1, 0], k: 5 }], removed: true },
      { planes: PHYSIS },
      ...line,
      ...(group ? [{ planes: [split(end, 1)], material: "necrotic" as const }] : []),
      { planes: [], tint: EPIPHYSIS_TINT },
    ],
  };
}

export type CatterallGroup = 1 | 2 | 3 | 4;
/** 骨端のうち、前から数えて壊死した割合 (4 は全体)。骨頭の半径 23 mm の前後の幅に対する、境目の位置 (推定) */
export const CATTERALL_EXTENT: Record<CatterallGroup, number> = { 1: 0.22, 2: 0.45, 3: 0.75, 4: 1 };
/** 残った骨端の色 (ペルテス病の Catterall 分類) */
export const EPIPHYSIS_TINT = "#9cc9e6";
/**
 * ペルテス病の Catterall 分類。骨端が前からどこまで壊死したかで分ける。group: 0 は壊死のない骨端。骨頭のつぶれは描かない
 */
export function catterallFemur(side: Side, group: 0 | CatterallGroup): FractureSpec {
  const radius = 23;
  const live: FragmentSpec = { planes: [], tint: EPIPHYSIS_TINT };
  const dead = (planes: CutPlane[]): FragmentSpec => ({ planes, material: "necrotic" });
  const border = HEAD_CENTER[2] + radius - 2 * radius * (group ? CATTERALL_EXTENT[group] : 0);
  return {
    bone: `femur_${side}`,
    fragments: [{ planes: PHYSIS }, ...(group === 0 ? [live] : group === 4 ? [dead([])] : [dead([{ n: [0, 0, 1], k: border }]), live])],
  };
}

export type StulbergClass = 1 | 2 | 3 | 4 | 5;
/**
 * ペルテス病が治ったあとの股関節の Stulberg 分類。loss: 骨頭の上が低くなる割合、widen: 骨頭が広がる割合、roof: 臼蓋の天井が骨頭に合わせて下がる量 (mm)、
 * rest: 大腿骨が上へ寄る量 (mm)。どれも推定
 */
export const STULBERG: Record<StulbergClass, { loss: number; widen: number; roof: number; rest: number }> = {
  1: { loss: 0, widen: 0, roof: 0, rest: 0 },
  2: { loss: 0, widen: 0.32, roof: 0, rest: 0 },
  3: { loss: 0.16, widen: 0.3, roof: 4, rest: 0.3 },
  4: { loss: 0.36, widen: 0.3, roof: 9, rest: 0.5 },
  5: { loss: 0.36, widen: 0.14, roof: 0, rest: 3 },
};
export function stulbergHip(side: Side, type: StulbergClass): FractureSpec[] {
  const { loss, widen, roof, rest } = STULBERG[type];
  const shift: Local = [0, rest, 0];
  return [
    { bone: `femur_${side}`, osteotomy: true, flatten: { center: HEAD_CENTER, base: -8, loss, lateral: 0, widen, amount: 1 }, fragments: [{ planes: PHYSIS, shift }, { planes: [], shift, tint: HERRING_TINT }] },
    { bone: `hip_${side}`, osteotomy: true, bump: { center: [6, 26, 0], dir: [0, -1, 0], half: 60, radius: 27, rise: 9, swell: true, amount: roof / 9, fine: true }, fragments: [{ planes: [] }] },
  ];
}

// 小児の内反股 (大腿骨の座標)。数値はすべて推定
const COXA_NECK = { pivot: [-4, 3.5, -8.7] as Local, dir: [-0.762, 0.648, 0] as Local, from: 10, to: 34, angle: 35 };
/** 曲がったあとの骨頭の中心 */
const VARA_HEAD: Local = [-46.3, 7.1, -8.7];
/** 縦に立った骨端線 (水平から 70°) と、逆 Y 字のもう片方の線。間が三角形の骨片 */
const VARA_PHYSIS = { n: [-0.94, 0.342, 0] as Local, k: 33, thickness: 2.4 };
const VARA_LIMB = { n: [-0.8, -0.6, 0] as Local, k: 25.4, thickness: 2 };
const VARA_LOW: CutPlane[] = [{ n: [-1, 0, 0], k: 22 }, { n: [0, 1, 0], k: -24 }];
/** 外反骨切り: 小転子の下を横に切り、その上から外側を底辺にした楔を抜く角度 (度) */
export const COXA_VALGUS = 35;
/** 楔を閉じるときに、骨幹を切り口に沿って外へずらす量 (mm)。骨幹が近位の骨片の真ん中の下に来る */
export const COXA_SHAFT_OUT = 6;

/**
 * 小児の内反股。頸部が曲がって骨頭が下がり、骨端線が縦に立つ。骨頭は寛骨臼に残るので、大腿骨が上がって脚が短くなる。
 * cut: 外反骨切り。"cut" で切ったところ、"wedge" で楔を抜いたところ、"closed" で楔を閉じて骨頭と骨端線の向きを戻したところ
 */
export function coxaVara(side: Side, m: { cut?: "cut" | "wedge" | "closed" } = {}): FractureSpec {
  const turn = m.cut === "closed" ? -COXA_VALGUS : 0;
  const move = { pivot: VARA_HEAD, rotate: [0, 0, turn] as Local, shift: HEAD_CENTER.map((v, i) => v - VARA_HEAD[i]) as Local };
  const r = (turn * Math.PI) / 180;
  const [l, u] = [VARUS_HINGE[0] - VARA_HEAD[0], VARUS_HINGE[1] - VARA_HEAD[1]];
  // 骨幹は向きを変えず、近位の骨片の切り口に付いたまま、少し外へずらす
  const shaft: Local = [COXA_SHAFT_OUT + move.shift[0] + l * Math.cos(r) - u * Math.sin(r) - l, move.shift[1] + l * Math.sin(r) + u * Math.cos(r) - u, 0];
  const w = (COXA_VALGUS * Math.PI) / 180;
  const top: Local = [Math.sin(w), -Math.cos(w), 0]; // 楔の上の面の、骨幹の側
  const { n, k, thickness } = VARA_PHYSIS;
  const limb = VARA_LIMB;
  return {
    bone: `femur_${side}`,
    neck: COXA_NECK,
    ...(m.cut && { osteotomy: true }),
    fragments: [
      ...(m.cut
        ? [
            { planes: [VARUS_CUT], shift: m.cut === "closed" ? shaft : (move.shift.map((v, i) => v - [0, 1.5, 0][i]) as Local) },
            { planes: [{ n: top, k: dot(top, VARUS_HINGE) }, { n: [1, 0, 0] as Local, k: VARUS_HINGE[0] }], ...move, ...(m.cut === "cut" ? {} : { removed: true }) },
          ]
        : []),
      { planes: [{ n, k }], ...move },
      { planes: [{ n, k: k - thickness }], material: "cartilage", ...move },
      { planes: [{ n: limb.n, k: limb.k }, ...VARA_LOW], native: true, ...move },
      { planes: [{ n: limb.n, k: limb.k - limb.thickness }, ...VARA_LOW], material: "cartilage", ...move },
      { planes: [], ...move },
    ],
  };
}

/** スライディングヒップスクリューのプレートの穴とスクリューの先 (大腿骨の座標。穴は外側の皮質をメッシュで測った値、間隔は推定)。1・2 は筒の付け根で、スクリューは 3〜6 */
export const HIP_SCREW_PLATE: { points: Local[]; tips: Local[]; /** 筒の長さ (mm) */ barrel: number } = {
  points: [[22.5, -8, -8.6], [20.3, -17.3, -8.6], [17, -40, -7.6], [15.9, -56, -6], [15.2, -72, -4.5], [14.6, -88, -3]],
  tips: [[-17.5, -40, -7.6], [-16.4, -56, -6], [-15.9, -72, -4.5], [-15.6, -88, -3]],
  barrel: 36,
};

/** 外反骨切りのプレートの穴とスクリューの先 (大腿骨の座標、変形したあとの骨の上)。1〜3 は近位、4〜7 は骨幹。推定 */
export const VALGUS_PLATE: [Local, Local][] = [
  [[27, 6, -9], [-20, 6, -9]], [[24.5, -5, -9], [-20, -2, -9]], [[20, -17, -8], [-15, -12, -9]],
  [[15.8, -60, -6], [-14, -60, -6]], [[15.1, -74, -6], [-13.5, -74, -6]], [[14.6, -88, -5], [-13.5, -88, -5]], [[14.3, -102, -4], [-13.2, -102, -4]],
];

/**
 * cam 型の大腿骨 (骨頭と頸部の境の、前上外側の膨らみ)。cam: 0 で正常、1 で膨らんだ形。
 * flexion・internal: 骨頭の中心のまわりに股関節を曲げる角度と内へひねる角度 (度)。膨らみの場所と高さは、α 角が 70° 台になるように決めた値 (推定)。
 */
export function camFemur(side: Side, m: { cam?: number; flexion?: number; internal?: number } = {}): FractureSpec {
  return {
    bone: `femur_${side}`,
    frame: `hip_${side}`,
    bump: { dir: [0.848, 0.098, 0.498], half: 60, radius: 22.7, rise: 9, amount: m.cam ?? 1 },
    fragments: [{ planes: [], rotate: [-(m.flexion ?? 0), -(m.internal ?? 0), 0] }],
  };
}

/** 骨折のない大腿骨を動かす (股関節症で骨頭が外上方へ寄る、手術で引き出すなど)。 */
export const shiftedFemur = (side: Side, shift: Local): FractureSpec => ({ bone: `femur_${side}`, fragments: [{ planes: [], shift }] });

/** 人工股関節のための頸部の骨切り。骨頭と頸部を切除する。head・shaft: それぞれの位置のずれ (mm) */
export const hipResection = (side: Side, { head, shaft }: { head?: Local; shaft?: Local } = {}): FractureSpec => ({
  bone: `femur_${side}`,
  fragments: [{ planes: NECK_OSTEOTOMY, shift: head, removed: true }, { planes: [], shift: shaft }],
});

/** ステム周囲骨折の面: 外側の上から、ステムの先のすぐ下の内側へ斜めに下りる面と、内側に割れて離れる小転子側の骨片 (推定) */
const STEM_FRACTURE: CutPlane = { n: [-0.8, 0.55, 0.24], k: -53 };
const STEM_MEDIAL: CutPlane[] = [{ n: [-1, 0, 0.35], k: 3 }, { n: [0.35, 0.94, 0], k: -92 }, { n: [0, -1, 0], k: 4 }];

/**
 * 人工股関節のステム周囲骨折 (Vancouver B2)。頸部は切除済み。骨盤とステムに対して、骨折した大腿骨が動く。
 * open: 骨片が開いて上へずれる程度 (0 で整復位)、distal: 遠位の骨片のずれの程度 (省略で open と同じ)
 */
export function periprostheticHipFracture(side: Side, m: { open?: number; distal?: number } = {}): FractureSpec {
  const t = m.open ?? 1;
  const d = m.distal ?? t;
  return {
    bone: `femur_${side}`,
    fragments: [
      { planes: NECK_OSTEOTOMY, removed: true },
      { planes: STEM_MEDIAL, pivot: [-8, -90, 0], rotate: [0, 0, 12 * t], shift: [-9 * t, 6 * t, 3 * t] },
      { planes: [STEM_FRACTURE], pivot: [0, 0, 0], rotate: [0, 0, 0], shift: [4 * t, 8 * t, 0] },
      { planes: [], pivot: [0, -140, 0], rotate: [0, 15 * d, -5 * d], shift: [-4 * d, 22 * d, -3 * d] },
    ],
  };
}

export type VancouverType = "AG" | "AL" | "B1" | "B2" | "B3" | "C";
/** Vancouver 分類の図の、割れて離れた小さな骨片の色 */
const VANCOUVER_TINT = "#f2a35c";
/** 大転子の先の骨片と、ステムの先より遠い斜めの骨折 (推定) */
const STEM_GREATER: CutPlane[] = [{ n: [0.72, 0.694, 0], k: 15 }, { n: [1, 0, 0], k: 2 }];
const BELOW_STEM: CutPlane = { n: [-0.42, 0.88, 0.2], k: -212 };
const AT_STEM_TIP: CutPlane = { n: [-0.5, 0.84, 0.2], k: -112 };
/**
 * 人工股関節のステム周囲骨折の Vancouver 分類。A: 転子部 (AG 大転子、AL 小転子)、B: ステムのまわり (1: ゆるみなし、2: ゆるみあり、3: ゆるみに骨の弱さが加わる)、C: ステムより遠く。
 * 頸部は切除済み。骨片の形とずれは推定。
 */
export function vancouverFracture(side: Side, type: VancouverType): FractureSpec {
  const neck: FragmentSpec = { planes: NECK_OSTEOTOMY, removed: true };
  const bone = `femur_${side}`;
  if (type === "B2" || type === "B3") {
    const b2 = periprostheticHipFracture(side).fragments.map((f, i) => (i === 1 ? { ...f, tint: VANCOUVER_TINT } : f));
    if (type === "B2") return { bone, fragments: b2 };
    // 外側の皮質も割れて、細かい骨片になる
    const lateral: FragmentSpec[] = [
      { planes: [{ n: [1, 0, 0], k: 6 }, { n: [0, 1, 0], k: -92 }, { n: [0, -1, 0], k: 46 }], pivot: [12, -70, 0], rotate: [0, 0, -9], shift: [13, 5, 2], tint: VANCOUVER_TINT },
      { planes: [{ n: [1, 0, 0], k: 6 }, { n: [0, 1, 0], k: -132 }, { n: [0, -1, 0], k: 92 }], pivot: [12, -112, 0], rotate: [0, 0, 8], shift: [14, 12, 4], tint: VANCOUVER_TINT },
    ];
    return { bone, fragments: [b2[0], b2[1], ...lateral, ...b2.slice(2)] };
  }
  const at: Record<"AG" | "AL" | "B1" | "C", FragmentSpec[]> = {
    AG: [{ planes: STEM_GREATER, pivot: [14, 18, 0], rotate: [0, 0, -10], shift: [5, 14, 0], tint: VANCOUVER_TINT }, { planes: [] }],
    AL: [{ planes: LESSER_TROCHANTER, pivot: [-19, -32, -28], rotate: [0, 0, 8], shift: [-9, 13, 0], tint: VANCOUVER_TINT }, { planes: [] }],
    B1: [{ planes: [flip(AT_STEM_TIP)], pivot: [0, -130, 0], rotate: [0, 10, -6], shift: [7, 12, -3] }, { planes: [] }],
    C: [{ planes: [flip(BELOW_STEM)], pivot: [0, -262, 0], rotate: [-8, 10, 5], shift: [-8, 14, -6] }, { planes: [] }],
  };
  return { bone, fragments: [neck, ...at[type]] };
}

// ------------------------------------------------------------ 大腿骨の回旋変形

/** 大腿骨骨幹部の横骨折の偽関節。骨折線にすき間 (gap mm。推定) が残る。 */
export function femoralNonunion(side: Side, gap = 3): FractureSpec {
  return { bone: `femur_${side}`, fragments: [{ planes: [{ n: [0, 1, 0], k: SHAFT_LEVEL }] }, { planes: [], shift: [0, -gap, 0] }] };
}

/** 脚長差で長さを変える範囲 (大腿骨の u 座標。成長軟骨にかからない骨幹。推定) と、大腿骨・脛骨に分ける割合 (1 年に伸びる 9 mm と 6 mm の比) */
const LEG_ZONES = { femur: [-120, -300], tibia: [-480, -700] } as const;
export const KNEE_GROWTH = { femur: 9, tibia: 6 } as const;
/** 片脚が mm だけ短い状態。膝から下も、もとの骨盤の高さから一緒に上がる */
export function shortLeg(side: Side, mm: number): FractureSpec[] {
  const total = KNEE_GROWTH.femur + KNEE_GROWTH.tibia;
  const stretch: FractureSpec["stretch"] = { zones: (["femur", "tibia"] as const).map((b) => [...LEG_ZONES[b], (-10 * KNEE_GROWTH[b]) / total] as [number, number, number]), amount: mm / 10 };
  return ["femur", "patella", "tibia", "fibula", ...FOOT_BONES].map((b): FractureSpec => ({ bone: `${b}_${side}`, frame: `femur_${side}`, stretch, osteotomy: true, fragments: [{ planes: [] }] }));
}
/** 成長を止めるスクリュー (下腿の座標系): 骨幹端の皮質から、成長軟骨を縦に貫いて骨端の中まで。大腿骨の内側・外側、脛骨の内側・外側 (位置は推定) */
export const EPIPHYSIODESIS_SCREWS: { bone: "femur" | "tibia"; head: Local; tip: Local }[] = [
  { bone: "femur", head: [-13, 90, 14], tip: [-20, 30, 2] },
  { bone: "femur", head: [29, 90, 14], tip: [18, 30, 2] },
  { bone: "tibia", head: [-13, -50, 18], tip: [-18, -5, 8] },
  { bone: "tibia", head: [22, -50, 16], tip: [17, -5, 8] },
];

/** 骨幹でねじれが起こる範囲 (大腿骨の u 座標。推定) */
const TORSION = { from: -70, to: -290 };

/**
 * 大腿骨の前捻の過大と、骨幹での減捻骨切り。excess: 前捻が増える角度 (度。遠位が内旋する)、
 * correction: 骨切りで遠位を外旋させる角度 (度。省くと骨を切らない)。膝から下はいっしょに回る。
 */
export function femoralTorsion(side: Side, m: { excess?: number; correction?: number } = {}): FractureSpec[] {
  const twist = { ...TORSION, angle: -(m.excess ?? 0) };
  const cut = m.correction !== undefined;
  const distal: FragmentSpec = { planes: [], rotate: [0, m.correction ?? 0, 0] };
  return [
    { bone: `femur_${side}`, twist, osteotomy: true, fragments: cut ? [{ planes: [{ n: [0, 1, 0], k: SHAFT_LEVEL }] }, distal] : [distal] },
    ...["patella", "tibia", "fibula", ...FOOT_BONES].map((b): FractureSpec => ({ bone: `${b}_${side}`, frame: `femur_${side}`, twist, osteotomy: true, fragments: [distal] })),
  ];
}

// ------------------------------------------------------------ 下腿

/** 脛骨 (遠位 1/3 寄りの斜骨折) と腓骨の骨折の面。腓骨はすこし高い所で折れる */
const TIBIAL_SHAFT: CutPlane = { n: [0.6, 0.78, 0.18], k: -179 };
const FIBULAR_SHAFT: CutPlane = { n: [-0.3, 0.95, 0], k: -205 };

/**
 * 下腿骨幹部骨折 (脛骨と腓骨)。遠位の骨片は足といっしょに動く。
 * valgus・external: 遠位の外反・外旋 (度)、shortening: 上方への転位、lateral・posterior: 外側・後方への転位 (mm)。
 */
export function tibialShaftFracture(side: Side, m: { valgus?: number; external?: number; shortening?: number; lateral?: number; posterior?: number } = {}): FractureSpec[] {
  const distal: FragmentSpec = { planes: [], pivot: [4, -230, 5], rotate: [0, m.external ?? 0, m.valgus ?? 0], shift: [m.lateral ?? 0, m.shortening ?? 0, -(m.posterior ?? 0)] };
  return [
    { bone: `tibia_${side}`, fragments: [{ planes: [TIBIAL_SHAFT] }, distal] },
    { bone: `fibula_${side}`, fragments: [{ planes: [FIBULAR_SHAFT] }, distal] },
    ...movedFoot(side, distal),
  ];
}

/**
 * 開放した下腿骨幹部骨折 (Gustilo–Anderson 分類の図)。I・II 型は単純な骨折、III 型は内側に骨片のある粉砕骨折。
 * 皮膚の傷と重ねて見せるので、ずれは小さくする (推定)
 */
export function openTibialFracture(side: Side, type: GustiloType): FractureSpec[] {
  if (type === "I" || type === "II") return tibialShaftFracture(side, { valgus: 2, shortening: 1, lateral: 2 });
  const [tibia, ...rest] = tibialShaftFracture(side, { valgus: 1, external: 2, shortening: 2, lateral: 1 });
  const wedge: FragmentSpec = { planes: [{ n: TIBIAL_SHAFT.n, k: TIBIAL_SHAFT.k - 34 }, { n: [-0.9, 0.43, 0], k: -104 }], pivot: [-10, -245, 8], rotate: [0, 0, -7], shift: [-3, -1, 2.5] };
  return [{ ...tibia, fragments: [tibia.fragments[0], wedge, ...tibia.fragments.slice(1)] }, ...rest];
}

/** 脛骨のねじれが起こる範囲と、粗面より下の骨幹で切る高さ (脛骨の u 座標。推定) */
const TIBIAL_TORSION = { from: -60, to: -320, cut: -115 };

/**
 * 脛骨の過度な外旋 (外捻) と、骨幹での回旋骨切り。excess: 外捻が増える角度 (度。足が外を向く)、
 * correction: 骨切りで遠位を内旋させる角度 (度。省くと骨を切らない)。
 * 腓骨は切らず、直した分だけ全体が少しずつねじれて付いていく形で近似する。
 */
export function tibialTorsion(side: Side, m: { excess?: number; correction?: number } = {}): FractureSpec[] {
  const { from, to, cut } = TIBIAL_TORSION;
  const [excess, correction] = [m.excess ?? 0, m.correction ?? 0];
  const distal: FragmentSpec = { planes: [], rotate: [0, -correction, 0] };
  const twist = { from, to, angle: excess };
  return [
    { bone: `tibia_${side}`, twist, osteotomy: true, fragments: m.correction === undefined ? [{ planes: [] }] : [{ planes: [{ n: [0, 1, 0], k: cut }] }, distal] },
    { bone: `fibula_${side}`, twist: { from, to, angle: excess - correction }, osteotomy: true, fragments: [{ planes: [] }] },
    ...FOOT_BONES.map((b): FractureSpec => ({ bone: `${b}_${side}`, twist, osteotomy: true, fragments: [distal] })),
  ];
}

/** 膝蓋骨の下の端の、うしろ寄りを少し削る (膝蓋腱炎の手術。範囲は推定) */
export function trimmedPatellarPole(side: Side): FractureSpec {
  return { bone: `patella_${side}`, osteotomy: true, fragments: [{ planes: [{ n: [0, -0.8, -0.6], k: 13.2 }, { n: [0, -1, 0], k: 11 }], removed: true }, { planes: [] }] };
}

/** オスグッド病で張り出した脛骨結節。amount: 1 で張り出し、0 で平ら (張り出しの量は推定) */
export function prominentTubercle(side: Side, amount = 1): FractureSpec {
  return { bone: `tibia_${side}`, fragments: [], bump: { center: [13, -25, 31], dir: [0, 0.15, 1], half: 60, radius: 17, rise: 6, swell: true, amount, fine: true } };
}

/** 脛骨骨幹部の偽関節。骨折線にすき間 (mm。推定) が残り、腓骨は治っている。grafted: 髄腔を削って出た骨のくずが、すき間を埋めた状態 */
export const TIBIAL_NONUNION = { plane: TIBIAL_SHAFT, gap: 2.6 };
export function tibialNonunion(side: Side, grafted?: boolean): FractureSpec {
  const { plane, gap } = TIBIAL_NONUNION;
  return { bone: `tibia_${side}`, fragments: [{ planes: [plane] }, { planes: [{ ...plane, k: plane.k - gap }], ...(grafted ? { material: "graft" as const } : { removed: true }) }, { planes: [] }] };
}

export const FOOT_BONES = ["talus", "calcaneus", "navicular", "cuboid", ...[1, 2, 3].map((i) => `cuneiform${i}`), ...[1, 2, 3, 4, 5].flatMap((i) => [`metatarsal${i}`, `toe${i}`])];

/** 足の骨を、下腿の骨片といっしょに動かす */
export const footMoved = (side: Side, m: FragmentSpec): FractureSpec[] => movedFoot(side, m);
const movedFoot = (side: Side, m: FragmentSpec): FractureSpec[] => FOOT_BONES.map((b) => ({ bone: `${b}_${side}`, fragments: [m] }));

/** 足首を反らす (背屈。度)。距骨の滑車の中心を軸に、足の骨がまとまって回る。軸の位置は推定 */
export const ankleDorsiflexion = (side: Side, deg: number): FractureSpec[] => movedFoot(side, { planes: [], pivot: [0, -380, 4], rotate: [-deg, 0, 0] });

/** 第5趾の基節骨の骨折線 (座標系 ray5) */
export const TOE5_FRACTURE: CutPlane = { n: [-0.25, 0, -0.968], k: -81.3 };
/** 第5趾の基節骨骨折。遠位の骨片が趾先ごと外へ倒れる。lateral: 外へ、dorsal: 背側への角度 (度。推定) */
export function littleToeFracture(side: Side, m: { lateral?: number; dorsal?: number } = {}): FractureSpec {
  return { bone: `toe5_${side}`, frame: `ray5_${side}`, fragments: [{ planes: [TOE5_FRACTURE] }, { planes: [], pivot: [0.7, 2, 83.8], rotate: [-(m.dorsal ?? 0), m.lateral ?? 0, 0] }] };
}
/** 第4・第5趾をまとめるテープの、骨のまわりの輪郭 (座標系 ray5 の l・u。a の位置ごと。モデルの骨の外形から) */
export const BUDDY_TAPE: { a: [number, number]; hull: [l: number, u: number][] }[] = [
  { a: [79, 85], hull: [[-19.9, 8.3], [-19.3, 6.4], [-14.6, 2], [-2.9, -1.8], [4.4, -1.8], [5.1, 1.5], [4.2, 4.1], [2.2, 5.3], [-9.9, 11.9], [-13.1, 12.6], [-16.4, 12.3], [-18.5, 11], [-19.7, 9.4]] },
  { a: [98, 104], hull: [[-18.2, 9.5], [-16, 7.1], [-12.7, 4.8], [-1.5, 2.2], [3.1, 1.2], [4, 2.8], [4.3, 3.9], [3.9, 5.2], [1.6, 7.5], [-13.5, 13.9], [-15.5, 13.8], [-17.5, 12.8], [-18.2, 10.6]] },
];

/** 母趾の基節骨の骨折線 (座標系 mtp1) */
export const HALLUX_FRACTURE: CutPlane = { n: [0.28, -0.1, -0.955], k: -17.6 };
/** 母趾の基節骨骨折。遠位の骨片が趾先ごと外へ倒れて反り、近位へずれる (角度は度、ずれは mm。推定) */
export function halluxPhalanxFracture(side: Side, m: { lateral?: number; dorsal?: number; short?: number } = {}): FractureSpec {
  const short = m.short ?? 0;
  return { bone: `toe1_${side}`, frame: `mtp1_${side}`, fragments: [{ planes: [HALLUX_FRACTURE] }, { planes: [], pivot: [4.8, 4.5, 19.5], rotate: [-(m.dorsal ?? 0), m.lateral ?? 0, 0], shift: [short * 0.6, short * 0.3, -short] }] };
}
/** 母趾の基節骨を留める交差鋼線 [基節骨の頭の横の入口, 基部の先端] (骨の中での余裕が大きい組。推定)。1: 内側から、2: 外側から */
export const HALLUX_WIRES: Record<1 | 2, [Local, Local]> = { 1: [[1.5, 7, 32], [8, 5, 7]], 2: [[16, 5, 31], [-5, 2, 11]] };

/** 第5中足骨の骨幹端と骨幹の境の横骨折 (Zone 2)。内側は第4中足骨との関節面に出る (高さと傾きは推定) */
const JONES: CutPlane = { n: [-0.12, 0, -1], k: -18.5 };

/** 第5中足骨基部骨折 (Jones 骨折)。gap: 外側が開く量に当たる、前足部が内側へ向く角度 (度)、slip: 骨折部の開き (mm)。基部の骨片は動かない。 */
export function jonesFracture(side: Side, m: { gap?: number; slip?: number } = {}): FractureSpec[] {
  const frame = `ray5_${side}`;
  const move: FragmentSpec = { planes: [], pivot: [-9, 0, 19.5], rotate: [0, -(m.gap ?? 0), 0], shift: [0, 0, m.slip ?? 0] };
  return [
    { bone: `metatarsal5_${side}`, frame, fragments: [{ planes: [JONES] }, move] },
    { bone: `toe5_${side}`, frame, fragments: [{ ...move }] },
  ];
}

/** 外果: 天蓋の高さで、前下方から後上方へ向かう斜めの骨折 (Weber B)。内果: 天蓋の高さの横骨折 */
const LATERAL_MALLEOLUS: CutPlane = { n: [0, 0.643, 0.766], k: -231.4 };
const MEDIAL_MALLEOLUS: CutPlane = { n: [-0.35, -0.937, 0], k: 341 };

/** 後果の後外側の骨片: 腓骨切痕から後ろの内側へ斜めに抜ける面 (推定。天蓋の前後径の約 3 割)。pipeline/posterior_malleolus.py */
const POSTERIOR_MALLEOLUS: CutPlane[] = [{ n: [0.423, 0, -0.906], k: 8.4 }, { n: [0, -1, 0], k: 312 }];

/**
 * 足関節の両果骨折。外果・内果の骨片は、距骨と足に付いて動く。
 * external: 足の外旋、valgus: 外反 (度)、lateral・posterior: 外側・後方へのずれ、shortening: 外果の短縮 (mm)。
 * back: 後果も折れた三果骨折にする。up・out・behind: 後果の骨片の上・外・後ろへのずれ (mm)。後下脛腓靱帯で腓骨に付いて動く。
 */
export function ankleFracture(side: Side, m: { external?: number; valgus?: number; lateral?: number; posterior?: number; shortening?: number; back?: { up?: number; out?: number; behind?: number } } = {}): FractureSpec[] {
  const back: FragmentSpec[] = m.back ? [{ planes: POSTERIOR_MALLEOLUS, pivot: [6, -350, -14], rotate: [0, (m.external ?? 0) / 2, 0], shift: [m.back.out ?? 0, m.back.up ?? 0, -(m.back.behind ?? 0)] }] : [];
  const foot: FragmentSpec = { planes: [], pivot: [0, -358, -2], rotate: [0, m.external ?? 0, m.valgus ?? 0], shift: [m.lateral ?? 0, 0, -(m.posterior ?? 0)] };
  return [
    { bone: `tibia_${side}`, fragments: [{ ...foot, planes: [MEDIAL_MALLEOLUS] }, ...back, { planes: [] }] },
    { bone: `fibula_${side}`, fragments: [{ planes: [LATERAL_MALLEOLUS] }, { ...foot, shift: [m.lateral ?? 0, m.shortening ?? 0, -(m.posterior ?? 0)] }] },
    ...movedFoot(side, foot),
  ];
}

/** 腓骨の髄内釘 (左の骨の atlas 座標)。外果の先から骨幹まで通る点、半径 (外果・骨幹)、前から後ろへ入れる横止めスクリュー。推定 */
export const FIBULAR_NAIL = {
  path: [[97, -835, -23], [97, -821, -18.5], [95.5, -809, -18.5], [95.5, -790, -18], [96, -765, -18.8], [97, -735, -19], [98, -700, -19.3]] as Vec3[],
  radius: { end: 3, shaft: 1.8 },
  locks: [[[96.5, -819, -5.5], [96.5, -819, -28.5]], [[95.5, -807, -7.5], [95.5, -807, -27.5]]] as [Vec3, Vec3][],
};

/** 内果は折れず、三角靱帯が切れた足関節の骨折 (外果だけの骨折)。足と外果の下の骨片が、距骨といっしょに外側へずれる */
export function bimalleolarEquivalent(side: Side, m: Parameters<typeof ankleFracture>[1] = {}): FractureSpec[] {
  const [, ...rest] = ankleFracture(side, m);
  return [{ bone: `tibia_${side}`, fragments: [{ planes: [] }] }, ...rest];
}

/** 前下脛腓靱帯の付着部 (約 -357〜-365) より下の横骨折と、上の短い斜骨折 (位置と向きは推定) */
const WEBER_A: CutPlane = { n: [-0.1, 0.995, 0], k: -370.5 };
const WEBER_C: CutPlane = { n: [-0.35, 0.937, 0], k: -293.5 };
/** Weber 分類の図で、折れた外果の側に付ける色 */
export const WEBER_TINT = "#e9b949";

export type HaraguchiType = 1 | 2 | 3;
/** 後果骨折の Haraguchi 分類の、骨片の色 */
export const HARAGUCHI_TINT = "#e9b949";
/**
 * 後果骨折の Haraguchi 分類。1: 後外側の角の斜めの骨片、2: 腓骨の溝から内果まで横に広がる骨片 (2 つに割れた形)、3: 後ろの縁の薄い骨片。
 * 切る面の位置と、後ろへずれる量は推定
 */
export function haraguchiFracture(side: Side, type: HaraguchiType): FractureSpec {
  const tint = HARAGUCHI_TINT;
  const under = (u: number, tilt = 0.12): CutPlane => ({ n: [0, -1, -tilt], k: -u });
  const parts: Record<HaraguchiType, FragmentSpec[]> = {
    1: [{ planes: [...POSTERIOR_MALLEOLUS.slice(0, 1), under(-322)], shift: [0.6, 0.6, -1.8], tint }],
    2: [
      { planes: [{ n: [0.05, 0, -1], k: 3 }, { n: [1, 0, 0.35], k: -8 }, under(-322)], shift: [0.6, 0.6, -2.2], tint },
      { planes: [{ n: [0.05, 0, -1], k: 3 }, under(-330)], shift: [-1, 0.4, -1.6], tint: "#dd8a5a" },
    ],
    3: [{ planes: [{ n: [0.25, 0, -0.968], k: 14.6 }, under(-343)], shift: [0.2, 0.4, -1.6], tint }],
  };
  return { bone: `tibia_${side}`, fragments: [...parts[type], { planes: [] }] };
}

export type WeberType = "A" | "B" | "bimalleolar" | "C";
/**
 * 外果骨折の Weber 分類。腓骨が折れる高さが、脛腓靱帯結合より下なら A、同じ高さなら B、上なら C。
 * bimalleolar は、内果も折れて不安定になった B。動きの量は推定。
 */
export function weberFracture(side: Side, type: WeberType): FractureSpec[] {
  const tint = WEBER_TINT;
  const fibula = (...fragments: FragmentSpec[]): FractureSpec => ({ bone: `fibula_${side}`, fragments });
  if (type === "A") {
    const foot: FragmentSpec = { planes: [], pivot: [0, -358, -2], rotate: [0, 0, -7], shift: [-1, -0.5, 0] };
    return [fibula({ planes: [WEBER_A] }, { ...foot, tint }), ...movedFoot(side, foot)];
  }
  if (type === "B") return [fibula({ planes: [LATERAL_MALLEOLUS] }, { planes: [], pivot: [20, -365, -10], rotate: [0, 6, 0], shift: [1, 1.5, -2.5], tint })];
  if (type === "bimalleolar") return ankleFracture(side, { external: 10, valgus: 5, lateral: 6, posterior: 2, shortening: 2 }).map((x) => (x.bone === `fibula_${side}` ? fibula(x.fragments[0], { ...x.fragments[1], tint }) : x));
  const move = { external: 10, valgus: 4, lateral: 7 };
  const [tibia, , ...foot] = ankleFracture(side, move);
  return [tibia, fibula({ planes: [WEBER_C] }, { planes: [], pivot: [22, -305, -15], rotate: [0, move.external, 8], shift: [2.5, 3, -2.5], tint }), ...foot];
}

/** 天蓋の内側の角から骨幹端の内側へ、縦に近く割れる内果の骨折 (回外・内転型。推定) */
const VERTICAL_MEDIAL: CutPlane = { n: [-0.953, -0.303, 0], k: 122.5 };
/** 外転で折れる腓骨: 天蓋のすぐ上の、外側に三角の骨片を持つ折れ方 (推定) */
const ABDUCTION_FIBULA = { low: { n: [-0.45, 0.893, 0], k: -321 } as CutPlane, high: { n: [0.45, 0.893, 0], k: -300 } as CutPlane };
export type LaugeHansenType = "SAD" | "SER" | "PAB" | "PER";
/**
 * 足関節骨折の Lauge-Hansen 分類。受傷したときの足の位置と、加わった力の向きで分ける。それぞれ最後の段階の形で描く (動きの量は推定)。
 * SAD: 回外・内転、SER: 回外・外旋、PAB: 回内・外転、PER: 回内・外旋。
 */
export function laugeHansenFracture(side: Side, type: LaugeHansenType): FractureSpec[] {
  const tint = WEBER_TINT;
  const color = (list: FractureSpec[]) => list.map((x) => (x.bone === `fibula_${side}` ? { ...x, fragments: x.fragments.map((f, i) => (i ? { ...f, tint } : f)) } : x.bone === `tibia_${side}` ? { ...x, fragments: x.fragments.map((f, i) => (i < x.fragments.length - 1 ? { ...f, tint } : f)) } : x));
  const back = { up: 3, out: 1, behind: 3 };
  if (type === "SER") return color(ankleFracture(side, { external: 11, valgus: 3, lateral: 5, posterior: 3, shortening: 2, back }));
  if (type === "SAD") {
    const foot: FragmentSpec = { planes: [], pivot: [0, -358, -2], rotate: [0, 0, -9], shift: [-4, 1, 0] };
    return color([
      { bone: `tibia_${side}`, fragments: [{ planes: [VERTICAL_MEDIAL], pivot: [-18, -350, 0], rotate: [0, 0, -6], shift: [-3.5, 3, 0] }, { planes: [] }] },
      { bone: `fibula_${side}`, fragments: [{ planes: [WEBER_A] }, foot] },
      ...movedFoot(side, foot),
    ]);
  }
  if (type === "PAB") {
    const [tibia, , ...foot] = ankleFracture(side, { valgus: 9, lateral: 5, external: 2 });
    const { low, high } = ABDUCTION_FIBULA;
    return color([
      tibia,
      { bone: `fibula_${side}`, fragments: [{ planes: [high] }, { planes: [{ n: scale(low.n, -1), k: -low.k }], pivot: [22, -335, -15], rotate: [0, 0, 9], shift: [2, 1, 0] }, { planes: [], pivot: [22, -325, -15], rotate: [0, 0, -8], shift: [4, 0, 0] }] },
      ...foot,
    ]);
  }
  const move = { external: 12, valgus: 4, lateral: 7, back };
  const [tibia, , ...foot] = ankleFracture(side, move);
  return color([tibia, { bone: `fibula_${side}`, fragments: [{ planes: [WEBER_C] }, { planes: [], pivot: [22, -305, -15], rotate: [0, move.external, 8], shift: [2.5, 3, -2.5] }] }, ...foot]);
}

/** メゾヌーヴ骨折の腓骨の面: 腓骨頭の約 6 cm 遠位の長い斜骨折 (表側が近位。推定) */
const MAISONNEUVE_FIBULA: CutPlane = { n: [0.2, 0.6, 0.775], k: -43.4 };
/** 脛骨と腓骨をつなぐスクリュー (入口, 先)。関節面の約 2 cm と 3.5 cm 近位で、腓骨の外後ろから脛骨の中心へ (推定) */
export const SYNDESMOTIC_SCREWS: Record<1 | 2, [Local, Local]> = { 1: [[25.6, -332, -15.6], [-1.3, -332, 7.1]], 2: [[26.3, -319, -16.3], [-0.3, -319, 7.8]] };

/**
 * メゾヌーヴ骨折。足が外旋して内果が割れ、脛腓靱帯結合が離れて、腓骨が膝の近くで折れる。遠位の腓骨は、折れた所を支点に外へ開く。
 * external: 足の外旋、valgus: 外反 (度)、lateral: 距骨の外側へのずれ、opening: 足関節の高さで腓骨が外へ離れる量、shortening: 腓骨の短縮、step: 折れた所での外後ろへのずれ (mm)、twist: 腓骨の外旋 (度。省くと足と同じ)
 */
export function maisonneuveFracture(side: Side, m: { external?: number; valgus?: number; lateral?: number; opening?: number; shortening?: number; step?: number; twist?: number } = {}): FractureSpec[] {
  const { step = 0 } = m;
  const pivot: Local = [31, -60, -17.5];
  const swing = (Math.asin(((m.opening ?? 0) - step * 0.6) / 290) * 180) / Math.PI;
  const [tibia, , ...foot] = ankleFracture(side, m);
  return [tibia, { bone: `fibula_${side}`, fragments: [{ planes: [MAISONNEUVE_FIBULA] }, { planes: [], pivot, rotate: [0, m.twist ?? m.external ?? 0, swing], shift: [step * 0.6, m.shortening ?? 0, -step * 0.8] }] }, ...foot];
}

// 天蓋 (関節面は -357 付近) を前外側・後外側・内側の 3 つに分ける面と、骨幹端で折れる高さ (推定)
const PILON_MEDIAL: CutPlane = { n: [-0.97, 0, -0.22], k: 1.5 };
const PILON_FRONT: CutPlane = { n: [-0.2, 0, 0.98], k: 1.5 };
const PILON_FIBULA: CutPlane = { n: [-0.35, 0.937, 0], k: -326 };

/**
 * ピロン骨折。距骨が脛骨の荷重面を突き上げ、内側・前外側・後外側の骨片が開く。腓骨も折れて足といっしょに上がる。
 * impaction: 足が上がる量 (mm)、gap: 骨片が開く量 (mm)。骨片の傾きは gap に比例させる (推定)。
 */
export function pilonFracture(side: Side, m: { impaction?: number; gap?: number } = {}): FractureSpec[] {
  const { impaction: up = 0, gap = 0 } = m;
  const foot: FragmentSpec = { planes: [], pivot: [4, -357, 0], rotate: [0, 0, up * 0.7], shift: [up * 0.3, up, 0] };
  return [
    {
      bone: `tibia_${side}`,
      fragments: [
        { planes: [PILON_MEDIAL, { n: [0.45, -0.893, 0], k: 283 }], pivot: [-10, -325, 3], rotate: [0, 0, -gap * 1.6], shift: [-gap * 0.6, up * 0.35, 0] },
        { planes: [PILON_FRONT, { n: [0, -0.94, 0.342], k: 314 }], pivot: [8, -330, 18], rotate: [-gap * 2.2, 0, gap * 1.2], shift: [gap * 0.45, up * 0.9, gap * 0.9] },
        { planes: [{ n: [0, -0.94, -0.342], k: 306 }], pivot: [6, -325, -8], rotate: [gap * 1.4, 0, gap * 0.8], shift: [gap * 0.5, up * 0.6, -gap * 0.6] },
        { planes: [] },
      ],
    },
    { bone: `fibula_${side}`, fragments: [{ planes: [PILON_FIBULA] }, foot] },
    ...movedFoot(side, foot),
  ];
}

/** 橈骨遠位の成長軟骨の高さと厚さ (推定。pipeline/radius_physis.py と同じ)。関節面の 8〜10 mm 近位 */
export const DISTAL_PHYSIS = { level: -36, thickness: 1.6 };

/** 脛骨遠位の成長軟骨の高さ (推定。関節面の約 10 mm 近位) */
const TIBIAL_PHYSIS = -347;
const EPIPHYSIS: CutPlane = { n: [0, -1, 0], k: -TIBIAL_PHYSIS };
/** Tillaux 骨折: 骨端の前外側を分ける 2 つの面 */
const TILLAUX: CutPlane[] = [{ n: [1, 0, 0], k: 4 }, { n: [0.35, 0, 0.94], k: 7 }];
/** 三平面骨折 (外側型・2 骨片): 骨端の矢状面と、骨幹端を後ろの上へ抜ける前額面 */
const TRIPLANE: CutPlane = { n: [1, 0, 0], k: 2 };
const TRIPLANE_SPIKE: CutPlane[] = [{ n: [0, -0.447, -0.894], k: 153.3 }, { n: [1, 0, 0], k: -8 }];

/** 三平面骨折のスクリューの入口と先 (脛骨の座標)。骨端を外側から横へ、骨幹端を前から後ろの骨片へ。骨の縁はメッシュで測り、位置は推定 */
export const TRIPLANE_SCREWS: Record<"metaphysis" | "epiphysis", [Local, Local]> = { epiphysis: [[21, -355, 7], [-13, -355, 1]], metaphysis: [[6, -337.5, 22], [6, -337.5, -10.5]] };

/** 思春期の Tillaux 骨折 (Salter-Harris III 型)。骨端の前外側が、前下脛腓靱帯に引かれ、腓骨の付着部を中心に外へ開く。angle: 開く角度 (度) */
export function tillauxFracture(side: Side, angle = 0): FractureSpec {
  return { bone: `tibia_${side}`, fragments: [{ planes: [EPIPHYSIS, ...TILLAUX], pivot: [21, -360, 1], rotate: [0, angle, 0] }, { planes: [] }] };
}

/** 三平面骨折 (外側型・2 骨片)。骨端の外側と骨幹端の後ろの骨片が 1 つになって、足と腓骨ごと外旋してずれる。amount: 0〜1 */
export function triplaneFracture(side: Side, amount = 0): FractureSpec[] {
  const move: FragmentSpec = { planes: [], pivot: [16, -350, -8], rotate: [0, 7 * amount, 0], shift: [2 * amount, 1.2 * amount, -2.5 * amount] };
  return [
    { bone: `tibia_${side}`, fragments: [{ ...move, planes: [EPIPHYSIS, TRIPLANE] }, { ...move, planes: [flip(EPIPHYSIS), ...TRIPLANE_SPIKE] }, { planes: [] }] },
    { bone: `fibula_${side}`, fragments: [move] },
    ...movedFoot(side, move),
  ];
}

/** 脛骨結節のうしろへ続く成長軟骨の舌 (推定) */
export const TUBERCLE_TONGUE: CutPlane[] = [TUBERCLE[0], { n: [0, -0.54, -1], k: -10.2 }, { n: [0, -1, 0], k: 17 }];

/** 上腕骨近位の成長軟骨の高さと厚さ (上腕骨の座標の u)。大結節を含む近位の端の付け根 (位置は推定。実際は中央が高い山形) */
export const PROXIMAL_HUMERAL_PHYSIS = { level: -17, thickness: 2 };
/** リトルリーグ肩で広がった成長軟骨の下の面。内側で約 1.5 mm、外側で約 7 mm の厚さになる (推定) */
export const WIDE_HUMERAL_PHYSIS: CutPlane = { n: [0.115, 1, 0], k: -21 };
/** Salter-Harris II 型で骨端に付いて残る、うしろ内側の骨幹端の三角の骨片 (大きさは推定) */
const HUMERAL_METAPHYSEAL_WEDGE: CutPlane = { n: [-0.7, 0.4, -0.59], k: -5 };

/**
 * 小児の上腕骨近位の骨端線損傷 (Salter-Harris II 型)。大胸筋に引かれて、骨幹が前腕ごと前と内側へずれる。
 * front・medial: 前・内側へのずれ (mm)、angle: 前へ凸の屈曲 (度)、head: 骨頭が腱板に引かれて外転する角度 (度)
 */
export function proximalHumeralPhysealFracture(side: Side, m: { front?: number; medial?: number; angle?: number; head?: number } = {}): FractureSpec[] {
  const base = PROXIMAL_HUMERAL_PHYSIS.level - PROXIMAL_HUMERAL_PHYSIS.thickness;
  const frame = `humerus_${side}`;
  const head = { pivot: [0, 0, 0] as Local, rotate: [0, 0, m.head ?? 0] as Local };
  const shaft: FragmentSpec = { planes: [], pivot: [8, base, -10], rotate: [m.angle ?? 0, 0, 0], shift: [-(m.medial ?? 0), m.angle ? -2 : 0, m.front ?? 0] };
  return [
    { bone: frame, fragments: [{ planes: [{ n: [0, 1, 0], k: base }], ...head }, { planes: [HUMERAL_METAPHYSEAL_WEDGE], ...head }, shaft] },
    ...["ulna", "radius"].map((b): FractureSpec => ({ bone: `${b}_${side}`, frame, fragments: [shaft] })),
  ];
}

/**
 * 成長軟骨の板。骨を level から thickness だけ薄く切り出す。cells: 骨折で分かれる部分ごとの範囲 (なければ全体)、
 * center: 骨の面からはみ出させるときに広げる中心 (外側, 前)。移行期の脛骨は、最後まで開いている外側だけを描く (範囲は推定)
 */
export const GROWTH_PLATES = {
  humerus: { bone: "humerus", frame: "humerus", ...PROXIMAL_HUMERAL_PHYSIS, cells: [[]] as CutPlane[][], center: null as [number, number] | null },
  femur: { bone: "femur", frame: "tibia", ...DISTAL_FEMORAL_PHYSIS, cells: [[]] as CutPlane[][], center: null as [number, number] | null },
  femurSplit: { bone: "femur", frame: "tibia", ...DISTAL_FEMORAL_PHYSIS, cells: [[EPIPHYSEAL_SPLIT], [flip(EPIPHYSEAL_SPLIT)]] as CutPlane[][], center: [0, -6] as [number, number] | null },
  femurThrough: { bone: "femur", frame: "tibia", ...DISTAL_FEMORAL_PHYSIS, cells: [[THROUGH_SPLIT], [flip(THROUGH_SPLIT)]] as CutPlane[][], center: [0, -6] as [number, number] | null },
  femurBar: { bone: "femur", frame: "tibia", ...DISTAL_FEMORAL_PHYSIS, cells: [[{ n: [-1, 0, 0], k: -BAR.edge }]] as CutPlane[][], center: [0, -6] as [number, number] | null },
  radius: { bone: "radius", frame: "radius", ...DISTAL_PHYSIS, cells: [[]] as CutPlane[][], center: null as [number, number] | null },
  tubercle: { bone: "tibia", frame: "tibia", ...PROXIMAL_TIBIAL_PHYSIS, cells: [[flip(TUBERCLE[0])]] as CutPlane[][], center: null as [number, number] | null },
  tibia: { bone: "tibia", frame: "tibia", ...PROXIMAL_TIBIAL_PHYSIS, cells: [[]] as CutPlane[][], center: null as [number, number] | null },
  tillaux: { bone: "tibia", frame: "tibia", level: TIBIAL_PHYSIS, thickness: 1.6, cells: [TILLAUX, [{ n: [1, 0, 0], k: 4 }, flip(TILLAUX[1])]] as CutPlane[][], center: [-3, 3] as [number, number] | null },
  triplane: { bone: "tibia", frame: "tibia", level: TIBIAL_PHYSIS, thickness: 1.6, cells: [[TRIPLANE]] as CutPlane[][], center: [-3, 3] as [number, number] | null },
};

/**
 * 足関節の外側靱帯損傷による不安定。足の骨がまとまって、下腿に対して前へずれ、内がえしに傾く (距骨の内側の角が支点)。
 * tilt: 内がえしの角度 (度)、forward: 前へのずれ (mm)。
 */
export function lateralAnkleInstability(side: Side, m: { tilt?: number; forward?: number } = {}): FractureSpec[] {
  return movedFoot(side, { planes: [], pivot: [-16, -368, 0], rotate: [0, 0, -(m.tilt ?? 0)], shift: [0, 0, m.forward ?? 0] });
}

/** 足関節の中心の高さ (下腿の局所座標 u) */
const ANKLE = -353.6;
/** 足関節の軸 (滑車の円柱の軸) の、膝の横軸に対する外旋 (度)。モデルの滑車に円柱を当てはめた値 (左 29°・右 38° の間) */
export const ANKLE_TURN = 33;
const [TURN_COS, TURN_SIN] = [Math.cos((ANKLE_TURN * Math.PI) / 180), Math.sin((ANKLE_TURN * Math.PI) / 180)];
/** 人工足関節の骨切りの高さ (足関節の中心から)。脛骨は内果を残して切る (厚さと位置は推定) */
export const TAR_TIBIA = 5;
export const TAR_TALUS = -11;
const TAR_TIBIAL_CUT: CutPlane[] = [{ n: [0, -1, 0], k: -(ANKLE + TAR_TIBIA) }, { n: [TURN_COS, 0, -TURN_SIN], k: -18.5 }];
const TAR_TALAR_CUT: CutPlane = { n: [0, 1, 0], k: ANKLE + TAR_TALUS };

/**
 * 変形性足関節症 (内反型)。距骨の内側の角を支点に足が内反し、関節の隙間が狭くなる。天蓋の前の縁に骨棘が出る。
 * varus: 内反 (度)、narrowing: 足が上がる量 (mm。固定術では軟骨を取って骨どうしを合わせる量)、spur: 骨棘 (0〜1)、
 * resected: 人工足関節のために天蓋と滑車を切り取った状態。
 */
export function ankleArthritis(side: Side, m: { varus?: number; narrowing?: number; spur?: number; resected?: boolean } = {}): FractureSpec[] {
  const foot: FragmentSpec = { planes: [], pivot: [-14, ANKLE - 5, 0], rotate: [0, 0, -(m.varus ?? 0)], shift: [0, m.narrowing ?? 0, 0] };
  const cut = m.resected;
  return [
    {
      bone: `tibia_${side}`,
      osteotomy: true,
      bump: { center: [-2, ANKLE + 6, 4], dir: [TURN_SIN, -0.3, TURN_COS], half: 42, radius: 19, rise: 6, amount: m.spur ?? 0 },
      fragments: [...(cut ? [{ planes: TAR_TIBIAL_CUT, removed: true }] : []), { planes: [] }],
    },
    ...movedFoot(side, foot).map((x) => (cut && x.bone === `talus_${side}` ? { ...x, osteotomy: true, fragments: [{ ...foot, planes: [TAR_TALAR_CUT], removed: true }, foot] } : x)),
  ];
}

// ------------------------------------------------------------ 上腕骨近位部

/** 外科頸 (内側は骨頭のすぐ下) と、結節間溝のすぐ外側で大結節を分ける面 */
const SURGICAL_NECK: CutPlane = { n: [0.15, 0.989, 0], k: -31 };
const GREATER_TUBEROSITY: CutPlane = { n: [0.96, 0, -0.28], k: 14 };

/**
 * 上腕骨近位端骨折 (3 つの骨片: 大結節、小結節の付いた骨頭、骨幹)。
 * varus: 骨頭の内反 (度)、tuberosity: 大結節が後上方へ引かれる量 (骨頭の傾きにも 8 割ほど付いて動く)、medial: 骨幹が前内側へ引かれる量、shortening: 骨幹の上方への転位 (mm)。
 */
export function proximalHumerusFracture(side: Side, m: { varus?: number; tuberosity?: number; medial?: number; shortening?: number } = {}): FractureSpec {
  const { varus = 0, tuberosity: t = 0, medial = 0, shortening = 0 } = m;
  return {
    bone: `humerus_${side}`,
    fragments: [
      { planes: [GREATER_TUBEROSITY, SURGICAL_NECK], pivot: [4, -30, 0], rotate: [0, 0, varus * 0.8], shift: [0, t * 0.75, -t * 0.66] },
      { planes: [SURGICAL_NECK], pivot: [4, -30, 0], rotate: [0, 0, varus] },
      { planes: [], shift: [-medial * 0.92, shortening, medial * 0.4] },
    ],
  };
}

/** 解剖頸 (骨頭の側が表)。上は骨頭と大結節の間のくぼみ、下は骨頭のすぐ下、前は小結節の内側を通る (推定) */
const ANATOMICAL_NECK: CutPlane = { n: normalize([-0.8, 0.42, -0.21]), k: -3.4 };
/** Neer 分類の図の外科頸: 結節のすぐ下 (推定) */
const NEER_NECK: CutPlane = { n: SURGICAL_NECK.n, k: -21 };
/** Neer の 4 つの区分の色 */
export const NEER_TINTS = { head: "#e9b949", greater: "#5fa8d3", lesser: "#7cc27a", shaft: "#e8e0cf" } as const;

export type NeerPattern = "none" | "one" | "neck" | "greater" | "three" | "four" | "valgus";
/**
 * 上腕骨近位端骨折の Neer 分類。骨頭・大結節・小結節・骨幹の 4 つの区分に色を付け、ずれた区分だけを動かす。
 * 「ずれた」は 1 cm を超えて離れるか、45° を超えて傾くこと。one は、折れていてもどれもその基準に届かないもの。
 * neck・greater: 2 パート、three: 外科頸と大結節の 3 パート、four: 4 パート、valgus: 外反してはまり込んだ 4 パート。動きの量は推定。
 */
export function neerFracture(side: Side, pattern: NeerPattern): FractureSpec {
  type Move = Pick<FragmentSpec, "rotate" | "shift">;
  const still: Move = {};
  const pulled: Move = { rotate: [0, 0, 10], shift: [-2, 9, -9] };
  const shaft: Move = { shift: [-15, 4, 6] };
  const [head, greater, lesser, below]: [Move, Move, Move, Move] = {
    none: [still, still, still, still],
    one: [still, { shift: [1, 1.5, -1.5] }, still, { shift: [-3, 1, 1] }],
    neck: [still, still, still, shaft],
    greater: [still, pulled, still, still],
    three: [{ rotate: [0, -25, 8] }, pulled, { rotate: [0, -25, 8] }, shaft],
    four: [{ rotate: [0, 0, 50], shift: [5, -7, -6] }, { ...pulled, shift: [4, 9, -10] }, { rotate: [0, -25, 0], shift: [-11, -1, 9] }, shaft],
    valgus: [{ rotate: [0, 0, -46], shift: [3, -5, 0] }, { rotate: [0, 0, -6], shift: [11, 1, -4] }, { shift: [-2, 0, 11] }, still],
  }[pattern] as [Move, Move, Move, Move];
  const pivot: Local = [-2, 0, 0];
  return {
    bone: `humerus_${side}`,
    fragments: [
      { planes: [ANATOMICAL_NECK, NEER_NECK], pivot, ...head, tint: NEER_TINTS.head },
      { planes: [NEER_NECK, flip(GREATER_TUBEROSITY), { n: [0, 0, 1], k: 4 }], pivot, ...lesser, tint: NEER_TINTS.lesser },
      { planes: [NEER_NECK], pivot: [18, 6, -6], ...greater, tint: NEER_TINTS.greater },
      { planes: [], ...below, tint: NEER_TINTS.shaft },
    ],
  };
}

/**
 * 4 パート骨折に対する反転型人工肩関節での上腕骨。headless: 骨頭を取り出しただけ、aside: 関節窩が見えるように骨幹と結節をよけ、受け皿の入る所を空ける、
 * stem: 骨幹にステムを入れて球に合わせ、結節はまだ離れている、fixed: 結節をステムのまわりに戻す。動きの量は推定
 */
export function neerReversed(side: Side, stage: "headless" | "aside" | "stem" | "fixed"): FractureSpec {
  const four = neerFracture(side, "four");
  if (stage === "headless") return { ...four, fragments: four.fragments.map((f, i) => (i === 0 ? { ...f, removed: true } : f)) };
  const home = RSA.center.map((c, i) => c - RSA.tray[i] - RSA_OPENING[i] * (RSA.radius + RSA.thickness)) as Local;
  const away: Local = [24, -14, 0];
  const base = stage === "aside" ? away : home;
  const open = stage === "fixed" ? 0 : 1;
  const move = (s: Local): Pick<FragmentSpec, "shift"> => ({ shift: base.map((v, i) => v + open * s[i]) as Local });
  const [head, lesser, greater] = four.fragments;
  const out = { removed: true, shift: base };
  return {
    bone: four.bone,
    fragments: [
      { planes: [...RSA_CUT, NEER_NECK], ...out },
      { planes: head.planes, ...out },
      { planes: lesser.planes, tint: lesser.tint, ...move([-6, 0, 11]) },
      { planes: greater.planes, tint: greater.tint, ...move([9, 4, -8]) },
      { planes: [], shift: base }, // 色を付けない (透かしてステムを見せる)
    ],
  };
}
/** 結節をステムの首に束ねる 2 本の糸の通り道 (上腕骨の座標系)。骨を斜めに切った輪郭の外へ 1 mm 出した点 (メッシュから計算)。高さは推定 */
export const TUBEROSITY_CERCLAGE: Local[][] = [
  [[26.5, -5.8, -1.5], [23.5, -7, 4.9], [19.2, -8.7, 9.4], [15, -10.5, 13.9], [9.1, -12.9, 16.9], [2.9, -15.4, 14.7], [-3.3, -17.9, 11.9], [-9.4, -20.4, 6.8], [-11.1, -21.1, -1.5], [-7.1, -19.4, -8.7], [-1.1, -17, -12.6], [3.9, -15, -15.2], [9.1, -12.9, -17.6], [15.2, -10.4, -17.2], [20.8, -8.1, -14], [25, -6.4, -8.6]],
  [[25.8, -15.1, -0.3], [22.3, -16, 5.8], [17.6, -17.4, 9.4], [13.4, -18.6, 12.6], [8.3, -20, 14.6], [3, -21.5, 12.9], [-2.2, -22.9, 10.6], [-6.9, -24.2, 6.2], [-8.6, -24.7, -0.3], [-6.5, -24.1, -6.6], [-1.7, -22.8, -10.6], [3.2, -21.4, -12.8], [8.3, -20, -14.7], [14.1, -18.3, -15], [19.9, -16.7, -12.4], [24.3, -15.5, -7.2]],
];

/** 大結節の単独骨折の面: 腱板の付着部の内側の縁から、外側の皮質へ斜めに抜ける。結節間溝は骨頭の側に残す (推定) */
const TUBEROSITY_SPLIT: CutPlane = { n: [0.85, 0.48, -0.22], k: 18 };

/** 坐骨結節の骨端の範囲 (寛骨の局所座標): うしろ下の殻。厚さは最大 13 mm ほど (推定) */
const ISCHIAL_APOPHYSIS: CutPlane[] = [{ n: [0, -0.552, -0.834], k: 52 }, { n: [0, -1, 0], k: 32 }];
/** はがれた骨端をもどして留めるスクリュー 2 本の入口と先 (寛骨の局所座標。骨の中に収まることをメッシュで確かめた推定) */
export const ISCHIAL_SCREWS: Record<1 | 2, [Local, Local]> = { 1: [[-31, -50.5, -44.5], [-31, -18.9, -16.7]], 2: [[-24, -42.5, -48], [-24, -9.4, -18.8]] };
/** 坐骨結節の骨端の裂離。ハムストリングに引かれて下へずれる。amount: 1 で下へ 22 mm (推定)。0 で整復位 */
export function ischialAvulsion(side: Side, amount = 1): FractureSpec {
  const t = amount;
  return { bone: `hip_${side}`, fragments: [{ planes: ISCHIAL_APOPHYSIS, pivot: [-32, -48, -42], rotate: [14 * t, 0, 0], shift: [3 * t, -22 * t, 0] }, { planes: [] }] };
}

/** 小転子の骨端の範囲 (大腿骨の局所座標): 後内側へ出た部分の殻。厚さは最大 8 mm ほど (推定) */
const LESSER_TROCHANTER: CutPlane[] = [{ n: [-0.6, 0, -0.8], k: 27.5 }, { n: [0, -1, 0], k: 20 }, { n: [0, 1, 0], k: -48 }];
/** 小転子の裂離。腸腰筋に引かれて上・内側へずれる。amount: 1 で上へ 12 mm・内側へ 7 mm (推定)。0 で整復位 */
export function lesserTrochanterAvulsion(side: Side, amount = 1): FractureSpec {
  const t = amount;
  return { bone: `femur_${side}`, fragments: [{ planes: LESSER_TROCHANTER, pivot: [-19, -32, -28], rotate: [0, 0, 8 * t], shift: [-7 * t, 12 * t, 0] }, { planes: [] }] };
}

/** 上前腸骨棘の骨端の範囲 (寛骨の局所座標): 腸骨稜の前の端の殻。厚さは最大 13 mm ほど (推定) */
const ASIS_APOPHYSIS: CutPlane[] = [{ n: [0, -0.15, 0.989], k: 34 }, { n: [0, 1, 0], k: 67 }];
/** 上前腸骨棘の骨片を留めるスクリュー 2 本の入口と先 (寛骨の局所座標。骨の中に収まることをメッシュで確かめた推定) */
export const ASIS_SCREWS: Record<1 | 2, [Local, Local]> = { 1: [[41.5, 86, 57.5], [33.5, 86, 20]], 2: [[40.5, 76, 56], [28.5, 76, 22]] };
/** 上前腸骨棘に付く 2 つの筋の通り道 (寛骨の局所座標と、左右・前後の半径。推定) */
export const ASIS_MUSCLES: { name: string; path: [number, number, number, number, number][] }[] = [
  { name: "sartorius", path: [[41, 78, 57, 5, 4], [39, 62, 62, 7, 4], [26, 15, 63, 10, 5], [2, -60, 58, 12, 6], [-28, -170, 46, 13, 7], [-52, -290, 20, 12, 7], [-62, -390, -6, 9, 6], [-56, -455, -4, 5, 3], [-34, -492, 18, 4, 2]] },
  { name: "tensor-fasciae-latae", path: [[44, 92, 54, 5, 5], [51, 68, 54, 7, 8], [62, 10, 44, 8, 12], [69, -60, 30, 8, 13], [70, -120, 18, 5, 11], [68, -175, 8, 2, 9]] },
];
/** 上前腸骨棘の裂離。縫工筋と大腿筋膜張筋に引かれてずれる。amount: 1 で下へ 20 mm・前へ 8 mm。0 で整復位 */
export function asisAvulsion(side: Side, amount = 1): FractureSpec {
  const t = amount;
  return { bone: `hip_${side}`, fragments: [{ planes: ASIS_APOPHYSIS, pivot: [40, 80, 52], rotate: [12 * t, 0, 0], shift: [0, -20 * t, 8 * t] }, { planes: [] }] };
}

/** 下前腸骨棘の骨端の範囲 (寛骨の局所座標): 寛骨臼の上の縁のすぐ上の、前の殻。厚さは最大 8 mm ほど (推定) */
const AIIS_APOPHYSIS: CutPlane[] = [{ n: [0, -0.51, 0.86], k: 2.5 }, { n: [0, 1, 0], k: 27 }, { n: [0, -1, 0], k: -52 }, { n: [1, 0, 0], k: 8 }];
/** 下前腸骨棘の骨片を留めるスクリュー 2 本の入口と先 (寛骨の局所座標。骨の中に収まることをメッシュで確かめた推定) */
export const AIIS_SCREWS: Record<1 | 2, [Local, Local]> = { 1: [[18, 43, 35.5], [0, 53, 1]], 2: [[17, 33.5, 33.5], [-1, 43.5, -1]] };
/** 下前腸骨棘の裂離。大腿直筋に引かれて下へずれる。amount: 1 で下へ 20 mm・前へ 6 mm (推定)。0 で整復位 */
export function aiisAvulsion(side: Side, amount = 1): FractureSpec {
  const t = amount;
  return { bone: `hip_${side}`, fragments: [{ planes: AIIS_APOPHYSIS, pivot: [18, 38, 32], rotate: [12 * t, 0, 0], shift: [0, -20 * t, 6 * t] }, { planes: [] }] };
}

/** C5 の椎体の前下の角の、三角形の骨片 (椎体の局所座標)。横突起は含めない (範囲は推定) */
/** 腰椎の棘突起の部分切除の面 (椎体の座標系の u・a を通る 2 点)。向かい合う縁の約 1/3 を、椎弓に入らない高さで削る。推定 */
const SPINOUS_EDGE = { inf: [[-21, -40], [-18, -62]], sup: [[1, -40], [-9, -58]] } as const;
/** 棘突起の部分切除 (Baastrup 病)。edge: 削る縁 (inf: 下の縁、sup: 上の縁)。done: 削ったあと。省略で、もとのまま */
export function spinousProcessTrim(bone: string, edge: "inf" | "sup", done = true): FractureSpec {
  const [[u1, a1], [u2, a2]] = SPINOUS_EDGE[edge];
  const len = Math.hypot(u2 - u1, a2 - a1);
  const s = edge === "sup" ? 1 : -1;
  const n: Local = [0, (s * (a1 - a2)) / len, (s * (u2 - u1)) / len];
  return { bone, fragments: [{ planes: [{ n, k: dot(n, [0, u1, a1]) }, { n: [0, 0, -1], k: 39 }, { n: [1, 0, 0], k: -8 }, { n: [-1, 0, 0], k: -8 }], pivot: [0, u1, a1], ...(done && { removed: true }) }, { planes: [] }] };
}

/** 棘突起の裂離骨折の面。棘突起の中ほどを、後ろ下がりに横切る (椎体の座標系の u・a を通る点。位置と向きは推定) */
const SPINOUS_TIP = { C7: [-14, -40], T1: [-17, -42] } as const;
/** 棘突起の先の裂離骨折 (シャベル作業者骨折)。drop・back: 先の骨片が下・うしろへずれる量 (mm)、tilt: 先が下がる角度 (度)、removed: 骨片を取り除いた状態 */
export function spinousProcessFracture(bone: keyof typeof SPINOUS_TIP, m: { drop?: number; back?: number; tilt?: number; removed?: boolean } = {}): FractureSpec {
  const [u, a] = SPINOUS_TIP[bone];
  const n: Local = [0, -0.3, -0.954];
  return {
    bone,
    fragments: [{ planes: [{ n, k: dot(n, [0, u, a]) }], pivot: [0, u, a], rotate: [-(m.tilt ?? 0), 0, 0], shift: [0, -(m.drop ?? 0), -(m.back ?? 0)], ...(m.removed && { removed: true }) }, { planes: [] }],
  };
}

/** L5 の上の終板のうしろの縁 (骨端輪)。縁の奥行き 6 mm・高さ 7 mm・幅 20 mm の三角 (推定)。椎弓と関節突起は含めない */
const L5_RING: CutPlane[] = [{ n: [0, 0.663, -0.749], k: 17.6 }, { n: [0, 0, 1], k: -23 }, { n: [1, 0, 0], k: -10 }, { n: [-1, 0, 0], k: -10 }];
/** 腰椎の終板輪の骨折 (L5 の上のうしろの縁)。骨片が脊柱管へ 3.5 mm ずれて傾く (推定)。removed で骨片を取り除いた状態 */
export function ringApophysisFracture(m: { amount?: number; removed?: boolean } = {}): FractureSpec {
  const t = m.amount ?? 1;
  return { bone: "L5", fragments: [{ planes: L5_RING, pivot: [0, 10, -16], rotate: [-10 * t, 0, 0], shift: [0, 1 * t, -3.5 * t], ...(m.removed && { removed: true }) }, { planes: [] }] };
}

/** 腰椎 (L3) の前上縁の辺縁分離 (limbus vertebra)。骨端輪の下へ入り込んだ椎間板で、三角の骨片が離れたままになる。大きさと隙間は推定 */
const LIMBUS_N: Local = [0, 0.707, 0.707];
const LIMBUS_WIDTH: CutPlane[] = [{ n: [1, 0, 0], k: -14 }, { n: [-1, 0, 0], k: -14 }];
export function limbusVertebra(): FractureSpec {
  return {
    bone: "L3",
    fragments: [
      { planes: [{ n: LIMBUS_N, k: 16.2 }, ...LIMBUS_WIDTH], shift: [0, 0.6, 1.2] },
      { planes: [{ n: LIMBUS_N, k: 12.6 }, ...LIMBUS_WIDTH], material: "cartilage" },
      { planes: [] },
    ],
  };
}

const TEARDROP: CutPlane[] = [{ n: [0, -0.68, 0.733], k: 4.4 }, { n: [1, 0, 0], k: -13 }, { n: [-1, 0, 0], k: -13 }];
/** 頸椎の屈曲型の涙滴骨折 (C5)。amount: 1 で骨片が前へ 3 mm・下へ 1.5 mm 残り、傾く (推定)。0 で整復位 */
export function cervicalTeardrop(amount = 1): FractureSpec {
  const t = amount;
  return { bone: "C5", fragments: [{ planes: TEARDROP, pivot: [0, -4, 5], rotate: [5 * t, 0, 0], shift: [0, -1.5 * t, 3 * t] }, { planes: [] }] };
}

/** 上腕骨大結節骨折。骨片が腱板に引かれて後上方へずれる。amount: 1 で上へ 6 mm・後ろへ 5 mm・内へ 4 mm (推定)。0 で整復位 */
export function greaterTuberosityFracture(side: Side, amount = 1): FractureSpec {
  const t = amount;
  return { bone: `humerus_${side}`, fragments: [{ planes: [TUBEROSITY_SPLIT], pivot: [20, 6, -3], rotate: [0, 0, 10 * t], shift: [-4 * t, 6 * t, -5 * t] }, { planes: [] }] };
}

/** 小結節の骨折線 (骨片の底の面・骨頭との境・上下の端) と、留める 2 本のスクリュー [入口, 先] (上腕骨の座標系。推定) */
const LESSER_TUBEROSITY_N = normalize([0.15, 0.06, 0.98]);
const LESSER_TUBEROSITY_SPLIT: CutPlane[] = [{ n: LESSER_TUBEROSITY_N, k: 13.5 }, { n: normalize([0.95, 0, -0.3]), k: -3.5 }, { n: [0, 1, 0], k: -11.5 }, { n: [0, -1, 0], k: -12 }];
export const LESSER_TUBEROSITY_CENTER: Local = [10, 1, 17.5];
export const LESSER_TUBEROSITY_SCREWS: [Local, Local][] = ([[11, 6.5, 18.6], [12, -4, 19.2]] as Local[]).map((p) => [p, sub(p, scale(LESSER_TUBEROSITY_N, 32))]);
/** 上腕骨小結節骨折。骨片が肩甲下筋に引かれて内側・前へずれ、内側を向く。amount: 1 で内へ 12 mm・前へ 8 mm・25° (推定)。0 で整復位 */
export function lesserTuberosityFracture(side: Side, amount = 1): FractureSpec {
  const t = amount;
  return { bone: `humerus_${side}`, fragments: [{ planes: LESSER_TUBEROSITY_SPLIT, pivot: LESSER_TUBEROSITY_CENTER, rotate: [0, -25 * t, 0], shift: [-12 * t, -t, 8 * t] }, { planes: [] }] };
}

/**
 * 反転型人工肩関節の寸法 (上腕骨の座標系、mm。すべて推定)。radius: 球の半径 (pipeline/scapula.py の GLENOSPHERE と同じ)、
 * neckShaft: 頸体角、tray: 受け皿の底の中心、thickness: 受け皿の底の厚さ、center: 球の中心 (`glenosphere_center`)
 */
export const RSA = { radius: 18, neckShaft: 145, tray: [-1, -7, 0] as Local, thickness: 6, center: [-22.5, -4, 0.5] as Local };
/** 受け皿の開口の向き (内側上方) */
export const RSA_OPENING: Local = [-Math.sin(((180 - RSA.neckShaft) * Math.PI) / 180), Math.cos(((180 - RSA.neckShaft) * Math.PI) / 180), 0];
/** 受け皿の下で骨頭を切る面と、残す大結節の内側の面 */
const RSA_CUT: CutPlane[] = [{ n: RSA_OPENING, k: RSA_OPENING[0] * RSA.tray[0] + RSA_OPENING[1] * RSA.tray[1] }, { n: [-1, 0, 0], k: -14 }];

/**
 * 腱板断裂性関節症と反転型人工肩関節での上腕骨。rise: 骨頭が上へ寄る量 (mm)、cut: 骨頭を切除する、
 * reduced: 受け皿を球に合わせた位置へ動かす (rise は使わない)、aside: 関節窩を見せるために外側下方へよける量 (mm)。
 */
export function shoulderArthropathy(side: Side, m: { rise?: number; cut?: boolean; reduced?: boolean; aside?: number } = {}): FractureSpec {
  const shift = m.reduced
    ? (RSA.center.map((c, i) => c - RSA.tray[i] - RSA_OPENING[i] * (RSA.radius + RSA.thickness)) as Local)
    : ([-0.2 * (m.rise ?? 0) + (m.aside ?? 0) * 0.9, (m.rise ?? 0) - (m.aside ?? 0) * 0.45, 0] as Local);
  return { bone: `humerus_${side}`, osteotomy: true, fragments: [...(m.cut ? [{ planes: RSA_CUT, removed: true, shift }] : []), { planes: [], shift }] };
}

export type HamadaGrade = "1" | "2" | "3" | "4A" | "4B" | "5";
/**
 * 広範囲腱板断裂の浜田分類 (4A・4B は Walch らの追加)。2: 骨頭が上へ寄る、3: 肩峰の下面が丸くへこむ、4A: へこみなしで肩甲上腕関節のすき間が狭まる、4B: 両方、5: 骨頭がつぶれる。
 * 寄る量・へこみ・つぶれる量は推定。
 */
export function hamadaShoulder(side: Side, grade: HamadaGrade): FractureSpec[] {
  const [rise, worn] = { "1": [0, 0], "2": [3, 0], "3": [6.5, 1], "4A": [3, 0], "4B": [6.5, 1], "5": [11, 1] }[grade];
  const narrow = grade.startsWith("4") || grade === "5" ? 1.8 : 0;
  const [bone, frame] = [`humerus_${side}`, `humerus_${side}`];
  return [
    { bone, osteotomy: true, flatten: { center: [0, 0, 0], base: -4, loss: 0.3, lateral: 0, widen: 0, amount: grade === "5" ? 1 : 0 }, fragments: [{ planes: [], shift: [-0.2 * rise - narrow, rise, 0] }] },
    { bone: `scapula_${side}`, frame, osteotomy: true, bump: { center: [-10, 28.5, -7], dir: [0, 1, 0], half: 60, radius: 13, rise: 5, swell: true, amount: worn, fine: true }, fragments: [{ planes: [] }] },
  ];
}

/**
 * 解剖学的人工肩関節の寸法 (上腕骨の座標系、mm。すべて推定)。radius: 骨頭の半径 (もとの骨頭と同じ)、neck: 解剖頸の向き、
 * cut: 骨頭の中心から切る面まで、liner: 関節窩の部品の厚さ、shift: 部品の厚さのぶん上腕骨が外側へ動く量
 */
export const TSA = { radius: 22, neck: normalize([-0.768, 0.64, 0.05]) as Local, cut: 5, liner: 4, shift: [2.4, 0.45, 0] as Local };
const TSA_CUT: CutPlane[] = [{ n: TSA.neck, k: TSA.cut }];

/**
 * 変形性肩関節症と解剖学的人工肩関節での上腕骨。worn: すき間が狭くなり骨頭が後ろへ寄る度合い (0〜1)、spur: 骨頭の下の骨棘 (0〜1)、
 * cut: 骨頭を解剖頸で切除する、aside: 関節窩を見せるために外側下方へよける量 (mm)、reduced: 部品を入れた位置
 */
export function shoulderOsteoarthritis(side: Side, m: { worn?: number; spur?: number; cut?: boolean; aside?: number; reduced?: boolean } = {}): FractureSpec {
  const [w, a] = [m.worn ?? 0, m.aside ?? 0];
  const shift: Local = m.reduced ? TSA.shift : [-1.3 * w + a * 0.9, -0.2 * w - a * 0.45, -1.5 * w];
  return {
    bone: `humerus_${side}`,
    osteotomy: true,
    bump: { center: [-9, -20, 0], dir: [-0.35, -0.94, 0], half: 60, radius: 13, rise: 8, swell: true, amount: m.spur ?? 0, fine: true },
    fragments: [...(m.cut ? [{ planes: TSA_CUT, removed: true, shift }] : []), { planes: [], shift }],
  };
}

export type SamilsonGrade = 1 | 2 | 3;
/** 変形性肩関節症の Samilson–Prieto 分類で見せる、骨頭の下の骨棘の長さ (mm)。1: 3 mm 未満、2: 3〜7 mm、3: 7 mm を超える (値は例) */
export const SAMILSON_SPUR: Record<SamilsonGrade, number> = { 1: 2.4, 2: 5.5, 3: 10 };
/** すき間は 3 だけで狭くする */
export function samilsonShoulder(side: Side, grade: SamilsonGrade): FractureSpec {
  const spec = shoulderOsteoarthritis(side, { spur: SAMILSON_SPUR[grade] / 8, worn: grade === 3 ? 1 : grade === 2 ? 0.25 : 0 });
  // 骨棘が盛り上がる所を、向き (dir) のまわりの八角形の柱で切り出して色を付ける
  const { center, dir } = spec.bump!;
  const d = normalize(dir as Local);
  const u: Local = [0, 0, 1];
  const v = cross(d, u);
  const radius = 5 + grade * 1.5;
  const patch: CutPlane[] = Array.from({ length: 8 }, (_, i) => {
    const t = (i * Math.PI) / 4;
    const n = add(scale(u, -Math.cos(t)), scale(v, -Math.sin(t)));
    return { n, k: dot(n, center!) - radius };
  });
  return { ...spec, fragments: [{ ...spec.fragments[0], planes: [...patch, { n: d, k: dot(d, center!) - 12 }], tint: "#e9b949" }, ...spec.fragments] };
}

export type WalchType = "A1" | "A2" | "B1" | "B2" | "B3" | "C" | "D";
/** Walch 分類の、骨頭の動きと、関節窩を削る球 (上腕骨の座標系、mm。どれも推定)。center: 球の中心、radius: 半径。C 型は、面が後ろへ傾いた形を大きな球で作る */
const WALCH: Record<WalchType, { head: Local; center: Local; radius: number }> = {
  A1: { head: [-1.5, 0, 0], center: [-1.6, -3, -0.5], radius: 23.2 },
  A2: { head: [-6.5, 0, 0], center: [-6.8, -3, -0.5], radius: 23.2 },
  B1: { head: [-0.6, 0, -5], center: [0.2, -3, -5], radius: 21.5 },
  B2: { head: [-4.6, 0, -8], center: [-5, -3, -8.5], radius: 22.2 },
  B3: { head: [-7.5, 0, -8.5], center: [-6.5, -3, -9.5], radius: 25 },
  C: { head: [-10, 0, -9.6], center: [5.4, -3, -16.7], radius: 40 },
  D: { head: [-1.6, 0, 6], center: [-1.6, -3, 6.5], radius: 23 },
};

/** 変形性肩関節症の関節窩の形 (Walch 分類の改訂版)。骨頭が寄った所に合わせて、関節窩の面がすり減る */
export function walchGlenoid(side: Side, type: WalchType): FractureSpec[] {
  const { head, center, radius } = WALCH[type];
  const bone = `humerus_${side}`;
  return [
    { bone, osteotomy: true, fragments: [{ planes: [], shift: head }] },
    { bone: `scapula_${side}`, frame: bone, osteotomy: true, hollow: { center, radius, dir: [-1, 0, 0], near: { center: [-25, -3, -1], radius: 25 }, amount: 1 }, fragments: [{ planes: [] }] },
  ];
}

// ------------------------------------------------------------ 肩関節の前方脱臼

/** Hill–Sachs 損傷 (推定): 骨頭の後ろ外側のくさび形のへこみ。dir: 骨頭の中心からの向き、along: へこみの底の向き、floor: 中心から底まで (mm) */
export const HILL_SACHS = { dir: normalize([0.4, 0.27, -0.87]), along: [0.38, 0.87, 0.32] as Local, floor: 15.3 };
const HILL_SACHS_CUT: CutPlane[] = [1, -1].map((k) => {
  const n = normalize(add(HILL_SACHS.dir, scale(normalize(cross(HILL_SACHS.dir, HILL_SACHS.along)), k)));
  return { n, k: HILL_SACHS.floor * dot(n, HILL_SACHS.dir) };
});

/** 前方脱臼の上腕骨。out: 1 で骨頭が関節窩の前・烏口突起の下へ外れ、腕が外転・外旋する (推定)。hillSachs: 骨頭のへこみを付ける */
export function shoulderDislocation(side: Side, m: { out?: number; hillSachs?: boolean } = {}): FractureSpec {
  const t = m.out ?? 0;
  const move = { rotate: [0, 40 * t, 30 * t] as Local, shift: [-15 * t, -12.2 * t, 28.3 * t] as Local };
  return { bone: `humerus_${side}`, fragments: [...(m.hillSachs ? [{ planes: HILL_SACHS_CUT, removed: true, ...move }] : []), { planes: [], ...move }] };
}

/**
 * 後方脱臼の骨頭のへこみ (reverse Hill–Sachs 損傷) と、そこへ移す小結節 (どちらも推定)。同じ形のくさびなので、
 * 小結節を上腕骨の軸まわりに turn 度回すと、へこみにはまる。dir: 骨頭の中心から見たへこみの向き (前内側)、floor: 中心から底まで (mm)
 */
export const REVERSE_HILL_SACHS = { dir: normalize([-0.36, 0.05, 0.93]), floor: 13.5, turn: 53 };
const wedgeAt = (dir: Local, floor: number): CutPlane[] => [1, -1].map((k) => {
  const n = normalize(add(dir, scale(normalize(cross(dir, [0, 1, 0])), k)));
  return { n, k: floor * dot(n, dir) };
});
const LESSER_TUBEROSITY: CutPlane[] = (() => {
  const { dir: [l, u, a], floor, turn } = REVERSE_HILL_SACHS;
  const [c, d] = [Math.cos((turn * Math.PI) / 180), Math.sin((turn * Math.PI) / 180)];
  return [...wedgeAt([l * c + a * d, u, a * c - l * d], floor), { n: [0, 1, 0], k: -12 }];
})();

/**
 * 後方脱臼の上腕骨と、小結節の移行 (McLaughlin 変法)。out: 1 で骨頭が関節窩のうしろへ外れ、腕が内旋する (推定)。
 * dent: 骨頭の前内側のへこみ、tuberosity: 小結節を切る ("cut") か、へこみへ移す ("moved")
 */
export function posteriorShoulderDislocation(side: Side, m: { out?: number; dent?: boolean; tuberosity?: "cut" | "moved" } = {}): FractureSpec {
  const t = m.out ?? 0;
  const move = { rotate: [0, -35 * t, 0] as Local, shift: [-8.5 * t, -t, -20.7 * t] as Local };
  const { dir, floor, turn } = REVERSE_HILL_SACHS;
  return {
    bone: `humerus_${side}`,
    osteotomy: true,
    fragments: [
      ...(m.dent ? [{ planes: wedgeAt(dir, floor), removed: true, ...move }] : []),
      ...(m.tuberosity ? [{ planes: LESSER_TUBEROSITY, rotate: [0, m.tuberosity === "moved" ? -turn : 0, 0] as Local }] : []),
      { planes: [], ...move },
    ],
  };
}

/** 腕を外へ上げる (外転。度)。骨頭の中心で上腕骨だけを回す (肩甲骨の動きは入れない) */
export const shoulderAbduction = (side: Side, deg: number): FractureSpec => ({ bone: `humerus_${side}`, osteotomy: true, fragments: [{ planes: [], rotate: [0, 0, deg] }] });

/** 肩峰骨 (メソ型) の境目の面の向きと位置 (関節窩の座標系): 肩鎖関節のすぐうしろを横切る。位置と向きは推定 */
const OS_LINE = { n: [0.2, 0, 0.98] as Local, k: -10 };
/** 肩峰骨を留める 2 本のスクリュー [うしろの入口, 前の先]。0: 外側、1: 内側 (関節窩の座標系。骨の中を通ることをメッシュで確かめた推定) */
export const OS_ACROMIALE_SCREWS: [Local, Local][] = [[[16, 26, -31], [20, 32.5, 5]], [[8, 24.5, -34], [13, 33, 2]]];
/** 肩峰骨 (メソ型)。肩峰の前の骨が癒合せずに残る。gap: 線維軟骨で埋まったすき間 (mm)、tilt: 三角筋に引かれて前が下がる角度 (度) */
export function osAcromiale(side: Side, m: { gap?: number; tilt?: number; unfused?: boolean } = {}): FractureSpec {
  const { gap = 0, tilt = 0, unfused = gap > 0 } = m;
  const front: CutPlane[] = [{ n: [1, 0, 0], k: 3 }, { n: [0, 1, 0], k: 20 }, { n: [0, 0, -1], k: -8 }];
  const meso: FragmentSpec = { planes: [{ n: OS_LINE.n, k: OS_LINE.k + gap / 2 }, ...front], pivot: [14, 33, -13], rotate: [tilt, 0, 0], ...(unfused && { tint: SMALL_FRAGMENT }) };
  return {
    bone: `scapula_${side}`,
    frame: `glenoid_${side}`,
    osteotomy: "shape",
    fragments: [meso, ...(gap ? [{ planes: [{ n: OS_LINE.n, k: OS_LINE.k - gap / 2 }, ...front], removed: true }] : []), { planes: [] }],
  };
}

/** 肩峰形成術: 肩峰の前の下面を、前ほど厚く (前の縁で約 4 mm) 削る (範囲は推定) */
export function acromioplasty(side: Side): FractureSpec {
  const planes: CutPlane[] = [{ n: [0, -0.936, 0.351], k: -27.6 }, { n: [0, 0, 1], k: -10 }, { n: [0, 0, -1], k: -14 }, { n: [0, 1, 0], k: 25.5 }, { n: [1, 0, 0], k: 5 }];
  return { bone: `scapula_${side}`, frame: `glenoid_${side}`, osteotomy: true, fragments: [{ planes, removed: true }, { planes: [] }] };
}

/** 関節窩の前縁の欠損 (前後径 26 mm の約 4 分の 1。推定) */
const GLENOID_LOSS: CutPlane[] = [{ n: [0, 0, 1], k: 6 }, { n: [1, 0, 0], k: -14 }, { n: [0, -1, 0], k: -8.5 }];
/** 烏口突起の先端 24 mm (推定)。骨切りの面は突起の軸に垂直 */
const CORACOID: CutPlane[] = [{ n: [0.577, -0.084, 0.813], k: 11.9 }, { n: [0, 0, 1], k: 10 }, { n: [0, 1, 0], k: 5 }];
/** 移した烏口突起の動き。pipeline/scapula.py の LATARJET と同じ */
const GRAFT = { pivot: [5.7, 15.9, 27.9] as Local, rotate: [72, -35.4, -14] as Local, shift: [-12.2, -19.9, -23.4] as Local };
/** 移したあとに欠損の面 (a = 6) より後ろへ入る部分を、平らに削る面。もとの位置の座標で書く */
const GRAFT_BED: CutPlane = (() => {
  // moveFragment の逆の順 (l → a → u) に、後ろ向きの法線を戻す
  const [rl, ru, ra] = GRAFT.rotate.map((d) => (d * Math.PI) / 180);
  const [u, a] = [-Math.sin(rl), -Math.cos(rl)];
  const l = u * Math.sin(ra);
  const n: Local = [l * Math.cos(ru) - a * Math.sin(ru), u * Math.cos(ra), a * Math.cos(ru) + l * Math.sin(ru)];
  return { n, k: dot(n, GRAFT.pivot) + GRAFT.pivot[2] + GRAFT.shift[2] - 6 };
})();

/** 関節窩の前縁が欠けた肩甲骨と、烏口突起移行術 (Latarjet 法)。transfer: 烏口突起を欠損部へ移す */
export function latarjetScapula(side: Side, m: { transfer?: boolean } = {}): FractureSpec {
  return {
    bone: `scapula_${side}`,
    frame: `glenoid_${side}`,
    osteotomy: m.transfer ? true : "shape",
    fragments: [{ planes: GLENOID_LOSS, removed: true }, ...(m.transfer ? [{ planes: [...CORACOID, GRAFT_BED], removed: true, ...GRAFT }] : []), { planes: CORACOID, ...(m.transfer ? GRAFT : { pivot: GRAFT.pivot }) }, { planes: [] }],
  };
}

// ------------------------------------------------------------ 橈骨遠位部

/** 関節面の 2〜2.5 cm 近位の横骨折。背側がすこし近位 */
const DISTAL_RADIUS: CutPlane = { n: [0, 0.97, 0.243], k: -20 };
export const HAND_BONES = ["scaphoid", "lunate", "triquetrum", "pisiform", "trapezium", "trapezoid", "capitate", "hamate", ...[1, 2, 3, 4, 5].flatMap((i) => [`metacarpal${i}`, `finger${i}`])];

/**
 * 橈骨遠位端骨折 (関節外、背側転位。Colles 骨折)。手は遠位の骨片に付いて動く。尺骨は動かさない。
 * dorsal: 背側への傾き、radial: 橈側への傾き (度)、shift: 背側へのずれ、shortening: 短縮 (mm)。
 */
export function distalRadiusFracture(side: Side, m: { dorsal?: number; radial?: number; shift?: number; shortening?: number } = {}): FractureSpec[] {
  const distal: FragmentSpec = { planes: [], pivot: [0, -22, 9], rotate: [m.dorsal ?? 0, 0, m.radial ?? 0], shift: [0, m.shortening ?? 0, -(m.shift ?? 0)] };
  return [
    { bone: `radius_${side}`, fragments: [{ planes: [DISTAL_RADIUS] }, distal] },
    ...HAND_BONES.map((b): FractureSpec => ({ bone: `${b}_${side}`, fragments: [distal] })),
  ];
}

/**
 * 手関節をまたぐ創外固定 (左の骨の atlas 座標。右は鏡に映す)。橈骨の骨幹と第2中手骨に 2 本ずつ、背側・橈側から反対側の皮質まで入れるピンの、
 * 骨の中心 [骨, 点]。dir: 外へ出る向き、depth・length: 中心から先と外の端まで、bar: 棒までの距離 (mm)。推定
 */
export const WRIST_FIXATOR = {
  pins: [["radius", [253, 88, 12]], ["radius", [257, 66, 17.5]], ["metacarpal2", [274.5, -44, 46]], ["metacarpal2", [280.5, -68, 50]]] as [string, Vec3][],
  dir: normalize([0.8, 0, -0.6]) as Vec3,
  depth: [6, 5, 4.5, 4],
  length: 62,
  bar: 48,
};

/** 脛骨の骨幹の創外固定 (左の骨の atlas 座標)。骨折の上下に 2 本ずつ、脛の内側の前の面から反対側の皮質まで。書き方は WRIST_FIXATOR と同じ。推定 */
export const TIBIAL_FIXATOR = {
  pins: [["tibia", [80.4, -550, 10.6]], ["tibia", [80.7, -625, 10]], ["tibia", [78.3, -715, 4.4]], ["tibia", [74.4, -758, 1]]] as [string, Vec3][],
  dir: normalize([-0.62, 0, 0.785]) as Vec3,
  depth: [13, 13, 13, 14],
  length: 85,
  bar: 66,
};

/** 橈骨遠位端骨折の鋼線 (左の骨の atlas 座標)。[骨の外の端, 先]。茎状突起から 2 本、尺側の背の角から 1 本。推定 */
export const DISTAL_RADIUS_WIRES: [Vec3, Vec3][] = [
  [[283, -9, 43], [252.5, 52, 24]],
  [[285, 0, 36], [252, 40, 26]],
  [[249.5, -4, 26.5], [264.5, 43, 28]],
];

/** 膝蓋骨の前に縦に並べる 2 枚の小さなプレート (`limbAxes` の "patella_*" の座標)。l ごとの [u, a] と、スクリューの長さ。推定 */
export const PATELLA_PLATES: { l: number; points: [number, number][]; screws: [number, number][] }[] = [
  { l: -7, points: [[12, 6.3], [6, 9.2], [0, 8], [-6, 5.7], [-12, 2]], screws: [[1, 8], [2, 10.5], [4, 10.5], [5, 7.5]] },
  { l: 8, points: [[13, 8.8], [7, 9.9], [0, 8.2], [-6, 5.6], [-12, 2.6]], screws: [[1, 6], [2, 8.5], [4, 8.5], [5, 6.5]] },
];

/** 橈骨の背側から第3中手骨までまたぐプレート (左の骨の atlas 座標)。path: 骨に接する面の点、out: 背側の向き、screws: [骨, 入口, 先] (反対側の皮質まで)。推定 */
export const DORSAL_BRIDGE_PLATE = {
  path: [[255, 102, 3.8], [255.5, 80, 8], [257.5, 50, 14.6], [260, 20, 21], [261, -15, 29.3], [261.8, -40, 35.4], [264, -68, 41.8]] as Vec3[],
  out: [0, -0.21, -0.977] as Vec3,
  screws: ([["radius", 255.5, 94, -10, 28], ["radius", 255.5, 80, -10, 31], ["radius", 256.5, 66, -10, 33], ["metacarpal3", 261.5, -42, 20, 25], ["metacarpal3", 262.5, -52, 20, 26], ["metacarpal3", 263.5, -62, 20, 30]] as const).map(
    ([bone, x, y, z, d]) => [bone, [x, y + 0.21 * 8, z + 0.977 * 8], [x, y + 0.21 * d, z + 0.977 * d]] as [string, Vec3, Vec3],
  ),
};

/** 橈骨茎状突起骨折の面: 関節面の舟状骨窩と月状骨窩の境から、近位の外側の皮質へ抜ける (推定) */
const RADIAL_STYLOID: CutPlane = { n: [0.814, -0.581, 0], k: 23.5 };
/** 茎状突起から骨折面をほぼ垂直に横切り、近位・尺側の皮質へ向かうスクリューの両端 (前腕の座標系。推定) */
export const RADIAL_STYLOID_SCREWS: Record<1 | 2, [Local, Local]> = {
  1: [[13.4, -44.7, 5], [-8.5, -29, 5]],
  2: [[12.2, -35, 5], [-7, -21.3, 5]],
};
/** 橈骨茎状突起骨折 (ショーファー骨折)。骨片が近位・外側へずれ、関節面に段差ができる。amount: 0 で整復位 */
export function radialStyloidFracture(side: Side, amount = 1): FractureSpec {
  const t = amount;
  return { bone: `radius_${side}`, fragments: [{ planes: [RADIAL_STYLOID], pivot: [10, -26, 3], rotate: [0, 0, 7 * t], shift: [1.5 * t, 2.5 * t, 0] }, { planes: [] }] };
}

/** 掌側 Barton 骨折の面: 関節面の中ほどから、近位の掌側の皮質へ抜ける (推定) */
const VOLAR_BARTON: CutPlane = { n: [0, -0.107, 0.994], k: 9.9 };

/**
 * 掌側 Barton 骨折。橈骨の関節面の掌側の縁が割れ、手 (手根骨) がその骨片に付いて掌側・近位へずれる。背側の関節面は残る。
 * volar: 掌側へ、proximal: 近位へずれる量 (mm)、tilt: 掌側への傾き (度)
 */
export function volarBartonFracture(side: Side, m: { volar?: number; proximal?: number; tilt?: number } = {}): FractureSpec[] {
  const move: FragmentSpec = { planes: [], pivot: [0, -20, 8], rotate: [-(m.tilt ?? 0), 0, 0], shift: [0, m.proximal ?? 0, m.volar ?? 0] };
  return [
    { bone: `radius_${side}`, fragments: [{ ...move, planes: [VOLAR_BARTON, { n: [0, -1, 0], k: 0 }] }, { planes: [] }] },
    ...HAND_BONES.map((b): FractureSpec => ({ bone: `${b}_${side}`, fragments: [move] })),
  ];
}

export type Ao2r3Type = "A1" | "A2" | "A3" | "B1" | "B2" | "B3" | "C1" | "C2" | "C3";
/** 橈骨遠位端骨折の AO 分類の図の色: 関節面の骨片 (橈側・尺側・3 つめ)、骨幹端の粉砕した骨片 */
export const AO_2R3_TINTS = ["#e9b949", "#5b9bd5", "#7fb069", "#d9534f"] as const;
/** 背側 Barton 骨折の面: 関節面の中ほどから、近位の背側の皮質へ抜ける (推定) */
const DORSAL_BARTON: CutPlane = { n: [0, -0.388, -0.922], k: 15.5 };
/** 舟状骨窩と月状骨窩の境 (推定) と、月状骨窩を掌側と背側に分ける面 */
const FOSSA_SPLIT = -4;
const LUNATE_SPLIT = 6;
/** 骨幹端の粉砕の遠位の面 (骨折線から 9 mm 遠位) */
const CRUSHED_TO: CutPlane = { n: DISTAL_RADIUS.n, k: DISTAL_RADIUS.k - 9 };

/**
 * 橈骨遠位端骨折の AO/OTA 分類 (2R3、2018 年版)。手は、関節面の骨片のうち手根骨が載ったものと一緒に動く。
 * A: 関節外 (A1 茎状突起の裂離、A2 単純、A3 骨幹端の粉砕)。B: 関節面の一部 (B1 矢状面、B2 背側の縁、B3 掌側の縁)。
 * C: 関節面が骨幹からすべて離れる (C1 どちらも単純、C2 骨幹端が粉砕、C3 関節面も粉砕)。骨片のずれは推定
 */
export function ao2r3Fracture(side: Side, type: Ao2r3Type): FractureSpec[] {
  const [RADIAL, ULNAR, THIRD, CRUSHED] = AO_2R3_TINTS;
  const crushed = type === "A3" || type === "C2" || type === "C3";
  const distal: Omit<FragmentSpec, "planes"> = { pivot: [0, -22, 9], rotate: [crushed ? 20 : 14, 0, crushed ? 6 : 3], shift: [0, crushed ? 3 : 1, crushed ? -3 : -2] };
  const beside = (l: number, u: number, a: number): Omit<FragmentSpec, "planes"> => ({ ...distal, shift: [distal.shift![0] + l, distal.shift![1] + u, distal.shift![2] + a] });
  const radial: CutPlane = { n: [1, 0, 0], k: FOSSA_SPLIT };
  const pieces: FragmentSpec[] = crushed
    ? [
        { planes: [CRUSHED_TO, { n: [1, 0, 0], k: 0 }], pivot: [6, -25, 0], rotate: [0, 0, 14], shift: [4, 1, -2], tint: CRUSHED },
        { planes: [CRUSHED_TO, { n: [0, 0, 1], k: 3 }], pivot: [-6, -25, 6], rotate: [0, 0, -12], shift: [-3, 0, 3], tint: CRUSHED },
        { planes: [CRUSHED_TO], pivot: [-6, -25, -2], rotate: [-10, 0, -8], shift: [-3, 1, -5], tint: CRUSHED },
      ]
    : [];
  const [radius, hand]: [FragmentSpec[], Omit<FragmentSpec, "planes"> | null] = (
    {
      A1: () => [[{ planes: [{ n: RADIAL_STYLOID.n, k: 34 }], shift: [2.5, -0.5, 0], tint: RADIAL }, { planes: [] }], null],
      A2: () => [[{ planes: [DISTAL_RADIUS] }, { planes: [], ...distal, tint: RADIAL }], distal],
      A3: () => [[{ planes: [DISTAL_RADIUS] }, ...pieces, { planes: [], ...distal, tint: RADIAL }], distal],
      B1: () => [[{ planes: [RADIAL_STYLOID], pivot: [10, -26, 3], rotate: [0, 0, 7], shift: [2.5, 3, 0], tint: RADIAL }, { planes: [] }], null],
      B2: () => {
        const move = { pivot: [0, -28, -4] as Local, rotate: [10, 0, 0] as Local, shift: [0, 4, -5] as Local };
        return [[{ planes: [DORSAL_BARTON, flip({ n: [0, 1, 0], k: 0 })], ...move, tint: RADIAL }, { planes: [] }], move];
      },
      B3: () => {
        const move = { pivot: [0, -20, 8] as Local, rotate: [-10, 0, 0] as Local, shift: [0, 5, 5] as Local };
        return [[{ planes: [VOLAR_BARTON, flip({ n: [0, 1, 0], k: 0 })], ...move, tint: RADIAL }, { planes: [] }], move];
      },
      C1: () => [[{ planes: [DISTAL_RADIUS] }, { planes: [radial], ...beside(1.5, 0, 0), tint: RADIAL }, { planes: [], ...beside(-1.5, 2, 0), tint: ULNAR }], distal],
      C2: () => [[{ planes: [DISTAL_RADIUS] }, ...pieces, { planes: [radial], ...beside(1.5, 0, 0), tint: RADIAL }, { planes: [], ...beside(-1.5, 2, 0), tint: ULNAR }], distal],
      C3: () => [
        [
          { planes: [DISTAL_RADIUS] },
          ...pieces,
          { planes: [radial], ...beside(2.5, -0.5, 0), tint: RADIAL },
          { planes: [{ n: [0, 0, 1], k: LUNATE_SPLIT }], ...beside(-2, 3, 2.5), tint: ULNAR },
          { planes: [], ...beside(-2, 1.5, -3), tint: THIRD },
        ],
        distal,
      ],
    } as Record<Ao2r3Type, () => [FragmentSpec[], Omit<FragmentSpec, "planes"> | null]>
  )[type]();
  return [{ bone: `radius_${side}`, fragments: radius }, ...(hand ? HAND_BONES.map((b): FractureSpec => ({ bone: `${b}_${side}`, fragments: [{ planes: [], ...hand }] })) : [])];
}

export type FernandezType = 1 | 2 | 3 | 4 | 5;
/** 関節面が押しつぶされて沈んだ骨片の色 */
export const FERNANDEZ_DEPRESSED = "#d9534f";
/**
 * 橈骨遠位端骨折の Fernandez 分類。骨を折った力で分ける。1: 骨幹端の曲げ (背側へ倒れる形)、2: 関節面のせん断 (掌側の縁)、
 * 3: 関節面の圧迫 (月状骨の面が沈む)、4: 靱帯の付着部の裂離と橈骨手根関節の脱臼、5: 高エネルギーの複合。1・2・5 の橈骨は AO/OTA の図と同じ形。
 * 骨片のずれは推定
 */
export function fernandezFracture(side: Side, type: FernandezType): FractureSpec[] {
  const [RADIAL] = AO_2R3_TINTS;
  const styloid = (move: Omit<FragmentSpec, "planes">): FractureSpec => ({ bone: `ulna_${side}`, frame: `radius_${side}`, fragments: [{ planes: [{ n: [0, -1, 0], k: 42.3 }, { n: [-1, 0, 0], k: 24 }], ...move, tint: RADIAL }, { planes: [] }] });
  const hand = (move: Omit<FragmentSpec, "planes">): FractureSpec[] => HAND_BONES.map((b) => ({ bone: `${b}_${side}`, fragments: [{ planes: [], ...move }] }));
  if (type === 1) return ao2r3Fracture(side, "A2");
  if (type === 2) return ao2r3Fracture(side, "B3");
  if (type === 3) {
    // 月状骨の面が近位へ沈み、舟状骨の面の骨片が外へ開く。手はすこし近位へ落ち込む
    return [
      {
        bone: `radius_${side}`,
        fragments: [
          { planes: [{ n: [-1, 0, 0], k: -FOSSA_SPLIT }, { n: [0, -1, 0], k: 23 }], shift: [0, 5.5, 0], tint: FERNANDEZ_DEPRESSED },
          // 押しつぶされて無くなった海綿骨
          { planes: [{ n: [-1, 0, 0], k: -FOSSA_SPLIT }, { n: [0, -1, 0], k: 17.5 }], removed: true },
          { planes: [RADIAL_STYLOID], pivot: [10, -26, 3], rotate: [0, 0, 6], shift: [2.5, 1.5, 0], tint: RADIAL },
          { planes: [] },
        ],
      },
      ...hand({ shift: [0, 2.5, 0] }),
    ];
  }
  if (type === 4) {
    const move: Omit<FragmentSpec, "planes"> = { pivot: [0, -28, 0], rotate: [8, 0, 0], shift: [2, 7, -17] };
    return [{ bone: `radius_${side}`, fragments: [{ planes: [{ n: RADIAL_STYLOID.n, k: 31 }], ...move, tint: RADIAL }, { planes: [] }] }, styloid(move), ...hand(move)];
  }
  // 骨幹端と関節面の粉砕に、尺骨の茎状突起の骨折と、手全体の橈側・背側へのずれが加わる
  return [...ao2r3Fracture(side, "C3"), styloid({ shift: [-1.5, -2.5, -2] })];
}

/** 変形治癒した橈骨遠位端で、つぶれて無くなった骨の下の面と、掌側の皮質の支点。pipeline/radius_malunion.py の DORSAL・SHORT・HINGE と同じ (推定) */
const MALUNION = { dorsal: 30, short: 2 };
const MALUNION_HINGE: Local = [0, -22.87, 9];
const MALUNION_BELOW: CutPlane = (() => {
  const t = (MALUNION.dorsal * Math.PI) / 180;
  const [, u, a] = DISTAL_RADIUS.n;
  const n: Local = [0, u * Math.cos(t) + a * Math.sin(t), a * Math.cos(t) - u * Math.sin(t)];
  return { n, k: n[1] * (MALUNION_HINGE[1] - MALUNION.short) + n[2] * MALUNION_HINGE[2] };
})();

/**
 * 橈骨遠位端骨折の変形治癒と、矯正骨切り。背側の骨がくさび形につぶれて無くなり、その分だけ遠位が背側へ傾いて短くなって癒合したものとして描く。
 * closed: 1 で癒合した形 (くさびが閉じている)、0 で矯正した形 (くさびが開いている)。cut: 癒合した形のまま、切る線を引く
 */
export function distalRadiusMalunion(side: Side, closed = 1, cut = false): FractureSpec[] {
  const distal: FragmentSpec = { planes: [], pivot: [0, MALUNION_HINGE[1] - MALUNION.short, MALUNION_HINGE[2]], rotate: [MALUNION.dorsal * closed, 0, 0], shift: [0, MALUNION.short * closed, 0] };
  const lost: FragmentSpec = { planes: [MALUNION_BELOW], removed: true };
  return [
    { bone: `radius_${side}`, osteotomy: cut ? "cut" : true, fragments: [{ planes: [DISTAL_RADIUS] }, lost, distal] },
    ...HAND_BONES.map((b): FractureSpec => ({ bone: `${b}_${side}`, fragments: [distal] })),
  ];
}

/**
 * 小児の橈骨遠位骨端線損傷 (Salter-Harris II 型)。成長軟骨の近位の面で離れ、背側に三角形の骨幹端の骨片が付く。手は遠位の骨片と動く。
 * dorsal: 背側への傾き (度)、shift: 背側へのずれ、shortening: 短縮 (mm)。骨片の形は推定
 */
export function distalRadiusPhysealFracture(side: Side, m: { dorsal?: number; shift?: number; shortening?: number } = {}): FractureSpec[] {
  const top = DISTAL_PHYSIS.level;
  const distal: FragmentSpec = { planes: [], pivot: [0, top, -5], rotate: [m.dorsal ?? 0, 0, 0], shift: [0, m.shortening ?? 0, -(m.shift ?? 0)] };
  const shaft: CutPlane[] = [{ n: [0, 1, 0], k: top }, { n: [0, 0.404, 0.915], k: 0.404 * top + 0.915 * 2 }];
  return [{ bone: `radius_${side}`, fragments: [{ planes: shaft }, distal] }, ...HAND_BONES.map((b): FractureSpec => ({ bone: `${b}_${side}`, fragments: [distal] }))];
}

// ------------------------------------------------------------ マーデルング変形

/** 橈骨の尺側・掌側が短く育つ割合と、保たれる側の縁 (前腕の局所座標。推定)。pipeline/madelung.py と同じ */
export const MADELUNG = { from: 2, to: -36, edge: [13, -7] as [number, number], slope: [0.42, 0.34] as [number, number] };
/** ドーム状の骨切りの円の中心 (外側, 近位) と半径 (mm)。pipeline/madelung.py と同じ (推定) */
export const DOME = { center: [2, -26] as [number, number], radius: 17 };

/**
 * マーデルング変形。橈骨遠位の尺側・掌側が短く、関節面が尺側と掌側を向く。手根骨は関節面について動き、尺骨は背側へ出る。
 * corrected: ドーム状に切った遠位の骨片を回して戻した角度 (度。null は切っていない)
 */
export function madelung(side: Side, corrected: number | null = null): FractureSpec[] {
  const [ul, vo] = MADELUNG.slope;
  const carpus: FragmentSpec = { planes: [], pivot: [MADELUNG.edge[0], -44, MADELUNG.edge[1]], rotate: [-Math.atan(vo) * 0.8 * (180 / Math.PI), 0, -Math.atan(ul) * 0.8 * (180 / Math.PI)] };
  const [c, r] = [DOME.center, DOME.radius];
  // 遠位の骨片の近位側を、円柱に外接する多角形で囲む
  const dome: CutPlane[] = Array.from({ length: 9 }, (_, i) => {
    const t = ((i - 4) * 14 * Math.PI) / 180;
    return { n: [-Math.sin(t), -Math.cos(t), 0], k: -(c[0] * Math.sin(t) + c[1] * Math.cos(t)) - r };
  });
  const turn = { pivot: [c[0], c[1], 0] as Local, rotate: [0, 0, corrected ?? 0] as Local };
  const hand: FragmentSpec = corrected === null ? carpus : { planes: [], ...composeTurns([carpus, turn]) };
  return [
    { bone: `radius_${side}`, osteotomy: true, tether: { ...MADELUNG, amount: 1 }, fragments: corrected === null ? [] : [{ planes: dome, ...turn }, { planes: [] }] },
    { bone: `ulna_${side}`, fragments: [{ planes: [], pivot: [-20, 195, 0], rotate: [2.2, 0, 0] }] },
    ...HAND_BONES.map((b): FractureSpec => ({ bone: `${b}_${side}`, fragments: [hand] })),
  ];
}

// ------------------------------------------------------------ 前腕の骨幹部

const RADIAL_SHAFT: CutPlane = { n: [0.25, 0.95, 0.19], k: 64.5 };
const ULNAR_SHAFT: CutPlane = { n: [-0.2, 0.96, -0.2], k: 79 };

/**
 * 橈骨と尺骨の骨幹部骨折。遠位の骨片は 2 本とも手と一緒に動く (遠位橈尺関節は保たれる)。
 * shortening: 短縮、dorsal: 遠位の骨片が背側へずれる量、medial: 尺側へずれる量 (mm)、angulation: 掌側凸の屈曲 (度)。
 */
export function forearmShaftFracture(side: Side, m: { shortening?: number; dorsal?: number; medial?: number; angulation?: number } = {}): FractureSpec[] {
  const distal: FragmentSpec = { planes: [], pivot: [-13, 72, 0], rotate: [m.angulation ?? 0, 0, 0], shift: [-(m.medial ?? 0), m.shortening ?? 0, -(m.dorsal ?? 0)] };
  return [
    { bone: `radius_${side}`, fragments: [{ planes: [RADIAL_SHAFT] }, distal] },
    { bone: `ulna_${side}`, fragments: [{ planes: [ULNAR_SHAFT] }, distal] },
    ...HAND_BONES.map((b): FractureSpec => ({ bone: `${b}_${side}`, fragments: [distal] })),
  ];
}

// ------------------------------------------------------------ 踵骨

/**
 * 踵骨の疲労骨折。踵の後ろの面にほぼ平行で、骨梁を横切る帯。上の皮質から下へ、骨の途中まで伸びる。
 * 位置 (後ろの面の約 14 mm 前)・傾き・幅 (2.4 mm)・深さは推定
 */
export function calcanealStressFracture(side: Side): FractureSpec {
  const n: Local = [0, -0.12, 0.993];
  const mid = 0.993 * -21 + 0.12 * 22;
  return { bone: `calcaneus_${side}`, frame: `heel_${side}`, fragments: [{ planes: [{ n, k: mid - 1.2 }, { n: [0, 0.12, -0.993], k: -mid - 1.2 }, { n: [0, 1, 0], k: -37 }], material: "stress" }] };
}

/** 第2中足骨の疲労骨折の中心 (骨頭の中心から近位へ 20 mm。骨幹部の遠位寄り。推定) と、線の幅の半分 */
export const METATARSAL_STRESS: Local = [0.5, 4.2, -20];
export function metatarsalStressFracture(side: Side): FractureSpec {
  const [n, back]: Local[] = [[0, 0.1, 0.995], [0, -0.1, -0.995]];
  const k = dot(n, METATARSAL_STRESS);
  return { bone: `metatarsal2_${side}`, frame: `ray2_${side}`, fragments: [{ planes: [{ n, k: k - 0.6 }, { n: back, k: -k - 0.6 }], material: "stress" }] };
}

/** 第2〜4中足骨の骨幹部骨折の中心 (第2中足骨の座標。推定) */
const METATARSAL_SHAFTS: Record<2 | 3 | 4, Local> = { 2: [0.6, 4.4, -29], 3: [12.1, -2.5, -28], 4: [21.4, -11.8, -30] };
/** 根元の背側から髄腔を通って骨頭へ入る鋼線の通り道 (第2中足骨の座標。1 つ目は骨の外。推定) */
export const METATARSAL_WIRES: Record<2 | 3 | 4, Local[]> = {
  2: [[1, 13, -61], [1, 7, -55], [0.6, 4.5, -46], [0.7, 4.4, -31], [0.5, 3.5, -14], [0, 0, 1]],
  3: [[9.5, 7, -59], [10, 1, -53], [10.5, -3.5, -43], [12, -2.7, -31], [12.6, -1.9, -15], [13.2, -4, 0]],
  4: [[14, -4.5, -60], [15, -10.8, -54], [18, -14, -44], [21.1, -12, -31], [23.5, -11, -15], [24.5, -10.5, -5]],
};
/** 第2〜4中足骨の骨幹部骨折。遠位の骨片が、趾と一緒に底側・外側へずれて短くなる。amount: 0 で整復位 */
export function metatarsalShaftFractures(side: Side, amount = 1): FractureSpec[] {
  const t = amount;
  const frame = `ray2_${side}`;
  return ([2, 3, 4] as const).flatMap((ray): FractureSpec[] => {
    const c = METATARSAL_SHAFTS[ray];
    const n: Local = [0, 0.26, 0.966];
    const distal = { pivot: c, rotate: [8 * t, 0, 0] as Local, shift: [2 * t, -3.5 * t, -3 * t] as Local };
    return [
      { bone: `metatarsal${ray}_${side}`, frame, fragments: [{ planes: [{ n, k: dot(n, c) }], ...distal }, { planes: [] }] },
      { bone: `toe${ray}_${side}`, frame, fragments: [{ planes: [], ...distal }] },
    ];
  });
}

/** 第2趾の MTP 関節の足底板の中心線 (第2中足骨の座標 ray2。頸部の底側から骨頭の下を回って基節骨の付け根へ。付着部を含めて約 24 mm。骨の外を通ることをメッシュで確かめた推定) */
export const PLANTAR_PLATE: readonly Local[] = [[0.5, -5, -8], [0.5, -8, -5], [0.6, -9.2, -1], [1, -8.8, 3], [1.6, -6.8, 6.6], [2.4, -3.8, 9.4], [3, -1.7, 12.4]];
/** 足底板を基節骨へ縫い付ける 2 本の骨孔 [底側の口, 背側の口] (基節骨の付け根。推定) */
export const PLANTAR_PLATE_TUNNELS: readonly [Local, Local][] = [[[2, -0.5, 10.8], [1.6, 8.6, 11]], [[4.8, -0.5, 10.8], [5, 9.8, 12.6]]];
/** ワイル骨切り: 骨頭の背側の端から、床と平行に近位の底側へ抜ける面と、骨頭を近位へずらす量 (mm。推定) */
const WEIL = { at: [0, 6.5, 4.5] as Local, back: [0, -0.54, -0.8417] as Local, slide: 3 };
/** ワイル骨切りを留めるスクリュー [中足骨の背側の入口, 骨頭の先] (推定) */
export const WEIL_SCREW: [Local, Local] = [[0.8, 7, -4], [0.8, -2.8, 2.3]];
/**
 * 第2趾の足底板の断裂。toe: 1 で趾が反って浮き (22°・背側へ 3 mm)、母趾の側へ傾く (12°。いずれも推定)。weil: ワイル骨切りで骨頭と趾を近位へずらす。
 */
export function plantarPlateTear(side: Side, m: { toe?: number; weil?: boolean } = {}): FractureSpec[] {
  const { toe = 0, weil = false } = m;
  const frame = `ray2_${side}`;
  const shift = scale(WEIL.back, weil ? WEIL.slide : 0) as Local;
  const n: Local = [0, WEIL.back[2], -WEIL.back[1]];
  return [
    ...(weil
      ? [{ bone: `metatarsal2_${side}`, frame, osteotomy: true, fragments: [{ planes: [{ n, k: dot(n, WEIL.at) }], shift }, { planes: [{ n: [0, 0, 1] as Local, k: 2 }], removed: true }, { planes: [] }] }]
      : []),
    { bone: `toe2_${side}`, frame, fragments: [{ planes: [], pivot: [0, 0, 0], rotate: [-22 * toe, -12 * toe, 0], shift: add(shift, [0, 3 * toe, 0]) }] },
  ];
}

/** フライバーグ病の骨頭の傷んだ部分 (第2中足骨の座標。背側寄りの遠位) と、沈む深さ (mm。推定) */
const FREIBERG: CutPlane = { n: [0, 0.45, 0.893], k: 5 };
const FREIBERG_SINK = 2;
/** 背側の楔状骨切り: 底側の頂点と、楔の角度 (文献は 15° か、それより大きく)。遠位の面は傷んだ部分の約 3 mm 近位を通る */
const FREIBERG_WEDGE = { apex: [0, -7, -5] as Local, tilt: 15, angle: 20 };

/** 第2中足骨頭のフライバーグ病。stage "cut": 頸部の背側を楔状に切り取った状態、"closed": 楔を閉じて骨頭を背側へ起こした状態 */
export function freibergDisease(side: Side, stage?: "cut" | "closed"): FractureSpec[] {
  const { apex, tilt, angle } = FREIBERG_WEDGE;
  const face = (deg: number): CutPlane => {
    const n: Local = [0, -Math.sin((deg * Math.PI) / 180), Math.cos((deg * Math.PI) / 180)];
    return { n, k: dot(n, apex) };
  };
  const turn = stage === "closed" ? angle : 0;
  const r = Math.atan2(FREIBERG.n[1], FREIBERG.n[2]) + (turn * Math.PI) / 180;
  const move = { pivot: apex, rotate: [-turn, 0, 0] as Local };
  return [{
    bone: `metatarsal2_${side}`,
    frame: `ray2_${side}`,
    osteotomy: !!stage,
    fragments: [
      { planes: [FREIBERG], material: "necrotic", ...move, shift: [0, -FREIBERG_SINK * Math.sin(r), -FREIBERG_SINK * Math.cos(r)] },
      ...(stage ? [{ planes: [face(tilt)], ...move }, { planes: [face(tilt - angle)], removed: true }] : []),
      { planes: [] },
    ],
  }];
}

/** 足の舟状骨の疲労骨折の面: 骨の長い向き (内側から外側) に垂直で、中央 1/3 を通る (位置・向きは推定。pipeline/navicular.py と同じ) */
export const NAVICULAR_STRESS: CutPlane = { n: [0.94, 0, -0.34], k: -8 };
/** 折れる深さ: 背側の皮質だけ・骨の中まで・反対の皮質まで (下腿の局所座標の高さ。推定) */
const NAVICULAR_DEPTH = { dorsal: -373.5, body: -382, through: -400 };
export function navicularStressFracture(side: Side, depth: keyof typeof NAVICULAR_DEPTH): FractureSpec {
  const { n, k } = NAVICULAR_STRESS;
  return { bone: `navicular_${side}`, fragments: [{ planes: [{ n, k: k - 0.6 }, { n: scale(n, -1) as Local, k: -k - 0.6 }, { n: [0, 1, 0], k: NAVICULAR_DEPTH[depth] }], material: "stress" }] };
}

/** 舟状骨を前後の半分に分ける面 (かかとの座標系)。距骨の側と楔状骨の側の面のまん中を通る */
const NAVICULAR_HALF: CutPlane = { n: [-0.209, -0.237, 0.949], k: 52.8 };
/** ケーラー病 (子どもの足の舟状骨の骨端症)。前後の半分を食い込ませて、前後に薄くつぶれた骨を表す。amount: 1 で合わせて 5 mm 薄い (推定) */
export function kohlerDisease(side: Side, amount = 1): FractureSpec {
  const move = (mm: number) => scale(NAVICULAR_HALF.n, mm * amount) as Local;
  return { bone: `navicular_${side}`, frame: `heel_${side}`, fragments: [{ planes: [NAVICULAR_HALF], material: "necrotic", shift: move(-2.5) }, { planes: [], material: "necrotic", shift: move(2.5) }] };
}

/** 踵骨のうしろの骨端 (骨端核) と踵骨の間の成長軟骨の帯 (かかとの座標系)。位置と厚さ (1.8 mm) は推定。inflamed: セーバー病で痛む状態 */
export function calcanealApophysis(side: Side, inflamed = false): FractureSpec {
  // 足の裏では前へ回り込み、足底腱膜の付く所も骨端に入る
  const n: Local = [0, -0.5, -0.866];
  const k = 25.3;
  return { bone: `calcaneus_${side}`, frame: `heel_${side}`, fragments: [{ planes: [{ n, k: k - 0.9 }, { n: scale(n, -1) as Local, k: -k - 0.9 }], material: inflamed ? "stress" : "cartilage" }, { planes: [] }] };
}

/** 舟状骨の体部骨折 (Sangeorzan 3 型) の面 (かかとの座標系)。砕けた中央は背側ほど広く、上下 2 つに分かれる (推定。pipeline/navicular_plate.py) */
const NAVICULAR_MEDIAL: CutPlane = { n: [-0.995, -0.0995, 0], k: 28.86 };
const NAVICULAR_LATERAL: CutPlane = { n: [0.995, -0.0995, 0], k: -25.87 };

/** 足の舟状骨の体部が中央で縦に砕けた骨折。内側の大きな骨片は内側・背側へ、中央の骨片は背側へ飛び出す。amount: 0 で整復位 */
export function navicularBodyFracture(side: Side, amount = 1): FractureSpec {
  const t = amount;
  return {
    bone: `navicular_${side}`,
    frame: `heel_${side}`,
    fragments: [
      { planes: [NAVICULAR_MEDIAL], pivot: [-36, 0, 45], rotate: [0, -6 * t, 8 * t], shift: [-3 * t, 1.5 * t, 0.5 * t] },
      { planes: [NAVICULAR_LATERAL], pivot: [-20, 0, 47], rotate: [0, 0, -3 * t], shift: [0.8 * t, 0.5 * t, 0] },
      { planes: [{ n: [0, 1, 0], k: 2 }], pivot: [-28, 8, 48], rotate: [-14 * t, 8 * t, -10 * t], shift: [0.5 * t, 4 * t, 0] },
      { planes: [], shift: [0, 1 * t, 0] },
    ],
  };
}

/** 後距踵関節面の外側の骨片。底は関節面に平行 */
const HEEL_FACET: CutPlane[] = [{ n: [1, 0, 0], k: -9 }, { n: [0, 0.83, 0.558], k: -7.5 }, { n: [0, 0, 1], k: -10 }, { n: [0, 0, -1], k: -17 }, { n: [0, 1, 0], k: -15 }]; // 最後の面は、外側の壁の下のほうが小さく切り取られるのを防ぐ
/** 載距突起を含む内側の骨片 (距骨に付いて動かない) */
const HEEL_SUSTENTACULUM: CutPlane[] = [{ n: [-1, 0, 0], k: 9 }, { n: [0, 0, 1], k: -8 }, { n: [0, 1, 0], k: -24 }];
/** 踵骨隆起の骨片と前方の骨片を分ける面 */
const HEEL_BODY: CutPlane = { n: [0, 0.2, -0.98], k: -20 };

/**
 * 踵骨骨折 (関節内、陥没型)。
 * depression: 後距踵関節面が沈む量 (mm)、tilt: その前が下がる角度 (度)、lateral: 踵骨隆起が外側へずれる量、rise: 上がる量 (mm)、varus: 内反 (度)。
 */
export function calcanealFracture(side: Side, m: { depression?: number; tilt?: number; lateral?: number; rise?: number; varus?: number } = {}): FractureSpec {
  return {
    bone: `calcaneus_${side}`,
    frame: `heel_${side}`,
    fragments: [
      { planes: HEEL_FACET, pivot: [0, -4, -8], rotate: [m.tilt ?? 0, 0, 0], shift: [0, -(m.depression ?? 0), 0] },
      { planes: HEEL_SUSTENTACULUM },
      { planes: [HEEL_BODY], pivot: [-5, -25, -10], rotate: [0, 0, -(m.varus ?? 0)], shift: [m.lateral ?? 0, m.rise ?? 0, 0] },
      { planes: [] },
    ],
  };
}

/** Sanders 分類の 3 本の線 (かかとの座標の l)。A・B は後距踵関節面を 3 等分し、C は内側の縁 (推定) */
export const SANDERS_LINES = { A: -0.7, B: -6.3, C: -12 } as const;
export type SandersType = "I" | "IIA" | "IIB" | "IIC" | "IIIAB" | "IV";
/** 図で外れた骨片に付ける色: 外側から順に */
export const SANDERS_TINTS = ["#8fc1e3", "#e9b949", "#d98e73"] as const;
/**
 * 踵骨関節内骨折の Sanders 分類。後距踵関節面を通る骨折線の数と場所で分ける。内側の骨片 (載距突起側) は距骨に付いて残り、外側の骨片が沈む。
 * 骨片の厚さと沈む量は推定。
 */
export function sandersFracture(side: Side, type: SandersType): FractureSpec {
  const { A, B, C } = SANDERS_LINES;
  const lateral = (k: number): CutPlane => ({ n: [1, 0, 0], k });
  const layer = (down: number): CutPlane[] => [{ n: [0, 1, 0], k: -15 - down }, { n: [0, 0, 1], k: -19 }, { n: [0, 0, -1], k: -12 }];
  const part = (at: CutPlane[], tint: string, down: number, tilt: number, pivot: Local): FragmentSpec[] => [
    { planes: [...at, ...layer(0)], tint, pivot, rotate: [0, 0, tilt], shift: [0, -down, 0] },
    // 沈んだ骨片が、下の骨に重ならないようにする
    ...(down ? [{ planes: [...at, ...layer(down + 1)], removed: true }] : []),
  ];
  const [blue, gold, red] = SANDERS_TINTS;
  const pieces: Record<SandersType, () => FragmentSpec[]> = {
    I: () => [...part([lateral(A)], blue, 0, 0, [2, -6, -7]), ...part([lateral(B)], gold, 0, 0, [-3, -6, -7])],
    IIA: () => part([lateral(A)], blue, 5, -8, [2, -6, -7]),
    IIB: () => part([lateral(B)], blue, 5, -8, [0, -6, -7]),
    IIC: () => part([lateral(C)], blue, 5, -6, [-3, -6, -7]),
    IIIAB: () => [...part([lateral(A)], blue, 3, -12, [2, -6, -7]), ...part([lateral(B)], gold, 7, 4, [-3, -6, -7])],
    IV: () => [...part([lateral(A)], blue, 4, -13, [2, -6, -7]), ...part([lateral(B)], gold, 8, 3, [-3, -6, -7]), ...part([lateral(C)], red, 5, -4, [-9, -8, -7])],
  };
  return { bone: `calcaneus_${side}`, frame: `heel_${side}`, fragments: [...pieces[type](), { planes: [] }] };
}

/** 踵骨結節の裂離骨折 (くちばし型) の骨折面: 後距踵関節面のうしろから、結節の後面のアキレス腱の付着部の下へ抜ける (推定) */
const HEEL_BEAK: CutPlane = { n: [0, 0.605, -0.796], k: 2.9 };
/** 骨片の上うしろの面から、骨折面を横切って踵骨の体部へ入るスクリューの両端 (かかとの座標系。推定) */
export const HEEL_AVULSION_SCREWS: Record<1 | 2, [Local, Local]> = {
  1: [[-1, -13.6, -26], [-1, -35, -1]],
  2: [[-12, -15.2, -24.6], [-12, -36.6, 0.4]],
};
/** 踵骨結節の裂離骨折 (くちばし型)。アキレス腱に引かれて骨片が上へ開く。amount: 0 で整復位 */
export function heelAvulsionFracture(side: Side, amount = 1): FractureSpec {
  return {
    bone: `calcaneus_${side}`,
    frame: `heel_${side}`,
    fragments: [{ planes: [HEEL_BEAK], pivot: [0, -11, -12], rotate: [24 * amount, 0, 0], shift: [0, 7 * amount, -1 * amount] }, { planes: [] }],
  };
}

/** 踵骨前方突起骨折 (Degan 変法 IIIB 型) の面: 突起の付け根から立方骨との関節面へ抜ける面と、載距突起の側を残す面 (推定) */
const CALCANEAL_PROCESS: CutPlane[] = [{ n: [0, 0.88, 0.47], k: 3 }, { n: [0.5, 0, 0.866], k: 14 }];
/** 突起の上の面から、骨折面をほぼ垂直に横切って踵骨の足底側へ入るスクリューの両端 (かかとの座標系。推定) */
export const CALCANEAL_PROCESS_SCREWS: Record<1 | 2, [Local, Local]> = {
  1: [[-2, -4, 34], [-2, -28, 21]],
  2: [[-10, -7, 28.5], [-10, -28, 17]],
};
/** 踵骨前方突起骨折。二分靱帯に引かれて骨片が上・前へ離れる。amount: 0 で整復位 */
export function calcanealProcessFracture(side: Side, amount = 1): FractureSpec {
  const t = amount;
  return { bone: `calcaneus_${side}`, frame: `heel_${side}`, fragments: [{ planes: CALCANEAL_PROCESS, tint: SMALL_FRAGMENT, pivot: [-7, -9, 23], rotate: [-6 * t, 0, 0], shift: [1 * t, 1 * t, 0] }, { planes: [] }] };
}

/** 踵骨の後上方の角を斜めに落とす面 (アキレス腱の付着部より上。推定) */
export const HEEL_RESECTION: CutPlane = { n: [0, 0.75, -0.66], k: 5 };

/**
 * 踵骨の後上方の突出 (Haglund 変形)。prominence: 0 で正常、1 で出っ張った形 (場所と高さは推定)。
 * resected: 突出を角ごと切り取った状態。
 */
export function haglundHeel(side: Side, m: { prominence?: number; resected?: boolean } = {}): FractureSpec {
  return {
    bone: `calcaneus_${side}`,
    frame: `heel_${side}`,
    osteotomy: true,
    bump: { center: [-3, -22, -18], dir: [0, 0.76, -0.65], half: 56, radius: 16, rise: 9.5, amount: m.prominence ?? 1 },
    fragments: [...(m.resected ? [{ planes: [HEEL_RESECTION], removed: true }] : []), { planes: [] }],
  };
}

// ------------------------------------------------------------ 距骨

/** 距骨頸部の骨折の面 (頸部の軸に直角) と、滑車の丸みの中心 */
const TALAR_NECK: CutPlane = { n: [-0.12, -0.12, 0.985], k: 30.6 };
const TALAR_DOME: Local = [-14, 5.5, 14.3];

/**
 * 距骨頸部骨折 (Hawkins II 型)。骨頭は足と一緒に動き、距骨体は足関節の中で底屈して距骨下関節がずれる。
 * plantar: 距骨体の底屈 (度)、medial・distal・forward: 足がずれる量 (mm)。0 なら整復された状態。
 */
export function talarNeckFracture(side: Side, m: { plantar?: number; medial?: number; distal?: number; forward?: number } = {}): FractureSpec[] {
  const frame = `heel_${side}`;
  const foot: FragmentSpec = { planes: [], shift: [-(m.medial ?? 0), -(m.distal ?? 0), m.forward ?? 0] };
  return FOOT_BONES.map((bone): FractureSpec => ({
    bone: `${bone}_${side}`,
    frame,
    fragments: bone === "talus" ? [{ ...foot, planes: [TALAR_NECK] }, { planes: [], pivot: TALAR_DOME, rotate: [m.plantar ?? 0, 0, 0] }] : [foot],
  }));
}

/** Hawkins 分類の図の色: 距骨体と骨頭 */
export const HAWKINS_TINTS = { body: "#e9b949", head: "#5fa8d3" } as const;
/**
 * 距骨頸部骨折の Hawkins 分類 (IV 型は Canale と Kelly の追加)。
 * 1: ずれなし、2: 距骨下関節がずれる、3: 距骨体が足関節からも外れて後ろの内側へ出る、4: 骨頭も舟状骨から外れる。動きの量は推定。
 */
export function hawkinsFracture(side: Side, type: 0 | 1 | 2 | 3 | 4): FractureSpec[] {
  type Move = Pick<FragmentSpec, "rotate" | "shift">;
  const gap: Move = type ? { shift: [0, 0, 0.7] } : {};
  const foot: Move = type < 2 ? {} : type === 2 ? { shift: [-3, -3, 1] } : { shift: [-2, 3, 1] };
  const body: Move = type < 2 ? {} : type === 2 ? { rotate: [14, 0, 0] } : { rotate: [48, -25, 0], shift: [-13, -4, -33] };
  const head: Move = type === 4 ? { rotate: [-35, 0, 0], shift: [-5, 17, 2] } : type === 1 ? gap : foot;
  return FOOT_BONES.map((bone): FractureSpec => ({
    bone: `${bone}_${side}`,
    frame: `heel_${side}`,
    fragments:
      bone === "talus"
        ? [{ planes: [TALAR_NECK], pivot: type === 4 ? [-10, 0, 42] : undefined, ...head, tint: HAWKINS_TINTS.head }, { planes: [], pivot: TALAR_DOME, ...body, tint: HAWKINS_TINTS.body }]
        : [{ planes: [], ...foot }],
  }));
}

/** 距骨外側突起骨折 (Hawkins I 型) の面: 腓骨との関節面から、後距骨下関節の面へ抜ける (推定) */
const TALAR_PROCESS: CutPlane = { n: [0.8, -0.6, 0], k: 2 };
/** 突起の先から、骨折面をほぼ垂直に横切って距骨体へ入るスクリューの両端 (かかとの座標系。推定) */
export const TALAR_PROCESS_SCREWS: Record<1 | 2, [Local, Local]> = {
  1: [[6.2, -3, 9], [-16, 12, 6]],
  2: [[5.8, -5, 14.5], [-16, 10, 16]],
};
/** 距骨外側突起骨折。骨片が外側・下へずれて傾く。amount: 0 で整復位 */
export function talarProcessFracture(side: Side, amount = 1): FractureSpec {
  const t = amount;
  return { bone: `talus_${side}`, frame: `heel_${side}`, fragments: [{ planes: [TALAR_PROCESS], tint: SMALL_FRAGMENT, pivot: [1, -3, 11], rotate: [0, 0, 12 * t], shift: [4 * t, -1 * t, 1 * t] }, { planes: [] }] };
}

/** 距骨体の壊死: 頸部の骨折の面より少しうしろで、距骨下関節の近くを残した上の部分 (推定) */
const TALAR_NECROSIS: CutPlane[] = [{ n: [0.12, 0.12, -0.985], k: -25 }, { n: [0, 0.97, 0.24], k: 9 }];
/** つぶれる範囲の中心 (滑車の面) */
const TALAR_COLLAPSE: Local = [-14, 22, 9];

/**
 * 距骨の壊死と人工距骨。stage "necrosis": 壊死部の色だけ変わる (collapse: 滑車がつぶれて低くなる量 (mm)。脛骨と腓骨も同じだけ下がる)、
 * "removed": 距骨を取り除いた状態、"replaced": 同じ形のセラミックに置き換えた状態
 */
export function talarNecrosis(side: Side, m: { stage: "necrosis" | "removed" | "replaced"; collapse?: number }): FractureSpec[] {
  const { stage, collapse = 0 } = m;
  const frame = `heel_${side}`;
  const bone = `talus_${side}`;
  if (stage !== "necrosis") return [{ bone, frame, fragments: [{ planes: [], whole: true, ...(stage === "removed" ? { removed: true } : { material: "ceramic" as const }) }] }];
  return [
    {
      bone,
      frame,
      bump: { dir: [0, 1, 0], half: 0, center: TALAR_COLLAPSE, radius: 24, rise: -collapse, amount: collapse ? 1 : 0, swell: true, fine: true },
      fragments: [{ planes: TALAR_NECROSIS, material: "necrotic" }, { planes: [] }],
    },
    ...["tibia", "fibula"].map((b): FractureSpec => ({ bone: `${b}_${side}`, frame, fragments: [{ planes: [], shift: [0, -collapse, 0] }] })),
  ];
}

/** 距骨滑車の内側の骨軟骨損傷: 中心 (外側・前) と、かけらの半径・底の高さ (滑車の面は 21 mm あまり)。場所と大きさは推定 */
const DOME_LESION = { l: -25, a: 11, radius: 5.5, bottom: 16.5 };
/** 移植する骨軟骨柱の半径と、底の高さ (深さ 11 mm ほど) */
const DOME_PLUG = { radius: 5.5, bottom: 10.5 };
/** 滑車の面に直角な円柱 (12 角形で近似) の内側 */
const domeCylinder = (radius: number, bottom: number): CutPlane[] => [
  ...Array.from({ length: 12 }, (_, i): CutPlane => {
    const t = (i * Math.PI) / 6;
    const n: Local = [-Math.cos(t), 0, -Math.sin(t)];
    return { n, k: n[0] * DOME_LESION.l + n[2] * DOME_LESION.a - radius };
  }),
  { n: [0, 1, 0], k: bottom },
];
/** 骨幹の中央での脛骨の前の縁 (a)。左右の骨で前後の位置が 4 mm 違う (メッシュで測った) */
const TIBIAL_CREST: Record<Side, number> = { L: 26, R: 30 };
/** 脛骨の前の皮質の疲労骨折 (「dreaded black line」)。骨幹の中央で、前の縁から深さ約 7 mm まで水平に入る (高さ・深さは推定) */
export function anteriorTibialStressFracture(side: Side): FractureSpec {
  return { bone: `tibia_${side}`, fragments: [{ planes: [{ n: [0, 1, 0], k: -170.8 }, { n: [0, -1, 0], k: 169.2 }, { n: [0, 0, 1], k: TIBIAL_CREST[side] - 7 }], material: "stress" }] };
}

/** 内果の疲労骨折の線 (下腿の局所座標)。at: 天蓋と内果の角。そこからほぼ垂直に、少し内側へ傾いて上がる (傾きは推定) */
const MALLEOLAR_STRESS = { at: [-14.5, -355, 12] as Local, n: normalize([0.975, 0.22, -0.24]) };
export function malleolarStressFracture(side: Side): FractureSpec {
  const { at, n } = MALLEOLAR_STRESS;
  const k = dot(n, at);
  return { bone: `tibia_${side}`, fragments: [{ planes: [{ n, k: k - 0.7 }, { n: scale(n, -1) as Local, k: -k - 0.7 }, { n: [0, -1, 0], k: 315 }], material: "stress" }] };
}
/** 内果の疲労骨折を、線に直角に留めるスクリュー 2 本 [入口, 先] (下腿の局所座標。骨の中に収まることをメッシュで確かめた推定) */
export const MALLEOLAR_STRESS_SCREWS: Record<1 | 2, [Local, Local]> = { 1: [[-22.5, -341, 4], [13, -336, 4]], 2: [[-26, -348, 13], [9, -343, 11]] };

/** 内果の骨切り: 天蓋の、病巣のすぐ外側から、内側の皮質へ斜めに上がる面。反転の軸は三角靱帯が付く内果の先 */
const MALLEOLAR_OSTEOTOMY: CutPlane = { n: [-0.8, -0.6, 0], k: 0.5 };
const DELTOID: Local = [-35.5, 13, 17.5];
/** 内果を体の前額面の中で開く角度。足は 30° ほど外を向くので、足の座標系では 3 つの軸の回転になる (回旋 → 内外反 → 屈曲の順に直す) */
function openMalleolus(deg: number): Local {
  const [t, e] = [(deg * Math.PI) / 180, [-0.5, 0, 0.866]];
  const [c, s] = [Math.cos(t), Math.sin(t)];
  const about = (v: Local): Local => {
    const d = (v[0] * e[0] + v[2] * e[2]) * (1 - c);
    return [v[0] * c - e[2] * v[1] * s + e[0] * d, v[1] * c + (e[2] * v[0] - e[0] * v[2]) * s, v[2] * c + e[0] * v[1] * s + e[2] * d];
  };
  const [x, y, z] = [about([1, 0, 0]), about([0, 1, 0]), about([0, 0, 1])];
  return [Math.atan2(y[2], y[1]), Math.atan2(z[0], x[0]), -Math.asin(y[0])].map((r) => (r * 180) / Math.PI) as Local;
}

/**
 * 距骨滑車の内側の骨軟骨損傷と、骨軟骨柱の移植。
 * stage "loose": かけらの境目に隙間ができた状態、"displaced": 外れて関節の前へ動いた状態、"open": 病巣はそのままで内果だけ開く、
 * "bed": 円柱の孔にした状態、"graft": 骨軟骨柱をはめた状態。
 * malleolus: 内果を骨切りして開く角度 (度)。0 なら骨切り線だけ。省くと切らない
 */
export function talarDomeLesion(side: Side, m: { stage: "loose" | "displaced" | "open" | "bed" | "graft"; malleolus?: number }): FractureSpec[] {
  const { stage, malleolus } = m;
  const frame = `heel_${side}`;
  const rim: FragmentSpec = { planes: domeCylinder(DOME_LESION.radius, DOME_LESION.bottom), removed: true };
  const flake: FragmentSpec = { planes: domeCylinder(DOME_LESION.radius - 0.7, DOME_LESION.bottom + 1), material: "necrotic", ...(stage === "displaced" && { pivot: [DOME_LESION.l, 19, DOME_LESION.a], rotate: [24, 0, 0], shift: [1, 1.5, 20] }) };
  const plug: FragmentSpec = { planes: domeCylinder(DOME_PLUG.radius, DOME_PLUG.bottom), ...(stage === "bed" ? { removed: true } : { material: "graft" }) };
  const lesion = stage === "bed" || stage === "graft" ? [plug] : [flake, rim];
  return [
    { bone: `talus_${side}`, frame, fragments: [...lesion, { planes: [] }] },
    ...(malleolus === undefined ? [] : [{ bone: `tibia_${side}`, frame, osteotomy: true, fragments: [{ planes: [MALLEOLAR_OSTEOTOMY], pivot: DELTOID, rotate: openMalleolus(malleolus), shift: [-malleolus * 0.05, -malleolus * 0.05, -malleolus * 0.03] as Local }, { planes: [] }] }]),
  ];
}

/** 距骨体部骨折 (前額面のせん断) の面。滑車のまん中から距骨下関節の後ろの面へ抜ける (位置は推定)。うしろが骨片 */
const TALAR_BODY: CutPlane = { n: [0.1, -0.22, -0.97], k: -11.3 };
/** 頸部の内側の縁から、骨折をまたいで距骨体のうしろへ入れるヘッドレススクリュー [入口, 先] (踵の座標。位置は推定) */
export const TALAR_BODY_SCREWS: Record<1 | 2, [Local, Local]> = { 1: [[-31, 9, 31], [-14, 7, 1]], 2: [[-13, 12, 27], [-8, 9, 3]] };

/**
 * 距骨体部骨折。うしろの骨片が後ろへずれて傾き、滑車に段ができる。
 * back: 後ろへのずれ (mm)、tilt: 傾き (度)、malleolus: 展開のために内果を骨切りして開く角度 (度)。0 なら骨切り線だけ。省くと切らない
 */
export function talarBodyFracture(side: Side, m: { back?: number; tilt?: number; malleolus?: number } = {}): FractureSpec[] {
  const opening = m.malleolus === undefined ? [] : talarDomeLesion(side, { stage: "loose", malleolus: m.malleolus }).slice(1);
  return [
    { bone: `talus_${side}`, frame: `heel_${side}`, fragments: [{ planes: [TALAR_BODY], pivot: [-12, 4, 8], rotate: [m.tilt ?? 0, 0, 0], shift: [0, (m.back ?? 0) * 0.4, -(m.back ?? 0)] }, { planes: [] }] },
    ...opening,
  ];
}

// ------------------------------------------------------------ 上腕骨小頭

/** 小頭の中心と、病巣の軸 (前から 30° 下を向く)。関節面は中心から 6 mm ほど。上腕骨の座標系。左右の平均 */
const CAPITELLUM: Local = [35.5, -277.5, 5.8];
const OCD_AXIS: Local = [0, -0.5, 0.866];
/** 病巣の半径と、底の中心からの高さ (推定。直径 9 mm、深さ 2.5 mm ほど)、移植する柱の底 (深さ 8 mm ほど) */
const OCD = { radius: 4.5, bottom: 3.4, plug: -2 };
/** 病巣の軸に沿った円柱 (12 角形で近似) の内側で、底より上 */
const ocdCylinder = (radius: number, bottom: number): CutPlane[] => {
  const at = (n: Local) => n[0] * CAPITELLUM[0] + n[1] * CAPITELLUM[1] + n[2] * CAPITELLUM[2];
  const side: Local = [0, 0.866, 0.5];
  return [
    ...Array.from({ length: 12 }, (_, i): CutPlane => {
      const [c, s] = [Math.cos((i * Math.PI) / 6), Math.sin((i * Math.PI) / 6)];
      const n: Local = [-c, -s * side[1], -s * side[2]];
      return { n, k: at(n) - radius };
    }),
    { n: OCD_AXIS, k: at(OCD_AXIS) + bottom },
  ];
};

/**
 * 上腕骨小頭の離断性骨軟骨炎。loose: 離れかけて溝ができたかけら、displaced: 外れて関節の前へ動いた遊離体、bed: 円柱形にくり抜いた孔、graft: 骨軟骨柱をはめた状態。
 * 場所・大きさ・動きは推定
 */
export function capitellarOcd(side: Side, stage: "loose" | "displaced" | "bed" | "graft"): FractureSpec {
  const flake: FragmentSpec = { planes: ocdCylinder(OCD.radius - 0.6, OCD.bottom + 0.8), material: "necrotic", ...(stage === "displaced" && { pivot: [CAPITELLUM[0], CAPITELLUM[1] - 2.5, CAPITELLUM[2] + 4.5], rotate: [35, 0, 15], shift: [2, 12, 8] }) };
  const rim: FragmentSpec = { planes: ocdCylinder(OCD.radius, OCD.bottom), removed: true };
  const plug: FragmentSpec = { planes: ocdCylinder(OCD.radius, OCD.plug), ...(stage === "bed" ? { removed: true } : { material: "graft" }) };
  return { bone: `humerus_${side}`, fragments: [...(stage === "bed" || stage === "graft" ? [plug] : [flake, rim]), { planes: [] }] };
}

/** 肘の向き。上腕骨の座標系の前は肘の前から約 31° ずれている (両上顆を結ぶ線から)。e: 外側、u: 近位、f: 肘の前 */
const ELBOW_TURN = 31;
const elbowPoint = (e: number, u: number, f: number): Local => {
  const [s, c] = [Math.sin((ELBOW_TURN * Math.PI) / 180), Math.cos((ELBOW_TURN * Math.PI) / 180)];
  return [c * e + s * f, u, c * f - s * e];
};
/** 上腕骨小頭骨折 (Hahn-Steinthal 型) の面: 小頭の前の半分を、滑車との溝から外側だけ前額面で割る (推定) */
const CAPITELLAR_SHEAR: CutPlane[] = [{ n: elbowPoint(0, 0, 1), k: 21 }, { n: elbowPoint(1, 0, 0), k: 21.5 }];
/** 小頭骨折の骨片を前から留めるヘッドのないスクリュー (入口, 先)。入口は関節面のすぐ下、先は後ろの皮質の手前。上腕骨の座標系 (推定) */
export const CAPITELLAR_SCREWS: Record<1 | 2, [Local, Local]> = {
  1: [elbowPoint(26, -273, 29.5), elbowPoint(26, -269, 12.5)],
  2: [elbowPoint(31.5, -269.5, 29.5), elbowPoint(31.5, -266, 13)],
};

/** 上腕骨小頭骨折。前の半分の関節面が割れ、橈骨頭に押されて前・近位へずれ、関節面が上を向く。up・front: ずれ (mm)、turn: 関節面が上を向く角度 (度) */
export function capitellarFracture(side: Side, m: { up?: number; front?: number; turn?: number } = {}): FractureSpec {
  const pivot = elbowPoint(28, -272, 25);
  const turn = composeTurns([
    { pivot, rotate: [0, -ELBOW_TURN, 0] },
    { pivot, rotate: [-(m.turn ?? 0), 0, 0] },
    { pivot, rotate: [0, ELBOW_TURN, 0], shift: elbowPoint(0, m.up ?? 0, m.front ?? 0) },
  ]);
  return { bone: `humerus_${side}`, fragments: [{ planes: CAPITELLAR_SHEAR, tint: SMALL_FRAGMENT, ...turn }, { planes: [] }] };
}

// ------------------------------------------------------------ 扁平足

/** 踵骨の内側移動骨切りの面 (後距踵関節のうしろから、前下方へ斜め。位置と傾きは推定)。pipeline/flatfoot.py の CUT と同じ */
export const HEEL_SLIDE: CutPlane = { n: [0, -0.649, -0.761], k: 18.1 };
/** 足根洞に入れる部品の外側の端と奥の端 (かかとの座標系)。距骨と踵骨の間がもっとも広い所をメッシュから探した。太さはその広さに合わせた推定 */
export const SINUS_TARSI: { entry: Local; tip: Local; d: [number, number] } = { entry: [3, 1, 29.4], tip: [-15, -3, 28.4], d: [10, 7.5] };
/** 距骨の頭の中心のやや外側 (前足部が外へ向く中心) */
const TALAR_HEAD: Local = [-17, 4.5, 36];

/**
 * 成人の扁平足。距骨が底屈して内側へ倒れ、かかとが外反し、舟状骨から先が距骨の頭の所で外を向いて反る。
 * collapse: 変形の程度 (0〜1。1 での角度は推定)、slide: 踵骨のうしろの骨片を内側へずらす量 (mm)。
 */
export function adultFlatfoot(side: Side, m: { collapse?: number; slide?: number } = {}): FractureSpec[] {
  const c = m.collapse ?? 0;
  const frame = `heel_${side}`;
  const talus: FragmentSpec = { planes: [], pivot: [-12, 2, 13], rotate: [14 * c, -6 * c, 0] };
  const heel: FragmentSpec = { planes: [], pivot: [-8, -2, 4], rotate: [6 * c, 0, 11 * c], shift: [0, -1.5 * c, 0] };
  const front: FragmentSpec = { planes: [], pivot: TALAR_HEAD, rotate: [-5 * c, 15 * c, 4 * c], shift: [-2 * c, -6 * c, 0.5 * c] };
  return FOOT_BONES.map((b): FractureSpec => {
    const bone = `${b}_${side}`;
    if (b === "talus") return { bone, frame, fragments: [talus] };
    if (b !== "calcaneus") return { bone, frame, fragments: [front] };
    return { bone, frame, osteotomy: true, fragments: m.slide === undefined ? [heel] : [{ ...heel, planes: [HEEL_SLIDE], shift: [-m.slide, -1.5 * c, 0] }, heel] };
  });
}

/**
 * 小児の扁平足と、踵骨の前方を延ばす骨切り (Evans 法)。足の外側の列が短いと見立て、もとの骨から外側へ開くくさびを抜いて縮めた形を扁平足とする。
 * くさびの頂点は距骨の頭の内側寄りで、角度は 14° (外側で約 7 mm)。ここへ骨をはめると、前足部がもとの向きへ戻る (位置と大きさは推定)
 */
const EVANS = { apex: [-20, 0, 26] as Local, angle: 14 };
const EVANS_FRONT: CutPlane = { n: [-0.102, 0, 0.995], k: 27.9 };
const EVANS_BACK: CutPlane = { n: [0.141, 0, 0.99], k: 22.9 };
export function childFlatfoot(side: Side, m: { /** 変形の程度 (0〜1) */ collapse: number; /** whole: 切っていない、open: 切って開いた、graft: 骨をはめた */ column?: "whole" | "open" | "graft" }): FractureSpec[] {
  const c = m.collapse;
  const frame = `heel_${side}`;
  const heel: Turn = { pivot: [-8, -2, 4], rotate: [5 * c, 0, 9 * c], shift: [0, -1.5 * c, 0] };
  // 前足部は、骨切りより前の踵骨と一緒に外を向き、土踏まずがつぶれる分だけ余分に反る
  const turned: Turn = { pivot: EVANS.apex, rotate: [0, EVANS.angle * c, 0] };
  const front: FragmentSpec = { planes: [], ...composeTurns([{ pivot: TALAR_HEAD, rotate: [-5 * c, 0, -3 * c], shift: [-1 * c, -1.5 * c, -1.5 * c] }, turned, heel]) };
  const tip: FragmentSpec = { planes: [EVANS_FRONT], ...composeTurns([turned, heel]) };
  const column = m.column ?? "whole";
  const wedge: FragmentSpec = { planes: [EVANS_BACK], ...heel, ...(column === "graft" ? { material: "graft" as const } : c > 0 || column !== "whole" ? { removed: true } : {}) };
  return FOOT_BONES.map((b): FractureSpec => {
    const bone = `${b}_${side}`;
    if (b === "talus") return { bone, frame, fragments: [{ planes: [], pivot: [-12, 2, 13], rotate: [13 * c, -6 * c, 0] }] };
    if (b !== "calcaneus") return { bone, frame, fragments: [front] };
    return { bone, frame, osteotomy: column === "whole" ? "shape" : true, fragments: [tip, wedge, { planes: [], ...heel }] };
  });
}

// ------------------------------------------------------------ 立方骨の圧迫骨折

/** 前足部が外を向く角度 (度) と、つぶれて無くなるくさびの頂点 (立方骨の内側の縁。かかとの座標系)。くさびは外側へ広がる (推定。pipeline/cuboid.py) */
const CUBOID_ANGLE = 11;
const [CUBOID_L, CUBOID_A] = [-18, 52];
const [CUBOID_S, CUBOID_C] = [Math.sin((CUBOID_ANGLE * Math.PI) / 360), Math.cos((CUBOID_ANGLE * Math.PI) / 360)];
const CUBOID_PROXIMAL: CutPlane = { n: [-CUBOID_S, 0, -CUBOID_C], k: -CUBOID_S * CUBOID_L - CUBOID_C * CUBOID_A };
const CUBOID_DISTAL: CutPlane = { n: [-CUBOID_S, 0, CUBOID_C], k: -CUBOID_S * CUBOID_L + CUBOID_C * CUBOID_A };

/**
 * 立方骨の圧迫骨折 (くるみ割り骨折)。踵骨と第4・第5中足骨にはさまれて立方骨がつぶれ、舟状骨から先が距骨の頭のまわりで外を向く。
 * collapse: つぶれの程度 (0〜1)、stage "graft": 長さを戻し、すき間に骨を移植した状態。
 */
export function cuboidNutcracker(side: Side, m: { collapse?: number; stage?: "graft" } = {}): FractureSpec[] {
  const { collapse = 1, stage } = m;
  const frame = `heel_${side}`;
  const front: FragmentSpec = { planes: [], pivot: TALAR_HEAD, rotate: [0, CUBOID_ANGLE * collapse, 0] };
  const gap: FragmentSpec = { planes: [], ...(stage ? { material: "graft" as const } : { removed: true }) };
  return FOOT_BONES.filter((b) => !["talus", "calcaneus"].includes(b)).map((b): FractureSpec => {
    if (b !== "cuboid") return { bone: `${b}_${side}`, frame, osteotomy: true, fragments: [front] };
    return { bone: `cuboid_${side}`, frame, osteotomy: "shape", fragments: [{ planes: [CUBOID_PROXIMAL] }, { ...front, planes: [CUBOID_DISTAL] }, gap] };
  });
}

// ------------------------------------------------------------ 距骨下関節の脱臼

/**
 * 距骨下関節の脱臼 (距骨下関節と距舟関節が同時に外れる)。距骨は足関節に残り、踵骨・舟状骨から先がいっしょに動く。
 * medial: 内側への脱臼の程度 (0〜1。負なら外側への脱臼)、traction: 足を下へ引く量 (mm)。1 での向きとずれは推定
 */
export function subtalarDislocation(side: Side, m: { medial?: number; traction?: number } = {}): FractureSpec[] {
  const { medial = 0, traction = 0 } = m;
  const foot: FragmentSpec = { planes: [], pivot: [0, 0, 8], rotate: [6 * Math.abs(medial), -20 * medial, -20 * medial], shift: [-24 * medial, -4 * Math.abs(medial) - traction, 0] };
  return FOOT_BONES.filter((b) => b !== "talus").map((b) => ({ bone: `${b}_${side}`, frame: `heel_${side}`, fragments: [foot] }));
}

// ------------------------------------------------------------ ショパール関節の脱臼

/**
 * ショパール関節 (距舟関節と踵立方関節) の脱臼。距骨と踵骨は残り、舟状骨・立方骨から先がいっしょに動く。
 * medial: 内側への脱臼の程度 (0〜1)、traction: 前足部を先へ引く量 (mm)。1 での向きとずれは推定
 */
export function chopartDislocation(side: Side, m: { medial?: number; traction?: number } = {}): FractureSpec[] {
  const { medial = 0, traction = 0 } = m;
  const foot: FragmentSpec = { planes: [], pivot: [-10, -8, 45], rotate: [0, -16 * medial, -6 * medial], shift: [-22 * medial, 5 * medial, -5 * medial + traction] };
  return FOOT_BONES.filter((b) => b !== "talus" && b !== "calcaneus").map((b) => ({ bone: `${b}_${side}`, frame: `heel_${side}`, fragments: [foot] }));
}

// ------------------------------------------------------------ シャルコー足

/** 足根中足関節のまん中と、柱がまっすぐになるように中足骨を起こす角度 (度)。pipeline/charcot.py の PIVOT・RAISE と同じ */
const TMT_CENTER: Local = [0, -14, 62];
const CHARCOT_RAISE = 7;

/**
 * シャルコー足 (中足部)。距骨と踵骨が底屈し、足根骨が足の裏へ落ち、中足骨から先が背屈して、足の裏が舟の底のように出る。
 * collapse: 変形の程度 (0〜1。1 での角度とずれは推定)、aligned: 手術で柱をまっすぐにそろえた状態。
 */
export function charcotFoot(side: Side, m: { collapse?: number; aligned?: boolean } = {}): FractureSpec[] {
  const c = m.aligned ? 0 : (m.collapse ?? 0);
  const hind: FragmentSpec = { planes: [], pivot: [-12, 2, 13], rotate: [22 * c, 0, 0] };
  const mid: FragmentSpec = { planes: [], pivot: [-20, 0, 40], rotate: [4 * c, 4 * c, 0], shift: [0, -20 * c, -7 * c] };
  const fore: FragmentSpec = { planes: [], pivot: TMT_CENTER, rotate: [-(m.aligned ? CHARCOT_RAISE : 18 * c), 8 * c, 0], shift: [2 * c, -16 * c, -11 * c] };
  return FOOT_BONES.map((b) => ({
    bone: `${b}_${side}`,
    frame: `heel_${side}`,
    fragments: [b === "talus" || b === "calcaneus" ? hind : b.startsWith("metatarsal") || b.startsWith("toe") ? fore : mid],
  }));
}

// ------------------------------------------------------------ 先天性内反足

type Turn = Pick<FragmentSpec, "pivot" | "rotate" | "shift">;
/** いくつかの回転を順に重ねて、1 つの回転とずれ (原点が支点) にまとめる */
function composeTurns(turns: Turn[]): Required<Turn> {
  const spin = (v: Local, r: Local): Local => {
    const [[sx, cx], [sy, cy], [sz, cz]] = r.map((d) => [Math.sin((d * Math.PI) / 180), Math.cos((d * Math.PI) / 180)]);
    const a: Local = [v[0] * cy + v[2] * sy, v[1], -v[0] * sy + v[2] * cy]; // 回旋 (u)
    const b: Local = [a[0] * cz - a[1] * sz, a[0] * sz + a[1] * cz, a[2]]; // 内外反 (a)
    return [b[0], b[1] * cx - b[2] * sx, b[1] * sx + b[2] * cx]; // 屈曲 (l)
  };
  const move = (v: Local, point: boolean): Local => turns.reduce<Local>((p, t) => {
    const c: Local = point ? (t.pivot ?? [0, 0, 0]) : [0, 0, 0];
    const q = spin([p[0] - c[0], p[1] - c[1], p[2] - c[2]], t.rotate ?? [0, 0, 0]);
    return [0, 1, 2].map((i) => q[i] + c[i] + (point ? (t.shift?.[i] ?? 0) : 0)) as Local;
  }, v);
  const [x, y, z] = [move([1, 0, 0], false), move([0, 1, 0], false), move([0, 0, 1], false)];
  return { pivot: [0, 0, 0], rotate: eulerOf(x, y, z), shift: move([0, 0, 0], true) };
}
/** 回したあとの 3 つの軸 (l・u・a) から、FragmentSpec の rotate の角度 (度) を求める */
export const eulerOf = (x: Vec3, y: Vec3, z: Vec3): Local => [Math.atan2(y[2], y[1]), Math.atan2(z[0], x[0]), -Math.asin(y[0])].map((r) => (r * 180) / Math.PI) as Local;

/**
 * 先天性内反足。それぞれ角度 (度。推定) で、0 なら正常。
 * equinus: 尖足 (足全体が足関節で底屈。負は背屈)、varus: かかとの内反、adductus: 距骨の頭のまわりで前足部が内を向く (負は外転)、cavus: 第1列だけが下を向いて土踏まずが高くなる。
 */
export function clubfoot(side: Side, m: { equinus?: number; varus?: number; adductus?: number; cavus?: number } = {}): FractureSpec[] {
  const { equinus = 0, varus = 0, adductus = 0, cavus = 0 } = m;
  const ankle: Turn = { pivot: TALAR_DOME, rotate: [equinus, 0, 0] };
  const heel: Turn = { pivot: [-8, -2, 4], rotate: [0, -adductus * 0.35, -varus] };
  const mid: Turn = { pivot: TALAR_HEAD, rotate: [0, -adductus * 0.65, 0] };
  const ray: Turn = { pivot: [-24, 0, 50], rotate: [cavus, 0, 0] };
  const all = (...t: Turn[]) => ({ planes: [], ...composeTurns([...t, ankle]) });
  return FOOT_BONES.map((b): FractureSpec => {
    const first = ["cuneiform1", "metatarsal1", "toe1"].includes(b);
    const fragment = b === "talus" ? all() : b === "calcaneus" ? all(heel) : first ? all(ray, mid, heel) : all(mid, heel);
    return { bone: `${b}_${side}`, frame: `heel_${side}`, fragments: [fragment] };
  });
}

/** 垂直距骨の 1 での角度 (度) と、舟状骨から先のずれ (mm)。推定 */
const VERTICAL_TALUS = { talus: 48, heel: [18, 12, 8] as Local, fore: [-14, 18, 0] as Local, shift: [4, 8, -12] as Local };

/**
 * 先天性垂直距骨。距骨が下を向いて立ち、舟状骨から先が距骨の頸部の背側へ外れて反り、外を向く。かかとは底屈して外へ傾く。
 * severity: 変形の程度 (0〜1)、equinus: 距舟関節が整復されたあとに残る尖足 (足全体の底屈。度)
 */
export function verticalTalus(side: Side, m: { severity?: number; equinus?: number } = {}): FractureSpec[] {
  const { severity: s = 0, equinus = 0 } = m;
  const by = (v: Local) => v.map((x) => x * s) as Local;
  const ankle: Turn = { pivot: TALAR_DOME, rotate: [equinus, 0, 0] };
  const talus: Turn = { pivot: TALAR_DOME, rotate: [VERTICAL_TALUS.talus * s, 0, 0] };
  const heel: Turn = { pivot: TALAR_DOME, rotate: by(VERTICAL_TALUS.heel) };
  const fore: Turn = { pivot: [-25, 3, 48], rotate: by(VERTICAL_TALUS.fore), shift: by(VERTICAL_TALUS.shift) };
  return FOOT_BONES.map((b): FractureSpec => ({ bone: `${b}_${side}`, frame: `heel_${side}`, fragments: [{ planes: [], ...composeTurns([b === "talus" ? talus : b === "calcaneus" ? heel : fore, ankle]) }] }));
}

// ------------------------------------------------------------ 凹足

/** 踵骨と第1中足骨の骨切りを留めるスクリューの入口と先 (かかとの座標系。推定) */
export const CAVUS_SCREWS: Record<"heel" | "ray", { bone: string; entry: Local; tip: Local; d: number }> = {
  heel: { bone: "calcaneus", entry: [-13, -33, -30], tip: [-10, -14, 14], d: 6.5 },
  ray: { bone: "metatarsal1", entry: [-41, -2.5, 83], tip: [-43.8, -20.5, 91.3], d: 3.5 },
};
/** 踵骨の外側を底辺にくさびを抜く骨切り (Dwyer 法) と、第1中足骨の付け根で甲の側のくさびを抜く骨切りの、面の向き・蝶番 (かかとの座標系。推定) */
const DWYER = { n: HEEL_SLIDE.n, axis: [0, 0.761, -0.649] as Local, hinge: [-31, -21.5, -5.4] as Local };
const RAY = { n: [0, -0.42, 0.908] as Local, axis: [1, 0, 0] as Local, hinge: [-36, -22.5, 85] as Local };
const planeAt = (n: Local, p: Local): CutPlane => ({ n, k: n[0] * p[0] + n[1] * p[1] + n[2] * p[2] });
/** 1 での変形の角度 (度)。plant: 足裏が床に付くように足全体を底屈させる分 */
const CAVUS = { pitch: 13, talus: 5, mid: 7, adduct: 7, fore: 9, ray: 10, plant: 3 };
/** 軸 (長さ 1) のまわりの回転 (度) */
const axisTurn = (axis: Local, angle: number, pivot: Local): Turn & { spin: (v: Local) => Local } => {
  const [c, s] = [Math.cos((angle * Math.PI) / 180), Math.sin((angle * Math.PI) / 180)];
  const spin = (v: Local): Local => {
    const d = axis[0] * v[0] + axis[1] * v[1] + axis[2] * v[2];
    const x: Local = [axis[1] * v[2] - axis[2] * v[1], axis[2] * v[0] - axis[0] * v[2], axis[0] * v[1] - axis[1] * v[0]];
    return [0, 1, 2].map((i) => v[i] * c + x[i] * s + axis[i] * d * (1 - c)) as Local;
  };
  return { pivot, rotate: eulerOf(spin([1, 0, 0]), spin([0, 1, 0]), spin([0, 0, 1])), spin };
};

/**
 * 凹足 (内反凹足)。かかとが起きて内反し、第1列がもっとも強く下を向いて、土踏まずが高くなる。
 * cavus: 土踏まずの高さの変形 (0〜1)、varus: かかとの内反 (度)、wedge・ray: 踵骨と第1中足骨から抜くくさびの角度 (度)、
 * stage: open はくさびを抜いただけ、closed は閉じた状態。角度はどれも推定
 */
export function cavusFoot(side: Side, m: { cavus?: number; varus?: number; wedge?: number; ray?: number; stage?: "open" | "closed"; rayStage?: "open" | "closed" } = {}): FractureSpec[] {
  const { cavus: c = 0, varus = 0, wedge = 0, ray = 0, stage, rayStage } = m;
  const plant: Turn = { pivot: TALAR_DOME, rotate: [CAVUS.plant * c, 0, 0] };
  const heel: Turn = { pivot: [-8, -2, 4], rotate: [-CAVUS.pitch * c, 0, -varus] };
  const mid: Turn = { pivot: TALAR_HEAD, rotate: [CAVUS.mid * c, -CAVUS.adduct * c, varus * 0.55] };
  const fore: Turn = { pivot: TMT_CENTER, rotate: [CAVUS.fore * c, 0, varus * 0.45] };
  const first: Turn = { pivot: [-32, -12, 73], rotate: [CAVUS.ray * c, 0, 0] };
  const of = (...t: Turn[]): FragmentSpec => ({ planes: [], ...composeTurns([...t, plant]) });
  const talus = of({ pivot: [-12, 2, 13], rotate: [-CAVUS.talus * c, 0, 0] });
  const frame = `heel_${side}`;
  const dwyer = axisTurn(DWYER.axis, -wedge, DWYER.hinge);
  const lift = axisTurn(RAY.axis, -ray, RAY.hinge);
  /** 足の指は床に沿うように、中足骨の頭で反る */
  const toeUp = (pivot: Local, deg: number): Turn => ({ pivot, rotate: [-deg, 0, 0] });
  /** くさびを抜く骨: 動かない側・抜くくさび・動く側の順 */
  const cut = (hold: FragmentSpec, n: Local, back: Local, hinge: Local, t: Turn, closed: boolean, rest: Turn[]): FragmentSpec[] => {
    return [{ ...of(...(closed ? [t] : []), ...rest), planes: [planeAt(back, hinge)] }, { ...hold, planes: [planeAt(n, hinge)], removed: true }, hold];
  };
  return FOOT_BONES.map((b): FractureSpec => {
    const bone = `${b}_${side}`;
    const base = { bone, frame, osteotomy: true };
    if (b === "talus") return { ...base, fragments: [talus] };
    if (b === "calcaneus") return { ...base, fragments: stage ? cut(of(heel), DWYER.n, axisTurn(DWYER.axis, wedge, DWYER.hinge).spin(DWYER.n), DWYER.hinge, dwyer, stage === "closed", [heel]) : [of(heel)] };
    if (b === "metatarsal1" || b === "toe1") {
      const path = [first, fore, mid, heel];
      const toe = b === "toe1" ? [toeUp([-48, -34, 124], 26 * c - (rayStage === "closed" ? ray : 0))] : [];
      const moved = of(...toe, ...(rayStage === "closed" ? [lift] : []), ...path);
      return { ...base, fragments: b === "toe1" || !rayStage ? [moved] : cut(of(...path), RAY.n, axisTurn(RAY.axis, ray, RAY.hinge).spin(RAY.n), RAY.hinge, lift, rayStage === "closed", path) };
    }
    const toe = b.startsWith("toe") ? [toeUp([-14, -38, 126], 18 * c)] : [];
    return { ...base, fragments: [of(...toe, ...(/^(metatarsal|toe)/.test(b) ? [fore] : []), mid, heel)] };
  });
}

// ------------------------------------------------------------ 内転足

/** 中足骨の付け根 (かかとの座標系)。内転足ではここから先が内を向く */
const RAY_BASES: Local[] = [[-43, -15, 72], [-25, -9, 71], [-17, -16, 72], [-8, -20, 68], [3, -25, 60]];
/** 内転の角度と、二列の骨切りで直す角度 (度)、2 つの骨切りの蝶番 (内側楔状骨は外側の縁、立方骨は内側の縁)。推定 */
export const ADDUCTUS = { angle: 24, correction: 20, cuneiform: [-31, -8, 62] as Local, cuboid: [-20, -17, 52] as Local };
const adductusTurn = (pivot: Local): Turn => ({ pivot, rotate: [0, ADDUCTUS.correction, 0] });

/**
 * 内転足。中足骨から先が、足根中足関節で内を向く。かかとと中足部はまっすぐ。
 * stage: cut は立方骨のくさびを抜いただけ、corrected は立方骨のくさびを閉じ、内側楔状骨を内側へ開いて前足部を外へ向けた状態
 */
export function metatarsusAdductus(side: Side, stage?: "cut" | "corrected"): FractureSpec[] {
  const frame = `heel_${side}`;
  const done = stage === "corrected";
  const [medial, lateral] = [adductusTurn(ADDUCTUS.cuneiform), adductusTurn(ADDUCTUS.cuboid)];
  const half = (ADDUCTUS.correction * Math.PI) / 360;
  const cut = (hinge: Local, a: number): CutPlane => planeAt([-Math.sin(half) * (a ? 1 : 0), 0, a ? a * Math.cos(half) : 1], hinge);
  const rays = RAY_BASES.flatMap((pivot, i): FractureSpec[] => {
    const turn: Turn = { pivot, rotate: [0, -ADDUCTUS.angle, 0] };
    // 第1列は内側楔状骨の、第4・第5列は立方骨の動く側に付いていく。第2・第3列は付け根で外へ向く
    const follow = !done ? [] : i === 0 ? [medial] : i > 2 ? [lateral] : [adductusTurn(pivot)];
    return [`metatarsal${i + 1}`, `toe${i + 1}`].map((b) => ({ bone: `${b}_${side}`, frame, osteotomy: true, fragments: [{ planes: [], ...composeTurns([turn, ...follow]) }] }));
  });
  if (!stage) return rays;
  const cuneiform: FractureSpec = { bone: `cuneiform1_${side}`, frame, osteotomy: true, fragments: [{ planes: [cut(ADDUCTUS.cuneiform, 0)], ...(done && medial) }, { planes: [] }] };
  // 外側を底辺にしたくさびを抜く。動く側を閉じると、2 つの切り口が合う
  const cuboid: FractureSpec = { bone: `cuboid_${side}`, frame, osteotomy: true, fragments: [{ planes: [cut(ADDUCTUS.cuboid, 1)], ...(done && lateral) }, { planes: [cut(ADDUCTUS.cuboid, -1)] }, { planes: [], removed: true }] };
  return [...rays, cuneiform, cuboid];
}

/** 内側楔状骨の切り口の輪郭 (かかとの座標系の l と u。左の骨のメッシュから読んだ) */
const CUNEIFORM_SECTION = [[-36.5, 6.5], [-39.5, 5], [-42.5, 2], [-46.5, -4], [-49.5, -10], [-50.5, -15], [-48.5, -19], [-41.5, -22.5], [-37.5, -22.5], [-33.5, -18], [-33, -14], [-35, -6], [-34, 2]];
/** 開いた内側楔状骨にはめる骨の、2 つの切り口の輪郭 (かかとの座標系) */
export function adductusGraft(): [proximal: Local[], distal: Local[]] {
  const [h, t] = [ADDUCTUS.cuneiform, (ADDUCTUS.correction * Math.PI) / 180];
  return [CUNEIFORM_SECTION.map(([l, u]): Local => [l, u, h[2]]), CUNEIFORM_SECTION.map(([l, u]): Local => [h[0] + (l - h[0]) * Math.cos(t), u, h[2] - (l - h[0]) * Math.sin(t)])];
}

/** 骨切りを留める鋼線。第1趾間から内側楔状骨へ、踵骨から立方骨へ通す (直したあとの位置。かかとの座標系)。推定 */
export const ADDUCTUS_WIRES: Record<"cuneiform" | "cuboid", [from: Local, to: Local]> = {
  cuneiform: [[-49, -12, 124], [-39, -7, 49]],
  cuboid: [[16, -26, -14], [-7, -16, 60]],
};

// ------------------------------------------------------------ 中足部

/** 第2中足骨の基部の内側の角 (リスフラン靱帯が付く所) の裂離骨片 */
const FLECK: CutPlane[] = [{ n: [-1, 0, 0], k: 27 }, { n: [0, 0, -1], k: -76 }];
/** 第2〜5中足骨が外へ開く中心 (立方骨の外側) */
const TMT_HINGE: Local = [4, -20, 62];

/**
 * リスフラン損傷 (足根中足関節の脱臼骨折。第2〜5列が外側・背側へずれ、第1列は残る)。
 * lateral・dorsal: ずれの量 (mm)、abduction: 前足部が外側へ開く角度 (度)。0 なら整復された状態。
 */
export function lisfrancInjury(side: Side, m: { lateral?: number; dorsal?: number; abduction?: number } = {}): FractureSpec[] {
  const [lateral, dorsal, frame] = [m.lateral ?? 0, m.dorsal ?? 0, `heel_${side}`];
  const ray: FragmentSpec = { planes: [], pivot: TMT_HINGE, rotate: [0, m.abduction ?? 0, 0], shift: [lateral, dorsal, 0] };
  const fleck: FragmentSpec = { planes: FLECK, shift: [lateral * 0.25, dorsal * 0.3, 0] };
  return [2, 3, 4, 5].flatMap((i): FractureSpec[] => [
    { bone: `metatarsal${i}_${side}`, frame, fragments: i === 2 ? [fleck, ray] : [ray] },
    { bone: `toe${i}_${side}`, frame, fragments: [ray] },
  ]);
}

/** 踵舟状骨癒合の切除で落とす、踵骨の前方突起の角と舟状骨の角 (踵の座標系。範囲は推定) */
const CN_BAR: Record<"calcaneus" | "navicular", CutPlane[]> = {
  calcaneus: [{ n: [-0.63, 0.41, 0.65], k: 30.2 }, { n: [-0.72, 0, -0.69], k: -23 }],
  navicular: [{ n: [0.63, -0.41, -0.65], k: -38.2 }, { n: [0.72, 0, 0.69], k: 5 }, { n: [0, -1, 0], k: -4 }],
};

/** 踵舟状骨癒合の切除: 橋の両端の骨を少し余分に落とし、すき間を広げる。 */
export function coalitionResection(side: Side): FractureSpec[] {
  return (["calcaneus", "navicular"] as const).map((b) => ({ bone: `${b}_${side}`, frame: `heel_${side}`, osteotomy: true, fragments: [{ planes: CN_BAR[b], removed: true }, { planes: [] }] }));
}

// ------------------------------------------------------------ 前足部

/** 第 1 中足骨 (踵の座標系): 基部、近位骨切りの中心と面、母趾の MTP 関節の中心、骨頭の内側の出っ張り */
const MT1_BASE: Local = [-42, -12, 73];
const MT1_CUT: Local = [-49, -20, 92];
const MT1_OSTEOTOMY: CutPlane = { n: [-0.357, -0.448, 0.82], k: 101.9 };
const MTP1: Local = [-62.5, -36, 122];
const MT1_EMINENCE: CutPlane[] = [{ n: [-0.92, 0, -0.4], k: 16.6 }, { n: [0, 0, 1], k: 107 }];

/** 遠位骨切り (シェブロン法) の中心と、横から見て V 字 (頂点が前、開き 70°) に切る面。どちらかの面より前が骨頭の骨片。推定 */
const MT1_NECK: Local = [-56.2, -28.6, 107];
const MT1_CHEVRON: CutPlane[] = ([[0, 0.485, 0.875], [0, -0.988, 0.157]] as Local[]).map((n) => ({ n, k: n[1] * MT1_NECK[1] + n[2] * MT1_NECK[2] }));
/** ずらしたあとに骨幹の内側へ残る角を落とす面 (推定) */
const MT1_LEDGE: CutPlane = { n: [-0.99, 0, -0.141], k: 44.3 };
/**
 * スカーフ法で骨頭の側になる 2 つの部分 (横から見て Z 字)。骨幹に沿う面の足底側で近位の切り口より前と、遠位の切り口より前。
 * 位置は推定
 */
const MT1_SCARF: CutPlane[][] = [[{ n: [0, -0.898, -0.439], k: -22.5 }, { n: [0, -0.439, 0.898], k: 87 }], [{ n: [0, -0.439, 0.898], k: 114 }]];
/** スカーフ法の 2 本のスクリューの入口 (背側) と先 (近位の骨片に付けた、踵の座標系の点)。推定 */
export const SCARF_SCREWS: [Local, Local][] = [[[-51.5, -13.0, 99.4], [-46.5, -27.8, 93.2]], [[-55.5, -19.1, 108.6], [-51, -32.2, 103.3]]];
/** シェブロン法のスクリューの入口と先 (近位の骨片に付けた、踵の座標系の点)。推定 */
export const CHEVRON_SCREW: [Local, Local] = [[-51.5, -15.5, 97], [-55.5, -34, 114]];

/**
 * 外反母趾。adduction: 第 1 中足骨が基部を中心に内側へ開く角度、valgus: 母趾が外側へ傾く角度 (もとの向きから。度)。
 * correction を与えると、近位で骨切りして遠位の骨片を外側へ回す (度)。eminence: 骨頭の内側の出っ張りを切除する。
 * slide を与えると、代わりに骨頭のすぐ手前で V 字に切り、骨頭を外側へ slide mm ずらす (シェブロン法)。scarf を足すと、骨幹に沿った Z 字に切る。
 */
export function halluxValgus(side: Side, m: { adduction?: number; valgus?: number; correction?: number; eminence?: boolean; slide?: number; /** ずらしたあとに残る、骨幹の内側の角を落とす */ trim?: boolean; /** 骨幹に沿って Z 字に切る (スカーフ法) */ scarf?: boolean } = {}): FractureSpec[] {
  const { adduction = 0, valgus = 0, correction = 0, slide } = m;
  const center = slide === undefined ? MT1_CUT : MT1_NECK;
  const about = (c: Local, deg: number, p: Local): Local => {
    const [t, l, a] = [(deg * Math.PI) / 180, p[0] - c[0], p[2] - c[2]];
    return [c[0] + l * Math.cos(t) + a * Math.sin(t), p[1], c[2] + a * Math.cos(t) - l * Math.sin(t)];
  };
  const minus = (p: Local, q: Local) => p.map((v, i) => v - q[i]) as Local;
  // 骨切りの中心は中足骨と一緒に動き、遠位はそこで戻る
  const moved = about(MT1_BASE, -adduction, center);
  const t = (adduction * Math.PI) / 180;
  const cut: Local = [moved[0] + (slide ?? 0) * Math.cos(t), moved[1], moved[2] + (slide ?? 0) * Math.sin(t)];
  const distal = { pivot: center, rotate: [0, correction - adduction, 0] as Local, shift: minus(cut, center) };
  const joint = about(cut, correction - adduction, MTP1.map((v, i) => v + distal.shift[i]) as Local);
  const frame = `heel_${side}`;
  return [
    {
      bone: `metatarsal1_${side}`,
      frame,
      osteotomy: true,
      fragments: [
        ...(m.eminence ? [{ planes: MT1_EMINENCE, removed: true, ...distal }] : []),
        ...(m.scarf ? MT1_SCARF : slide !== undefined ? MT1_CHEVRON.map((q) => [q]) : correction ? [[MT1_OSTEOTOMY]] : []).map((planes) => ({ planes, ...distal })),
        ...(m.trim ? [{ planes: [MT1_LEDGE], removed: true, pivot: MT1_BASE, rotate: [0, -adduction, 0] as Local }] : []),
        { planes: [], pivot: MT1_BASE, rotate: [0, -adduction, 0] },
      ],
    },
    { bone: `toe1_${side}`, frame, osteotomy: true, fragments: [{ planes: [], pivot: MTP1, rotate: [0, valgus, 0], shift: minus(joint, MTP1) }] },
  ];
}

/** 母趾の基節骨の楔状骨切り (エーキン法。座標系 heel)。基部寄りの面の向き・外側に残す支点・閉じる角度 (度)。推定 */
const AKIN = { axis: normalize([-0.112, -0.139, 0.984]), hinge: [-58.3, -37.5, 134.4] as Local, angle: 9 };
/** エーキン骨切りを留めるスクリュー [基部の内側の入口, 遠位の先] (踵の座標系)。推定 */
export const AKIN_SCREW: [Local, Local] = [[-71.8, -36.6, 127.6], [-62.8, -38.4, 140.4]];
/** 中足骨の遠位骨切りを終えた外反母趾に加えるエーキン骨切り。uncut: 趾の傾きが残った状態、cut: くさび形に骨を取る、closed: 閉じる */
export function akinOsteotomy(side: Side, stage: "uncut" | "cut" | "closed"): FractureSpec[] {
  const lean = 3;
  const posed = halluxValgus(side, { adduction: 8, valgus: lean, slide: 5.5, eminence: true, trim: true });
  if (stage === "uncut") return posed;
  const { axis, hinge, angle } = AKIN;
  const wide = Math.tan((angle * Math.PI) / 180);
  const far = normalize([axis[0] + 0.99 * wide, axis[1], axis[2] + 0.113 * wide]);
  const [near, distal]: CutPlane[] = [{ n: axis, k: dot(axis, hinge) }, { n: far, k: dot(far, hinge) }];
  return posed.map((s) => {
    if (s.bone !== `toe1_${side}`) return s;
    const toe = s.fragments[0];
    const [t, l, a] = [(lean * Math.PI) / 180, hinge[0] - toe.pivot![0], hinge[2] - toe.pivot![2]];
    const at: Local = [toe.pivot![0] + l * Math.cos(t) + a * Math.sin(t), hinge[1], toe.pivot![2] + a * Math.cos(t) - l * Math.sin(t)];
    const shift = at.map((v, i) => v + toe.shift![i] - hinge[i]) as Local;
    return { ...s, fragments: [{ planes: [distal], pivot: hinge, rotate: [0, lean - (stage === "closed" ? angle : 0), 0], shift }, { ...toe, planes: [near], removed: true }, toe] };
  });
}

/** 第1足根中足関節の固定 (ラピダス法)。関節面から削る厚さ (mm) と、関節の軸 (近位から遠位)。推定 */
const TMT1_AXIS: Local = [-0.32, -0.37, 0.872];
const TMT1_TRIM = 2.3;
/** 2 本のスクリューの入口と先 (踵の座標系)。1 本目は中足骨の背側から楔状骨へ、2 本目は楔状骨の背側から中足骨へ。推定 */
export const LAPIDUS_SCREWS: [Local, Local][] = [[[-47, -5, 91], [-37, -13.5, 58]], [[-39.5, 2, 57], [-46.5, -20, 88]]];

/**
 * ラピダス法。cut: 関節面を薄く削り取る段階、closed: 中足骨を基部で外側へ戻し、母趾をまっすぐにして近づけた状態。
 * 骨頭の内側の出っ張りも切除する
 */
export function lapidus(side: Side, stage: "cut" | "closed"): FractureSpec[] {
  const at = MT1_BASE[0] * TMT1_AXIS[0] + MT1_BASE[1] * TMT1_AXIS[1] + MT1_BASE[2] * TMT1_AXIS[2];
  const back = TMT1_AXIS.map((v) => -v) as Local;
  const closed = stage === "closed";
  const posed = halluxValgus(side, closed ? { adduction: -2, valgus: -4, eminence: true } : { adduction: 8, valgus: 9 });
  const near = closed ? (TMT1_AXIS.map((v) => -v * (2 * TMT1_TRIM - 0.2)) as Local) : ([0, 0, 0] as Local);
  const [bone, toe] = posed.map((f) => ({ ...f, fragments: f.fragments.map((x) => ({ ...x, shift: (x.shift ?? [0, 0, 0]).map((v, i) => v + near[i]) as Local })) }));
  const rest = bone.fragments.at(-1)!;
  return [
    { ...bone, fragments: [{ ...rest, planes: [{ n: back, k: -(at + TMT1_TRIM) }], removed: true }, ...bone.fragments] },
    toe,
    { bone: `cuneiform1_${side}`, frame: `heel_${side}`, osteotomy: true, fragments: [{ planes: [{ n: TMT1_AXIS, k: at - TMT1_TRIM }], removed: true }, { planes: [] }] },
  ];
}

/** 第 5 中足骨 (踵の座標系): 基部の中心、頸部の骨切りの中心、小趾の MTP 関節の中心 (推定) */
const MT5_BASE: Local = [2, -28, 58];
const MT5_CUT: Local = [0.5, -38.5, 105];
const MTP5: Local = [1, -42, 123];
/** 横から見て「く」の字に切る面 (頂点が前)。両方の面より前が遠位の骨片 */
const MT5_CHEVRON: CutPlane[] = [1, -1].map((s) => ({ n: [0, 0.64 * s, 0.77], k: 0.64 * s * MT5_CUT[1] + 0.77 * MT5_CUT[2] }));

/**
 * 内反小趾。abduction: 第 5 中足骨が基部を中心に外側へ開く角度、varus: 小趾が内側へ傾く角度 (もとの向きから。度)。
 * slide を与えると、頸部で切って骨頭を内側へ slide mm ずらす。tilt: そのとき骨頭の向きを戻す角度
 */
export function bunionette(side: Side, m: { abduction?: number; varus?: number; slide?: number; tilt?: number } = {}): FractureSpec[] {
  const { abduction = 0, varus = 0, slide, tilt = 0 } = m;
  const about = (c: Local, deg: number, p: Local): Local => {
    const [t, l, a] = [(deg * Math.PI) / 180, p[0] - c[0], p[2] - c[2]];
    return [c[0] + l * Math.cos(t) + a * Math.sin(t), p[1], c[2] + a * Math.cos(t) - l * Math.sin(t)];
  };
  const minus = (p: Local, q: Local) => p.map((v, i) => v - q[i]) as Local;
  const at = about(MT5_BASE, abduction, MT5_CUT);
  const t = (abduction * Math.PI) / 180;
  const cut: Local = [at[0] - (slide ?? 0) * Math.cos(t), at[1], at[2] + (slide ?? 0) * Math.sin(t)];
  const distal = { pivot: MT5_CUT, rotate: [0, abduction - tilt, 0] as Local, shift: minus(cut, MT5_CUT) };
  const joint = about(cut, abduction - tilt, minus(MTP5, MT5_CUT).map((v, i) => v + cut[i]) as Local);
  const frame = `heel_${side}`;
  return [
    {
      bone: `metatarsal5_${side}`,
      frame,
      osteotomy: true,
      fragments: [...(slide === undefined ? [] : MT5_CHEVRON.map((q) => ({ planes: [q], ...distal }))), { planes: [], pivot: MT5_BASE, rotate: [0, abduction, 0] as Local }],
    },
    { bone: `toe5_${side}`, frame, osteotomy: true, fragments: [{ planes: [], pivot: MTP5, rotate: [0, -varus, 0], shift: minus(joint, MTP5) }] },
  ];
}

/** 強剛母趾 (座標系 "mtp1")。母趾が反る中心と、骨頭の背側 (約 1/4)・基節骨の背側の縁を切る面。pipeline/hallux_rigidus.py と同じ値 */
const MTP1_CENTER: Local = [0.5, 0, -1];
const CHEILECTOMY: CutPlane[] = [{ n: [0, 0.982, 0.19], k: 5.5 }, { n: [0, 0, 1], k: -16 }];
const PHALANX_SPUR: CutPlane[] = [{ n: [0, 0.986, -0.164], k: 7 }, { n: [0, 0, -1], k: -18 }];

/** 母趾 MTP 関節固定術で固定する位置。pipeline/hallux_rigidus.py の FUSED と同じ値。骨棘は切ってあるので膨らみは 0 (残すと、プレートの点も一緒に持ち上がる) */
export const MTP1_FUSED = { spur: 0, dorsiflexion: 6, valgus: -5, close: 2.5, trimmed: true };

/**
 * 強剛母趾。spur: 背側の骨棘 (0〜1)、dorsiflexion: 母趾を反らせる角度と valgus: 外側へ傾ける角度 (もとの向きから。度)、
 * close: 関節の隙間が狭くなる量 (mm。負で広がる)、trimmed: 骨頭の背側と骨棘を切り取る (関節唇切除術)。
 */
export function halluxRigidus(side: Side, m: { spur?: number; dorsiflexion?: number; valgus?: number; close?: number; trimmed?: boolean } = {}): FractureSpec[] {
  const { spur = 0, dorsiflexion = 0, valgus = 0, close = 0, trimmed = false } = m;
  const toe = { pivot: MTP1_CENTER, rotate: [-dorsiflexion, valgus, 0] as Local, shift: [0, 0, -close] as Local };
  const frame = `mtp1_${side}`;
  return [
    {
      bone: `metatarsal1_${side}`,
      frame,
      osteotomy: true,
      bump: { center: [0.5, 1, 0], dir: [0.1, 0.98, 0.1], half: 64, radius: 8.5, rise: 3.8, amount: spur, fine: true },
      fragments: [...(trimmed ? [{ planes: CHEILECTOMY, removed: true }] : []), { planes: [] }],
    },
    {
      bone: `toe1_${side}`,
      frame,
      osteotomy: true,
      bump: { center: [1, 2, 11.5], dir: [0, 0.93, -0.36], half: 58, radius: 9, rise: 1.8, amount: spur, fine: true },
      fragments: [...(trimmed ? [{ ...toe, planes: PHALANX_SPUR, removed: true }] : []), { planes: [], ...toe }],
    },
  ];
}

export type CoughlinGrade = 0 | 1 | 2 | 3 | 4;
/** 強剛母趾の Coughlin–Shurnas 分類の、反る角度 (分類の範囲の中の値。度)、骨棘の大きさ (0〜1) とすき間の狭まり (mm。どちらも推定) */
export const COUGHLIN: Record<CoughlinGrade, { spur: number; dorsiflexion: number; close: number }> = {
  0: { spur: 0, dorsiflexion: 50, close: -1.5 },
  1: { spur: 0.4, dorsiflexion: 35, close: -1 },
  2: { spur: 0.75, dorsiflexion: 20, close: 0 },
  3: { spur: 1, dorsiflexion: 8, close: 1.5 },
  4: { spur: 1, dorsiflexion: 8, close: 1.5 },
};

/** 第2趾の PIP 関節と DIP 関節の中心、固定術で切る範囲 (座標系 toe2Axis。pipeline/hammertoe.py の CUTS と同じ) */
export const TOE2_PIP: Local = [2, 0.6, 32];
export const TOE2_DIP: Local = [2.4, 0, 47.5];
const TOE2_CUTS = [31, 37] as const;

/**
 * 第2趾のハンマー趾。mtp: 付け根が反る角度、pip: PIP 関節が曲がる角度、dip: DIP 関節が反る角度 (度)。
 * cut: PIP 関節の両側を切り取った状態、fused: 切った面どうしを合わせた状態 (角度は 0 にする)。
 */
export function hammertoe(side: Side, m: { mtp?: number; pip?: number; dip?: number; cut?: boolean; fused?: boolean } = {}): FractureSpec {
  const { mtp = 0, pip = 0, dip = 0, cut = false, fused = false } = m;
  const root: Turn = { rotate: [-mtp, 0, 0] };
  const back: Turn = { shift: [0, 0, fused ? TOE2_CUTS[0] - TOE2_CUTS[1] : 0] };
  const middle: Turn[] = [{ pivot: TOE2_PIP, rotate: [pip, 0, 0] }, root, back];
  const [proximal, mid, distal] = [composeTurns([root]), composeTurns(middle), composeTurns([{ pivot: TOE2_DIP, rotate: [-dip, 0, 0] }, ...middle])];
  const beyond = (a: number): CutPlane => ({ n: [0, 0, 1], k: a });
  return {
    bone: `toe2_${side}`,
    frame: `toe2Axis_${side}`,
    osteotomy: true,
    fragments: [
      { planes: [beyond(TOE2_DIP[2] + 3)], whole: true, ...distal },
      ...(cut || fused
        ? [{ planes: [beyond(TOE2_CUTS[1])], ...mid }, { planes: [beyond(TOE2_CUTS[0])], ...proximal, removed: true }]
        : [{ planes: [beyond(TOE2_PIP[2] + 3)], whole: true, ...mid }]),
      { planes: [], ...proximal },
    ],
  };
}

// ------------------------------------------------------------ リウマチの前足部

/**
 * 第2〜5列 (踵の座標系。骨の頂点から求めた中心)。shaft: 中足骨の骨幹、head: 中足骨頭、cut: 骨頭を切る位置 (a)、
 * base: 基節骨の付け根、pip・dip: 関節の中心、tip: 趾の先
 */
interface LesserRay { shaft: Local; head: Local; cut: number; base: Local; pip: Local; dip: Local; tip: Local }
const LESSER_RAYS: Record<Side, LesserRay[]> = {
  R: [
    { shaft: [-27.6, -17.8, 104], head: [-33.7, -36.8, 131], cut: 122, base: [-34.8, -38.1, 138], pip: [-36.3, -41, 161], dip: [-37.4, -43.6, 175.4], tip: [-38.2, -45.3, 187] },
    { shaft: [-15.1, -22.2, 104], head: [-19.6, -37.1, 131], cut: 122, base: [-19.5, -39.9, 137.5], pip: [-20.6, -42.6, 160.7], dip: [-21.9, -44.5, 175.1], tip: [-22.6, -46, 185.5] },
    { shaft: [-3.9, -28.5, 101], head: [-6.4, -39.3, 126], cut: 118, base: [-6, -40.8, 133.7], pip: [-4.7, -44.2, 153.7], dip: [-5, -44.8, 165.5], tip: [-5.7, -47, 175.8] },
    { shaft: [6.8, -36.2, 95], head: [8.6, -41.8, 118.5], cut: 111, base: [9.4, -44, 125], pip: [9.9, -45.6, 146], dip: [10, -46, 151.5], tip: [9, -47.2, 161] },
  ],
  L: [
    { shaft: [-34.6, -17.3, 103], head: [-42.4, -36.3, 130], cut: 121, base: [-43.9, -37.5, 136.4], pip: [-47.3, -40.3, 159.5], dip: [-49.5, -42.8, 173.5], tip: [-51, -44.3, 185.5] },
    { shaft: [-22.0, -21.9, 104], head: [-28.2, -36.6, 131], cut: 122, base: [-28.9, -39.2, 137], pip: [-31.7, -41.8, 160.1], dip: [-33.9, -43.7, 174.5], tip: [-35.1, -45.2, 184.7] },
    { shaft: [-10.7, -28.5, 102], head: [-14.4, -39.4, 126], cut: 118, base: [-15.1, -40.3, 133.8], pip: [-15.3, -43.4, 154.3], dip: [-16.3, -44, 165.9], tip: [-17.4, -45.9, 176.2] },
    { shaft: [0.4, -35.9, 97], head: [0.9, -41.4, 120], cut: 112, base: [1, -43.5, 126.6], pip: [-0.2, -45, 147.6], dip: [-0.5, -45.7, 153.2], tip: [-2.1, -46.7, 162.8] },
  ],
};
/** 中足骨の切り口の中心 */
function lesserStump(r: LesserRay): Local {
  const t = (r.cut - r.shaft[2]) / (r.head[2] - r.shaft[2]);
  return r.shaft.map((v, k) => v + (r.head[k] - v) * t) as Local;
}
/** 骨頭を切ったあと、基節骨の付け根を切り口の中心にそろえ、3 mm の隙間を残して寄せる (推定)。base は付け根の端から 4.7 mm 先 */
const lesserSeat = (r: LesserRay): Local => {
  const s = lesserStump(r);
  return [s[0] - r.base[0], s[1] - r.base[1], s[2] + 3 + 4.7 - r.base[2]];
};

/**
 * リウマチの前足部の第2〜5趾。stage "dislocated": 基節骨が中足骨頭の背側へ外れ、趾が鉤爪のように曲がる。
 * "resected": 中足骨頭を切り取り、趾をまっすぐに戻して切り口に寄せる。角度と量は推定
 */
export function rheumatoidLesserToes(side: Side, stage: "dislocated" | "resected"): FractureSpec[] {
  const frame = `heel_${side}`;
  return LESSER_RAYS[side].flatMap((r, i): FractureSpec[] => {
    const root: Turn = stage === "dislocated"
      ? { pivot: r.base, rotate: [-36, [16, 14, 10, 0][i], 0], shift: [0, 12.5, -13] }
      : { shift: lesserSeat(r) };
    const [pip, dip] = stage === "dislocated" ? [58, 20] : [0, 0];
    const middle: Turn[] = [{ pivot: r.pip, rotate: [pip, 0, 0] }, root];
    const beyond = (a: number): CutPlane => ({ n: [0, 0, 1], k: a });
    return [
      {
        bone: `toe${i + 2}_${side}`,
        frame,
        osteotomy: true,
        fragments: [
          { planes: [beyond(r.dip[2] + 3)], whole: true, ...composeTurns([{ pivot: r.dip, rotate: [dip, 0, 0] }, ...middle]) },
          { planes: [beyond(r.pip[2] + 3)], whole: true, ...composeTurns(middle) },
          { planes: [], ...composeTurns([root]) },
        ],
      },
      ...(stage === "resected" ? [{ bone: `metatarsal${i + 2}_${side}`, frame, osteotomy: true, fragments: [{ planes: [beyond(r.cut)], removed: true }, { planes: [] }] }] : []),
    ];
  });
}

/** 骨頭を切った第2〜5列を貫く鋼線の通り道 (踵の座標系。趾の先 → 中足骨の骨幹)。趾と中足骨の向きが違うぶん、鋼線はたわむ */
export function lesserRayWires(side: Side): Local[][] {
  return LESSER_RAYS[side].map((r) => {
    const by = lesserSeat(r);
    const seat = (p: Local, beyond = 0): Local => [p[0] + by[0], p[1] + by[1], p[2] + by[2] + beyond];
    return [seat(r.tip, 6), seat(r.dip), seat(r.pip), seat(r.base), r.shaft];
  });
}

// ------------------------------------------------------------ 舟状骨

/** 腰部の骨折面 (長軸に垂直)。表側が遠位の骨片 */
const SCAPHOID_WAIST: CutPlane = { n: [0.889, -0.274, 0.367], k: 12 };

/** 有頭骨の頸部の骨折。turn: 近位の骨片 (頭) が回る角度 (度)。180 で、関節面が遠位の骨折面を向く。骨折線の高さは推定 */
export function capitateNeckFracture(side: Side, turn = 0): FractureSpec {
  return { bone: `capitate_${side}`, fragments: [{ planes: [{ n: [0, 1, 0], k: -61 }], pivot: [-12, -57, 8], rotate: [turn, 0, 0] }, { planes: [] }] };
}
/** 有頭骨の背側遠位から頭へ入れるヘッドレススクリュー [入口, 先] (有頭骨の局所座標。骨の中に収まることをメッシュで確かめた推定) */
export const CAPITATE_SCREW: [Local, Local] = [[-12.5, -69.5, 0.5], [-12, -55.5, 8.5]];

/** 舟状骨腰部骨折。flexion: 遠位の骨片が掌側へ倒れる角度 (度。背側が開く humpback 変形)、gap: 骨折部の開き (mm)。 */
export function scaphoidWaistFracture(side: Side, m: { flexion?: number; gap?: number } = {}): FractureSpec {
  const { flexion = 0, gap = 0 } = m;
  // 長軸と掌背方向に垂直な軸のまわりに回す (このモデルの長軸はほぼ外側を向くので、u 軸が主になる)
  return {
    bone: `scaphoid_${side}`,
    fragments: [{ planes: [SCAPHOID_WAIST], pivot: [-4, -56, 12], rotate: [-flexion * 0.29, -flexion * 0.95, 0], shift: SCAPHOID_WAIST.n.map((v) => v * gap) as Local }, { planes: [] }],
  };
}

/** 偽関節で骨が吸収された所のくさび: 腰部の背側を頂点に、掌側が開く。apex: 頂点、axis: 頂点を通る回転の軸、angle: 開く角度 (度)。推定 */
const NONUNION = { apex: [-3.6, -52.3, 2.3] as Local, axis: [-0.29, -0.95, 0] as Local, angle: 24 };
const NONUNION_CUTS: [CutPlane, CutPlane] = (() => {
  const n = normalize(SCAPHOID_WAIST.n);
  const volar = normalize([-0.349, 0.106, 0.924]);
  const half = (NONUNION.angle * Math.PI) / 360;
  const plane = (k: 1 | -1): CutPlane => {
    const m = normalize(sub(scale(n, k * Math.cos(half)), scale(volar, Math.sin(half))));
    return { n: m, k: dot(m, NONUNION.apex) + 0.4 };
  };
  return [plane(1), plane(-1)];
})();

/**
 * 舟状骨腰部の偽関節。掌側の骨が吸収され、遠位の骨片が掌側へ倒れてそのすき間を埋める (humpback 変形)。近位の骨片は月状骨といっしょに背側を向く。
 * collapse: つぶれの度合い (0 なら整復)、wedge: くさびの部分 (void: 空、graft: 移植骨)
 */
export function scaphoidNonunion(side: Side, m: { collapse?: number; wedge?: "void" | "graft" } = {}): FractureSpec[] {
  const { collapse = 0, wedge = "void" } = m;
  const extend: Turn = { pivot: [-20, -53, 8], rotate: [14 * collapse, 0, 0], shift: [-0.45 * collapse, 0, 0.75 * collapse] };
  const flex: Turn = { pivot: NONUNION.apex, rotate: NONUNION.axis.map((v) => v * (NONUNION.angle - 3) * collapse) as Local, shift: [1.1 * collapse, 0, 1.1 * collapse] };
  const proximal = composeTurns([extend]);
  return [
    {
      bone: `scaphoid_${side}`,
      fragments: [
        { planes: [NONUNION_CUTS[0]], ...composeTurns([flex, extend]) },
        { planes: [NONUNION_CUTS[1]], ...proximal },
        { planes: [], ...proximal, ...(wedge === "graft" ? { material: "graft" } : { removed: true }) },
      ],
    },
    { bone: `lunate_${side}`, fragments: [{ planes: [], ...proximal }] },
  ];
}

/**
 * 舟状月状骨解離。舟状骨は近位極を支点に掌側へ倒れ (flexion)、月状骨は遠位の面が背側を向く (extension。どちらも度)。gap: 舟状骨が橈側へ離れる量 (mm)。
 * 舟状骨は、橈骨と有頭骨に当たりにくいように少し背側へも動かす (推定)。
 */
export function scapholunateDissociation(side: Side, m: { flexion?: number; extension?: number; gap?: number } = {}): FractureSpec[] {
  const { flexion = 0, extension = 0, gap = 0 } = m;
  return [
    { bone: `scaphoid_${side}`, fragments: [{ planes: [], pivot: [-14, -50, 6], rotate: [-flexion, 0, 0], shift: [gap, 0, -gap * 0.4] }] },
    { bone: `lunate_${side}`, fragments: [{ planes: [], pivot: [-20, -53, 8], rotate: [extension, 0, 0], shift: [-extension / 30, 0, extension / 18] }] },
  ];
}

/**
 * 月状三角骨解離。月状骨は舟状骨に引かれて掌側へ倒れ (flexion。VISI 変形。度)、舟状骨も少し倒れる。三角骨は近位・尺側へずれる (step: mm)。
 */
export function lunotriquetralDissociation(side: Side, m: { flexion?: number; step?: number } = {}): FractureSpec[] {
  const { flexion = 0, step = 0 } = m;
  return [
    { bone: `scaphoid_${side}`, fragments: [{ planes: [], pivot: [-14, -50, 6], rotate: [-flexion * 0.35, 0, 0] }] },
    { bone: `lunate_${side}`, fragments: [{ planes: [], pivot: [-20, -53, 8], rotate: [-flexion, 0, 0], shift: [flexion / 60, 0, -flexion / 25] }] },
    { bone: `triquetrum_${side}`, fragments: [{ planes: [], shift: [-step * 0.8, step * 0.6, 0] }] },
  ];
}

/**
 * 月状骨周囲脱臼 (背側)。月状骨は橈骨の下に残って少し掌側へ傾き (tilt: 度)、ほかの手根骨と手がまとまって背側へ外れる (back)。
 * up: 近位へ上がる量 (mm)。
 */
export function perilunateDislocation(side: Side, m: { back?: number; up?: number; tilt?: number } = {}): FractureSpec[] {
  const { back = 0, up = 0, tilt = 0 } = m;
  return HAND_BONES.map((b) => ({
    bone: `${b}_${side}`,
    fragments: [b === "lunate" ? { planes: [], pivot: [-20, -48, 6], rotate: [-tilt, 0, 0] } : { planes: [], shift: [0, up, -back] }],
  }));
}

/**
 * 尺骨が短い手首 (ulnar minus variant)。尺骨の遠位を近位へ寄せる (mm)。つなぎ目は前腕の中ほどに置く。
 * 既定の 2.35 mm で、左の尺骨の長さの差はこのモデルの +0.35 mm から −2 mm になる
 */
export const shortUlna = (side: Side, amount = 2.35): FractureSpec => ({ bone: `ulna_${side}`, fragments: [{ planes: [{ n: [0, 1, 0], k: 120 }] }, { planes: [], shift: [0, amount, 0] }] });

/** 橈骨短縮骨切りの高さ (プレートの中央の、スクリューのない穴)。手関節から約 7 cm */
const SHORTENING_LEVEL = 24.1;

/**
 * キーンベック病 (Lichtman IIIA 期) と橈骨短縮骨切り。月状骨は壊死の色で描き、近位の面が落ち込んで掌側と背側に割れる (形と量は推定)。
 * collapse: 近位の面が落ち込む量 (mm)、cut: 橈骨から取り除く骨の厚さ (mm)、closed: 骨切り部を閉じて手が近位へ動いた状態
 */
export function kienbockWrist(side: Side, m: { collapse?: number; cut?: number; closed?: boolean } = {}): FractureSpec[] {
  const { collapse = 1.8, cut = 0, closed } = m;
  const up = closed ? cut : 0;
  const hand: FragmentSpec = { planes: [], shift: [0, up, 0] };
  const material = "necrotic" as const;
  const dome: CutPlane = { n: [0, 1, 0], k: -51 };
  // つぶれた分は、近位の骨片を遠位の骨片に食い込ませて表す
  const lunate: FragmentSpec[] = [
    { planes: [dome, { n: [0.15, 0, 0.99], k: 6 }], material, shift: [0, up - collapse, 0.7] },
    { planes: [dome], material, shift: [0, up - collapse * 0.7, -0.3] },
    { ...hand, material },
  ];
  return [
    shortUlna(side),
    ...(cut ? [{ bone: `radius_${side}`, osteotomy: true, fragments: [{ planes: [{ n: [0, 1, 0], k: SHORTENING_LEVEL + cut / 2 }] }, { planes: [{ n: [0, 1, 0], k: SHORTENING_LEVEL - cut / 2 }], removed: true }, hand] } as FractureSpec] : []),
    ...HAND_BONES.map((b): FractureSpec => ({ bone: `${b}_${side}`, fragments: b === "lunate" ? lunate : [hand] })),
  ];
}

/** MRI だけで分かる変化 (Lichtman I 期) を示す色 */
const MRI_TINT = "#8fb7d9";
/**
 * キーンベック病の Lichtman 分類。1: MRI だけの変化 (色で示す)、2: 硬化、3: IIIA 圧潰、4: IIIB 舟状骨が倒れて手根骨の高さが減る、5: IV 期 (関節症は `wornJoint` で描く)。
 */
export function lichtmanWrist(side: Side, stage: 1 | 2 | 3 | 4 | 5): FractureSpec[] {
  const base = kienbockWrist(side, { collapse: stage < 3 ? 0 : stage === 3 ? 1.8 : 3.4 });
  if (stage === 3) return base;
  if (stage < 3) return base.map((f) => (f.bone === `lunate_${side}` ? { bone: f.bone, osteotomy: true, fragments: [{ planes: [], ...(stage === 1 ? { tint: MRI_TINT } : { material: "necrotic" as const }) }] } : f));
  // 有頭骨から先が近位へ寄り、舟状骨が掌側へ倒れる
  const DROP = 2.6;
  return base.map((f) => {
    const bone = f.bone.slice(0, -2);
    if (bone === "scaphoid") return { ...f, fragments: [{ planes: [], pivot: [-14, -50, 6], rotate: [-24, 0, 0], shift: [0.6, 0.6, 0] }] };
    if (bone === "lunate" || bone === "triquetrum" || !HAND_BONES.includes(bone)) return f;
    return { ...f, fragments: [{ planes: [], shift: [0, DROP, 0] }] };
  });
}

/** 尺骨短縮骨切りの高さ (pipeline/ulnar_impaction.py の LEVEL と同じ) */
const USO_LEVEL = 20;
/** 尺骨を遠位へ出す量。もとの +0.35 mm に足して +3 mm になる */
const ULNA_PLUS = 2.65;

/** 尺骨が長い手首 (ulnar plus variant) と尺骨短縮骨切り。cut: 抜く骨の厚さ (mm)、closed: 骨切り部を閉じた状態。長くした分は、尺骨全体を遠位へ寄せて表す */
export function longUlna(side: Side, m: { cut?: number; closed?: boolean } = {}): FractureSpec {
  const { cut = 0, closed } = m;
  const shift: Local = [0, -ULNA_PLUS, 0];
  if (!cut) return { bone: `ulna_${side}`, fragments: [{ planes: [], shift }] };
  return {
    bone: `ulna_${side}`,
    osteotomy: true,
    fragments: [
      { planes: [{ n: [0, 1, 0], k: USO_LEVEL + cut / 2 }], shift },
      { planes: [{ n: [0, 1, 0], k: USO_LEVEL - cut / 2 }], shift, removed: true },
      { planes: [], shift: [0, (closed ? cut : 0) - ULNA_PLUS, 0] },
    ],
  };
}

const PROXIMAL_ROW = ["scaphoid", "lunate", "triquetrum"];

/**
 * SNAC wrist。舟状骨の遠位の骨片は掌側へ倒れ、近位の骨片と月状骨はまとまって背側を向き (DISI)、有頭骨とその先の手が近位・背側へ沈む (推定)。
 * excised: 舟状骨を取り除いた状態。amount: 崩れの程度 0〜1
 */
export function snacWrist(side: Side, m: { amount?: number; excised?: boolean } = {}): FractureSpec[] {
  const { amount: t = 1, excised: removed } = m;
  const [distal] = scaphoidWaistFracture(side, { flexion: 35 * t, gap: 1.2 * t }).fragments;
  const lunate: FragmentSpec = { planes: [], pivot: [-20, -53, 8], rotate: [18 * t, 0, 0], shift: [-0.6 * t, 0, t] };
  return [
    { bone: `scaphoid_${side}`, fragments: [{ ...distal, removed }, { ...lunate, removed }] },
    ...HAND_BONES.filter((b) => b !== "scaphoid").map((b): FractureSpec => ({ bone: `${b}_${side}`, fragments: [b === "lunate" ? lunate : { planes: [], shift: [0, 1.2 * t, -1.5 * t] }] })),
  ];
}

/** 近位手根列切除術。近位の 3 つの手根骨を取り除き、有頭骨の頭が橈骨の月状骨窩に載るところまで手が近位へ動く (位置は推定)。seated: 0〜1 */
export function proximalRowCarpectomy(side: Side, seated = 1): FractureSpec[] {
  const hand: FragmentSpec = { planes: [], shift: [0, 8 * seated, 3 * seated] };
  return HAND_BONES.map((b) => ({ bone: `${b}_${side}`, fragments: [PROXIMAL_ROW.includes(b) ? { planes: [], removed: true } : hand] }));
}

/** 人工手関節で橈骨と手根骨を切る高さ (前腕の座標系の u。推定) */
export const TWA_RADIUS = -42;
export const TWA_CARPUS = -60;

/** 人工手関節の骨切り。橈骨の関節面と、近位手根列、有頭骨と有鈎骨の頭を取り除く */
export function totalWristCuts(side: Side): FractureSpec[] {
  const cut = (planes: CutPlane[]): FragmentSpec[] => [{ planes, removed: true }, { planes: [] }];
  return [
    { bone: `radius_${side}`, osteotomy: true, fragments: cut([{ n: [0, -1, 0], k: -TWA_RADIUS }]) },
    ...PROXIMAL_ROW.map((b): FractureSpec => ({ bone: `${b}_${side}`, fragments: [{ planes: [], removed: true }] })),
    ...["capitate", "hamate", "trapezium"].map((b): FractureSpec => ({ bone: `${b}_${side}`, osteotomy: true, fragments: cut([{ n: [0, 1, 0], k: TWA_CARPUS }]) })),
  ];
}

/** 遠位橈尺関節の不安定: 尺骨の遠位が背側へ浮く (back: mm)。肘の近くを支点に尺骨を傾ける */
export function ulnarHeadSubluxation(side: Side, back: number): FractureSpec[] {
  const lever = 240; // 支点から尺骨頭まで (mm)
  return [{ bone: `ulna_${side}`, fragments: [{ planes: [], pivot: [-20, 195, 0], rotate: [(Math.asin(back / lever) * 180) / Math.PI, 0, 0] }] }];
}

/** 遠位橈尺関節の手術で尺骨を切る高さ (前腕の局所座標。尺骨頭を約 15 mm 残し、その近位を 10 mm 抜く。推定) */
export const DRUJ_CUTS = { head: -28, shaft: -18 };
/** 尺骨頭と橈骨を留める 2 本のスクリュー (入口, 先。尺骨頭を寄せる前の座標。位置と長さは推定) */
export const DRUJ_SCREWS: Record<1 | 2, [Local, Local]> = { 1: [[-32.3, -39.5, 4.5], [4, -40.5, 6]], 2: [[-32.3, -32.5, 4.5], [1, -34, 4]] };

/**
 * 遠位橈尺関節症と、その手術。wear: 隙間の狭まりと骨棘の程度 (0〜1)。
 * cut: "fusion" はソーヴェ・カパンジー法 (尺骨頭を残して橈骨へ寄せ、近位を 10 mm 抜く)、"resection" はダラー法 (尺骨頭を取り除く)。closed: 尺骨頭を橈骨へ寄せた状態
 */
export function drujArthritis(side: Side, m: { wear?: number; cut?: "fusion" | "resection"; closed?: boolean } = {}): FractureSpec[] {
  const w = m.wear ?? 0;
  const distal = (u: number): CutPlane[] => [{ n: [0, -1, 0], k: -u }];
  const radius: FractureSpec = { bone: `radius_${side}`, bump: { center: [-13.5, -40, -0.5], dir: [-0.5, 0.2, -0.85], half: 60, radius: 6.5, rise: 3, swell: true, fine: true, amount: m.closed ? 0 : w }, fragments: [{ planes: [] }] };
  const spur = { center: [-20.5, -32, 4] as Local, dir: [0.75, 0.45, -0.48] as Local, half: 60, radius: 6, rise: 3, swell: true, fine: true, amount: m.closed ? 0 : w };
  if (!m.cut) return [radius, { bone: `ulna_${side}`, bump: spur, fragments: [{ planes: [], pivot: [-20, 195, 0], rotate: [0, 0, 0.42 * w] }] }];
  const removed = m.cut === "resection";
  return [
    radius,
    {
      bone: `ulna_${side}`,
      osteotomy: true,
      bump: spur,
      fragments: [{ planes: distal(DRUJ_CUTS.head), removed, shift: [m.closed ? 2.8 : 1.6 * w, 0, 0] }, ...(removed ? [] : [{ planes: distal(DRUJ_CUTS.shaft), removed: true }]), { planes: [] }],
    },
  ];
}

// ------------------------------------------------------------ 片方の骨の骨折と、もう片方の脱臼

const ULNA_PROXIMAL: CutPlane = { n: [0, 0.94, -0.34], k: 0 };
const RADIUS_DISTAL: CutPlane = { n: [0.2, 0.94, 0.28], k: 0 };
const through = (p: CutPlane, c: Vec3): CutPlane => ({ n: p.n, k: dot(p.n, c) });
/** 骨折の中心 (前腕の局所座標。pipeline/forearm_dislocation.py の LEVEL の高さ) */
const ULNA_CENTER: Vec3 = [-17, 112, -10];
const RADIUS_CENTER: Vec3 = [0, 24, -2];

/**
 * モンテジア骨折 (Bado I 型)。尺骨の近位が前に凸に折れ、橈骨頭が前へ外れる。遠位の骨片は橈骨・手と一緒に動く。
 * amount: 0 で整復位、1 で受傷後。動く量は推定。
 */
export function monteggiaFracture(side: Side, amount = 1): FractureSpec[] {
  const t = amount;
  const distal: FragmentSpec = { planes: [], pivot: ULNA_CENTER, rotate: [14 * t, 0, 0], shift: [2 * t, 7 * t, 9 * t] };
  return [
    { bone: `ulna_${side}`, fragments: [{ planes: [through(ULNA_PROXIMAL, ULNA_CENTER)] }, distal] },
    ...["radius", ...HAND_BONES].map((b): FractureSpec => ({ bone: `${b}_${side}`, frame: `ulna_${side}`, fragments: [distal] })),
  ];
}

/**
 * モンテジア骨折の Bado 分類。橈骨頭が I: 前、II: 後ろ、III: 外側へ外れ、IV: 前へ外れて橈骨も折れる。
 * III 型だけは尺骨の折れる高さが肘に近い。動く量と高さは推定。
 */
export function badoFracture(side: Side, type: 0 | 1 | 2 | 3 | 4): FractureSpec[] {
  if (type === 0) return [];
  if (type === 1) return monteggiaFracture(side);
  const frame = `ulna_${side}`;
  const center: Vec3 = type === 3 ? [-17, 168, -10] : ULNA_CENTER;
  const cut = through(ULNA_PROXIMAL, center);
  const move: FragmentSpec = {
    planes: [],
    pivot: center,
    ...(type === 2 ? { rotate: [-13, 0, 0] as Vec3, shift: [2, 7, -8] as Vec3 } : type === 3 ? { rotate: [0, 0, -12] as Vec3, shift: [9, 7, 0] as Vec3 } : { rotate: [12, 0, 0] as Vec3, shift: [2, 7, 9] as Vec3 }),
  };
  // IV 型の橈骨の近位: 橈骨頭が前へ外れる
  const head: FragmentSpec = { planes: [cut], pivot: center, rotate: [2, 0, 0], shift: [0, 5, 20] };
  return [
    { bone: `ulna_${side}`, fragments: [{ planes: [cut] }, move] },
    { bone: `radius_${side}`, frame, fragments: type === 4 ? [head, move] : [move] },
    ...HAND_BONES.map((b): FractureSpec => ({ bone: `${b}_${side}`, frame, fragments: [move] })),
  ];
}

/** 前腕の回旋の軸 (肘の局所座標): 橈骨頭の中心と、尺骨頭へ向かう向き */
export const FOREARM_AXIS = { head: [23.2, -12.5, 11.9] as Vec3, dir: normalize([14.1, -216.7, 43.5]) as Vec3 };

/** 前腕の回内 (度。0 はモデルの回外位)。橈骨と手が、橈骨頭と尺骨頭を結ぶ軸のまわりに回る (尺骨は動かさない) */
export function forearmPronation(side: Side, deg: number): FractureSpec[] {
  const [x, y, z] = FOREARM_AXIS.dir;
  const t = (deg * Math.PI) / 180;
  const [c, s, k] = [Math.cos(t), Math.sin(t), 1 - Math.cos(t)];
  // 軸まわりの回転行列を、moveFragment の順 (u → a → l) の角度に分ける
  const deg3 = (v: number) => (v * 180) / Math.PI;
  const ra = -Math.asin(k * x * y - s * z);
  const ru = Math.atan2(k * x * z + s * y, c + k * x * x);
  const rl = Math.atan2(k * z * y + s * x, c + k * y * y);
  const all: FragmentSpec = { planes: [], pivot: FOREARM_AXIS.head, rotate: [deg3(rl), deg3(ru), deg3(ra)] };
  return ["radius", ...HAND_BONES].map((b): FractureSpec => ({ bone: `${b}_${side}`, frame: `elbow_${side}`, osteotomy: true, fragments: [all] }));
}

/** 橈尺骨癒合症の癒合部 (肘の局所座標)。橈骨と尺骨の間を通る線と、骨切りの高さの点、留める 2 本の鋼線 [入口, 先] (推定) */
export const SYNOSTOSIS: { line: Local[]; cut: Local; wires: [Local, Local][] } = {
  line: [[16, -13, 10], [16, -22, 10], [15.5, -31, 10.5], [15.5, -40, 11], [16, -47, 11.5]],
  cut: [15.5, -31, 10.5],
  wires: [[[-1, -8, -1], [25, -49, 19]], [[33, -13, 14], [4, -49, 8]]],
};
/**
 * 先天性橈尺骨癒合症。橈骨と尺骨が近位でつながり、前腕が回内したまま動かない。
 * pronation: 固まっている角度 (0 はモデルの回外位、90 が中間位)、derotated: 癒合部で骨を切り、遠位を手ごと回外へ戻す角度
 */
export function radioulnarSynostosis(side: Side, pronation: number, derotated = 0): FractureSpec[] {
  const { head, dir } = FOREARM_AXIS;
  const turn = axisTurn(dir, pronation, head);
  const back = axisTurn(dir, -derotated, SYNOSTOSIS.cut);
  const proximal: CutPlane[] = [{ n: scale(dir, -1), k: -dot(dir, SYNOSTOSIS.cut) }];
  const frame = `elbow_${side}`;
  const distal: FragmentSpec = { planes: [], ...composeTurns([turn, back]) };
  const base = { frame, osteotomy: true };
  if (!derotated) return forearmPronation(side, pronation);
  return [
    { ...base, bone: `ulna_${side}`, fragments: [{ planes: proximal }, { planes: [], pivot: back.pivot, rotate: back.rotate }] },
    { ...base, bone: `radius_${side}`, fragments: [{ planes: proximal, pivot: turn.pivot, rotate: turn.rotate }, distal] },
    ...HAND_BONES.map((b): FractureSpec => ({ ...base, bone: `${b}_${side}`, fragments: [distal] })),
  ];
}

/**
 * ガレアッツィ骨折。橈骨が遠位寄りで折れて短縮し、遠位の骨片と手が掌側へずれる。残った尺骨の頭が背側へ外れる。
 * amount: 0 で整復位、1 で受傷後。動く量は推定。
 */
export function galeazziFracture(side: Side, amount = 1): FractureSpec[] {
  const t = amount;
  const distal: FragmentSpec = { planes: [], pivot: RADIUS_CENTER, rotate: [-10 * t, 0, -5 * t], shift: [-3 * t, 10 * t, 7 * t] };
  return [
    { bone: `radius_${side}`, fragments: [{ planes: [through(RADIUS_DISTAL, RADIUS_CENTER)] }, distal] },
    ...HAND_BONES.map((b): FractureSpec => ({ bone: `${b}_${side}`, fragments: [distal] })),
  ];
}

// ------------------------------------------------------------ 橈骨頭

/** 前外側の骨片 (関節面の約 4 割) の面と、橈骨頭の下の縁の高さ (橈骨頭の座標。推定) */
const RADIAL_FRAGMENT: CutPlane = { n: [0.6, 0, 0.8], k: 1.5 };
const HEAD_BASE: CutPlane = { n: [0, 1, 0], k: -9 };

/** 橈骨頭の部分骨折 (Mason II 型)。前外側の骨片が落ち込み、外へ傾く。drop: 落ち込む量 (mm) */
export function radialHeadFracture(side: Side, m: { drop?: number } = {}): FractureSpec {
  const t = (m.drop ?? 0) / 3;
  return {
    bone: `radius_${side}`,
    frame: `radialHead_${side}`,
    fragments: [{ planes: [RADIAL_FRAGMENT, { n: [0.27, 0.9, 0.36], k: -5 }], tint: SMALL_FRAGMENT, pivot: [5, -7, 6], rotate: [9 * t, 0, -7 * t], shift: [0.8 * t, -3 * t, 1.1 * t] }, { planes: [] }],
  };
}

/**
 * 小児の橈骨頸部骨折。橈骨頭 (骨端と頸部の上の端) が外側へ傾いてずれる。
 * tilt: 外側への傾き (度)。ずれの量は傾きに合わせた推定 (50° で外側と下へ 5.5 mm ずつ)
 */
export function radialNeckFracture(side: Side, tilt = 0): FractureSpec {
  const t = tilt / 50;
  return { bone: `radius_${side}`, frame: `radialHead_${side}`, fragments: [{ planes: [HEAD_BASE], pivot: [0, -4, 0], rotate: [0, 0, -tilt], shift: [5.5 * t, -5.5 * t, 0] }, { planes: [] }] };
}

/**
 * 橈骨の弾性髄内釘 (小児。太さ 2 mm) の通り道 (橈骨の座標)。遠位の骨端線の約 2 cm 近位の外側から入り、髄腔を通って橈骨頭に届く。
 * neck: 骨折部の手前で止めたときの点の数。髄腔に収まるように決めた推定
 */
export const RADIAL_ELASTIC_NAIL = {
  points: [[17, -22, 0.5], [9.2, -8, 0], [3.4, 10, -1], [-0.8, 30, -2.2], [-2.4, 55, -3.2], [-1.6, 85, -2.8], [0.6, 110, 0], [0.8, 130, 3.3], [-0.8, 147, 5], [-1.8, 157, 3.8], [-0.8, 165, 1.8], [1.2, 171.5, 1.1], [4, 177, 1]] as Vec3[],
  neck: 11,
  radius: 1,
};

/** 尺骨の弾性髄内釘 (小児) の通り道 (橈骨の座標)。肘頭の外側から入り、尺骨の遠位の骨幹端まで。髄腔に収まるように決めた推定 */
export const ULNAR_ELASTIC_NAIL = {
  points: [[-3, 196, -17], [-11.5, 183, -14], [-16.5, 168, -11.5], [-18.6, 150, -12.6], [-18.6, 125, -11.4], [-18, 100, -8], [-20, 80, -5.2], [-22.3, 58, -3.4], [-25, 35, -1], [-26.8, 10, 2], [-27, -12, 3.4], [-26, -28, 5.4]] as Vec3[],
  radius: 1,
};

/** 橈骨頭の粉砕骨折 (Mason III 型)。resected: 橈骨頭を頸部で切って取り除いた状態。shaft: 橈骨の本体の動き (Essex-Lopresti 損傷) */
export function comminutedRadialHead(side: Side, m: { resected?: boolean; shaft?: Pick<FragmentSpec, "pivot" | "rotate" | "shift"> } = {}): FractureSpec {
  // 本体が上がった分だけ骨片も押し上がるが、上腕骨小頭に当たるので頸部のまわりへつぶれる
  const rise = (m.shaft?.shift?.[1] ?? 0) * 0.35;
  const pieces: FragmentSpec[] = m.resected
    ? [{ planes: [HEAD_BASE], removed: true }]
    : [
        { planes: [HEAD_BASE, RADIAL_FRAGMENT], pivot: [5, -7, 6], rotate: [22, 0, -16], shift: [2.5, -5 + rise, 3.5] },
        { planes: [HEAD_BASE, { n: [-0.9, 0, 0.44], k: 1 }], pivot: [-5, -7, 0], rotate: [4, 0, 12], shift: [-1.2, -2 + rise, 1] },
        { planes: [HEAD_BASE], pivot: [2, -7, -5], rotate: [-14, 0, -4], shift: [0.8, -3 + rise, -2.4] },
      ];
  return { bone: `radius_${side}`, frame: `radialHead_${side}`, osteotomy: m.resected, fragments: [...pieces, { planes: [], ...m.shaft }] };
}

/**
 * Essex-Lopresti 損傷。橈骨頭が砕け、骨間膜と遠位橈尺関節が切れて、橈骨と手が近位へずれる。尺骨の頭は手首の背側へ残る。
 * amount: 0 で長さが戻った位置、1 で受傷後 (近位へ 6 mm、手首は掌側へ)。resected: 砕けた橈骨頭を取り除いた状態。動く量は推定
 */
export function essexLopresti(side: Side, m: { amount?: number; resected?: boolean } = {}): FractureSpec[] {
  const t = m.amount ?? 1;
  const shaft = { pivot: [0, -9, 0] as Local, rotate: [-1.5 * t, 0, 0] as Local, shift: [0, 6 * t, 0] as Local };
  return [
    comminutedRadialHead(side, { resected: m.resected, shaft }),
    ...HAND_BONES.map((b): FractureSpec => ({ bone: `${b}_${side}`, frame: `radialHead_${side}`, fragments: [{ planes: [], ...shaft }] })),
  ];
}

/** 前腕の骨間膜が付く縁 (前腕の座標 [高さ, 橈骨の l, 橈骨の a, 尺骨の l, 尺骨の a])。向かい合う骨の面のいちばん近い所を測った値 */
export const INTEROSSEOUS_EDGES: [number, number, number, number, number][] = [
  [-20, -11.3, 3.1, -20.8, 3.6], [0, -9, 1.4, -21.7, 1.5], [20, -7.5, 0.6, -21.5, 0.9], [40, -6.8, -0.4, -19.8, -0.9], [60, -7, -0.8, -16.8, 0.7],
  [80, -7.5, 0.3, -13.8, 0.2], [100, -8.1, -0.3, -11.5, -2], [120, -6.5, -2, -10.6, -7], [140, -8.8, -0.1, -13.8, -4.6], [160, -7.9, -2.3, -12, -5.7],
];
/** 骨間膜の範囲: 橈骨側の高さの下端と上端、線維が尺骨側で下がる量、太い中央の束の橈骨側の下端と上端 (mm)。推定 */
export const INTEROSSEOUS = { from: 2, to: 138, drop: 20, band: [84, 108] };
/** 遠位橈尺関節を留める 2 本の鋼線 (前腕の座標。尺骨の側から橈骨の外側の皮質まで。推定) */
export const DRUJ_PINS: [Local, Local][] = [[[-39, -26, 6], [9.5, -26, 1.6]], [[-39, -16, 5.6], [8.6, -16, 0.6]]];

// ------------------------------------------------------------ 第5中手骨

/** 第5中手骨の長軸に合わせた座標系の名前 (手の骨は、ふだんは前腕の座標系で動かす)。原点は骨頭の中心。l: 橈側、a: 掌側 */
const MC5_FRAME = "metacarpal5Axis";
/** 第4中手骨の長軸に合わせた座標系。向きは MC5_FRAME と同じ */
const MC4_FRAME = "metacarpal4Axis";
/** 第4中手骨の骨幹部の短い斜骨折 (骨頭の中心の約 22 mm 近位)。表側が近位 (推定。pipeline/metacarpal_shaft.py) */
const MC4_SHAFT: CutPlane = { n: [0.55, 0.835, 0], k: 18.1 };

/** 有鈎骨体部の背側の骨折 (第4中手骨の座標系): 中手骨との関節面の背側から、近位の背側の皮質へ斜めに抜ける (推定。pipeline/cmc45.py) */
const HAMATE_SPLIT: CutPlane = { n: [0, -0.414, -0.91], k: -22.3 };

/** 第4・第5手根中手関節の背側脱臼骨折。有鈎骨の背側の骨片と、2 本の中手骨と指が、まとまって背側・近位へ外れる。amount: 0 で整復位 */
export function cmc45FractureDislocation(side: Side, amount = 1): FractureSpec[] {
  const frame = `${MC4_FRAME}_${side}`;
  const move: FragmentSpec = { planes: [], pivot: [0, 56, -1], rotate: [-8 * amount, 0, 0], shift: [0, 5 * amount, -6 * amount] };
  return [
    { bone: `hamate_${side}`, frame, fragments: [{ ...move, planes: [HAMATE_SPLIT] }, { planes: [] }] },
    ...["metacarpal4", "metacarpal5", "finger4", "finger5"].map((b): FractureSpec => ({ bone: `${b}_${side}`, frame, osteotomy: true, fragments: [move] })),
  ];
}

/**
 * 第4中手骨の骨幹部骨折。遠位の骨片が薬指ごと動く。曲がりの分は、中手指節関節が伸びて補う。
 * angulation: 骨間筋に引かれてできる背側凸の角度、rotation: 長軸のまわりの回旋 (+ で指先が尺側へ向く) (度)、shortening: 短縮 (mm)。
 */
export function metacarpalShaftFracture(side: Side, m: { angulation?: number; rotation?: number; shortening?: number } = {}): FractureSpec[] {
  const { angulation = 0, rotation = 0, shortening = 0 } = m;
  const frame = `${MC4_FRAME}_${side}`;
  const move: FragmentSpec = { planes: [], pivot: [0, 22, -5], rotate: [-angulation, -rotation, 0], shift: [-shortening * 0.35, shortening, 0] };
  return [
    { bone: `metacarpal4_${side}`, frame, fragments: [{ planes: [MC4_SHAFT] }, move] },
    { bone: `finger4_${side}`, frame, fragments: [{ planes: [], ...composeTurns([{ pivot: [0, 0, 0], rotate: [angulation, 0, 0] }, move]) }] },
  ];
}
const PP_FRAME = "finger2Pp";
/**
 * 示指の基節骨の付け根寄りの横骨折。extension: 先の骨片が背側へ起きる角度 (掌側に凸に曲がる)、shortening: 近位への食い込み、dorsal: 背側へのずれ (mm)。
 * 先の骨片には中節骨・末節骨もついて動く。
 */
export function proximalPhalanxFracture(side: Side, m: { extension?: number; shortening?: number; dorsal?: number } = {}): FractureSpec[] {
  const { extension = 0, shortening = 0, dorsal = 0 } = m;
  return [{ bone: `finger2_${side}`, frame: `${PP_FRAME}_${side}`, fragments: [{ planes: [{ n: [0.08, 1, 0.12], k: 0 }] }, { planes: [], pivot: [0, 0, 0], rotate: [extension, 0, 0], shift: [0, shortening, -dorsal] }] }];
}

/** 基節骨の骨幹の粉砕: 付け根側と先の骨片の境目 (高さ)。間が 4 つに割れる (位置・割れ方は推定) */
const PP_CRUSH: [CutPlane, CutPlane] = [{ n: [0.18, 1, 0.12], k: -5 }, { n: [0.15, -1, 0.1], k: 17 }];
const PP_VOLAR: CutPlane = { n: [0.35, 0, 1], k: -0.8 };
const PP_SPLIT: CutPlane = { n: [1, 0.25, 0], k: -2.6 };

/** 示指の基節骨の骨幹部粉砕骨折。amount: 1 で短縮して曲がり、砕けた骨片が散った状態、0 で長さと向きを戻した状態 */
export function comminutedPhalanxFracture(side: Side, amount = 1): FractureSpec[] {
  const t = amount;
  const piece = (planes: CutPlane[], shift: Local, rotate: Local): FragmentSpec => ({ planes, pivot: [0, -11, 0], shift: shift.map((v) => v * (0.12 + 0.88 * t)) as Local, rotate: rotate.map((v) => v * t) as Local });
  const other = (p: CutPlane): CutPlane => ({ n: p.n.map((v) => -v) as Local, k: -p.k });
  return [{
    bone: `finger2_${side}`,
    frame: `${PP_FRAME}_${side}`,
    fragments: [
      { planes: [PP_CRUSH[0]] },
      { planes: [PP_CRUSH[1]], pivot: [0, -17, 0], rotate: [18 * t, 0, 9 * t], shift: [-1.5 * t, 5 * t, -1.5 * t] },
      piece([PP_VOLAR, PP_SPLIT], [1.6, 1, 3], [-22, 0, -14]),
      piece([PP_VOLAR], [-1.8, 2, 2.4], [14, 0, 20]),
      piece([other(PP_VOLAR), PP_SPLIT], [3.6, 1.5, -1], [0, 20, -24]),
      piece([], [-2.6, 2.5, -2.2], [12, -14, 12]),
    ],
  }];
}
/** 基節骨の創外固定 (基節骨の座標)。levels: 付け根側と先の 2 本ずつのピンの高さ、center: 通る中心、dir: 外へ出る向き (橈背側)、depth: 反対の皮質までの深さ、length: 外へ出る長さ、bar: 棒までの距離 (mm)。推定 */
export const PHALANX_FIXATOR = { frame: PP_FRAME, levels: [5, 0, -21.5, -26.5], center: [-0.2, 0.9] as [number, number], dir: [0.8, 0, -0.6] as Local, depth: 4.5, length: 27, bar: 21 };

/** 示指の基節骨の内軟骨腫: 中心と、左右・長さ・掌背の半径 (基節骨の座標。mm。膨らんだ骨の中に収まるように決めた推定) */
export const ENCHONDROMA = { frame: PP_FRAME, center: [-0.3, -6, -0.8] as Local, size: [5.9, 11.5, 4.4] as Local };

/** 内軟骨腫で膨らんだ基節骨 (膨らみは waist の負の値)。opened: 橈側の皮質に窓を開けた状態 (大きさは推定) */
export function enchondromaPhalanx(side: Side, opened?: boolean): FractureSpec[] {
  const window: CutPlane[] = [{ n: [1, 0, 0], k: 3.2 }, { n: [0, 1, 0], k: -12 }, { n: [0, -1, 0], k: 0 }, { n: [0, 0, 1], k: -3 }, { n: [0, 0, -1], k: -1.6 }];
  return [{ bone: `finger2_${side}`, frame: `${PP_FRAME}_${side}`, osteotomy: opened, waist: { at: ENCHONDROMA.center, half: 17, amount: -0.5 }, fragments: [...(opened ? [{ planes: window, removed: true }] : []), { planes: [] }] }];
}

const PIP_FRAME = "finger2Pip";
/** 示指の基節骨の側。PIP 関節の丸い頭を、背側と掌側の 2 枚の平面で囲む (骨の点からの当てはめ。食い違いは 0.45 mm 以内) */
const ABOVE_PIP: CutPlane[] = [{ n: [-0.128, 1, 0.884], k: -0.252 }, { n: [0.053, 1, -0.442], k: -0.372 }];
/** 中節骨の掌側の骨片: 関節面の掌側の約 60% から、掌側の皮質へ抜ける。2 つに割れる (推定) */
const PIP_LIP: CutPlane = { n: [0, 0.351, 0.936], k: -0.5 };
const PIP_SPLIT: CutPlane = { n: [1, 0, 0], k: 0.4 };
/** 移植骨をはめる段 (骨片より少し大きく、角ばった形に整える) */
const PIP_BED: CutPlane[] = [{ n: [0, 0, 1], k: -0.5 }, { n: [0, 1, 0], k: -8.8 }];

/**
 * 示指の PIP 関節の背側脱臼骨折。掌側の骨片は基節骨の側に残り、中節骨とその先が背側・近位へ外れる (量は推定)。amount: 0 で整復位。
 * stage "bed": 骨片を取り除いて段を作った状態、"graft": 有鈎骨の移植骨をはめた状態
 */
export function pipFractureDislocation(side: Side, m: { amount?: number; stage?: "bed" | "graft" } = {}): FractureSpec[] {
  const { amount: t = 1, stage } = m;
  const lip: FragmentSpec[] = stage
    ? [{ planes: PIP_BED, ...(stage === "bed" ? { removed: true } : { material: "graft" as const }) }]
    : [{ planes: [PIP_LIP, PIP_SPLIT], rotate: [-8 * t, 0, 6 * t], shift: [0.5 * t, -1.2 * t, 0.8 * t] }, { planes: [PIP_LIP], rotate: [-14 * t, 0, -4 * t], shift: [-0.4 * t, -0.6 * t, 1.1 * t] }];
  return [{ bone: `finger2_${side}`, frame: `${PIP_FRAME}_${side}`, fragments: [{ planes: ABOVE_PIP, whole: true }, ...lip, { planes: [], rotate: [10 * t, 0, 0], shift: [0, 5.5 * t, -5.6 * t] }] }];
}

/** 示指の PIP 関節の背側脱臼 (骨折のないもの)。中節骨とその先がまとまって動く。flexion: 曲がる角度 (− で反る)、proximal・dorsal: ずれ (mm) */
export function pipDislocation(side: Side, { flexion = 0, proximal = 0, dorsal = 0 }: { flexion?: number; proximal?: number; dorsal?: number } = {}): FractureSpec {
  return { bone: `finger2_${side}`, frame: `${PIP_FRAME}_${side}`, osteotomy: true, fragments: [{ planes: ABOVE_PIP, whole: true }, { planes: [], whole: true, rotate: [-flexion, 0, 0], shift: [0, proximal, -dorsal] }] };
}

const DIP_FRAME = "finger2Dip";
/** 示指の基節骨・中節骨の側。DIP 関節の丸い頭を、背側と掌側の 2 枚の平面で囲む (骨の点からの当てはめ。食い違いは 0.25 mm 以内) */
const ABOVE_DIP: CutPlane[] = [{ n: [-0.18, 1, 0.14], k: -1.24 }, { n: [0.01, 1, -0.37], k: -1.04 }];
/** 背側の骨片の骨折線: 関節面の背側 4 割から、背側の皮質へ抜ける (推定) */
const MALLET_LINE: CutPlane = { n: [0, 0.42, -0.906], k: 0.03 };

/**
 * 示指の骨性槌指。flexion: 末節骨が曲がる角度 (− で伸ばす)、gap: 背側の骨片が近位・背側へずれる量、sublux: 末節骨の掌側へのずれ (mm)。
 * gap が 0 なら骨片は末節骨と一緒に動く。
 */
export function malletFracture(side: Side, m: { flexion?: number; gap?: number; sublux?: number } = {}): FractureSpec[] {
  const { flexion = 0, gap = 0, sublux = 0 } = m;
  const pivot: Local = [0, 2.5, 0];
  const distal = { pivot, rotate: [-flexion, 0, 0] as Local, shift: [0, 0, sublux] as Local };
  const fragment = gap ? { pivot, rotate: [6, 0, 0] as Local, shift: [0, gap * 0.6, -gap * 0.8] as Local } : distal;
  return [{ bone: `finger2_${side}`, frame: `${DIP_FRAME}_${side}`, fragments: [{ planes: ABOVE_DIP, whole: true }, { planes: [MALLET_LINE], ...fragment }, { planes: [], ...distal }] }];
}

export type DoyleType = "I" | "II" | "III" | "IVA" | "IVB" | "IVC";
/** 槌指の Doyle 分類の骨。flexion: 指先が曲がる角度 (度)、line: 背側の骨片の骨折線の位置、gap・sublux: 骨片と末節骨のずれ (mm)、follow: 骨片が末節骨について曲がる角度。動く量は推定 */
export const DOYLE: Record<DoyleType, MalletShape> = {
  I: { flexion: 35 },
  II: { flexion: 35 },
  III: { flexion: 40 },
  IVA: { flexion: 28 },
  IVB: { flexion: 30, line: 0.03, gap: 1.8, follow: 4 },
  IVC: { flexion: 32, line: -1.3, gap: 2, sublux: 1.8, follow: 23 },
};
/** 末節骨の骨端線の高さ (DIP 関節の座標系。推定) */
const PHALANX_PHYSIS = -4.4;
export const doyleFracture = (side: Side, type: DoyleType): FractureSpec[] => malletType(side, DOYLE[type], type === "IVA");

export type WehbeType = "IA" | "IB" | "IC" | "II" | "III";
/** 骨性槌指の Wehbé–Schneider 分類。A・B・C は骨片が関節面に占める割合 (1/3 未満、1/3〜2/3、2/3 超。図では 22%・50%・75%)、II は末節骨の掌側へのずれ、III は骨端線の損傷。II は B の大きさで描く。動く量は推定 */
export const WEHBE: Record<WehbeType, MalletShape> = {
  IA: { flexion: 26, line: 1.06, gap: 1.6, follow: 4 },
  IB: { flexion: 28, line: -0.51, gap: 1.6, follow: 8 },
  IC: { flexion: 28, line: -1.92, gap: 1.6, follow: 22 },
  II: { flexion: 32, line: -0.51, gap: 2, sublux: 2.2, follow: 18 },
  III: { flexion: 28 },
};
export const wehbeFracture = (side: Side, type: WehbeType): FractureSpec[] => malletType(side, WEHBE[type], type === "III");

interface MalletShape { flexion: number; line?: number; gap?: number; sublux?: number; follow?: number }
function malletType(side: Side, { flexion, line, gap = 0, sublux = 0, follow = 0 }: MalletShape, physis: boolean): FractureSpec[] {
  const tint = MASON_TINTS[0];
  const pivot: Local = [0, 2.5, 0];
  const distal: FragmentSpec = physis ? { planes: [], pivot: [0, PHALANX_PHYSIS, 2.6], rotate: [-flexion, 0, 0] } : { planes: [], pivot, rotate: [-flexion, 0, 0], shift: [0, 0, sublux] };
  const piece: FragmentSpec[] =
    physis
      ? [{ planes: [{ n: [0, 1, 0], k: PHALANX_PHYSIS }], tint }]
      : line !== undefined
        ? [{ planes: [{ ...MALLET_LINE, k: line }], pivot, rotate: [-follow, 0, 0], shift: [0, gap * 0.8, -gap * 0.5], tint }]
        : [];
  return [{ bone: `finger2_${side}`, frame: `${DIP_FRAME}_${side}`, fragments: [{ planes: ABOVE_DIP, whole: true }, ...piece, distal] }];
}

/** DIP 関節の固定で骨を平らに切る高さ (中節骨の頭・末節骨の底) と、2 つを合わせるために末節骨が近づく量 (mm。推定) */
const [DIP_HEAD_CUT, DIP_BASE_CUT] = [0.9, -3.3];
const DIP_CLOSE = DIP_HEAD_CUT - DIP_BASE_CUT;
/** 埋め込み型スクリューの両端 (合わせたあとの位置。DIP 関節の座標系) */
export const DIP_FUSION_SCREW: [Local, Local] = [[0.5, -13.6, -0.3], [0, 9, -0.5]];

/**
 * 示指の DIP 関節の変形性関節症。関節の背側に骨棘が盛り上がり (ヘバーデン結節)、すき間が狭くなって指先が曲がり、尺側へ傾く (量は推定)。
 * stage "cut": 関節面を平らに切り除いた状態、"fused": 骨どうしを合わせた状態
 */
export function dipArthritis(side: Side, m: { wear?: number; stage?: "cut" | "fused" } = {}): FractureSpec[] {
  const { wear = 1, stage } = m;
  const w = stage ? 0 : wear;
  const base = { bone: `finger2_${side}`, frame: `${DIP_FRAME}_${side}`, bump: { center: [0, -1, -4] as Local, dir: [0, 0, -1] as Local, half: 0, radius: 6.5, rise: 3, swell: true, amount: w, fine: true } };
  if (!stage) return [{ ...base, fragments: [{ planes: ABOVE_DIP, whole: true }, { planes: [], pivot: [0, 2.5, 0], rotate: [-18 * w, 0, -12 * w], shift: [0, 0.7 * w, 0] }] }];
  return [{
    ...base,
    osteotomy: true,
    fragments: [
      { planes: [{ n: [0, 1, 0], k: DIP_HEAD_CUT }] },
      { planes: [{ n: [0, -1, 0], k: -DIP_BASE_CUT }], shift: [0, stage === "fused" ? DIP_CLOSE : 0, 0] },
      { planes: [], removed: true },
    ],
  }];
}

/** 頸部の骨折面 (骨頭の中心の 9 mm 近位)。表側が近位 */
const MC5_NECK: CutPlane = { n: [0, 1, 0], k: 9 };

/**
 * 第5中手骨の頸部骨折 (ボクサー骨折)。背側の皮質をちょうつがいに、骨頭が掌側へ倒れる。angulation: 背側凸の角度 (度)。
 * 小指は骨頭と一緒に動くが、向きは変えない (中手指節関節が伸びて補う)。
 */
export function metacarpalNeckFracture(side: Side, m: { angulation?: number } = {}): FractureSpec[] {
  const deg = m.angulation ?? 0;
  const frame = `${MC5_FRAME}_${side}`;
  const pivot: Local = [0, 9, -6.3];
  const [s, c] = [Math.sin((-deg * Math.PI) / 180), Math.cos((deg * Math.PI) / 180)];
  const [u, a] = [-pivot[1], -pivot[2]];
  return [
    { bone: `metacarpal5_${side}`, frame, fragments: [{ planes: [MC5_NECK] }, { planes: [], pivot, rotate: [-deg, 0, 0] }] },
    { bone: `finger5_${side}`, frame, fragments: [{ planes: [], shift: [0, u * c - a * s - u, u * s + a * c - a] }] },
  ];
}

/** 示指の PIP 関節と DIP 関節の回転の中心 (PIP 関節の座標系。推定) と、中節骨と末節骨の境 */
const INDEX_PIP: Local = [0, 4, 0];
const INDEX_DIP: Local = [0.3, -19.2, 0.2];
/** モデルの指は PIP 関節が約 21° 曲がっている */
export const INDEX_REST = 21;

/** スワンネック変形の腱固定で、浅指屈筋腱の束を基節骨に留める所 (PIP 関節の座標系。推定) */
export const SLING_END: Local = [-0.4, 15, 9];

/** 伸ばした PIP 関節を斜めに貫く鋼線。中節骨の横から入り、基節骨の中で止まる (PIP 関節の座標系。推定) */
export const PIP_WIRE: [Local, Local] = [[7.5, -14, -1], [-1.8, 18, 1]];

/** 示指の PIP 関節と DIP 関節の角度 (度。まっすぐが 0、曲げると正、反ると負)。スワンネック変形とボタン穴変形 */
export function indexFingerPosture(side: Side, m: { pip: number; dip: number }): FractureSpec {
  const pip = { pivot: INDEX_PIP, rotate: [INDEX_REST - m.pip, 0, 0] as Local };
  const dip = { pivot: INDEX_DIP, rotate: [-m.dip, 0, 0] as Local };
  return {
    bone: `finger2_${side}`,
    frame: `${PIP_FRAME}_${side}`,
    fragments: [{ planes: ABOVE_PIP, whole: true }, { planes: [{ n: [0, 1, 0], k: -21.6 }], whole: true, ...pip }, { planes: [], whole: true, ...composeTurns([dip, pip]) }],
  };
}

/** PIP 関節の人工関節で骨を切る面: 基節骨の軸に垂直に頭を落とす面と、中節骨の底を薄く削る高さ (推定) */
const PIP_AXIS: Local = [0, Math.cos((INDEX_REST * Math.PI) / 180), Math.sin((INDEX_REST * Math.PI) / 180)];
const PIP_HEAD_CUT: CutPlane = { n: PIP_AXIS, k: dot(PIP_AXIS, INDEX_PIP) + 2 };
const PIP_BASE_CUT: CutPlane = { n: [0, -1, 0], k: 1 };
/** 人工関節の軸の、骨を切った面での中心と先端 (PIP 関節の座標系。1 つ目は基節骨、2 つ目は中節骨。推定) */
export const PIP_STEMS: [[Local, Local], [Local, Local]] = [[[-0.8, 6.1, 0.2], [-1, 20.3, 5]], [[0, -1, -0.3], [0.5, -14, -1.2]]];

/**
 * 示指の PIP 関節の変形性関節症。背側に骨棘が盛り上がり (ブシャール結節)、すき間が狭くなって曲がり、尺側へ傾く (量は推定)。
 * resected: 人工関節のために骨を切り、指をまっすぐに戻した状態
 */
export function pipArthritis(side: Side, m: { wear?: number; resected?: boolean } = {}): FractureSpec[] {
  const { wear = 1, resected } = m;
  const w = resected ? 0 : wear;
  const base = { bone: `finger2_${side}`, frame: `${PIP_FRAME}_${side}`, bump: { center: [0, 2, 0] as Local, dir: [0, 0, -1] as Local, half: 0, radius: 8, rise: 3, swell: true, amount: w, fine: true } };
  if (!resected) return [{ ...base, fragments: [{ planes: ABOVE_PIP, whole: true }, { planes: [], pivot: INDEX_PIP, rotate: [-12 * w, 0, -12 * w], shift: [0, 0.7 * w, 0] }] }];
  return [{ ...base, osteotomy: true, fragments: [{ planes: [PIP_HEAD_CUT] }, { planes: [PIP_BASE_CUT] }, { planes: [], removed: true }] }];
}

/** 薬指の MP 関節の中心 (中手骨頭) を原点とする、基節骨の長軸の座標系と、その中での PIP 関節の中心 */
const RING_FRAME = "finger4Mp";
const RING_PIP: Local = [0, -44.4, 3.9];

/**
 * 薬指の末節骨の掌側から剥がれた大きな骨片 (Leddy–Packer 分類の III・IV 型)。深指屈筋腱に引かれ、A4 滑車の先の縁で止まる (大きさと動きは推定)
 */
export const ringTipAvulsion = (side: Side): FractureSpec => ({
  bone: `finger4_${side}`,
  frame: `${RING_FRAME}_${side}`,
  osteotomy: true,
  fragments: [
    { planes: [{ n: [0, 1, 0], k: -63 }], whole: true },
    { planes: [{ n: [0, 0.89, 0.45], k: -61.4 }], pivot: [0, -72.5, 13], rotate: [-12, 0, 0], shift: [0, 6.6, 0.9], tint: "#e9b949" },
    { planes: [] },
  ],
});

/** 薬指の MP 関節と PIP 関節を曲げる (度)。基準は、モデルの伸ばした指 */
export function ringFingerFlexion(side: Side, m: { mp?: number; pip?: number } = {}): FractureSpec {
  const { mp = 0, pip = 0 } = m;
  const r = (-mp * Math.PI) / 180;
  const [, u, a] = RING_PIP;
  // 中節骨から先は、基節骨の動きで運ばれた PIP 関節のまわりに、2 つの角度の和だけ回る
  const shift: Local = [0, u * Math.cos(r) - a * Math.sin(r) - u, u * Math.sin(r) + a * Math.cos(r) - a];
  return {
    bone: `finger4_${side}`,
    frame: `${RING_FRAME}_${side}`,
    fragments: [{ planes: [{ n: [0, 1, 0], k: RING_PIP[1] + 2 }], whole: true, rotate: [-mp, 0, 0] }, { planes: [], whole: true, pivot: RING_PIP, rotate: [-mp - pip, 0, 0], shift }],
  };
}

// ------------------------------------------------------------ 手指の関節リウマチ

const LONG_FINGERS = [2, 3, 4, 5] as const;
/** 中手骨の近位の向き (基節骨の座標系) と、人工関節のために切る高さ (骨頭の中心から近位へ mm。推定) */
export const MCP_CUT: CutPlane = { n: [0.034, 0.972, 0.23], k: 6 };

/**
 * 示指〜小指の MP 関節の関節リウマチの変形。drift: 尺側への傾き、flexion: 屈曲 (度)、volar: 基節骨の付け根が掌側へ、proximal: 近位へずれる量 (mm)。
 * resected: 人工関節のために中手骨頭を切り取る
 */
export function rheumatoidFingers(side: Side, m: { drift?: number; flexion?: number; volar?: number; proximal?: number; resected?: boolean } = {}): FractureSpec[] {
  return LONG_FINGERS.flatMap((k): FractureSpec[] => {
    const frame = `finger${k}Mp_${side}`;
    return [
      { bone: `finger${k}_${side}`, frame, fragments: [{ planes: [], pivot: [0, 0, 0], rotate: [-(m.flexion ?? 0), 0, -(m.drift ?? 0)], shift: [0, m.proximal ?? 0, m.volar ?? 0] }] },
      ...(m.resected ? [{ bone: `metacarpal${k}_${side}`, frame, osteotomy: true, fragments: [{ planes: [MCP_CUT] }, { planes: [], removed: true }] }] : []),
    ];
  });
}

// ------------------------------------------------------------ 示指の MP 関節の背側脱臼

/** 掌側板の通り道 (示指の MP 関節の座標系。[u, a])。home: もとの位置、trapped: 中手骨頭の背側へ回り込んで、関節にはさまった位置 (推定) */
export const MCP_VOLAR_PLATE = { home: [[13, 5.4], [8, 6.9], [2, 7.9], [-3, 6.4], [-7, 5]], trapped: [[17, -5.6], [13, -5.9], [8.5, -6.3], [4.5, -6.9], [1, -7.2]] } as const;
/** 示指の MP 関節の背側脱臼。extension: 反る角度 (度)、proximal・dorsal: 基節骨が近位・背側へずれる量 (mm) */
export function mcpDislocation(side: Side, m: { extension?: number; proximal?: number; dorsal?: number } = {}): FractureSpec {
  return { bone: `finger2_${side}`, frame: `finger2Mp_${side}`, osteotomy: true, fragments: [{ planes: [], pivot: [1, -4, 0], rotate: [m.extension ?? 0, 0, 0], shift: [0, m.proximal ?? 0, -(m.dorsal ?? 0)] }] };
}

// ------------------------------------------------------------ 母指

const THUMB_FRAME = "thumbAxis";
/** 母指の IP 関節で末節骨を曲げる (長母指伸筋腱が切れると、自分では伸ばせなくなる)。flexion: 度 */
export const thumbDroop = (side: Side, flexion: number): FractureSpec => ({ bone: `finger1_${side}`, frame: `${THUMB_FRAME}_${side}`, fragments: [{ planes: [{ n: [0, 1, 0], k: -29 }], whole: true }, { planes: [], whole: true, pivot: [-3.5, -29.5, 2.5], rotate: [-flexion, 0, 0] }] });

/** 母指の MP 関節の掌側板の通り道 (母指の座標系。[u, a]、最後が基節骨の側)。draped: 単純脱臼で骨頭の先にかかった位置、trapped: 骨頭の背側へ回り込んだ位置 (推定) */
export const THUMB_VOLAR_PLATE = {
  home: [[12, 3.4], [8, 5.6], [3.5, 7.4], [-0.5, 6.4], [-4, 5.4]],
  draped: [[3, 7.6], [-0.8, 6], [-3.4, 1.5], [-3.9, -4], [-3.4, -9]],
  trapped: [[15, -8.4], [11.5, -9], [7.5, -9.6], [3.5, -9.9], [0, -9.8]],
} as const;
/** 母指の MP 関節の背側脱臼。extension: 反る角度 (度)、proximal・dorsal: 基節骨の付け根が近位・背側へずれる量 (mm) */
export function thumbMpDislocation(side: Side, m: { extension?: number; proximal?: number; dorsal?: number } = {}): FractureSpec {
  return { bone: `finger1_${side}`, frame: `${THUMB_FRAME}_${side}`, osteotomy: true, fragments: [{ planes: [], pivot: [-0.7, -2, -0.9], rotate: [m.extension ?? 0, 0, 0], shift: [0, m.proximal ?? 0, -(m.dorsal ?? 0)] }] };
}

/** 母指の尺側側副靱帯の断裂で、MP 関節の橈側の縁を支点に、母指が橈側へ開く (radial: 角度。度)。指節骨はまとまって動く。 */
export function thumbUlnarOpening(side: Side, radial: number): FractureSpec {
  return { bone: `finger1_${side}`, frame: `${THUMB_FRAME}_${side}`, fragments: [{ planes: [], pivot: [6, 0, 0], rotate: [0, 0, radial] }] };
}

/** 局所座標の軸 axis のまわりの回転行列 (右ねじ) */
function turnMatrix(axis: Local, degrees: number): Vec3[] {
  const [x, y, z] = normalize(axis);
  const [c, s] = [Math.cos((degrees * Math.PI) / 180), Math.sin((degrees * Math.PI) / 180)];
  const t = 1 - c;
  return [[t * x * x + c, t * x * y - s * z, t * x * z + s * y], [t * x * y + s * z, t * y * y + c, t * y * z - s * x], [t * x * z - s * y, t * y * z + s * x, t * z * z + c]];
}

/** CM 関節と MP 関節の中心、MP 関節を曲げ伸ばしする軸 (前腕の局所座標。モデルから読んだ値) */
const CMC_JOINT: Local = [8.6, -68.3, 13.8];
const THUMB_MP: Local = [30.6, -104.9, 28.6];
const THUMB_HINGE: Local = [6.8, 4.7, 5.5];

/**
 * 母指 CM 関節症の並び。第1中手骨の基部が背側・橈側へずれ、中手骨は内転し、MP 関節は過伸展する。
 * lateral・dorsal・proximal: 基部のずれ (mm)、adduction: 内転 (度)、hyperextension: MP 関節の過伸展 (度)、excised: 大菱形骨を取り除いた状態。
 */
export function thumbCmcArthritis(side: Side, m: { lateral?: number; dorsal?: number; proximal?: number; adduction?: number; hyperextension?: number; excised?: boolean } = {}): FractureSpec[] {
  const { adduction = 0, hyperextension = 0 } = m;
  const shift: Local = [m.lateral ?? 0, m.proximal ?? 0, -(m.dorsal ?? 0)];
  // 指節骨: MP 関節で反らせてから、中手骨と一緒に動かす
  const [A, B] = [turnMatrix([0, 0, 1], -adduction), turnMatrix(THUMB_HINGE, hyperextension)];
  const M = A.map((row) => [0, 1, 2].map((j) => row[0] * B[0][j] + row[1] * B[1][j] + row[2] * B[2][j]));
  const deg = 180 / Math.PI;
  const rotate: Local = [Math.atan2(M[2][1], M[1][1]) * deg, Math.atan2(M[0][2], M[0][0]) * deg, -Math.asin(M[0][1]) * deg];
  const w = sub(THUMB_MP, CMC_JOINT);
  const moved = A.map((row) => dot(row as Vec3, w)) as Vec3;
  return [
    { bone: `trapezium_${side}`, fragments: [{ planes: [], ...(m.excised && { removed: true }) }] },
    { bone: `metacarpal1_${side}`, fragments: [{ planes: [], pivot: CMC_JOINT, rotate: [0, 0, -adduction], shift }] },
    { bone: `finger1_${side}`, fragments: [{ planes: [], pivot: THUMB_MP, rotate, shift: add(shift, sub(moved, w)) }] },
  ];
}

/** 母指全体を CM 関節で動かす。abduction: 手のひらの前へ起こす (負なら手のひらの面へ寝る)、pronation: 指腹をほかの指へ向ける回旋 (度) */
export function thumbOpposition(side: Side, m: { abduction?: number; pronation?: number }): FractureSpec[] {
  const w = sub(THUMB_MP, CMC_JOINT);
  const [A, B] = [turnMatrix([1, 0, 0], -(m.abduction ?? 0)), turnMatrix(w, m.pronation ?? 0)];
  const M = A.map((row) => [0, 1, 2].map((j) => row[0] * B[0][j] + row[1] * B[1][j] + row[2] * B[2][j]));
  const deg = 180 / Math.PI;
  const rotate: Local = [Math.atan2(M[2][1], M[1][1]) * deg, Math.atan2(M[0][2], M[0][0]) * deg, -Math.asin(M[0][1]) * deg];
  const moved = M.map((row) => dot(row as Vec3, w)) as Vec3;
  return [
    { bone: `metacarpal1_${side}`, fragments: [{ planes: [], pivot: CMC_JOINT, rotate }] },
    { bone: `finger1_${side}`, fragments: [{ planes: [], pivot: THUMB_MP, rotate, shift: sub(moved, w) as Local }] },
  ];
}

/** 母指の IP 関節の中心と、基節骨と末節骨を分ける面 (前腕の局所座標。モデルから計算した値) */
const THUMB_IP: Local = [37.6, -132.6, 37.1];
const THUMB_LINE: Local = [-0.373, 0.881, -0.29];
export type RheumatoidThumbType = "I" | "II" | "III" | "IV" | "V" | "VI";
/**
 * 関節リウマチの母指の変形の Nalebuff 分類。cmc: 第1中手骨の基部のずれ (0〜1)、adduction: 中手骨の内転、mp・ip: 曲がる角度 (反ると負)、
 * opening: MP 関節が橈側へ開く角度 (度)、loss: 関節の骨が溶けて短くなる量 (mm)。値はすべて推定
 */
export const RHEUMATOID_THUMB: Record<RheumatoidThumbType, { cmc: number; adduction: number; mp: number; ip: number; opening: number; loss: number }> = {
  I: { cmc: 0, adduction: -4, mp: 45, ip: -40, opening: 0, loss: 0 },
  II: { cmc: 1, adduction: 14, mp: 45, ip: -40, opening: 0, loss: 0 },
  III: { cmc: 1, adduction: 16, mp: -32, ip: 45, opening: 0, loss: 0 },
  IV: { cmc: 0, adduction: 10, mp: 0, ip: 0, opening: 32, loss: 0 },
  V: { cmc: 0, adduction: 0, mp: -34, ip: 42, opening: 0, loss: 0 },
  VI: { cmc: 0.4, adduction: 6, mp: 18, ip: -22, opening: 20, loss: 7 },
};
export function rheumatoidThumb(side: Side, type: RheumatoidThumbType): FractureSpec[] {
  const { cmc, adduction, mp, ip, opening, loss } = RHEUMATOID_THUMB[type];
  const base: Local = [5 * cmc, cmc, -2.5 * cmc];
  const by = (m: Vec3[], v: Vec3 | Local): Local => m.map((r) => dot(r as Vec3, v as Vec3)) as Local;
  const mul = (a: Vec3[], b: Vec3[]): Vec3[] => a.map((r) => [0, 1, 2].map((j) => r[0] * b[0][j] + r[1] * b[1][j] + r[2] * b[2][j]) as Vec3);
  const deg = 180 / Math.PI;
  const euler = (m: Vec3[]): Local => [Math.atan2(m[2][1], m[1][1]) * deg, Math.atan2(m[0][2], m[0][0]) * deg, -Math.asin(m[0][1]) * deg];
  const metacarpal = turnMatrix([0, 0, 1], -adduction);
  const joint = mul(turnMatrix(cross(THUMB_LINE, normalize(THUMB_HINGE)) as Local, -opening), turnMatrix(THUMB_HINGE, -mp));
  const tip = turnMatrix(THUMB_HINGE, -ip);
  const shorten = THUMB_LINE.map((x) => x * loss) as Local;
  // 基節骨: MP 関節で曲げてから、中手骨と一緒に動かす。末節骨: さらに IP 関節で曲げる
  const place = (p: Local): Local => add(add(CMC_JOINT, base), by(metacarpal, sub(add(THUMB_MP, add(shorten, by(joint, sub(p, THUMB_MP)))), CMC_JOINT)));
  const proximal: FragmentSpec = { planes: [], pivot: THUMB_MP, rotate: euler(mul(metacarpal, joint)), shift: sub(place(THUMB_MP), THUMB_MP) };
  const ipAt = place(add(THUMB_IP, shorten));
  const distal: FragmentSpec = { planes: [{ n: THUMB_LINE.map((x) => -x) as Local, k: -dot(THUMB_LINE, THUMB_IP) }], whole: true, pivot: THUMB_IP, rotate: euler(mul(mul(metacarpal, joint), tip)), shift: sub(ipAt, THUMB_IP) };
  const tint = MASON_TINTS[0];
  // 溶けた骨: 中手骨の頭と、基節骨の頭
  const gone = (at: Local): CutPlane => ({ n: THUMB_LINE.map((x) => -x) as Local, k: -dot(THUMB_LINE, at) - loss });
  const move = { pivot: CMC_JOINT, rotate: [0, 0, -adduction] as Local, shift: base };
  return [
    { bone: `metacarpal1_${side}`, osteotomy: true, fragments: [...(loss ? [{ planes: [gone(THUMB_MP)], removed: true, ...move }] : []), { planes: [], ...move }] },
    { bone: `finger1_${side}`, osteotomy: true, fragments: [distal, ...(loss ? [{ ...proximal, planes: [gone(THUMB_IP)], removed: true }] : []), { ...proximal, tint }] },
  ];
}

/** ベネット骨折の面: 第1中手骨の基部の掌尺側の角を、関節面から遠位へ斜めに割る (関節面の 3 割ほど。推定) */
const BENNETT: CutPlane = { n: [-0.8173, 0.3903, 0.4252], k: -27.2 };

/**
 * ベネット骨折。掌尺側の骨片は靱帯で大菱形骨につながって残り、中手骨の残りが橈側・背側・近位へずれて内転する。
 * lateral・dorsal・proximal: 基部のずれ (mm)、adduction: 内転 (度)。0 なら整復された状態。
 */
export function bennettFracture(side: Side, m: { lateral?: number; dorsal?: number; proximal?: number; adduction?: number } = {}): FractureSpec[] {
  const [, shaft, finger] = thumbCmcArthritis(side, m);
  return [{ ...shaft, fragments: [{ planes: [BENNETT] }, ...shaft.fragments] }, finger];
}

/** 第1中手骨の向き (前腕の局所座標。モデルから読んだ値)。x: CM 関節から遠位へ、r: 背橈側へ、p: それに直角 (掌橈側へ) */
const thumbRay = (x: number, r: number, p: number): Local =>
  [0.4907 * x + 0.6832 * r + 0.5407 * p, -0.8078 * x + 0.1242 * r + 0.5762 * p, 0.3265 * x - 0.7196 * r + 0.6129 * p];
/** 第1中手骨の上の点 (CM 関節の中心から) */
export const thumbRayPoint = (x: number, r: number, p: number): Local => add(CMC_JOINT, thumbRay(x, r, p));
/** 母指 CM 関節の縁の骨棘 [骨, 中心, 大きさの比] (Eaton 分類の図。推定) */
export const CMC_SPURS: readonly ["trapezium" | "metacarpal1", Local, Local][] = [
  ["trapezium", thumbRayPoint(-2.2, 5.2, -2), [1.2, 0.8, 1.2]],
  ["metacarpal1", thumbRayPoint(2.2, 5.6, -0.9), [1.2, 0.8, 1.2]],
  ["trapezium", thumbRayPoint(-2.4, 1.8, 6.8), [1.1, 0.8, 1]],
  ["metacarpal1", thumbRayPoint(2.6, 0.7, 6.8), [1.1, 0.8, 1]],
  ["trapezium", thumbRayPoint(-2.8, -8.5, 2.8), [1, 0.8, 1]],
];
const thumbPlane = (n: Local, at: Local): CutPlane => ({ n, k: dot(n, at) });
/** 舟状骨と、大菱形骨・小菱形骨の間 (STT 関節) の向き (近位から遠位へ) と、舟状骨の遠位の端の位置 (メッシュから読んだ値) */
const STT_AXIS = normalize([0.25, -0.85, 0.46]);
const STT_TIP = 57.9;
/** STT 関節の傷んだ関節面の中心と半径 (前腕の局所座標) */
export const STT_WEAR = { Scaphoid: { p: [0.5, -61, 11.3] as Local, r: 5 }, Trapezium: { p: [3, -59.8, 12.9] as Local, r: 5.5 }, Trapezoid: { p: [-1.4, -64.6, 9.6] as Local, r: 4 } };
/** STT 関節の縁の骨棘 [骨, 中心, 大きさ] (推定) */
export const STT_SPURS: readonly ["scaphoid" | "trapezium" | "trapezoid", Local, Local][] = [
  ["scaphoid", [5.4, -56, 9.8], [2.2, 1.6, 2.6]],
  ["trapezium", [6.6, -58.6, 11.6], [2.4, 1.6, 2.8]],
  ["scaphoid", [-2.6, -60.8, 5.6], [2.2, 1.5, 1.8]],
  ["trapezoid", [-2.2, -64.8, 4], [2.4, 1.5, 1.8]],
];
/** STT 関節の固定に使うステープル 2 本 [舟状骨の口, 遠位の骨の口, 足の先 2 点]。背側から打つ (位置は推定) */
export const STT_STAPLES = {
  trapezoid: [[-2, -56.8, 3], [-2, -69.5, 0], [-2, -57.2, 11.5], [-2, -69.2, 8.5]],
  trapezium: [[2.8, -55.2, 5], [6, -67.8, 4], [2.8, -55.6, 13], [6, -67.4, 12.5]],
} satisfies Record<string, [Local, Local, Local, Local]>;
/** 舟状骨の遠位を切り取る (excise: 切り取る長さ mm) か、STT 関節の 3 つの骨の関節面を削る (excise なし) */
export function sttResection(side: Side, excise?: number): FractureSpec[] {
  const distal = (k: number): CutPlane => ({ n: STT_AXIS, k });
  const proximal = (k: number): CutPlane => ({ n: STT_AXIS.map((v) => -v) as Local, k: -k });
  const cut = (bone: string, plane: CutPlane): FractureSpec => ({ bone: `${bone}_${side}`, osteotomy: true, fragments: [{ planes: [plane], removed: true }, { planes: [] }] });
  const scaphoid = cut("scaphoid", distal(STT_TIP - (excise ?? 1.5)));
  return excise ? [scaphoid] : [scaphoid, cut("trapezium", proximal(58.4)), cut("trapezoid", proximal(58.4))];
}

/** 大菱形骨の体部を縦に割る面 (橈側の骨片が中手骨と一緒に動く。位置は推定) */
const TRAPEZIUM_SPLIT = thumbPlane(thumbRay(0, 1, 0), thumbRayPoint(-4, -2, 0));
/** 大菱形骨の割れ目をまたぐヘッドレススクリュー 2 本 [橈側の入口, 尺側の先]。骨の中に収まることをメッシュで確かめた推定 */
export const TRAPEZIUM_SCREWS: Record<1 | 2, [Local, Local]> = {
  1: [thumbRayPoint(-3.5, 3.4, 3), thumbRayPoint(-4.5, -7.5, 3)],
  2: [thumbRayPoint(-5, 3, -2), thumbRayPoint(-5, -6, -1.5)],
};
/** 大菱形骨の体部骨折 (Walker IV 型)。橈側の骨片が第1中手骨と一緒に近位と橈側へずれる。amount: 1 で近位へ 3 mm・橈側へ 2 mm (推定)。0 で整復位 */
export function trapeziumFracture(side: Side, amount = 1): FractureSpec[] {
  const shift = thumbRay(-3 * amount, 2 * amount, 0);
  return [
    { bone: `trapezium_${side}`, fragments: [{ planes: [TRAPEZIUM_SPLIT], shift }, { planes: [] }] },
    ...["metacarpal1", "finger1"].map((b): FractureSpec => ({ bone: `${b}_${side}`, fragments: [{ planes: [], shift }] })),
  ];
}

/** Y 字の幹 (関節面を背橈側と掌尺側に分ける) と、2 本の枝の分かれ目 (関節から 9 mm。推定) */
const ROLANDO_FORK = thumbRayPoint(9, 0, 0);
const ROLANDO_ARM = (way: 1 | -1): CutPlane => thumbPlane(normalize(thumbRay(-1, 0.5 * way, 0)), ROLANDO_FORK);

/**
 * ローランド骨折。第1中手骨の基部の関節面が Y 字に割れて、背橈側と掌尺側の 2 つの骨片と骨幹に分かれる。
 * 骨幹がめり込み (sink: mm)、2 つの骨片を押し開く (spread: mm、背橈側の骨片。掌尺側は靱帯で留まるのでその 4 割)。adduction: 骨幹の内転 (度)。
 */
export function rolandoFracture(side: Side, m: { sink?: number; spread?: number; adduction?: number } = {}): FractureSpec[] {
  const { sink = 0, spread = 0 } = m;
  const [l, u, a] = thumbRay(-sink, 0, 0);
  const [, shaft, finger] = thumbCmcArthritis(side, { lateral: l, proximal: u, dorsal: -a, adduction: m.adduction });
  const part = (way: 1 | -1, open: number): FragmentSpec => ({
    planes: [thumbPlane(thumbRay(0, way, 0), ROLANDO_FORK), ROLANDO_ARM(way)],
    pivot: thumbRayPoint(1, 3 * way, 0),
    rotate: thumbRay(0, 0, open * 4 * way), // 遠位の端ほど開く (小さい角度なので、軸の向きの成分をそのまま使う)
    shift: thumbRay(0, open * way, 0),
  });
  return [{ ...shaft, fragments: [part(1, spread), part(-1, spread * 0.4), ...shaft.fragments] }, finger];
}

/** ローランド骨折の T 字プレート: 帯の点 (背橈側の面)、骨幹のスクリューの先、関節面を寄せる 2 本のスクリュー (入口, 先)。モデルの左右の骨の面の平均 (推定) */
export const ROLANDO_PLATE = {
  points: ([[4, 6], [8.5, 6.6], [16, 6.6], [23, 7], [30, 7.1]] as const).map(([x, r]) => thumbRayPoint(x, r, 0.8)),
  tips: ([[16, -1.2], [23, 0], [30, 0]] as const).map(([x, r]) => thumbRayPoint(x, r, 0.8)),
  head: ([-2.4, 3.6] as const).map((p) => [thumbRayPoint(5, 7, p), thumbRayPoint(5, -3.5, p)] as [Local, Local]),
};

// ------------------------------------------------------------ 鎖骨

/** 鎖骨骨幹部の斜骨折の面 (表側が内側の骨片) */
const CLAVICLE_SPLIT: CutPlane = { n: [-0.9, 0.2, 0.387], k: 0 };

/**
 * 鎖骨骨幹部骨折。肩甲骨と上腕骨は外側の骨片と一緒に動く。
 * shortening: 外側の骨片が内側へ寄る量、drop: 下がる量、forward: 前へ出る量 (mm)、elevation: 内側の骨片が胸鎖関節を中心に上がる角度 (度)。
 */
export function clavicleShaftFracture(side: Side, m: { shortening?: number; drop?: number; forward?: number; elevation?: number } = {}): FractureSpec[] {
  const frame = `clavicle_${side}`;
  const shift: Local = [-(m.shortening ?? 0), -(m.drop ?? 0), m.forward ?? 0];
  return [
    { bone: frame, fragments: [{ planes: [CLAVICLE_SPLIT], pivot: [-72, 0, 0], rotate: [0, 0, m.elevation ?? 0] }, { planes: [], shift }] },
    ...["scapula", "humerus"].map((b): FractureSpec => ({ bone: `${b}_${side}`, frame, fragments: [{ planes: [], shift }] })),
  ];
}

/** 浮遊肩で動かない肩峰と、関節窩・烏口突起の骨片 (肩甲骨頸部骨折)。関節窩の座標系で、烏口突起の付け根の内側から関節窩の下へ抜ける面 (推定) */
const ACROMION: CutPlane[] = [{ n: [1, 0, 0], k: 3 }, { n: [0, 1, 0], k: 20.5 }, { n: [0, 0, -1], k: -14 }];
const SCAPULAR_NECK: CutPlane[] = [{ n: [0.97, 0.243, 0], k: -18.8 }, { n: [0, 0, 1], k: -15.5 }];
/** 鎖骨の座標系で書いた向きを、関節窩の座標系へ直す行列 (モデルから計算した値。左右同じ) */
const CLAVICLE_TO_GLENOID = [[0.543, 0.165, 0.824], [0.055, 0.971, -0.231], [-0.838, 0.171, 0.518]];

/**
 * 浮遊肩: 鎖骨骨幹部と肩甲骨頸部の骨折。clavicle は `clavicleShaftFracture` と同じ。
 * medial・down: 関節窩の骨片が内側・下へずれる量 (mm)、tilt: 関節窩が下を向く角度 (度)。上腕骨は関節窩に付いて動く。
 */
export function floatingShoulder(side: Side, m: { clavicle?: Parameters<typeof clavicleShaftFracture>[1]; medial?: number; down?: number; tilt?: number } = {}): FractureSpec[] {
  const [clavicle] = clavicleShaftFracture(side, m.clavicle);
  const c = clavicle.fragments[1].shift!;
  const body = CLAVICLE_TO_GLENOID.map((r) => dot(r as Vec3, c)) as Local;
  const neck = add(body, [-(m.medial ?? 0), -(m.down ?? 0), 0]);
  const frame = `glenoid_${side}`;
  return [
    clavicle,
    { bone: `scapula_${side}`, frame, fragments: [{ planes: ACROMION, shift: body }, { planes: SCAPULAR_NECK, rotate: [0, 0, -(m.tilt ?? 0)], shift: neck }, { planes: [], shift: body }] },
    { bone: `humerus_${side}`, frame, fragments: [{ planes: [], shift: neck }] },
  ];
}

/** 関節窩の下 1/2 と、つながる外側縁の三角の骨片 (Ideberg II 型)。上の面は関節窩の中央から内下へ、内側の面は外側縁へ抜ける (位置と向きは推定) */
const GLENOID_INFERIOR: CutPlane[] = [{ n: [0.482, -0.876, 0], k: 0.9 }, { n: [0.96, -0.275, 0], k: -21.5 }];

/** 関節窩の骨折 (Ideberg II 型)。down・medial: 骨片が下・内側へずれる量 (mm)、tilt: 下を向く角度 (度)。上腕骨頭は骨片を追って下へずれる */
export function glenoidFracture(side: Side, m: { down?: number; medial?: number; tilt?: number } = {}): FractureSpec[] {
  const { down = 0, medial = 0, tilt = 0 } = m;
  const frame = `glenoid_${side}`;
  return [
    { bone: `scapula_${side}`, frame, fragments: [{ planes: GLENOID_INFERIOR, pivot: [-14, -14, 0], rotate: [0, 0, -tilt], shift: [-medial, -down, 0] }, { planes: [] }] },
    { bone: `humerus_${side}`, frame, fragments: [{ planes: [], shift: [-medial * 0.6, -down * 0.8, 0] }] },
  ];
}

/** 肩甲骨体部の、棘の下を外側縁から内側縁へほぼ横に走る骨折線より下の骨片 (関節窩の座標系。位置と向きは推定) */
const SCAPULAR_BODY: CutPlane[] = [{ n: [-0.188, -0.982, 0], k: 44.8 }];

/**
 * 肩甲骨体部骨折。lateral: 下の骨片の外側縁が、関節窩の側の外側縁より外へずれる量 (mm)、up: 上へ重なる量 (mm)、back: うしろへずれる量 (mm)、
 * angle: 横から見て、下の骨片の先が前へ折れ曲がる角度 (度)
 */
export function scapularBodyFracture(side: Side, m: { lateral?: number; up?: number; back?: number; angle?: number } = {}): FractureSpec {
  return { bone: `scapula_${side}`, frame: `glenoid_${side}`, fragments: [{ planes: SCAPULAR_BODY, pivot: [-75, -31, -20], rotate: [-(m.angle ?? 0), 0, 0], shift: [m.lateral ?? 0, m.up ?? 0, -(m.back ?? 0)] }, { planes: [] }] };
}

/** 肩甲骨体部骨折のプレートの点 (関節窩の座標系の l・u・a と、そこの骨の厚さ)。骨のうしろの面に落とした値で、位置と長さは推定。screws: スクリューを入れる点 */
export const SCAPULAR_BODY_PLATES = {
  lateral: { points: [[-21, -18, -11.7, 11], [-30, -25.5, -15.1, 10.7], [-39, -33, -18.6, 10.3], [-46.5, -41, -22.6, 10.1], [-54, -49, -26.8, 10], [-61, -57, -30.1, 10], [-68, -65, -31.4, 8.4]], screws: [1, 2, 3, 5, 6, 7], half: 3.5, radius: 1.35 },
  medial: { points: [[-102, -4, -13.1, 2], [-104.5, -12, -14.7, 2.4], [-107, -20, -17.5, 2.6], [-109, -28, -20.2, 2.8], [-110, -36, -23.1, 2.9], [-110.5, -44, -25.7, 2.8]], screws: [1, 2, 5, 6], half: 2.8, radius: 1.1 },
} as const;

/** 烏口突起の基部 (Ogawa I 型)。烏口鎖骨靱帯の付着部のうしろで、関節窩の上の縁を残して折れる (位置と向きは推定) */
const CORACOID_BASE: CutPlane[] = [{ n: [0, 0.6, 0.8], k: 19 }, { n: [-0.6, 0, 0.8], k: 11.5 }, { n: [1, 0, 0], k: -30 }, { n: [0, 0, 1], k: 5 }];

/**
 * 烏口突起の基部の骨折に肩鎖関節脱臼が合わさった状態。烏口突起は靱帯で鎖骨とつながったまま残り、肩甲骨と腕が下がる。
 * drop・medial: 肩甲骨と腕が下・内側へずれる量 (mm)
 */
export function coracoidFracture(side: Side, m: { drop?: number; medial?: number } = {}): FractureSpec[] {
  const frame = `glenoid_${side}`;
  const shift: Local = [-(m.medial ?? 0), -(m.drop ?? 0), 0];
  return [
    { bone: `scapula_${side}`, frame, fragments: [{ planes: CORACOID_BASE }, { planes: [], shift }] },
    { bone: `humerus_${side}`, frame, fragments: [{ planes: [], shift }] },
  ];
}

/** 肩鎖関節脱臼。鎖骨は残り、肩甲骨と腕が下がる。drop: 下がる量、medial: 内側へ寄る量 (mm)、elevation: 鎖骨が胸鎖関節を中心に上がる角度 (度) */
export function acromioclavicularDislocation(side: Side, m: { drop?: number; medial?: number; elevation?: number } = {}): FractureSpec[] {
  const frame = `clavicle_${side}`;
  const shift: Local = [-(m.medial ?? 0), -(m.drop ?? 0), 0];
  return [
    { bone: frame, fragments: [{ planes: [], pivot: [-72, 0, 0], rotate: [0, 0, m.elevation ?? 0] }] },
    ...["scapula", "humerus"].map((b): FractureSpec => ({ bone: `${b}_${side}`, frame, fragments: [{ planes: [], shift }] })),
  ];
}

/**
 * 肩鎖関節のまわりの靱帯 (鎖骨の座標系)。前の縁と後ろの縁の点を、先頭の骨から順に並べる。
 * 骨の面を測って付着部を決めた。幅と範囲は推定
 */
export const SHOULDER_STRAPS: Record<"acLigament" | "ccLigaments", { name: string; bones: [string, string]; front: Local[]; back: Local[]; /** 半分切れるときに残る縁 */ keep: "front" | "back" }[]> = {
  acLigament: [{ name: "ac", bones: ["clavicle", "scapula"], front: [[63, 5.4, 1], [70, 3.6, 1], [75, 0.8, 1], [80, -3.9, 1], [86, -5.7, 2]], back: [[63, 5.6, -11], [70, 2.6, -11], [75, -0.4, -10], [81, -6.3, -9], [86, -6.5, -8]], keep: "front" }],
  ccLigaments: [
    { name: "trapezoid", bones: ["scapula", "clavicle"], front: [[49, -13, 2], [53, -9, 1], [58, -5, 0]], back: [[49, -10.5, -11], [53, -7.5, -12], [58, -5, -13]], keep: "back" },
    { name: "conoid", bones: ["scapula", "clavicle"], front: [[44, -13, -14], [43, -10, -16], [41, -6, -18]], back: [[45, -17, -22], [43, -12, -24], [40, -6, -27]], keep: "back" },
  ],
};

/** 肩鎖関節と上腕骨頭の中心 (同じ側の股関節の中心から、体の軸に沿う) */
const AC_CENTER: Local = [54.6, 533.9, -15.2];
const HUMERAL_HEAD: Local = [75.1, 503.5, -3];

/**
 * 翼状肩甲: 肩甲骨が肩鎖関節を中心に回り、内側の縁と下角が胸の壁から浮く。上腕骨は、関節窩に付いて平行に動く。
 * lift: 内側の縁が後ろへ開く角度、tilt: 下角が後ろへ出る角度、medial: 下角が内側へ寄る角度 (度)。どれも推定
 */
export function scapularWinging(side: Side, m: { lift?: number; tilt?: number; medial?: number } = {}): FractureSpec[] {
  const frame = `hip_${side}`;
  const scapula: FragmentSpec = { planes: [], pivot: AC_CENTER, rotate: [m.tilt ?? 0, -(m.lift ?? 0), -(m.medial ?? 0)] };
  const head = moveFragment(scapula, { origin: [0, 0, 0], left: [1, 0, 0], up: [0, 1, 0], ant: [0, 0, 1] }, HUMERAL_HEAD);
  return [
    { bone: `scapula_${side}`, frame, osteotomy: true, fragments: [scapula] },
    { bone: `humerus_${side}`, frame, osteotomy: true, fragments: [{ planes: [], shift: head.map((x, i) => x - HUMERAL_HEAD[i]) as Local }] },
  ];
}

const PLAIN: Axes = { origin: [0, 0, 0], left: [1, 0, 0], up: [0, 1, 0], ant: [0, 0, 1] };
/** 鎖骨の内側端 (同じ側の股関節の中心から、体の軸に沿う) */
const SC_CENTER: Local = [-66, 511, 49];
/** 肩甲骨の上の角を切り取る面 (幅は推定) */
const SUPERIOR_CORNER: CutPlane = { n: [-0.5, 0.866, 0], k: 446 };
/**
 * 僧帽筋の麻痺で下がった肩。鎖骨が内側端を中心に下と前へ回り、肩甲骨は外側へずれて、上の角が外へ倒れる。上腕骨は関節窩に付いて動く。
 * down・forward: 鎖骨の回る角度、turn: 下角が内側へ寄る角度、lift・tilt: 内側の縁・下角がうしろへ浮く角度 (度)。負の down で上がる (Sprengel 変形)。trimmed: 肩甲骨の上の角を切り取った状態。どれも推定
 */
export function droopedShoulder(side: Side, m: { down?: number; forward?: number; turn?: number; lift?: number; tilt?: number; trimmed?: boolean } = {}): FractureSpec[] {
  const frame = `hip_${side}`;
  const girdle: FragmentSpec = { planes: [], pivot: SC_CENTER, rotate: [0, -(m.forward ?? 0), -(m.down ?? 0)] };
  const own: FragmentSpec = { planes: [], pivot: AC_CENTER, rotate: [m.tilt ?? 0, -(m.lift ?? 0), -(m.turn ?? 0)] };
  const move = (p: Local) => moveFragment(girdle, PLAIN, moveFragment(own, PLAIN, p));
  // 2 つの回転を 1 つにまとめる
  const o = move([0, 0, 0]);
  const [x, y, z] = ([[1, 0, 0], [0, 1, 0], [0, 0, 1]] as Local[]).map((e) => sub(move(e), o));
  const rotate = [Math.atan2(y[2], y[1]), Math.atan2(z[0], x[0]), -Math.asin(y[0])].map((t) => (t * 180) / Math.PI) as Local;
  const spec = (bone: string, f: FragmentSpec): FractureSpec => ({ bone: `${bone}_${side}`, frame, osteotomy: true, fragments: [f] });
  const placed: FragmentSpec = { planes: [], pivot: AC_CENTER, rotate, shift: sub(move(AC_CENTER), AC_CENTER) };
  return [
    spec("clavicle", girdle),
    { ...spec("scapula", placed), fragments: [...(m.trimmed ? [{ ...placed, planes: [SUPERIOR_CORNER], removed: true }] : []), placed] },
    spec("humerus", { planes: [], shift: sub(move(HUMERAL_HEAD), HUMERAL_HEAD) }),
  ];
}

/** 骨折ではなく、肩の位置を変える: 鎖骨・肩甲骨・上腕骨が、鎖骨の内側端を中心に一緒に回る。back・down: 後ろ・下へ回る角度 (度) */
export function shoulderGirdle(side: Side, m: { back?: number; down?: number } = {}): FractureSpec[] {
  const frame = `clavicle_${side}`;
  return ["clavicle", "scapula", "humerus"].map((b): FractureSpec => ({ bone: `${b}_${side}`, frame, osteotomy: true, fragments: [{ planes: [], pivot: [-72, 0, 0], rotate: [0, m.back ?? 0, -(m.down ?? 0)] }] }));
}

/**
 * 胸鎖関節脱臼。鎖骨が外側端を中心に水平に回り、内側端が前か後ろへ外れる。
 * angle: 回る角度 (度。+ で内側端が前へ)、medial: 肩ごと内側へ寄る量、up: 内側端が上がる量 (mm)。どれも推定
 */
export function sternoclavicularDislocation(side: Side, m: { angle?: number; medial?: number; up?: number } = {}): FractureSpec[] {
  const frame = `clavicle_${side}`;
  const shift: Local = [-(m.medial ?? 0), 0, 0];
  return [
    { bone: frame, fragments: [{ planes: [], pivot: [78, -3, -5], rotate: [0, m.angle ?? 0, -((m.up ?? 0) * 180) / Math.PI / 150], shift }] },
    ...["scapula", "humerus"].map((b): FractureSpec => ({ bone: `${b}_${side}`, frame, fragments: [{ planes: [], shift }] })),
  ];
}

export type RockwoodType = 1 | 2 | 3 | 4 | 5 | 6;
/** Rockwood 分類の図で、鎖骨に付ける色 */
export const ROCKWOOD_TINT = "#e9b949";
/**
 * 肩鎖関節脱臼の Rockwood 分類。I 型はずれなし、II 型はわずか、III 型は肩甲骨と腕が下がる、IV 型は鎖骨の外側端が後ろへ、V 型は大きく下がる、VI 型は鎖骨が烏口突起の下へ入る。動きの量は推定。
 */
export function rockwoodDislocation(side: Side, type: RockwoodType): FractureSpec[] {
  const { rotate = [0, 0, 0], ...m }: { drop?: number; medial?: number; rotate?: Local } = { 1: {}, 2: { drop: 1.5 }, 3: { drop: 5, medial: 1 }, 4: { drop: 3, rotate: [0, 11, 0] as Local }, 5: { drop: 13, medial: 2, rotate: [0, 0, 1] as Local }, 6: { rotate: [0, -3, -18] as Local } }[type];
  return acromioclavicularDislocation(side, m).map((x) => (x.bone === `clavicle_${side}` ? { ...x, fragments: [{ ...x.fragments[0], rotate }] } : x));
}

/** 鎖骨の外側端の切除。関節の面 (体の正中に平行な面) に沿って、外側端から 8 mm を取る */
const DISTAL_CLAVICLE: CutPlane = { n: [0.84, -0.17, 0.52], k: 56 };

/** 肩鎖関節症への鎖骨外側端切除術 */
export function distalClavicleExcision(side: Side): FractureSpec {
  return { bone: `clavicle_${side}`, osteotomy: true, fragments: [{ planes: [DISTAL_CLAVICLE], removed: true }, { planes: [] }] };
}

// ------------------------------------------------------------ 膝蓋骨・肘頭

/** 膝蓋骨の横骨折。gap: 大腿四頭筋に引かれて近位の骨片が上がる量、forward: 大腿骨の前面に乗って前へ出る量 (mm)、tilt: 前が開く角度 (度)。 */
export function patellaFracture(side: Side, m: { gap?: number; forward?: number; tilt?: number } = {}): FractureSpec {
  const { gap = 0, forward = 0, tilt = 0 } = m;
  return { bone: `patella_${side}`, fragments: [{ planes: [{ n: [0, 1, 0], k: 0 }], pivot: [0, 0, -7], rotate: [-tilt, 0, 0], shift: [0, gap, forward] }, { planes: [] }] };
}

export type Ao34Type = "A1" | "B1" | "B2" | "C1" | "C2" | "C3";
/**
 * 膝蓋骨骨折の AO/OTA 分類 (34、2018 年版)。A1: 下の端の裂離 (関節外)、B1・B2: 縦の骨折で外側・内側の一部 (膝を伸ばす力は伝わる)、
 * C1〜C3: 上下に離れる骨折で、単純・楔・多骨片。骨片の形とずれは推定
 */
export function ao34Fracture(side: Side, type: Ao34Type): FractureSpec {
  const [MAIN, SECOND, THIRD, FOURTH] = AO_33_TINTS;
  const bone = `patella_${side}`;
  if (type === "A1") return { bone, fragments: [{ planes: SLEEVE.fleck, shift: [0, -4, 0], tint: MAIN }, { planes: [], shift: [0, 3, 0] }] };
  if (type === "B1") return { bone, fragments: [{ planes: [{ n: [1, 0, 0], k: 9 }], shift: [3.5, 0, 0], tint: MAIN }, { planes: [] }] };
  if (type === "B2") return { bone, fragments: [{ planes: [{ n: [-1, 0, 0], k: 9 }], shift: [-3.5, 0, 0], tint: MAIN }, { planes: [] }] };
  const up: Omit<FragmentSpec, "planes"> = { shift: [0, 7, 1.5] };
  const upper: FragmentSpec = { planes: [{ n: [0, 1, 0], k: 0 }], ...up };
  const low: FragmentSpec = { planes: [], shift: [0, -1, 0], tint: MAIN };
  if (type === "C1") return { bone, fragments: [upper, low] };
  // 外側に底のある楔
  const wedge: CutPlane[] = [{ n: [0.5, 0.866, 0], k: -1.5 }, { n: [0.5, -0.866, 0], k: -1.5 }];
  if (type === "C2") return { bone, fragments: [{ planes: wedge, shift: [4.5, 3, 0], tint: SECOND }, upper, low] };
  return {
    bone,
    fragments: [
      { planes: [{ n: [0, 1, 0], k: 1 }, { n: [0.94, -0.34, 0], k: 1 }], shift: [3.5, 7.5, 1.5], tint: SECOND },
      { planes: [{ n: [0, 1, 0], k: 1 }], shift: [-2, 7, 1.5] },
      { planes: [{ n: [0.8, 0.6, 0], k: 1 }], shift: [5, 0.5, 0], tint: THIRD },
      { planes: [{ n: [-0.8, 0.6, 0], k: 2 }], shift: [-4.5, 0.5, 0], tint: FOURTH },
      { ...low, shift: [0, -3, 0] },
    ],
  };
}

/** スリーブ骨折ではがれる範囲: 下の端の骨のかけらと、そこから続く下半分の関節軟骨の層 (膝蓋骨の局所座標。推定) */
const SLEEVE = { fleck: [{ n: [0, -1, 0], k: 13.5 }], cartilage: [{ n: [0, 0, -1], k: 6.3 }, { n: [0, -1, 0], k: 2 }] } satisfies Record<string, CutPlane[]>;

/** 膝蓋骨のスリーブ骨折。骨のかけらと軟骨は膝蓋腱に付いたまま残り、本体が大腿四頭筋に引かれて上がる。up: 上がる量、forward: 前へ出る量 (mm)、tilt: 下端が前へ起きる角度 (度) */
export function patellarSleeveFracture(side: Side, m: { up?: number; forward?: number; tilt?: number } = {}): FractureSpec {
  return { bone: `patella_${side}`, fragments: [{ planes: SLEEVE.fleck }, { planes: SLEEVE.cartilage, material: "cartilage" }, { planes: [], rotate: [-(m.tilt ?? 0), 0, 0], shift: [0, m.up ?? 0, m.forward ?? 0] }] };
}

/** 膝蓋骨の下の端が細かく割れた骨折 (広がりとずれは推定)。up: 本体が大腿四頭筋に引かれて上がる量 (mm)、excised: 骨片を取り除き、本体を腱まで下げた状態 */
const LOWER_POLE: CutPlane = { n: [0, -1, 0], k: 9 };
export function lowerPoleFracture(side: Side, m: { up?: number; excised?: "removed" | "lowered" } = {}): FractureSpec {
  const [MAIN, SECOND, THIRD] = m.up ? AO_33_TINTS : [];
  const bone = `patella_${side}`;
  if (m.excised) return { bone, osteotomy: true, fragments: [{ planes: [LOWER_POLE], removed: true }, { planes: [], shift: [0, m.excised === "lowered" ? -7 : (m.up ?? 0), 0] }] };
  const up = m.up ?? 0;
  const spread = up ? 1 : 0;
  return {
    bone,
    fragments: [
      { planes: [LOWER_POLE, { n: [1, 0.25, 0], k: 0 }], shift: [1.6 * spread, 0.5 * spread, 0.8 * spread], tint: MAIN },
      { planes: [LOWER_POLE, { n: [0, -1, 0], k: 14 }], shift: [0, -0.8 * spread, 0], tint: THIRD },
      { planes: [LOWER_POLE], shift: [-1.8 * spread, 1 * spread, 0.4 * spread], tint: SECOND },
      { planes: [], rotate: [-up * 0.3, 0, 0], shift: [0, up, up * 0.15] },
    ],
  };
}

/** シンディング・ラーセン・ヨハンソン病。膝蓋骨の下の端の骨が、腱に引かれて細かく分かれる (大きさと隙間は推定) */
export function apexApophysitis(side: Side): FractureSpec {
  const tint = SMALL_FRAGMENT;
  const [fleck] = SLEEVE.fleck;
  return {
    bone: `patella_${side}`,
    fragments: [
      { planes: [{ ...fleck, k: 14.5 }, { n: [1, 0, 0], k: 0.6 }], shift: [0.5, -1.6, 0.4], tint },
      { planes: [{ ...fleck, k: 14.5 }], shift: [-0.5, -1.2, 0.2], tint },
      { planes: [] },
    ],
  };
}

/** 分裂膝蓋骨の骨片の境目。外上方の角 (Saupe III 型) を切り取る面で、骨片は正面の面積の約 1 割 (推定) */
const BIPARTITE = { n: [0.8, 0.6, 0] as Local, k: 14.6, thickness: 1.8 };

/** 分裂膝蓋骨。癒合しなかった外上方の骨片が、線維軟骨の層でつながっている。excised: 骨片と軟骨を取り除いた状態 */
export function bipartitePatella(side: Side, m: { excised?: boolean } = {}): FractureSpec {
  const { n, k, thickness } = BIPARTITE;
  const removed = m.excised;
  return { bone: `patella_${side}`, fragments: [{ planes: [{ n, k }], removed }, { planes: [{ n, k: k - thickness }], ...(removed ? { removed } : { material: "cartilage" as const }) }, { planes: [] }] };
}

/** 膝蓋腱断裂で、膝蓋骨が大腿四頭筋に引かれて上がる。up: 上がる量 (大腿四頭筋腱の断裂で下がるときは負)、forward: 大腿骨の前面に乗って前へ出る量 (mm)、tilt: 下端が前へ起きる角度 (度)。 */
export function patellaAlta(side: Side, m: { up?: number; forward?: number; tilt?: number } = {}): FractureSpec {
  return { bone: `patella_${side}`, fragments: [{ planes: [], rotate: [-(m.tilt ?? 0), 0, 0], shift: [0, m.up ?? 0, m.forward ?? 0] }] };
}

/** 肘頭の疲労骨折 (斜めの型) の線の中心と向き。内側の関節面から、背側・外側の近位へ上がる (推定) */
const OLECRANON_STRESS = { at: [-2, -1, -4] as Local, n: normalize([-0.42, 0.85, 0.32]) };
export function olecranonStressFracture(side: Side): FractureSpec {
  const { at, n } = OLECRANON_STRESS;
  const k = dot(n, at);
  return { bone: `ulna_${side}`, frame: `elbow_${side}`, fragments: [{ planes: [{ n, k: k - 0.7 }, { n: scale(n, -1) as Local, k: -k - 0.7 }], material: "stress" }] };
}
/** 肘頭の先から尺骨の髄腔へ入れるヘッドレススクリュー 2 本 [入口, 先] (推定。骨の中に収まることをメッシュで確かめた) */
export const OLECRANON_STRESS_SCREWS: Record<1 | 2, [Local, Local]> = { 1: [[-1.8, 7.5, -4.5], [3, -27, -0.8]], 2: [[4, 7, -5], [8, -26, 0]] };
/** 肘頭骨折の面: 滑車切痕の底から、後ろの皮質へ少し下りる (推定)。表側が肘頭の骨片 */
const OLECRANON_SPLIT: CutPlane = { n: [0, 0.94, -0.34], k: 0 };

/** 肘頭骨折。gap: 上腕三頭筋に引かれて肘頭の骨片が上がる量、back: 後ろへ動く量 (mm)、tilt: 後ろが開く角度 (度)。 */
export function olecranonFracture(side: Side, m: { gap?: number; back?: number; tilt?: number } = {}): FractureSpec {
  const { gap = 0, back = 0, tilt = 0 } = m;
  return { bone: `ulna_${side}`, frame: `elbow_${side}`, fragments: [{ planes: [OLECRANON_SPLIT], pivot: [0, 0, 0], rotate: [tilt, 0, 0], shift: [0, gap, -back] }, { planes: [] }] };
}

/** 肘の内側側副靱帯の断裂で、腕橈関節を支点に肘の内側が開く (valgus: 外反の角度。度)。肘頭が肘頭窩の壁に当たらないように、外へ 1 mm ずらす。前腕と手がまとまって動く。 */
export function medialElbowOpening(side: Side, valgus: number): FractureSpec[] {
  const move: FragmentSpec = { planes: [], pivot: [20, -6, 8], rotate: [0, 0, valgus], shift: [1, 0, 0] };
  return ["ulna", "radius", ...HAND_BONES].map((b) => ({ bone: `${b}_${side}`, frame: `elbow_${side}`, fragments: [move] }));
}

/** 鉤状突起の先の骨片 (Regan-Morrey II 型) と、橈骨頭の前外側の骨片 (`RADIAL_FRAGMENT` を肘の座標に直したもの)。推定 */
const CORONOID_TIP: CutPlane = { n: [0, 0.35, 0.94], k: 10 };
const RADIAL_FRONT: CutPlane[] = [{ n: [0.581, 0.315, 0.751], k: 20 }, { n: [0.205, 0.987, 0.029], k: -12.2 }];

/**
 * 肘の後方脱臼。尺骨と橈骨が手ごと後ろ上・外側へ外れ、軽く曲がる。amount: 0 で整復位、1 で脱臼。
 * triad: 鉤状突起と橈骨頭が割れ、骨片が関節の前に残る (terrible triad)。動く量は推定。
 */
export function elbowDislocation(side: Side, m: { amount?: number; triad?: boolean; /** 整復で前腕を引く距離 (mm) と、脱臼の後ろ・上への残り (0–1。既定は amount) */ pull?: number; bend?: number } = {}): FractureSpec[] {
  const t = m.amount ?? 1;
  const move: FragmentSpec = { planes: [], pivot: [0, 0, 10], rotate: [-(m.bend ?? 25 * t), 0, 0], shift: [6 * t, 8 * t - (m.pull ?? 0), -31 * t] };
  const left: Record<string, FragmentSpec> = {
    ulna: { planes: [CORONOID_TIP], pivot: [4, -9, 18], rotate: [-20 * t, 0, 0], shift: [-9 * t, -3 * t, 9 * t] },
    radius: { planes: RADIAL_FRONT, pivot: [28, -10, 18], rotate: [30 * t, 0, -10 * t], shift: [5 * t, 0, 13 * t] },
  };
  return ["ulna", "radius", ...HAND_BONES].map((b) => ({ bone: `${b}_${side}`, frame: `elbow_${side}`, fragments: m.triad && left[b] ? [left[b], move] : [move] }));
}

/** Mason 分類の図の骨片の色 (前外側の骨片、内側の骨片、うしろの骨片) */
export const MASON_TINTS = ["#e9b949", "#5fa8d3", "#d98e73"] as const;
/**
 * 橈骨頭骨折の Mason 分類 (IV 型は Johnston の追加)。
 * 0: 骨折の前、1: ずれは 1 mm、2: 前外側の骨片が 3 mm 落ち込む、3: 橈骨頭の全体が砕ける、4: 肘の脱臼を伴う。動きの量は推定。
 */
export function masonFracture(side: Side, type: 0 | 1 | 2 | 3 | 4): FractureSpec[] {
  const tint = (spec: FractureSpec): FractureSpec => ({ ...spec, fragments: spec.fragments.map((x, i) => (i < spec.fragments.length - 1 ? { ...x, tint: MASON_TINTS[i] } : x)) });
  if (type === 0) return [];
  if (type === 3) return [tint(comminutedRadialHead(side))];
  if (type < 3) return [tint(radialHeadFracture(side, { drop: type === 1 ? 1 : 3 }))];
  // 橈骨は骨片を残して外れ、尺骨は割れずに外れる
  const plain = elbowDislocation(side);
  return elbowDislocation(side, { triad: true }).map((x, i) => (x.bone === `radius_${side}` ? tint(x) : plain[i]));
}

/** 肘の曲げ伸ばし。滑車の中心を軸に、前腕と手を deg 度だけ曲げる (軸の位置は、モデルの滑車の矢状断に合わせた値)。 */
export function elbowFlexion(side: Side, deg: number): FractureSpec[] {
  return ["ulna", "radius", ...HAND_BONES].map((b) => ({ bone: `${b}_${side}`, frame: `elbow_${side}`, fragments: [{ planes: [], pivot: [0, 3, 11], rotate: [-deg, 0, 0] }] }));
}

/** 上腕骨遠位部骨折の面 (肘の局所座標)。骨幹の下の端は肘頭窩のすぐ上でくさび形になり、その下は滑車の溝で内側と外側の柱に分かれる (推定) */
const HUMERAL_WEDGE: CutPlane[] = [{ n: [0.42, 0.907, 0], k: 24.6 }, { n: [-0.42, 0.907, 0], k: 22.5 }];
const TROCHLEAR_SPLIT: CutPlane = { n: [-1, 0, 0], k: -2.5 };

/**
 * 膝蓋骨の外側への脱臼。外側顆を越えて外側へずれ、前面が外側を向くように倒れる。
 * amount: 0 で正常、1 で完全な脱臼。動く量は推定。
 */
export function patellarDislocation(side: Side, amount = 1): FractureSpec {
  return { bone: `patella_${side}`, fragments: [{ planes: [], rotate: [0, 58 * amount, 0], shift: [35 * amount, 3 * amount, -8 * amount] }] };
}

/**
 * 上腕骨遠位部の関節内骨折 (骨幹・内側の柱・外側の柱の 3 つ)。spread: 2 つの柱がそれぞれ外へ離れる量、up: 骨幹に対して上がる量 (mm)、
 * turn: 前腕の筋に引かれて上顆が下がる角度 (度)。
 */
export function distalHumerusFracture(side: Side, m: { spread?: number; up?: number; turn?: number } = {}): FractureSpec {
  const { spread = 0, up = 0, turn = 0 } = m;
  return {
    bone: `humerus_${side}`,
    frame: `elbow_${side}`,
    fragments: [
      { planes: HUMERAL_WEDGE },
      { planes: [TROCHLEAR_SPLIT], pivot: [-8, 6, 8], rotate: [0, 0, turn], shift: [-spread, up, 0] },
      { planes: [], pivot: [14, 6, 8], rotate: [0, 0, -turn], shift: [spread, up, 0] },
    ],
  };
}

/** 人工肘関節の骨切り: 上腕骨は内外の柱を残して滑車のある中央を四角く切り取り、橈骨頭も切る (範囲は推定) */
export function totalElbowCuts(side: Side): FractureSpec[] {
  const middle: FragmentSpec = { planes: [{ n: [1, 0, 0], k: -8.5 }, { n: [-1, 0, 0], k: -17.5 }, { n: [0, -1, 0], k: -25 }], removed: true };
  return [{ bone: `humerus_${side}`, frame: `elbow_${side}`, osteotomy: true, fragments: [middle, { planes: [] }] }, comminutedRadialHead(side, { resected: true })];
}

/** 上腕骨骨幹部の遠位 1/3 の斜めの骨折 (Holstein-Lewis 骨折)。外側ほど高いので、遠位の骨片の先が外側に残る (高さと傾きは推定) */
const HUMERAL_SHAFT: CutPlane = { n: [-0.74, 0.62, 0.26], k: -112 };

/** 骨幹の中央の、短い斜めの骨折 (高さと傾きは推定) */
const HUMERAL_MIDSHAFT: CutPlane = { n: [-0.3, 0.94, 0.16], k: -120 };

/**
 * 上腕骨骨幹部骨折。遠位の骨片が前腕ごと、上と外側へずれる。
 * lateral・up・back: 外側・上・後ろへのずれ (mm)、varus: 内反 (度)。
 */
export function humeralShaftFracture(side: Side, m: { lateral?: number; up?: number; back?: number; varus?: number; /** 骨幹の中央の、ほぼ横の骨折にする */ middle?: boolean } = {}): FractureSpec[] {
  const move: FragmentSpec = { planes: [], pivot: m.middle ? [17, -122, 0] : [24, -165, 0], rotate: [0, 0, -(m.varus ?? 0)], shift: [m.lateral ?? 0, m.up ?? 0, -(m.back ?? 0)] };
  const frame = `humerus_${side}`;
  return [
    { bone: frame, fragments: [{ planes: [m.middle ? HUMERAL_MIDSHAFT : HUMERAL_SHAFT] }, move] },
    ...["ulna", "radius"].map((b): FractureSpec => ({ bone: `${b}_${side}`, frame, fragments: [move] })),
  ];
}

/** 上腕骨顆上骨折の面: 肘頭窩を通り、前の下から後ろの上へ斜めに抜ける (推定。pipeline/supracondylar.py と同じ面)。これより上が骨幹 */
const SUPRACONDYLAR: CutPlane = { n: [0, 0.94, 0.342], k: 28.6 };

/**
 * 上腕骨顆上骨折 (伸展型)。遠位の骨片が前腕と手ごと後ろへずれ、後ろへ倒れる。
 * back・medial・up: 後ろ・内側・上へのずれ (mm)、extend: 後ろへ倒れる角度 (度)。
 */
export function supracondylarFracture(side: Side, m: { back?: number; medial?: number; up?: number; extend?: number } = {}): FractureSpec[] {
  const move: FragmentSpec = { planes: [], pivot: [0, 30, -7], rotate: [m.extend ?? 0, 0, 0], shift: [-(m.medial ?? 0), m.up ?? 0, -(m.back ?? 0)] };
  const frame = `elbow_${side}`;
  return [
    { bone: `humerus_${side}`, frame, fragments: [{ planes: [SUPRACONDYLAR] }, move] },
    ...["ulna", "radius", ...HAND_BONES].map((b): FractureSpec => ({ bone: `${b}_${side}`, frame, fragments: [move] })),
  ];
}

/**
 * 上腕骨顆上骨折の Gartland 分類 (伸展型)。I: ずれなし、2: IIA (後ろの皮質がつながり、後ろへ倒れる)、3: IIB (ねじれも加わる)、4: III (離れる)。
 * 角度とずれは推定。
 */
export function gartlandFracture(side: Side, type: 1 | 2 | 3 | 4): FractureSpec[] {
  if (type === 4) return supracondylarFracture(side, { back: 14, medial: 6, up: 7, extend: 18 });
  // 後ろの皮質のふち (蝶番)
  const hinge: Local = [0, 34, -10];
  const move: FragmentSpec = { planes: [], pivot: hinge, rotate: type === 1 ? [0, 0, 0] : [18, type === 3 ? -14 : 0, 0], shift: type === 1 ? [0, -0.8, 0] : type === 3 ? [-3, 0, -2] : [0, 0, 0] };
  return supracondylarFracture(side).map((f, i) => ({ ...f, fragments: i ? [move] : [f.fragments[0], move] }));
}

/** 内反肘と矯正骨切り。角度・曲がる範囲・内側の支点・くさびの面。pipeline/cubitus_varus.py と同じ (推定) */
const CUBITUS_VARUS = 30;
const CUBITUS_HINGE: Local = [-12, 50, 0];
/** 支点を通り、外側が deg 度だけ上がる面の法線 */
const cubitusPlane = (deg: number): CutPlane => {
  const r = (deg * Math.PI) / 180;
  const n: Local = [-Math.sin(r), Math.cos(r), 0];
  return { n, k: n[0] * CUBITUS_HINGE[0] + n[1] * CUBITUS_HINGE[1] };
};

/**
 * 内反肘 (顆上骨折の変形治癒) と、外側閉じくさび骨切り。上腕骨の遠位が内反に曲がり、前腕と手が付いてくる。
 * closed: くさびを閉じた割合 (0: 切っただけ、1: 閉じた)。省略すると骨切りしない。
 */
export function cubitusVarus(side: Side, closed?: number): FractureSpec[] {
  const frame = `elbow_${side}`;
  const bend = { from: 60, to: 26, angle: -CUBITUS_VARUS };
  const move: FragmentSpec = { planes: [], pivot: CUBITUS_HINGE, rotate: [0, 0, CUBITUS_VARUS * (closed ?? 0)] };
  const cut: FragmentSpec[] = closed === undefined ? [] : [{ planes: [cubitusPlane(CUBITUS_VARUS / 2)] }, { planes: [cubitusPlane(-CUBITUS_VARUS / 2)], removed: true }];
  return [
    { bone: `humerus_${side}`, frame, bend, osteotomy: true, fragments: [...cut, move] },
    ...["ulna", "radius", ...HAND_BONES].map((b): FractureSpec => ({ bone: `${b}_${side}`, frame, bend, osteotomy: true, fragments: [move] })),
  ];
}

/** 上腕骨外側顆骨折の面: 外側の骨幹端から斜め下へ進み、滑車の溝で関節に出る (Milch II 型。推定)。これより外側が骨片 */
const LATERAL_CONDYLE: CutPlane = { n: [0.79, -0.61, 0], k: 9 };

/** 小児の上腕骨外側顆骨折。out・down・front: 骨片の外・下・前へのずれ (mm)、turn: 伸筋に引かれて骨折面が上を向く回転 (度)。 */
export function lateralCondyleFracture(side: Side, m: { out?: number; down?: number; front?: number; turn?: number } = {}): FractureSpec {
  return {
    bone: `humerus_${side}`,
    frame: `elbow_${side}`,
    fragments: [{ planes: [LATERAL_CONDYLE], pivot: [24, 6, 6], rotate: [0, 0, -(m.turn ?? 0)], shift: [m.out ?? 0, -(m.down ?? 0), m.front ?? 0] }, { planes: [] }],
  };
}

/** 上腕骨内側上顆の裂離の面: 内側上顆の付け根を、骨端線に沿って斜めに通る (推定)。これより内側が骨片 */
const MEDIAL_EPICONDYLE: CutPlane = { n: [-0.94, -0.33, 0.05], k: 17.5 };

/** 小児の上腕骨内側上顆骨折。肘が外反し (valgus: 度)、内側側副靱帯の付いた内側上顆が前腕といっしょに下へ離れる。front: 屈筋に引かれて前へ動く量 (mm) */
export function medialEpicondyleFracture(side: Side, m: { valgus?: number; front?: number } = {}): FractureSpec[] {
  const valgus = m.valgus ?? 0;
  const arm = valgus ? medialElbowOpening(side, valgus) : [];
  const move = medialElbowOpening(side, valgus)[0].fragments[0];
  return [{ bone: `humerus_${side}`, frame: `elbow_${side}`, fragments: [{ ...move, planes: [MEDIAL_EPICONDYLE], shift: [valgus ? 1 : 0, 0, m.front ?? 0] }, { planes: [] }] }, ...arm];
}

/** 有鈎骨の鉤骨折。鉤の付け根で折れ、骨片が手のひらの側へ少し離れて橈側へ傾く (amount: 1。量は推定)。removed で骨片を取り除いた状態 */
export function hookOfHamateFracture(side: Side, m: { amount?: number; removed?: boolean } = {}): FractureSpec {
  const t = m.amount ?? 1;
  return { bone: `hamate_${side}`, fragments: [{ planes: [{ n: [0, 0, 1], k: 10.5 }], pivot: [-25, -67, 10.5], rotate: [0, 9 * t, 0], shift: [0.8 * t, 0, 1.8 * t], ...(m.removed && { removed: true }) }, { planes: [] }] };
}

/**
 * 三角骨の背側の小さな骨片の骨折 (chip fracture)。背側に張り出した角の先 (厚さ約 2 mm) が、手の甲の側へ離れる (amount: 1)。
 * 骨折線の位置とずれは推定
 */
export function dorsalTriquetrumFracture(side: Side, amount = 1): FractureSpec {
  return { bone: `triquetrum_${side}`, fragments: [{ planes: [{ n: [0, 0, -1], k: -4.6 }], pivot: [-28.5, -58, 4.6], rotate: [-5 * amount, 0, 0], shift: [0, 1 * amount, -1.8 * amount] }, { planes: [] }] };
}

// ------------------------------------------------------------ 骨盤輪

/** 仙骨の縦骨折 (Denis II) の面: 上は仙骨翼の付け根、S1・S2 の前仙骨孔を通り、その下で外側の縁へ抜ける。寛骨の局所座標で書く */
const SACRAL_SPLIT: CutPlane[] = [{ n: [0.964, -0.265, 0], k: -80.6 }, { n: [0.33, 0.944, 0], k: 3.7 }];
/** 半骨盤が回る中心 (仙腸関節) */
const SI_PIVOT: Local = [-32, 75, -30];

/**
 * 仙骨の縦骨折と恥骨結合の離開。骨折線より外側の仙骨は、寛骨と一緒に動く。
 * up: 半骨盤の上への転位、back: 後ろへの転位 (mm)、open: 前が外へ開く回旋 (度)。
 */
export function pelvicRingInjury(side: Side, m: { up?: number; back?: number; open?: number } = {}): FractureSpec[] {
  const bone = `hip_${side}`;
  const move: Pick<FragmentSpec, "pivot" | "rotate" | "shift"> = { pivot: SI_PIVOT, rotate: [0, m.open ?? 0, 0], shift: [0, m.up ?? 0, -(m.back ?? 0)] };
  return [
    { bone: "sacrum", frame: bone, fragments: [{ planes: SACRAL_SPLIT, ...move }, { planes: [] }] },
    { bone, fragments: [{ planes: [], ...move }] },
  ];
}

/** 第5腰椎の左の横突起の先 (腸腰靱帯が付く。左の寛骨の局所座標。位置は推定) */
const L5_TRANSVERSE: CutPlane = { n: [1, 0, 0], k: -56 };

/**
 * 腰仙部の移行椎 (Castellvi IIa 型、左)。第5腰椎の左の横突起が下へ大きくなり、仙骨翼に触れて関節のようになる。
 * amount: 大きさ (0 で正常、1 で仙骨翼に触れる。形は推定)、resected: 横突起を付け根の外側で切り取ったあと。
 */
export function transitionalVertebra(amount = 1, m: { resected?: boolean } = {}): FractureSpec {
  return {
    bone: "L5",
    frame: "hip_L",
    osteotomy: true,
    bump: { center: [-43, 113, -22], dir: [0, -1, 0], half: 0, radius: 27, rise: 14.5, swell: true, amount, fine: true },
    fragments: [{ planes: [L5_TRANSVERSE], ...(m.resected && { removed: true }) }, { planes: [] }], // 横突起は、見分けやすいように色を付ける (fragments.ts)
  };
}

/**
 * 垂直剪断型の骨盤輪損傷 (左)。仙腸関節と恥骨結合が外れて半骨盤が真上へずれ、腸腰靱帯に引かれて第5腰椎の横突起がはがれる。
 * up: 上へのずれ、back: 後ろへのずれ (mm)。
 */
export function verticalShearInjury(m: { up?: number; back?: number } = {}): FractureSpec[] {
  const { up = 0, back = 0 } = m;
  return [
    { bone: "hip_L", fragments: [{ planes: [], shift: [2 * Math.sign(up), up, -back] }] },
    { bone: "L5", frame: "hip_L", fragments: [{ planes: [L5_TRANSVERSE], pivot: [-56, 105, -30], rotate: [0, 0, up * 0.7], shift: [2 * Math.sign(up), up * 0.4, 0] }, { planes: [] }] },
  ];
}

/** Denis 分類の図の色: 仙骨翼 (I)・仙骨孔 (II)・仙骨管 (III) */
export const DENIS_TINTS = ["#8fc1e3", "#e9b949", "#d98e73"] as const;
/** 仙骨孔の列に沿う面 (左)。k が大きいほど外側。仙骨孔の外側の縁と内側の縁は、骨の形から決めた推定 */
const foraminal = (k: number): CutPlane => ({ n: [0.964, -0.265, 0], k });
const DENIS_EDGE = { outer: -73, inner: -87.5 };
/** 正中 (寛骨の座標の l が -88) で左右を入れ替えた面 */
const mirrored = ({ n, k }: CutPlane): CutPlane => ({ n: [-n[0], n[1], n[2]], k: k - n[0] * -176 });

/**
 * 仙骨骨折の Denis 分類 (左)。
 * 0: 折れる前。3 つの区域を色で分ける、1: 仙骨翼、2: 仙骨孔を通る、3: 仙骨管を縦に通る、4: 両側の縦の骨折に横骨折が加わる (U 型)。動きの量は推定。
 */
export function denisFracture(type: 0 | 1 | 2 | 3 | 4): FractureSpec[] {
  const [frame, bone] = ["hip_L", "sacrum"];
  const [ala, foramen, canal] = DENIS_TINTS;
  if (type === 0) {
    const low: CutPlane = { n: [0, 1, 0], k: 5 };
    const [outer, inner] = [foraminal(DENIS_EDGE.outer), foraminal(DENIS_EDGE.inner)];
    // 仙骨孔の列は下で寄り合うので、正中の 10 mm は仙骨管として残す
    const middle: CutPlane = { n: [1, 0, 0], k: -93 };
    return [{ bone, frame, fragments: [{ planes: [flip(low)] }, { planes: [low, middle, mirrored(middle)], tint: canal }, ...[outer, mirrored(outer)].map((p): FragmentSpec => ({ planes: [p, low], tint: ala })), ...[inner, mirrored(inner)].map((p): FragmentSpec => ({ planes: [p, low], tint: foramen })), { planes: [], tint: canal }] }];
  }
  if (type === 4) return spinopelvicDissociation({ kyphosis: 20, down: 2, back: 5 }).map((x) => (x.bone === bone ? { ...x, fragments: [{ ...x.fragments[0], tint: canal }, x.fragments[1]] } : x));
  const move: Pick<FragmentSpec, "pivot" | "rotate" | "shift"> = type === 1 ? { pivot: SI_PIVOT, rotate: [0, 0, 0], shift: [4, 3, 0] } : type === 2 ? { pivot: SI_PIVOT, rotate: [0, 0, 0], shift: [3, 9, -4] } : { pivot: [-87, 60, -62], rotate: [0, 9, 0], shift: [1, 0, 0] };
  const planes: CutPlane[] = type === 1 ? ALAR_SPLIT : type === 2 ? SACRAL_SPLIT : [{ n: [1, 0, 0], k: -87 }];
  return [
    { bone, frame, fragments: [{ planes, ...move, tint: DENIS_TINTS[type - 1] }, { planes: [] }] },
    { bone: frame, fragments: [{ planes: [], ...move }] },
  ];
}

export type OdontoidType = "I" | "IIA" | "IIB" | "IIC" | "III";
/** 歯突起骨折の分類の図で、折れた骨片に付ける色 */
export const ODONTOID_TINT = "#e9b949";
/** 歯突起と椎体だけ (両わきの上関節面と、うしろの椎弓・棘突起を残す) */
const DENS_WIDTH: CutPlane[] = [{ n: [0, 0, 1], k: -9 }, { n: [1, 0, 0], k: -6 }, { n: [-1, 0, 0], k: -6 }];
/**
 * 歯突起骨折の分類 (Anderson–D'Alonzo の I〜III と、Grauer による II 型の細分)。軸椎の椎体の中心からの座標 (l: 左, u: 上, a: 前)。
 * I: 先端。IIA: 基部を水平に、ずれなし。IIB: 前の上から後ろの下へ (後ろへずれる)。IIC: 前の下から後ろの上へ (前へずれる)。III: 椎体に及ぶ。
 * II 型と III 型では、横靱帯が保たれている図として、環椎も骨片と一緒に動く。線の角度とずれは推定
 */
export function odontoidFracture(type: OdontoidType): FractureSpec[] {
  const spec: Record<OdontoidType, { planes: CutPlane[]; shift: Local }> = {
    I: { planes: [{ n: [0.35, 0.869, 0.35], k: 17.6 }], shift: [0.8, 2, 0.8] },
    IIA: { planes: [{ n: [0, 1, 0], k: 12 }, ...DENS_WIDTH], shift: [0, 0.6, 0] },
    IIB: { planes: [{ n: [0, 0.857, -0.515], k: 10.6 }, ...DENS_WIDTH], shift: [0, -1.4, -3.6] },
    IIC: { planes: [{ n: [0, 0.857, 0.515], k: 10.6 }, ...DENS_WIDTH], shift: [0, -1.4, 3.6] },
    III: { planes: [{ n: [0, 0, 1], k: -9 }, { n: [0, 1, 0], k: 3 }, { n: [-0.6, 0.8, 0], k: -0.6 }, { n: [0.6, 0.8, 0], k: -0.6 }], shift: [0, 0.8, 2.5] },
  };
  const { planes, shift } = spec[type];
  return [
    { bone: "C2", fragments: [{ planes, shift, tint: ODONTOID_TINT }, { planes: [] }] },
    ...(type === "I" ? [] : [{ bone: "C1", frame: "C2", fragments: [{ planes: [], shift }] }]),
  ];
}

export type AoSpineType = "A0" | "A1" | "A2" | "A3" | "A4" | "B1" | "B2" | "B3" | "C";
/** 胸腰椎の AO 分類の図の色: 折れた骨 (上の終板の側)、下の終板の側 */
export const AO_SPINE_TINTS = ["#e9b949", "#d9534f"] as const;
/** T12/L1 の関節の中心 (L1 の椎体の中心からの座標) */
export const T12_JOINT: Local = [-0.7, 15.4, -0.8];
/** 椎体だけ (椎弓根と椎弓を除く) */
const BODY: CutPlane = { n: [0, 0, 1], k: -17 };
const above = (u: number): CutPlane => ({ n: [0, 1, 0], k: u });
const below = (u: number): CutPlane => ({ n: [0, -1, 0], k: -u });
/** 後壁の中央の骨片 */
const BACK_WALL: CutPlane[] = [BODY, above(0), { n: [0, 0, -1], k: 5 }, { n: [1, 0, 0], k: -9 }, { n: [-1, 0, 0], k: -9 }];
/** 椎体の前上の角 (後壁は残る) */
const FRONT_CORNER: CutPlane = { n: [0, 0.873, 0.489], k: 6.5 };

/**
 * 胸腰椎損傷の AO Spine 分類 (L1 の骨折と T12/L1 の動き)。座標は L1 の椎体の中心から (l: 左, u: 上, a: 前)。
 * T12 より上は、hinge のまわりの屈曲 (+) と shift で動く。骨片の形と動く量は推定
 */
export function aoSpineInjury(type: AoSpineType): { joints: { T12?: { flexion: number; anteriorShift: number; cranialShift: number; lateralShift: number } }; fractures: FractureSpec[] } {
  const [UPPER, LOWER] = AO_SPINE_TINTS;
  const corner: FragmentSpec = { planes: [FRONT_CORNER], pivot: [0, 12, -8], rotate: [9, 0, 0], shift: [0, -0.5, 1.5], tint: UPPER };
  const spec: Record<AoSpineType, { fragments: FragmentSpec[]; top?: { hinge: Local; flexion: number; shift?: Local } }> = {
    A0: { fragments: [{ planes: [{ n: [0, 0, -1], k: 50 }], shift: [0, -3, -2], tint: UPPER }] },
    A1: { fragments: [corner], top: { hinge: [0, 12, -10], flexion: 8 } },
    A2: { fragments: [{ planes: [{ n: [0, 0, 1], k: 1 }], shift: [0, 0, 5], tint: UPPER }] },
    A3: {
      fragments: [
        { planes: BACK_WALL, shift: [0, -3, -6], tint: UPPER },
        { planes: [BODY, above(0)], shift: [0, -4, 2], tint: UPPER },
      ],
      top: { hinge: [0, 12, -16], flexion: 5, shift: [0, -3.5, 0] },
    },
    A4: {
      fragments: [
        { planes: BACK_WALL, shift: [0, -4, -8], tint: UPPER },
        { planes: [BODY, above(0)], shift: [0, -6, 2.5], tint: UPPER },
        { planes: [BODY, below(0)], shift: [0, 0, 4.5], tint: LOWER },
      ],
      top: { hinge: [0, 12, -16], flexion: 6, shift: [0, -5.5, 0] },
    },
    B1: { fragments: [{ planes: [{ n: [0, 0.991, -0.131], k: -2.2 }], pivot: [0, 0, 17], rotate: [15, 0, 0], tint: UPPER }], top: { hinge: [0, 0, 17], flexion: 15 } },
    B2: { fragments: [corner], top: { hinge: [0, 12, 0], flexion: 17, shift: [0, 1, 1] } },
    B3: { fragments: [], top: { hinge: [0, 14, -18], flexion: -13 } },
    C: { fragments: [corner], top: { hinge: [0, 12, 0], flexion: 10, shift: [0, 3, 13] } },
  };
  const { fragments, top } = spec[type];
  if (!top) return { joints: {}, fractures: [{ bone: "L1", fragments: [...fragments, { planes: [] }] }] };
  // 関節の中心のまわりの回転に直す: p → R(p − hinge) + hinge + shift
  const r = (top.flexion * Math.PI) / 180;
  const [u, a] = [T12_JOINT[1] - top.hinge[1], T12_JOINT[2] - top.hinge[2]];
  const [l, du, da] = top.shift ?? [0, 0, 0];
  return {
    joints: { T12: { flexion: top.flexion, lateralShift: l, cranialShift: u * Math.cos(r) - a * Math.sin(r) - u + du, anteriorShift: u * Math.sin(r) + a * Math.cos(r) - a + da } },
    fractures: fragments.length ? [{ bone: "L1", fragments: [...fragments, { planes: [] }] }] : [],
  };
}

export type LevineEdwardsType = "I" | "II" | "IIa" | "III";
/** 軸椎関節突起間骨折の分類の図で、後ろに残る椎弓の側に付ける色 */
export const HANGMAN_TINT = "#e9b949";
/** C2/3 の関節の中心 (軸椎の椎体の中心からの座標)。Pose の屈曲と同じ軸 */
const C2_JOINT: Local = [0.5, -9.2, 0.2];
/** 各型の動き: 椎体の屈曲 (度) と前方転位 (mm)、椎弓の側が C3 に対して動く量 (III 型だけ。椎間関節が前上へ乗り上げる)。推定 */
export const LEVINE_EDWARDS: Record<LevineEdwardsType, { flexion: number; shift: number; arch?: { flexion: number; shift: Local } }> = {
  I: { flexion: 0, shift: 2 },
  II: { flexion: 14, shift: 5 },
  IIa: { flexion: 22, shift: 1 },
  III: { flexion: 18, shift: 7, arch: { flexion: 14, shift: [0, 0, 8] } },
};
/**
 * 軸椎関節突起間骨折 (ハングマン骨折) の Levine–Edwards 分類。椎体は歯突起・環椎ごと Pose で動き、
 * 椎弓と下関節突起の骨片はその動きを打ち消して C3 の上に残る (III 型は乗り上げる)
 */
export function levineEdwards(type: LevineEdwardsType): { joints: { C2: { flexion: number; anteriorShift: number } }; fracture: FractureSpec } {
  const { flexion, shift, arch } = LEVINE_EDWARDS[type];
  const r = (-flexion * Math.PI) / 180;
  const [l, u, a] = [arch?.shift[0] ?? 0, arch?.shift[1] ?? 0, (arch?.shift[2] ?? 0) - shift];
  return {
    joints: { C2: { flexion, anteriorShift: shift } },
    fracture: {
      bone: "C2",
      fragments: [
        {
          planes: [{ n: [0, 0, -1], k: 8.1 }, { n: [0, -0.6, -0.8], k: 8.68 }],
          pivot: C2_JOINT,
          rotate: [(arch?.flexion ?? 0) - flexion, 0, 0],
          shift: [l, u * Math.cos(r) - a * Math.sin(r), u * Math.sin(r) + a * Math.cos(r)],
          tint: HANGMAN_TINT,
        },
        { planes: [] },
      ],
    },
  };
}

export type FacetFractureType = "F1" | "F2" | "F3";
export const FACET_TINT = "#e9b949";
/** 左の外側塊 (椎体の中心を原点とする座標): 椎弓板の外側で、椎弓根より後ろ (推定) */
const LATERAL_MASS: CutPlane[] = [{ n: [1, 0, 0], k: 12.5 }, { n: [0, 0, -1], k: 10.5 }];
/**
 * 中下位頸椎の椎間関節の骨折 (AO Spine の F 型)。C6 の左。F1: 上関節突起の先の小さな骨片でずれない。
 * F2: 外側塊の高さの 40% を超える骨片がずれる。F3: 椎弓根と椎弓板で折れ、外側塊が浮く。骨片の大きさとずれは推定
 */
export function cervicalFacetFracture(type: FacetFractureType): FractureSpec {
  const [l, a]: CutPlane[] = [{ n: [1, 0, 0], k: 12.5 }, { n: [0, 0, -1], k: 7 }];
  const pieces: Record<FacetFractureType, FragmentSpec> = {
    F1: { planes: [l, a, { n: [0, 0.94, 0.34], k: 3 }], pivot: [18, 6, -13], shift: [0.2, 0.7, 0.2] },
    F2: { planes: [l, a, { n: [0, 0.94, 0.34], k: -2.5 }], pivot: [18, 2, -13], rotate: [14, 0, 0], shift: [0.5, 2, 2.5] },
    F3: { planes: LATERAL_MASS, pivot: [18, 0, -15], rotate: [16, 0, 0], shift: [2.5, 0, -1.5] },
  };
  return { bone: "C6", fragments: [{ ...pieces[type], tint: FACET_TINT }, { planes: [] }] };
}

/** 開くときの蝶番: 仙腸関節の後ろの縁 (後ろの靱帯が残っているため。推定) */
const SI_HINGE: Local = [-38, 75, -60];

/** 恥骨結合が離れ、半骨盤が本を開くように外へ回る損傷 (APC II 型)。open: 外へ開く角度 (度) */
export const openBookInjury = (side: Side, open: number): FractureSpec[] => [{ bone: `hip_${side}`, fragments: [{ planes: [], pivot: SI_HINGE, rotate: [0, open, 0] }] }];

/** 仙骨翼の縦の骨折: 仙骨孔より外側 (推定)。寛骨の局所座標で書く */
const ALAR_SPLIT: CutPlane[] = [{ n: [0.964, -0.265, 0], k: -71.9 }, { n: [0.33, 0.944, 0], k: 3.7 }];
/** 恥骨の上下の枝の骨折より内側 (推定) */
const PUBIC_BODY: CutPlane[] = [{ n: [-1, 0, 0], k: 50 }, { n: [0, 0, 1], k: -10 }, { n: [0, -1, 0], k: -35 }];

/**
 * 脆弱性骨盤骨折: 仙骨翼の縦の骨折と、同じ側の恥骨の上下の枝の骨折。間の半骨盤が内側へわずかに回る。
 * inward: 内へ回る角度 (度)、up: 上へのずれ、out: 外への開き (mm)。
 */
export function fragilityPelvicFracture(side: Side, m: { inward?: number; up?: number; out?: number } = {}): FractureSpec[] {
  const bone = `hip_${side}`;
  const move: Pick<FragmentSpec, "pivot" | "rotate" | "shift"> = { pivot: SI_PIVOT, rotate: [0, -(m.inward ?? 0), 0], shift: [m.out ?? 0, m.up ?? 0, 0] };
  return [
    { bone: "sacrum", frame: bone, fragments: [{ planes: ALAR_SPLIT, ...move }, { planes: [] }] },
    { bone, fragments: [{ planes: PUBIC_BODY }, { planes: [], ...move }] },
  ];
}

/** 三日月骨折 (LC-II 型) のうしろの骨片: 腸骨稜から仙腸関節の中ほどを通り、大坐骨切痕へ抜ける面よりうしろ。上後腸骨棘を含み、仙骨に付いたまま残る (推定) */
const CRESCENT: CutPlane[] = [{ n: [-0.506, 0.11, -0.86], k: 55.6 }, { n: [0, 1, 0], k: 35 }];

/**
 * 横から押されて起こる骨盤輪の損傷 (三日月骨折、LC-II 型)。腸骨のうしろの骨片は仙骨に付いて残り、前の部分が内へ回る。同じ側の恥骨の上下の枝も折れる。
 * inward: 内へ回る角度 (度)、medial: 内へのずれ、up: 上へのずれ (mm)。
 */
export function crescentFracture(side: Side, m: { inward?: number; medial?: number; up?: number } = {}): FractureSpec {
  return {
    bone: `hip_${side}`,
    fragments: [{ planes: CRESCENT, tint: SMALL_FRAGMENT }, { planes: PUBIC_BODY }, { planes: [], pivot: [-28, 75, -34], rotate: [0, -(m.inward ?? 0), 0], shift: [-(m.medial ?? 0), m.up ?? 0, 0] }],
  };
}

export type YoungBurgessType = "APC1" | "APC2" | "APC3" | "LC1" | "LC2" | "LC3" | "VS";
/** 腸骨の三日月骨折は前からは割れ目が見えないので、仙骨に付いて残るうしろの骨片に色を付ける */
function crescentTinted(): FractureSpec {
  const f = crescentFracture("L", { inward: 11, medial: 3, up: 2 });
  return { ...f, fragments: f.fragments.map((x, i) => (i === 0 ? { ...x, tint: DELBET_TINT } : x)) };
}
/**
 * 骨盤輪損傷の Young–Burgess 分類 (左が受傷側)。APC: 前後から押されて開く (1: 恥骨結合だけ、2: 仙腸関節の前も、3: 後ろまで離れる)、
 * LC: 横から押されて閉じる (1: 仙骨の圧迫骨折、2: 腸骨の三日月骨折、3: 反対側が開く)、VS: 上へずれる。動く量は推定。
 */
export function youngBurgessInjury(type: YoungBurgessType): FractureSpec[] {
  switch (type) {
    case "APC1":
      return openBookInjury("L", 4);
    case "APC2":
      return openBookInjury("L", 14);
    case "APC3":
      return [{ bone: "hip_L", fragments: [{ planes: [], pivot: SI_HINGE, rotate: [0, 22, 0], shift: [11, 0, -5] }] }];
    case "LC1":
      return fragilityPelvicFracture("L", { inward: 6, out: -3 });
    case "LC2":
      return [crescentTinted()];
    case "LC3":
      return [crescentTinted(), ...openBookInjury("R", 13)];
    case "VS":
      return verticalShearInjury({ up: 22, back: 8 });
  }
}

/** 左右の仙骨孔を通る縦の骨折の内側で、S2 の高さの横骨折より上 (S1 と S2 の上半分)。左の寛骨の局所座標で書く (推定) */
const UPPER_SACRUM: CutPlane[] = [{ n: [-0.964, 0.265, 0], k: 80.6 }, { n: [0.964, 0.265, 0], k: -87.9 }, { n: [0, 0.84, 0.54], k: 14 }];

/**
 * 脊椎骨盤解離 (U 型の仙骨骨折)。上位仙骨の骨片が腰椎と一緒に、骨盤に対して動く。
 * kyphosis: 前へ倒れる角度 (度)、down: 沈む量、back: 後ろへの転位 (mm)。
 */
export function spinopelvicDissociation(m: { kyphosis?: number; down?: number; back?: number } = {}): FractureSpec[] {
  const frame = "hip_L";
  const move: Pick<FragmentSpec, "pivot" | "rotate" | "shift"> = { pivot: [-87.5, 47, -44], rotate: [m.kyphosis ?? 0, 0, 0], shift: [0, -(m.down ?? 0), -(m.back ?? 0)] };
  return [
    { bone: "sacrum", frame, fragments: [{ planes: UPPER_SACRUM, ...move }, { planes: [] }] },
    ...["L1", "L2", "L3", "L4", "L5"].map((bone): FractureSpec => ({ bone, frame, fragments: [{ planes: [], ...move }] })),
  ];
}

export type RoyCamilleType = 1 | 2 | 3 | 4;
/**
 * 上位仙骨の横骨折の Roy-Camille 分類 (4 型は後から加わった)。1: 前へ倒れるだけ、2: 倒れて後ろへずれる、3: 前へ完全にずれる、4: S1 の椎体が粉々になる。
 * 倒れる角度 (度)・下がる量・後ろへの量 (mm、負で前へ)。推定
 */
export const ROY_CAMILLE: Record<RoyCamilleType, { kyphosis: number; down: number; back: number }> = {
  1: { kyphosis: 18, down: 0, back: 0 },
  2: { kyphosis: 28, down: 3, back: 11 },
  3: { kyphosis: 0, down: 14, back: -21 },
  4: { kyphosis: 6, down: 8, back: 0 },
};
export function royCamilleFracture(type: RoyCamilleType): FractureSpec[] {
  const tint = DELBET_TINT;
  return spinopelvicDissociation(ROY_CAMILLE[type]).map((x) => {
    if (x.bone !== "sacrum") return x;
    const [{ planes, ...move }, rest] = x.fragments;
    if (type !== 4) return { ...x, fragments: [{ planes, ...move, tint }, rest] };
    // S1 の椎体を 4 つに割って、前後へ散らす
    const [front, low]: [CutPlane, CutPlane] = [{ n: [0, -0.58, 0.816], k: -62 }, { n: [0, -0.816, -0.578], k: -54 }];
    const s1: CutPlane = { n: [0, 0.84, 0.54], k: 43 };
    const [dy, dz] = [move.shift![1], move.shift![2]];
    const piece = (p: CutPlane[], y: number, z: number, turn: number, c = tint): FragmentSpec => ({ planes: [...planes, ...p], pivot: [-87.5, 80, -19], rotate: [turn, 0, 0], shift: [0, dy + y, dz + z], tint: c });
    return { ...x, fragments: [piece([s1, front, low], -3, 5, 10), piece([s1, front], 0, 4, 6, "#c2703d"), piece([s1, low], -2, -3, -8, "#c2703d"), piece([], 0, 0, move.rotate![0]), rest] };
  });
}

/** 仙骨を S3 の下の端で横に切る高さ (左の寛骨の局所座標。推定) */
const BELOW_S3: CutPlane = { n: [0, -1, 0], k: -38 };

/** 下位仙骨の切除。S4 から下を、尾骨ごと 1 つの骨片にする。back: 後ろへ取り出す量 (mm)、removed: 取り除いたあと */
export function lowSacrectomy(m: { back?: number; removed?: boolean } = {}): FractureSpec {
  return { bone: "sacrum", frame: "hip_L", fragments: [{ planes: [BELOW_S3], shift: [0, -(m.back ?? 0) * 0.35, -(m.back ?? 0)], ...(m.removed && { removed: true }) }, { planes: [] }] };
}

/** 第1尾椎を横切る骨折の面と、仙尾関節で切る面 (左の寛骨の局所座標。尾骨は仙骨のモデルに含まれている。位置は推定) */
const COCCYX_FRACTURE: CutPlane = { n: [0, -0.98, 0.2], k: -11 };
const SACROCOCCYGEAL: CutPlane = { n: [0, -1, 0], k: -7 };

/**
 * 尾骨骨折。下の骨片が前へ折れ曲がる。angle: 前への傾き (度)、forward: 前へのずれ (mm)、
 * stage "removed": 仙尾関節で切って尾骨を取り除いたあと、"cut": 切って外しかけたところ。
 */
export function coccyxFracture(m: { angle?: number; forward?: number; stage?: "removed" | "cut" } = {}): FractureSpec {
  const tip: FragmentSpec = { planes: [COCCYX_FRACTURE], pivot: [-87.5, -3, -72], rotate: [-(m.angle ?? 0), 0, 0], shift: [0, 0, m.forward ?? 0] };
  if (!m.stage) return { bone: "sacrum", frame: "hip_L", fragments: [tip, { planes: [] }] };
  const out: Partial<FragmentSpec> = m.stage === "removed" ? { removed: true } : { shift: [0, -6, -16] };
  return {
    bone: "sacrum",
    frame: "hip_L",
    osteotomy: true,
    fragments: [{ ...tip, ...out, ...(m.stage === "cut" && { shift: [0, -6, -16 + (m.forward ?? 0)] as Local }) }, { planes: [SACROCOCCYGEAL], ...out }, { planes: [] }],
  };
}

/** 骨の右半分の面にする (左の寛骨の局所座標で、正中は l = -87.4) */
const acrossMidline = ({ n, k }: CutPlane): CutPlane => ({ n: [-n[0], n[1], n[2]], k: k - 2 * -87.4 * n[0] });
/** S1 と S2 の間の横骨折より上 (推定) */
const ABOVE_S2: CutPlane = { n: [0, 0.8, 0.6], k: 33 };

/**
 * H 型の脆弱性骨盤骨折 (FFP IVb): 左右の仙骨翼の縦の骨折を、S1 と S2 の間の横の骨折がつなぐ。上位仙骨の骨片は腰椎と一緒に動き、
 * 左右の仙骨翼は寛骨に付いたまま残る。
 * kyphosis: 前へ倒れる角度 (度)、down: 沈む量、back: 後ろへの転位、apart: 左右の仙骨翼が縦の骨折線から離れる量 (mm)。
 */
export function fragilityHFracture(m: { kyphosis?: number; down?: number; back?: number; apart?: number } = {}): FractureSpec[] {
  const frame = "hip_L";
  const move: Pick<FragmentSpec, "pivot" | "rotate" | "shift"> = { pivot: [-87.4, 70, -50], rotate: [m.kyphosis ?? 0, 0, 0], shift: [0, -(m.down ?? 0), -(m.back ?? 0)] };
  return [
    { bone: "sacrum", frame, fragments: [
      { planes: ALAR_SPLIT, shift: [m.apart ?? 0, 0, 0] },
      { planes: ALAR_SPLIT.map(acrossMidline), shift: [-(m.apart ?? 0), 0, 0] },
      { planes: [ABOVE_S2], ...move, tint: SMALL_FRAGMENT },
      { planes: [] },
    ] },
    ...["L1", "L2", "L3", "L4", "L5"].map((bone): FractureSpec => ({ bone, frame, fragments: [{ planes: [], ...move }] })),
  ];
}

/** 寛骨臼の開く向きと、それに直角な後ろ・上の向き (骨頭中心からの寛骨の局所座標)。pipeline/pelvis.py と同じ */
const WALL_OPENING: Local = [0.72, -0.62, 0.312];
const WALL_BEHIND: Local = [0.236, -0.203, -0.95];
const WALL_ABOVE: Local = [0.652, 0.758, 0];
/** 後壁の骨片: 縁から約 14 mm の深さまで、後ろの縁の約 4 分の 1 周 (推定) */
const POSTERIOR_WALL: CutPlane[] = [
  { n: WALL_OPENING, k: -19 },
  { n: WALL_BEHIND, k: 6 },
  { n: WALL_ABOVE, k: -11 },
  { n: [-WALL_ABOVE[0], -WALL_ABOVE[1], 0], k: -25 },
];

/**
 * 寛骨臼の後壁骨折。
 * displaced: 骨片が後ろへずれる量 (mm。外上方へもその 0.9 倍ずれる)、dislocated: 骨頭が後上方へ脱臼する程度 (1 で脱臼、0 で整復位)。脱臼した下肢は屈曲・内転・内旋する。
 */
export function posteriorWallFracture(side: Side, m: { displaced?: number; dislocated?: number } = {}): FractureSpec[] {
  const { displaced = 0, dislocated = 0 } = m;
  const bone = `hip_${side}`;
  const out = add(scale(WALL_BEHIND, displaced), scale(WALL_ABOVE, displaced * 0.9));
  return [
    { bone, fragments: [{ planes: POSTERIOR_WALL, pivot: scale(WALL_BEHIND, 28), rotate: [0, displaced * 1.2, 0], shift: out }, { planes: [] }] },
    { bone: `femur_${side}`, frame: bone, fragments: [{ planes: [], rotate: [-25 * dislocated, -30 * dislocated, -12 * dislocated], shift: [11 * dislocated, 24 * dislocated, -51 * dislocated] }] },
  ];
}

/** 両柱骨折の面 (推定): 腸骨稜から寛骨臼のすぐ上へ下りる線、そこから大坐骨切痕へ戻る線、寛骨臼と坐骨恥骨枝を前後に分ける線 */
const STABLE_ILIUM: CutPlane[] = [{ n: [0, 0.0684, -0.9977], k: 4.6 }, { n: [0, 0.9285, 0.371], k: 34.5 }];
const POSTERIOR_COLUMN: CutPlane = { n: [0, 0, -1], k: 2 };

/**
 * 寛骨臼の両柱骨折。体幹側に残る腸骨と恥骨体は動かず、前柱・後柱と骨頭が内側へ入り込む。
 * central: 骨頭が内側へ入り込む量 (mm)。柱の動きと回旋はこれに比例させる (推定)。
 */
export function bothColumnFracture(side: Side, m: { central?: number } = {}): FractureSpec[] {
  const { central = 0 } = m;
  const t = central / 13;
  const bone = `hip_${side}`;
  return [
    {
      bone,
      fragments: [
        { planes: PUBIC_BODY },
        { planes: STABLE_ILIUM },
        { planes: [POSTERIOR_COLUMN], pivot: [-30, -30, -25], rotate: [0, 0, 7 * t], shift: [-9 * t, 5 * t, -3 * t] },
        { planes: [], pivot: [-50, 0, 40], rotate: [0, 0, -6 * t], shift: [-6 * t, 6 * t, 4 * t] },
      ],
    },
    { bone: `femur_${side}`, frame: bone, fragments: [{ planes: [], shift: [-central, 6 * t, 0] }] },
  ];
}

/** 前柱 + 後方半横骨折の面 (推定): 寛骨臼の屋根から腸骨の前縁へ抜ける線、前後の柱を分ける線、後柱を横切る線 */
const LOW_ANTERIOR_COLUMN: CutPlane[] = [{ n: [0, -0.777, 0.629], k: -18.4 }, { n: [0, 0, 1], k: -2 }];
const HEMITRANSVERSE: CutPlane[] = [{ n: [0, 0, -1], k: 2 }, { n: [0, -1, 0], k: -6 }];

/**
 * 寛骨臼の前柱 + 後方半横骨折。腸骨と後柱の上半分は体幹側に残り、前柱が骨頭と一緒に内側へ入り込む。後柱の下半分のずれは小さい。
 * central: 骨頭が内側へ入り込む量 (mm)。骨片の動きはこれに比例させる (推定)。
 */
export function anteriorColumnHemitransverse(side: Side, m: { central?: number } = {}): FractureSpec[] {
  const { central = 0 } = m;
  const t = central / 11;
  const bone = `hip_${side}`;
  return [
    {
      bone,
      fragments: [
        { planes: PUBIC_BODY },
        { planes: LOW_ANTERIOR_COLUMN, pivot: [-50, 0, 40], rotate: [0, 6 * t, -6 * t], shift: [-9 * t, 3 * t, 2 * t] },
        { planes: HEMITRANSVERSE, pivot: [-30, -40, -25], rotate: [0, 0, 3 * t], shift: [-3 * t, 0.5 * t, -t] },
        { planes: [] },
      ],
    },
    { bone: `femur_${side}`, frame: bone, fragments: [{ planes: [], shift: [-central, 2 * t, 3 * t] }] },
  ];
}

/** 寛骨臼を前後に横切る面 (推定): 内側ほど高く、外側ほど低い。関節の屋根のすぐ下を通る */
const BELOW_ROOF: CutPlane[] = [{ n: [-0.27, -0.963, 0], k: -12 }];
/** 骨片の、上下の軸と前後の軸のまわりの回旋 (度。推定) */
const [TURN, TILT] = [8, 4];

/**
 * 寛骨臼の横骨折。関節の屋根は腸骨に残り、下半分 (坐骨と恥骨) が恥骨結合を中心に回って内側・後ろへずれる。骨頭も一緒に動く。
 * displaced: 骨折線の所で内側へずれる量 (mm)。回旋はこれに比例させる (推定)。
 */
export function transverseAcetabularFracture(side: Side, m: { displaced?: number } = {}): FractureSpec[] {
  const t = (m.displaced ?? 0) / 10;
  const bone = `hip_${side}`;
  const move = { pivot: [-82, -10, 46] as Local, rotate: [0, TURN * t, TILT * t] as Local, shift: [-2 * t, 0, 0] as Local };
  const head = moveFragment({ planes: [], ...move }, { origin: [0, 0, 0], left: [1, 0, 0], up: [0, 1, 0], ant: [0, 0, 1] }, [0, 0, 0]);
  return [
    { bone, fragments: [{ planes: BELOW_ROOF, ...move }, { planes: [] }] },
    { bone: `femur_${side}`, frame: bone, fragments: [{ planes: [], shift: head }] },
  ];
}

export type LetournelType = "PW" | "PC" | "AW" | "AC" | "T" | "PCPW" | "TPW" | "TT" | "ACPHT" | "BC";
/** 後柱: 大坐骨切痕から寛骨臼と閉鎖孔を通り、坐骨恥骨枝へ抜ける線のうしろ (推定) */
const WHOLE_POSTERIOR_COLUMN: CutPlane[] = [{ n: [0, 0, -1], k: 3 }, { n: [0, -0.94, -0.342], k: -14 }];
/** 前柱: 腸骨の前縁から寛骨臼と恥骨の枝を通る線の前 (推定) */
const WHOLE_ANTERIOR_COLUMN: CutPlane[] = [{ n: [0, -0.42, 0.907], k: -4 }];
/** 前壁: 前柱のうち、寛骨臼の前の縁の台形の部分だけ (推定) */
const ANTERIOR_WALL: CutPlane[] = [{ n: [0, 0, 1], k: 8 }, { n: [0, 1, 0], k: -14 }, { n: [0, -1, 0], k: -20 }, { n: [1, 0, 0], k: -34 }];
export const LETOURNEL_TINT = { posterior: "#5b9bd5", anterior: "#e8a33d", wall: "#d9534f", anteriorWall: "#b07cc6", lower: "#7bbf6a" };

/** 寛骨臼骨折の Judet–Letournel 分類 (基本 5 型と、組み合わせ 5 型)。骨片は見分けられる程度に離す (推定) */
export function letournelFracture(side: Side, type: LetournelType): FractureSpec[] {
  const bone = `hip_${side}`;
  const c = LETOURNEL_TINT;
  const wall: FragmentSpec = { planes: POSTERIOR_WALL, pivot: scale(WALL_BEHIND, 28), rotate: [0, 8, 0], shift: add(scale(WALL_BEHIND, 9), scale(WALL_OPENING, 3)), tint: c.wall };
  const back: FragmentSpec = { planes: WHOLE_POSTERIOR_COLUMN, shift: [-6, -2, -6], tint: c.posterior };
  const rest: FragmentSpec = { planes: [] };
  const lower: FragmentSpec = { planes: BELOW_ROOF, shift: [-5, -5, 0], tint: c.lower };
  const split: FragmentSpec[] = [{ planes: [...BELOW_ROOF, T_STEM], shift: [-6, -5, -6], tint: c.posterior }, { ...lower, shift: [-4, -5, 3], tint: c.anterior }];
  const fragments: Record<LetournelType, FragmentSpec[]> = {
    PW: [wall],
    PC: [back],
    AW: [{ planes: ANTERIOR_WALL, shift: [-2, 0, 7], tint: c.anteriorWall }],
    AC: [{ planes: WHOLE_ANTERIOR_COLUMN, shift: [-3, 1, 7], tint: c.anterior }],
    T: [lower],
    PCPW: [wall, back],
    TPW: [wall, lower],
    TT: split,
    ACPHT: [{ planes: LOW_ANTERIOR_COLUMN, shift: [-3, 1, 7], tint: c.anterior }, { planes: HEMITRANSVERSE, shift: [-3, -6, -2], tint: c.posterior }],
    BC: [{ planes: STABLE_ILIUM }, { planes: [{ n: [0, 0, -1], k: 42 }, { n: [0, 1, 0], k: 14 }] }, { planes: [POSTERIOR_COLUMN], shift: [-7, -4, -5], tint: c.posterior }, { planes: [], shift: [-5, -4, 4], tint: c.anterior }],
  };
  return [{ bone, fragments: type === "BC" ? fragments.BC : [...fragments[type], rest] }];
}

/** T 型骨折の縦の線 (推定): 寛骨臼の底から閉鎖孔を通り、坐骨恥骨枝を割って前柱と後柱に分ける面 */
const T_STEM: CutPlane = { n: [0, 0, -1], k: 0 };

/**
 * 寛骨臼の T 型骨折。横骨折の下半分が、さらに前柱 (恥骨) と後柱 (坐骨) に分かれて別々にずれる。
 * displaced: 前柱と骨頭が内側へずれる量 (mm。横骨折と同じ決め方)。後柱の動きはこれに比例させる (推定)。
 */
export function tTypeAcetabularFracture(side: Side, m: { displaced?: number } = {}): FractureSpec[] {
  const t = (m.displaced ?? 0) / 10;
  const [hip, femur] = transverseAcetabularFracture(side, m);
  return [
    {
      ...hip,
      fragments: [
        { planes: [...BELOW_ROOF, T_STEM], tint: SMALL_FRAGMENT, pivot: [-30, -20, -25], rotate: [0, 9 * t, 7 * t], shift: [-13 * t, 3 * t, -8 * t] },
        ...hip.fragments,
      ],
    },
    femur,
  ];
}

// ------------------------------------------------------------ 脛骨高原

/** 外側の関節面を縦に割る面 (下へ行くほど外側)。その内側に、陥没する関節面の骨片と、その下の海綿骨がつぶれる範囲 */
const PLATEAU_SPLIT: CutPlane = { n: [0.98, 0.196, 0], k: 21.6 };
const PLATEAU_BLOCK: CutPlane[] = [flip(PLATEAU_SPLIT), { n: [1, 0, 0], k: 9 }, { n: [0, 0, 1], k: -15 }, { n: [0, 0, -1], k: -17 }];
const BLOCK_BOTTOM = 0;

/**
 * 外側の脛骨高原骨折 (割裂陥没、Schatzker II 型)。
 * depression: 関節面の陥没、widening: 外側の骨片が外へ開く量 (mm)、tilt: その傾き (度)。
 * void: 関節面を持ち上げたあとの骨欠損の深さ (mm)。graft でそこに骨を詰める。
 */
export function tibialPlateauFracture(side: Side, m: { depression?: number; widening?: number; tilt?: number; void?: number; graft?: boolean } = {}): FractureSpec {
  const { depression = 0, widening = 0, tilt = 0 } = m;
  return {
    bone: `tibia_${side}`,
    fragments: [
      { planes: [...PLATEAU_BLOCK, { n: [0, 1, 0], k: BLOCK_BOTTOM }], pivot: [10, 0, 0], rotate: [0, 0, -depression * 0.6], shift: [0, -depression, 0] },
      ...(m.void ? [{ planes: [...PLATEAU_BLOCK, { n: [0, 1, 0], k: BLOCK_BOTTOM - m.void }] as CutPlane[], ...(m.graft ? { material: "graft" as const } : { removed: true }) }] : []),
      { planes: [PLATEAU_SPLIT], pivot: [26, -40, 0], rotate: [0, 0, -tilt], shift: [widening, -widening * 0.4, 0] },
      { planes: [] },
    ],
  };
}

/** 両顆の骨折の線: 顆間隆起から内側・外側の皮質へ下りる 2 本 (逆さの Y) と、骨幹を切り離す斜めの線 (位置は推定) */
const MEDIAL_PLATEAU: CutPlane = { n: [-0.974, 0.227, 0], k: 1.6 };
const LATERAL_PLATEAU: CutPlane = { n: [0.947, 0.321, 0], k: 6.4 };
const PLATEAU_SHAFT: CutPlane = { n: [0.2, -0.98, 0], k: 40 };

export type SchatzkerType = 1 | 2 | 3 | 4 | 5 | 6;
/**
 * 脛骨高原骨折の Schatzker 分類。I: 外側の割裂、II: 外側の割裂と陥没、III: 外側の陥没だけ、IV: 内側、
 * V: 両側 (中央の骨は骨幹とつながったまま)、VI: 両側で、骨幹が切り離される。骨片の動きの量は推定。
 */
export function schatzkerFracture(side: Side, type: SchatzkerType): FractureSpec {
  const bone = `tibia_${side}`;
  const depressed: FragmentSpec = { planes: [...PLATEAU_BLOCK, { n: [0, 1, 0], k: BLOCK_BOTTOM }], pivot: [10, 0, 0], rotate: [0, 0, -4.8], shift: [0, -8, 0] };
  const split = tibialPlateauFracture(side, { widening: 6, tilt: 4, depression: 8 });
  if (type === 1) return { ...split, fragments: split.fragments.slice(1) }; // 関節面の沈む骨片を除く
  if (type === 2) return split;
  if (type === 3) return { bone, fragments: [depressed, { planes: [] }] };
  const medial: FragmentSpec = { planes: [MEDIAL_PLATEAU], pivot: [-14, -50, 0], rotate: [0, 0, 3], shift: [-4, -4, 0] };
  if (type === 4) return { bone, fragments: [medial, { planes: [] }] };
  const lateral: FragmentSpec = { planes: [LATERAL_PLATEAU], pivot: [22, -45, 0], rotate: [0, 0, -3], shift: [4, -3, 0] };
  if (type === 5) return { bone, fragments: [medial, lateral, { planes: [] }] };
  // 骨幹は足首を支点に傾いて上の端が外側へずれ、骨幹端との間がわずかに開く
  const shaft: FragmentSpec = { planes: [PLATEAU_SHAFT], pivot: [0, -350, 0], rotate: [0, 0, -1.3], shift: [0, -3, 0] };
  return { bone, fragments: [shaft, { ...medial, shift: [-4, -1, 0] }, { ...lateral, shift: [4, 0, 0] }, { planes: [] }] };
}

/** 十字靱帯の断裂で、下腿が足ごと大腿骨に対して前へずれる (mm。後十字靱帯なら負の値で後ろへ)。 */
export function anteriorTibialTranslation(side: Side, forward: number): FractureSpec[] {
  const move: FragmentSpec = { planes: [], shift: [0, 0, forward] };
  return [...["tibia", "fibula"].map((b) => ({ bone: `${b}_${side}`, fragments: [move] })), ...movedFoot(side, move)];
}

/** Segond 骨折の骨片: 脛骨の外側の縁の、関節面のすぐ下。ガーディ結節と腓骨頭の間 (大きさは推定) */
const SEGOND_CHIP: CutPlane[] = [{ n: [0.949, -0.316, 0], k: 32.6 }, { n: [0, -1, 0], k: -1 }, { n: [0, 1, 0], k: -13 }, { n: [0, 0, 1], k: -6 }, { n: [0, 0, -1], k: -9 }];
/** 前外側靱帯: 大腿骨の外側上顆のすぐ上うしろから、脛骨の外側の縁まで (脛骨の座標。推定) */
export const ANTEROLATERAL_LIGAMENT: [Local, Local] = [[41.2, 36, -9], [37.6, -5, 1.5]];
/** 骨片を外側から留めるスクリュー (入口, 先)。推定 */
export const SEGOND_SCREW: [Local, Local] = [[36.6, -7, 1.5], [6, -10, -1]];

/** 近位脛腓関節をつなぐ糸とボタン [腓骨頭の外側, 脛骨の前内側] (脛骨の座標。位置は推定) */
export const TIBIOFIBULAR_BUTTON: [Local, Local] = [[46, -20, -19], [-20, -24, 13]];

/** 近位脛腓関節の前外側脱臼 (Ogden II 型)。腓骨が足首を支点に傾き、頭が前と外側へ動く。amount: 1 で前へ 16 mm・外側へ 13 mm ほど (推定) */
export function tibiofibularDislocation(side: Side, amount = 1): FractureSpec {
  return { bone: `fibula_${side}`, frame: `tibia_${side}`, fragments: [{ planes: [], pivot: [28, -345, -14], rotate: [2.8 * amount, 0, -2.3 * amount] }] };
}

/**
 * Segond 骨折: 膝が内へねじれ、前外側靱帯に引かれて脛骨の外側の縁がはがれる。前十字靱帯の断裂を伴い、下腿が前へずれる。
 * amount: 骨片の動き (1 で外へ 4 mm・上へ 4 mm、上の縁が外へ 8° 開く)、forward: 下腿の前へのずれ (mm)。動きの量は推定
 */
export function segondFracture(side: Side, m: { amount?: number; forward?: number } = {}): FractureSpec[] {
  const { amount = 1, forward = 0 } = m;
  const [tibia, ...rest] = anteriorTibialTranslation(side, forward);
  return [{ ...tibia, fragments: [{ planes: SEGOND_CHIP, pivot: [36, -6, 1.5], rotate: [0, 0, -8 * amount], shift: [4 * amount, 4 * amount, forward] }, ...tibia.fragments] }, ...rest];
}

/** 後十字靱帯の付着部の骨片: 脛骨のうしろの縁の、左右の関節面の間のくぼみ (大きさは推定) */
const PCL_CHIP: CutPlane[] = [{ n: [0, 0.641, -0.769], k: 9 }, { n: [0, 0, -1], k: 8 }, { n: [0, 1, 0], k: -10 }, { n: [1, 0, 0], k: -9.5 }, { n: [-1, 0, 0], k: -8.5 }];
/** 骨片をうしろから留めるスクリュー (入口, 先)。脛骨の座標。推定 */
export const PCL_CHIP_SCREW: [Local, Local] = [[-0.5, -2.5, -20], [2, -11, 15]];

/**
 * 後十字靱帯の脛骨付着部の裂離骨折。骨片が靱帯に引かれて上がり、下腿が少しうしろへ落ちる。
 * amount: 1 で外れた位置、0 で整復位 (動きの量は推定: 骨片は大腿骨に対して上へ 5 mm、うしろの縁が上がる向きに 10°、下腿はうしろへ 3 mm)
 */
export function pclAvulsionFracture(side: Side, amount = 1): FractureSpec[] {
  const [tibia, ...rest] = anteriorTibialTranslation(side, -3 * amount);
  return [{ ...tibia, fragments: [{ planes: PCL_CHIP, pivot: [-0.5, 0, -14], rotate: [10 * amount, 0, 0], shift: [0, 5 * amount, -3 * amount] }, ...tibia.fragments] }, ...rest];
}

/** 膝関節の前方脱臼: 下腿と膝蓋骨が大腿骨の前へ外れ、上へ引き寄せられる (forward・up: mm、hyper: 過伸展の角度) */
export function anteriorKneeDislocation(side: Side, m: { forward?: number; up?: number; hyper?: number } = {}): FractureSpec[] {
  const { forward = 0, up = 0, hyper = 0 } = m;
  const move: FragmentSpec = { planes: [], pivot: [0, 0, 0], rotate: [-hyper, 0, 0], shift: [0, up, forward] };
  return [
    ...["tibia", "fibula"].map((b) => ({ bone: `${b}_${side}`, fragments: [move] })),
    ...movedFoot(side, move),
    { bone: `patella_${side}`, fragments: [{ planes: [], shift: [0, up * 0.4, forward * 0.45] }] },
  ];
}

/** 膝を曲げた位置 (angle: 度)。脛骨と腓骨は上顆を結ぶ線の近くを軸に回り、膝蓋骨は溝に沿って少し遅れて下がる (軸と遅れは推定) */
export function kneeFlexion(side: Side, angle: number): FractureSpec[] {
  const move = (k: number): FragmentSpec => ({ planes: [], pivot: KNEE_FLEXION_PIVOT, rotate: [angle * k, 0, 0] });
  return [
    ...["tibia", "fibula"].map((b) => ({ bone: `${b}_${side}`, fragments: [move(1)] })),
    ...movedFoot(side, move(1)),
    { bone: `patella_${side}`, frame: `tibia_${side}`, fragments: [move(0.75)] },
  ];
}

/** 膝の拘縮の図で膝を曲げる。kneeFlexion と同じ動きに、深く曲げたときに膝蓋骨が溝へ近づくずれを足す */
export function stiffKneeFlexion(side: Side, angle: number): FractureSpec[] {
  return kneeFlexion(side, angle).map((f) => (f.bone === `patella_${side}` ? { ...f, fragments: [{ ...f.fragments[0], shift: patellaShift(angle) }] } : f));
}

/** 内側側副靱帯の断裂で、外側の関節面を支点に膝の内側が開く (valgus: 外反の角度。度)。 */
export function medialKneeOpening(side: Side, valgus: number): FractureSpec[] {
  const move: FragmentSpec = { planes: [], pivot: LATERAL_CONTACT, rotate: [0, 0, valgus] };
  return [...["tibia", "fibula"].map((b) => ({ bone: `${b}_${side}`, fragments: [move] })), ...movedFoot(side, move)];
}

// ------------------------------------------------------------ 脛骨近位部

/** 高位脛骨骨切りの線: 内側の関節面の 35 mm 下から、腓骨頭の先端の高さの近くへ。外側の皮質の手前が支点 (hinge) */
const HTO_HINGE: Local = [25, -17, 0];
const HTO_PLANE: CutPlane = { n: [-0.327, 0.945, 0], k: -24.2 };

/**
 * 内反膝と、内側開大式の高位脛骨骨切り術。脛骨と腓骨をいっしょに動かす。
 * varus: 脛骨近位の内反 (度)、opening: 骨切り部を内側へ開く角度 (度。省略すると骨切りしない)。
 */
export function proximalTibia(side: Side, { varus = 0, opening }: { varus?: number; opening?: number } = {}): FractureSpec[] {
  const bend = { from: -6, to: -60, angle: -varus };
  const distal: FragmentSpec = { planes: [], pivot: HTO_HINGE, rotate: [0, 0, opening ?? 0] };
  const cut = opening !== undefined;
  return [
    { bone: `tibia_${side}`, bend, osteotomy: true, fragments: cut ? [{ planes: [HTO_PLANE] }, distal] : [distal] },
    { bone: `fibula_${side}`, bend, osteotomy: true, fragments: [distal] },
  ];
}

/** 外側楔状閉鎖式の高位脛骨骨切り。内側の皮質の近くを支点に、水平の線と、外側ほど下がる線の間の楔を取る。支点と楔の角度は推定 */
const CLOSING_HINGE: Local = [-22, -24, 2];
/** 外側のプレート (`limbAxes` の "tibia_*" の座標。骨の面の点と、スクリューの先)。はじめの 2 点が骨切りの上。推定 */
export const CLOSING_WEDGE_PLATE = {
  points: [[33.6, -11, 12], [30, -19, 12], [25.2, -36, 12], [23, -48, 12], [22.4, -60, 12], [21.9, -71, 12]] as Local[],
  screws: [[1, [-20, -11, 8]], [2, [-18, -19, 8]], [4, [-12.5, -48, 10]], [5, [-9, -60, 10]], [6, [-6.5, -71, 10]]] as [number, Local][],
};

/**
 * 内反膝と、外側楔状閉鎖式の高位脛骨骨切り術。腓骨は近位の関節をゆるめて、脛骨の遠位といっしょに動かす。
 * wedge: 取る楔の角度、closed: そのうち閉じた角度 (度)。
 */
export function closingWedgeTibia(side: Side, { varus = 0, wedge, closed = 0 }: { varus?: number; wedge: number; closed?: number }): FractureSpec[] {
  const bend = { from: -6, to: -60, angle: -varus };
  const [s, c] = [Math.sin((wedge * Math.PI) / 180), Math.cos((wedge * Math.PI) / 180)];
  const distal: FragmentSpec = { planes: [], pivot: CLOSING_HINGE, rotate: [0, 0, closed] };
  const below: CutPlane = { n: [s, c, 0], k: s * CLOSING_HINGE[0] + c * CLOSING_HINGE[1] };
  return [
    { bone: `tibia_${side}`, bend, osteotomy: "shape" /* 支点の皮質は切らないので、線を引かない */, fragments: [{ planes: [{ n: [0, 1, 0], k: CLOSING_HINGE[1] }] }, { planes: [below], removed: true }, distal] },
    { bone: `fibula_${side}`, bend, osteotomy: true, fragments: [distal] },
  ];
}

/** 大腿骨遠位の骨切りの線: 外側の骨幹端の広がりのすぐ上から、内側の皮質の約 7 mm 手前 (内転筋結節の高さの近く) へ。そこが支点 (推定) */
const DFO_HINGE: Local = [-26, -364, -18];
const DFO_PLANE: CutPlane = { n: [-0.387, 0.922, 0], k: -325.5 };

/**
 * 外反膝と、外側開大式の大腿骨遠位骨切り術。大腿骨の遠位・膝蓋骨・下腿・足をいっしょに動かす。
 * valgus: 大腿骨遠位の外反 (度)、opening: 骨切り部を外側へ開く角度 (度。省略すると骨切りしない)。
 */
export function distalFemoralValgus(side: Side, { valgus = 0, opening }: { valgus?: number; opening?: number } = {}): FractureSpec[] {
  const frame = `femur_${side}`;
  const bend = { from: -340, to: -385, angle: valgus };
  const distal: FragmentSpec = { planes: [], pivot: DFO_HINGE, rotate: [0, 0, -(opening ?? 0)] };
  return [
    { bone: frame, bend, osteotomy: true, fragments: opening === undefined ? [distal] : [{ planes: [DFO_PLANE] }, distal] },
    ...["patella", "tibia", "fibula", ...FOOT_BONES].map((b): FractureSpec => ({ bone: `${b}_${side}`, frame, bend, osteotomy: true, fragments: [distal] })),
  ];
}

// ------------------------------------------------------------ 寛骨臼

/**
 * 寛骨臼周囲骨切り術の骨片: 恥骨 (腸恥隆起の内側)・腸骨 (上前腸骨棘のすぐ下)・後柱 (後方に骨を残す 2 面)・坐骨 (寛骨臼の下)。
 * 平面で近似したもの (推定)
 */
const PAO_PLANES: CutPlane[] = [
  { n: [0.928, 0, -0.371], k: -48 },
  { n: [0, -0.944, 0.33], k: -43.5 },
  { n: [0, -0.35, 0.937], k: -27.2 },
  { n: [0, 0.14, 0.99], k: -28.7 },
  { n: [0, 1, 0], k: -30 },
];

/**
 * 寛骨臼形成不全 (骨頭の外側の被覆が足りない) と、寛骨臼周囲骨切り術。骨頭の中心のまわりに回すので、関節の適合は変わらない。
 * dysplasia: 被覆が減る角度、correction: 骨片を外側へ倒して被覆を戻す角度 (度。省略すると骨切りしない)。
 */
export function acetabularDysplasia(side: Side, { dysplasia = 0, correction }: { dysplasia?: number; correction?: number } = {}): FractureSpec {
  const cut = correction !== undefined;
  return {
    bone: `hip_${side}`,
    turn: { from: 34, to: 72, angle: dysplasia },
    osteotomy: true,
    fragments: [...(cut ? [{ planes: PAO_PLANES, rotate: [0, 0, -correction] as Local }] : []), { planes: [] }],
  };
}

/** 寛骨臼底突出で、骨頭と寛骨臼の底が沈みこむ向き (内側とやや上) と深さ (mm。推定) */
export const PROTRUSIO = { dir: normalize([-0.97, 0.24, 0]) as Local, depth: 20 };
/** 寛骨臼底突出。寛骨だけの形 (人工関節で骨頭の中心を戻したあとも、底はへこんだまま) */
export const protrusioAcetabuli = (side: Side): FractureSpec => ({ bone: `hip_${side}`, protrude: { ...PROTRUSIO, amount: 1 }, fragments: [{ planes: [] }] });
/** そのときの大腿骨のずれ */
export const PROTRUSIO_SHIFT = scale(PROTRUSIO.dir, PROTRUSIO.depth) as Local;

/**
 * 発育性股関節形成不全の脱臼。大腿骨全体が、骨頭の中心から外・上・後ろへずれる (mm)。
 * flexion・abduction: 骨頭の中心のまわりに股関節を曲げる・開く角度 (度)。整復した肢位を示すのに使う。
 */
export function dislocatedHip(side: Side, m: { lateral?: number; up?: number; posterior?: number; flexion?: number; abduction?: number } = {}): FractureSpec {
  const { lateral = 0, up = 0, posterior = 0, flexion = 0, abduction = 0 } = m;
  return { bone: `femur_${side}`, osteotomy: true, fragments: [{ planes: [], pivot: HEAD_CENTER, rotate: [-flexion, 0, abduction], shift: [lateral, up, -posterior] }] };
}

/** Salter 骨盤骨切りの面 (下が寛骨臼の側) と、支点になる恥骨結合・坐骨切痕の縁。pipeline/salter.py と同じ (推定) */
const SALTER_PLANE: CutPlane = { n: [0, -1, 0.113], k: -45 };
const SALTER_HINGE: [Local, Local] = [[-81, -6, 46], [-24, 42, -27]];

/** 2 点を通る軸のまわりの回転 (度) を、原点を支点にした回転とずれにする */
function turnAbout([p, q]: [Local, Local], angle: number): Required<Turn> {
  const d = normalize(sub(q, p));
  const [s, c] = [Math.sin((angle * Math.PI) / 180), Math.cos((angle * Math.PI) / 180)];
  const spin = (v: Vec3): Vec3 => add(add(scale(v, c), scale(cross(d, v), s)), scale(d, dot(d, v) * (1 - c)));
  const [x, y, z] = [spin([1, 0, 0]), spin([0, 1, 0]), spin([0, 0, 1])];
  return { pivot: [0, 0, 0], rotate: eulerOf(x, y, z), shift: add(p, spin(scale(p, -1))) as Local };
}

/**
 * 発育性股関節形成不全の浅い寛骨臼と、Salter 骨盤骨切り。腸骨を坐骨切痕から前へ横に切り、
 * 寛骨臼の側を恥骨結合と坐骨切痕を結ぶ軸のまわりに angle 度倒す。大腿骨は寛骨臼といっしょに動く。
 */
export function salterOsteotomy(side: Side, { dysplasia, angle }: { dysplasia: number; angle: number }): FractureSpec[] {
  const swing = turnAbout(SALTER_HINGE, angle);
  const [lateral, up, a] = swing.shift; // 骨頭の中心 (寛骨の原点) の動き
  return [
    { bone: `hip_${side}`, turn: { from: 34, to: 72, angle: dysplasia }, osteotomy: true, fragments: [{ planes: [SALTER_PLANE], ...swing }, { planes: [] }] },
    dislocatedHip(side, { lateral, up, posterior: -a }),
  ];
}

/** 大腿骨頭が寛骨臼から外れた位置と、股関節の角度。shift は寛骨の座標 (外側・上・前。mm)、角度は度 */
export type HipPosture = { shift?: Local; flexion?: number; adduction?: number; internal?: number };
const hipPosture = ({ shift = [0, 0, 0], flexion = 0, adduction = 0, internal = 0 }: HipPosture): Turn => ({ rotate: [-flexion, -internal, -adduction], shift });

/** 外傷性の股関節脱臼 (骨折のないもの)。大腿骨全体が動く。 */
export function traumaticHipDislocation(side: Side, posture: HipPosture = {}): FractureSpec {
  return { bone: `femur_${side}`, frame: `hip_${side}`, osteotomy: true, fragments: [{ planes: [], ...hipPosture(posture) }] };
}

/**
 * 股関節固定術のスクリュー 3 本 (頭 → 先。寛骨の座標系で、大腿骨を 25° 曲げた位置)。
 * 大腿骨の外側から頸部と骨頭を通り、寛骨臼の上の腸骨で止まる。軸が骨の面から 5.9 mm 以上離れる向きを探した (推定)
 */
export const HIP_FUSION_SCREWS: [Local, Local][] = [
  [[40.6, -80.8, 29.1], [-23, 38, -24.3]],
  [[41.6, -82.6, 39.9], [-22.6, 37.2, -14]],
  [[46.9, -61.4, 22.1], [-20.1, 40.5, -2.3]],
];
/** 人工股関節 (頸部は切除済み) の大腿骨の位置。ステムと人工骨頭は大腿骨と一緒に動く */
export function prostheticHip(side: Side, posture: HipPosture = {}): FractureSpec {
  const base = hipResection(side);
  return { ...base, fragments: [base.fragments[0], { ...base.fragments[1], ...hipPosture(posture) }] };
}

/** 大腿骨頭骨折の割れ目 (推定)。骨頭窩を含む前内下方の骨片。pipeline/pipkin.py の NORMAL と同じ向き */
const HEAD_SPLIT_N: Local = [-0.5494, -0.5494, 0.6294];
/** 2 枚目は、骨片を骨頭の中に収める面 (頸部の軸に垂直。骨頭の中心から頸部側へ 9 mm) */
const HEAD_SPLIT: CutPlane[] = [{ n: HEAD_SPLIT_N, k: 7 }, { n: [-0.752, 0.638, -0.166], k: -9 }];

/**
 * 大腿骨頭骨折 (Pipkin II 型)。displaced: 骨片がずれる量 (mm)、posture: 残りの大腿骨の位置。
 * 骨片は骨頭窩を含み、大腿骨頭靱帯につながったまま寛骨臼に残る。
 */
export function femoralHeadFracture(side: Side, m: { displaced?: number; posture?: HipPosture } = {}): FractureSpec {
  const d = m.displaced ?? 0;
  return {
    bone: `femur_${side}`,
    frame: `hip_${side}`,
    fragments: [
      { planes: HEAD_SPLIT, rotate: [d * 2.2, 0, d * 1.6], shift: scale(HEAD_SPLIT_N, d * 0.4).map((v, i) => v + [0, -d * 0.6, 0][i]) as Local },
      { planes: [], ...hipPosture(m.posture ?? {}) },
    ],
  };
}

/** 骨頭窩より下の、体重を受けない部分の骨片 (Pipkin I 型。推定) */
const HEAD_SPLIT_LOW: CutPlane[] = [{ n: [-0.34, -0.9, 0.27], k: 12 }, { n: [-0.752, 0.638, -0.166], k: -9 }];
const PIPKIN_TINT = "#f2a35c";
/**
 * 大腿骨頭骨折の Pipkin 分類。I: 骨頭窩より下、II: 骨頭窩より上まで、III: 頸部骨折を伴う、IV: 寛骨臼 (後壁) の骨折を伴う。
 * 脱臼を整復したあとの位置で描く。骨片の大きさとずれは推定。
 */
export function pipkinFracture(side: Side, type: 1 | 2 | 3 | 4): FractureSpec[] {
  const [bone, frame] = [`femur_${side}`, `hip_${side}`];
  const low: FragmentSpec = { planes: HEAD_SPLIT_LOW, rotate: [6, 0, 4], shift: [-1, -7, 2], tint: PIPKIN_TINT };
  const high: FragmentSpec = { ...femoralHeadFracture(side, { displaced: 6 }).fragments[0], tint: PIPKIN_TINT };
  if (type === 1) return [{ bone, frame, fragments: [low, { planes: [] }] }];
  if (type === 3) {
    // 頸部の骨折面を、寛骨の座標 (骨頭の中心が原点) に置き直す
    const neck: CutPlane = { n: NECK_FRACTURE.n, k: NECK_FRACTURE.k - dot(NECK_FRACTURE.n, HEAD_CENTER) };
    return [{ bone, frame, fragments: [high, { planes: [neck] }, { planes: [], pivot: [36, -31, 0], rotate: [0, -20, 0], shift: [5, 16, 0] }] }];
  }
  const split: FractureSpec = { bone, frame, fragments: [high, { planes: [] }] };
  if (type === 2) return [split];
  const wall = posteriorWallFracture(side, { displaced: 9 })[0];
  return [split, { ...wall, fragments: [{ ...wall.fragments[0], tint: "#7cc4f0" }, wall.fragments[1]] }];
}

// ------------------------------------------------------------ 人工膝関節

/*
 * 骨切りで取り除く部分を、そのまま部品 (金属・ポリエチレン) として描く。関節面はもとの骨の形になる。
 * 大腿骨遠位の向き (外側・大腿骨の機能軸・前) と膝の中心を、大腿骨の局所座標で表したもの (このモデルの左から)
 */
const KNEE_AXES: [Local, Local, Local] = [[0.979, 0.083, 0.186], [-0.091, 0.995, 0.036], [-0.182, -0.052, 0.982]];
const KNEE_ORIGIN: Local = [4.6, -416.9, -24.9];

/** 膝の向きで書いた半空間 (n · q > k) を、大腿骨の局所座標へ */
export function kneePlane(n: Local, k: number): CutPlane {
  const m = [0, 1, 2].map((i) => n[0] * KNEE_AXES[0][i] + n[1] * KNEE_AXES[1][i] + n[2] * KNEE_AXES[2][i]) as Local;
  return { n: m, k: k + m[0] * KNEE_ORIGIN[0] + m[1] * KNEE_ORIGIN[1] + m[2] * KNEE_ORIGIN[2] };
}

const DIAG = Math.SQRT1_2;
/** 大腿骨遠位の 5 つの骨切り: 遠位・後方・前方と、その間の斜めの 2 つ (mm) */
const FEMORAL_CUTS: CutPlane[][] = [
  [kneePlane([0, -1, 0], -17)],
  [kneePlane([0, 0, -1], 19), kneePlane([0, -1, 0], -46)],
  [kneePlane([0, -0.147, 0.989], 14.6), kneePlane([0, -1, 0], -54)],
  [kneePlane([0, -DIAG, -DIAG], -8 * DIAG)],
  [kneePlane([0, -DIAG, DIAG], -7 * DIAG)],
];

/** 人工膝関節の段階。cut: 骨切りだけ、implant: 部品に置き換える、open: 部品を抜いたあと、spacer: 抗菌薬を混ぜたセメントのスペーサー */
type KneeStage = "cut" | "implant" | "open" | "spacer";

/** 人工膝関節の大腿骨側 */
export const kneeFemur = (side: Side, stage: KneeStage): FractureSpec => ({
  bone: `femur_${side}`,
  osteotomy: true,
  fragments: [...FEMORAL_CUTS.map((planes): FragmentSpec => ({ planes, ...(stage === "cut" || stage === "open" ? { removed: true } : { material: stage === "spacer" ? "cement" : "metal" }) })), { planes: [] }],
});

/** 膝の向き (外側・機能軸の近位・前) で書いた点を、大腿骨の局所座標へ */
export const kneePoint = (q: Local): Local => [0, 1, 2].map((i) => KNEE_ORIGIN[i] + q[0] * KNEE_AXES[0][i] + q[1] * KNEE_AXES[1][i] + q[2] * KNEE_AXES[2][i]) as Local;

/** 人工膝関節の大腿骨の部品のすぐ上の骨折面 (大腿骨の局所座標。高さと傾きは推定) */
export const PERIPROSTHETIC_KNEE_LEVEL = -350;
const PERIPROSTHETIC_KNEE: CutPlane = { n: [0.12, 0.985, 0.12], k: PERIPROSTHETIC_KNEE_LEVEL };
/** 大腿骨遠位置換で骨幹を切る高さ (大腿骨の局所座標。推定) */
export const DFR_LEVEL = -325;

/**
 * 人工膝関節の大腿骨の部品のすぐ上の骨折。部品はゆるまず、遠位の骨片と一緒に後ろへ傾く。脛骨の部品・腓骨・膝蓋骨は一緒に動く。
 * extension・shortening・posterior は `distalFemurFracture` と同じ。intact: 折れていない状態。
 * replaced: 遠位の骨片を取り除き、骨幹を平らに切る (大腿骨遠位置換)
 */
export function periprostheticKneeFracture(side: Side, m: { extension?: number; shortening?: number; posterior?: number; replaced?: boolean; /** 骨折面。省くと部品のすぐ上 */ plane?: CutPlane } = {}): FractureSpec[] {
  const { extension = 0, shortening = 0, posterior = 0, replaced } = m;
  const shift: Local = [0, shortening, -posterior];
  const distal = { pivot: KNEE_ORIGIN, rotate: [-extension, 0, 0] as Local, shift };
  const frame = `femur_${side}`;
  const parts = kneeFemur(side, "implant").fragments.slice(0, -1).map((x): FragmentSpec => ({ ...x, ...distal }));
  const shaft: CutPlane = replaced ? { n: [0, 1, 0], k: DFR_LEVEL } : (m.plane ?? PERIPROSTHETIC_KNEE);
  // 脛骨は下腿の座標系で書いてあるので、ずれの向きを膝の軸に直す
  const turned = KNEE_AXES.map((x) => x[0] * shift[0] + x[1] * shift[1] + x[2] * shift[2]) as Local;
  return [
    { bone: frame, fragments: [...parts, { planes: [shaft] }, { planes: [], ...distal, ...(replaced && { removed: true }) }] },
    ...kneeTibia(side, { stage: "implant" }).map((x) => ({ ...x, fragments: x.fragments.map((y) => ({ ...y, shift: (y.shift ?? [0, 0, 0]).map((v, i) => v + turned[i]) as Local })) })),
    { bone: `patella_${side}`, frame, fragments: [{ planes: [], shift }] },
  ];
}

/** 大腿骨遠位の腫瘍の切除: 骨幹を `DFR_LEVEL` で切って遠位を取り除く状態にし、脛骨の関節面も切る */
export function distalFemoralResection(side: Side): FractureSpec[] {
  return [{ bone: `femur_${side}`, osteotomy: true, fragments: [{ planes: [{ n: [0, 1, 0], k: DFR_LEVEL }] }, { planes: [], removed: true }] }, ...kneeTibia(side, { stage: "cut" })];
}

/** 脛骨の部品の底の面 (大腿骨の機能軸に直角で、後ろへ 3° 下がる) と、受け皿の厚さ */
const TRAY: CutPlane = { n: [0.04, 0.998, -0.052], k: -4 };
const TRAY_THICKNESS = 3.5;

/** 内側の関節裂隙が狭くなったときの、下腿の内反の支点 (外側の関節面) */
const LATERAL_CONTACT: Local = [30, 5, 0];
/** 矯正の支点 (内側の縁の近く、受け皿の底の高さ) */
const MEDIAL_EDGE: Local = [-34, (TRAY.k + 34 * TRAY.n[0]) / TRAY.n[1], 0];

/** 後外側支持組織の損傷で、内側の関節面を支点に膝の外側が開く (varus: 内反の角度。度) */
export function lateralKneeOpening(side: Side, varus: number): FractureSpec[] {
  const move: FragmentSpec = { planes: [], pivot: [-LATERAL_CONTACT[0], LATERAL_CONTACT[1], LATERAL_CONTACT[2]], rotate: [0, 0, -varus] };
  return [...["tibia", "fibula"].map((b) => ({ bone: `${b}_${side}`, fragments: [move] })), ...movedFoot(side, move)];
}

/** 外側の関節面を支点に angle 度回すのと同じ動きを、内側の支点で書いたもの */
function tilted(angle: number): Pick<FragmentSpec, "pivot" | "rotate" | "shift"> {
  const r = (angle * Math.PI) / 180;
  const [l, u] = [MEDIAL_EDGE[0] - LATERAL_CONTACT[0], MEDIAL_EDGE[1] - LATERAL_CONTACT[1]];
  return { pivot: MEDIAL_EDGE, rotate: [0, 0, angle], shift: [l * Math.cos(r) - u * Math.sin(r) - l, l * Math.sin(r) + u * Math.cos(r) - u, 0] };
}

/**
 * 内側型の変形性膝関節症と、人工膝関節の脛骨側。脛骨と腓骨をいっしょに動かす。
 * varus: 脛骨近位の内反 (`proximalTibia` と同じ)、narrowing: 内側の裂隙が狭くなった分の内反、correction: 骨切りで矯正する角度 (度)。
 * stage を省くと骨を切らない。骨は、矯正する角度だけ外側を多く切る。
 */
export function kneeTibia(side: Side, { varus = 0, narrowing = 0, correction = 0, stage }: { varus?: number; narrowing?: number; correction?: number; stage?: KneeStage } = {}): FractureSpec[] {
  const bend = { from: -6, to: -60, angle: -varus };
  const implant = stage !== undefined && stage !== "cut";
  const held = implant ? {} : tilted(-narrowing);
  const rest: FragmentSpec = { planes: [], ...(implant ? { pivot: MEDIAL_EDGE, rotate: [0, 0, correction] as Local } : held) };
  const r = (correction * Math.PI) / 180;
  const [l, u, a] = TRAY.n;
  const n: Local = [l * Math.cos(r) + u * Math.sin(r), u * Math.cos(r) - l * Math.sin(r), a];
  const bone: CutPlane = { n, k: n[0] * MEDIAL_EDGE[0] + n[1] * MEDIAL_EDGE[1] };
  const part = (material: FragmentSpec["material"]) => ({ ...held, ...(implant && stage !== "open" ? { material: stage === "spacer" ? "cement" as const : material } : { removed: true }) });
  const cuts: FragmentSpec[] = [{ planes: [{ ...TRAY, k: TRAY.k + TRAY_THICKNESS }], ...part("polyethylene") }, { planes: [TRAY], ...part("metal") }, { planes: [bone], ...held, removed: true }];
  return [
    { bone: `tibia_${side}`, bend, osteotomy: true, fragments: stage ? [...cuts, rest] : [rest] },
    { bone: `fibula_${side}`, bend, osteotomy: true, fragments: [rest] },
  ];
}

export type KellgrenGrade = 1 | 2 | 3 | 4;
/** 膝の関節の縁の骨棘: 付く骨、位置 (その骨の座標系。骨の縁に合わせた点)、形の比 */
export const KNEE_SPURS: readonly ["femur" | "tibia", Local, Local][] = [
  ["tibia", [-36.3, -2.2, 0], [1.1, 0.7, 2]],
  ["femur", [-33, -402, -28], [1.1, 0.7, 2]],
  ["tibia", [36.6, -2, 3], [0.9, 0.6, 1.6]],
  ["femur", [39.6, -396, -30], [0.9, 0.6, 1.6]],
];
/** Kellgren–Lawrence 分類の、内側のすき間が狭まる角度・内反 (度) と、骨棘の大きさ (mm)。どれも推定 */
export const KELLGREN: Record<KellgrenGrade, { narrowing: number; varus: number; spur: number }> = {
  1: { narrowing: 0.4, varus: 0, spur: 1.4 },
  2: { narrowing: 0.8, varus: 0, spur: 3 },
  3: { narrowing: 2.2, varus: 1, spur: 4.6 },
  4: { narrowing: 4, varus: 3, spur: 6.5 },
};

/** 脛骨の部品のゆるみで、内側へ沈む支点 (外側の縁、受け皿の底の高さ) と、骨との間のすき間 (mm)、再置換で内側の欠損を埋める金属の厚さと外側の端 (mm)。いずれも推定 */
const LATERAL_EDGE: Local = [34, (TRAY.k - 34 * TRAY.n[0]) / TRAY.n[1], 0];
const LOOSE_GAP = 1.5;
const AUGMENT = { thickness: 10, edge: -8 };

/**
 * 人工膝関節の脛骨の部品のゆるみと、再置換。collapse: 内側の骨がつぶれて、部品に対して脛骨が内反する角度 (度)。
 * loose: ゆるんだ状態、open: 部品を抜いて向きを戻し、欠けた骨が見える状態、revised: 内側の欠損を金属のかさ上げ、残りをセメントで埋めた状態
 */
export function looseTibialTray(side: Side, collapse: number, stage: "loose" | "open" | "revised", m: { varus?: number; correction?: number } = {}): FractureSpec[] {
  const correction = m.correction ?? 0;
  const [tibia, fibula] = kneeTibia(side, { ...m, stage: stage === "open" ? "open" : "implant" });
  const spin = ([l, u, a]: Local, deg: number): Local => {
    const r = (deg * Math.PI) / 180;
    return [l * Math.cos(r) - u * Math.sin(r), l * Math.sin(r) + u * Math.cos(r), a];
  };
  const about = (p: Local, c: Local, deg: number): Local => spin([p[0] - c[0], p[1] - c[1], p[2] - c[2]], deg).map((v, i) => v + c[i]) as Local;
  // 矯正 (内側の縁が支点) のあとに、外側の縁を支点に内反する動き
  const sunk = about(MEDIAL_EDGE, LATERAL_EDGE, -collapse);
  const loose = { pivot: MEDIAL_EDGE, rotate: [0, 0, correction - collapse] as Local, shift: sunk.map((v, i) => v - MEDIAL_EDGE[i]) as Local };
  // つぶれた骨の面: 沈んだ姿勢で受け皿の底に平行になる面を、もとの骨の座標に戻したもの
  const n = spin(TRAY.n, collapse - correction);
  const q = about(LATERAL_EDGE, MEDIAL_EDGE, -correction);
  const worn: CutPlane = { n, k: n[0] * q[0] + n[1] * q[1] + n[2] * q[2] - LOOSE_GAP };
  const [insert, tray, cut, rest] = tibia.fragments;
  if (stage === "loose") return [{ ...tibia, fragments: [insert, tray, { ...cut, planes: [worn] }, loose].map((x) => ({ planes: [], ...x })) }, { ...fibula, fragments: [{ planes: [], ...loose }] }];
  if (stage === "open") return [{ ...tibia, fragments: [insert, tray, { ...cut, planes: [worn] }, rest] }, fibula];
  const [bone] = cut.planes;
  return [{ ...tibia, fragments: [insert, tray, cut, { ...rest, planes: [{ n: bone.n, k: bone.k - AUGMENT.thickness }, { n: [-1, 0, 0], k: -AUGMENT.edge }], material: "metal" }, { ...rest, planes: [worn], material: "cement" }, rest] }, fibula];
}

/** ブラント病の骨切り (脛骨結節の下) の高さ、くさびの支点になる内側の皮質、腓骨を切る高さ (mm。推定) */
const BLOUNT = { cut: -64, hinge: [-14, -64, 10] as Local, fibula: -105 };

/**
 * ブラント病 (小児の脛骨内反)。脛骨近位の内側の成長が止まり、関節面の内側が沈んで、成長軟骨のすぐ下で内反し、内旋する。
 * amount: 変形の程度 (0〜1。1 で骨幹端の内反 14°・関節の傾き 4°・内旋 14°。推定)、
 * wedge: 外側を底辺に骨のくさびを抜いて外反させる角度 (度)、external: 遠位を外旋させる角度 (度)、stage: open はくさびを抜いただけ、closed は閉じた状態
 */
export function blountTibia(side: Side, m: { amount?: number; wedge?: number; external?: number; stage?: "open" | "closed" } = {}): FractureSpec[] {
  const { amount = 0, wedge = 0, external = 0, stage } = m;
  const shape = { bend: { from: PROXIMAL_TIBIAL_PHYSIS.level, to: -40, angle: -14 * amount }, twist: { from: -20, to: -58, angle: -14 * amount } };
  const held: Turn = { pivot: LATERAL_CONTACT, rotate: [0, 0, -4 * amount] };
  const top: FragmentSpec = { planes: [], ...held };
  const moved: FragmentSpec = stage === "closed" ? { planes: [], ...composeTurns([{ pivot: BLOUNT.hinge, rotate: [0, external, wedge] }, held]) } : top;
  const r = (wedge * Math.PI) / 180;
  const low: Local = [Math.sin(r), Math.cos(r), 0]; // くさびの下の面。閉じると上の面に合う
  const cut: FragmentSpec[] = stage ? [{ ...top, planes: [{ n: [0, 1, 0], k: BLOUNT.cut }] }, { ...top, planes: [{ n: low, k: low[0] * BLOUNT.hinge[0] + low[1] * BLOUNT.hinge[1] }], removed: true }] : [];
  const frame = `tibia_${side}`;
  return [
    { bone: frame, ...shape, osteotomy: true, bump: { center: [-26, 2, -2], dir: [0, -1, 0], half: 60, radius: 30, rise: 8, swell: true, amount, fine: true }, fragments: [...cut, moved] },
    { bone: `fibula_${side}`, frame, ...shape, osteotomy: true, fragments: stage ? [{ ...top, planes: [{ n: [0, 1, 0], k: BLOUNT.fibula }] }, moved] : [top] },
    ...FOOT_BONES.map((b): FractureSpec => ({ bone: `${b}_${side}`, frame, ...shape, osteotomy: true, fragments: [moved] })),
  ];
}

export type LamontType = "A" | "B" | "C";
/**
 * ブラント病の LaMont 分類。脛骨近位の前の半分を外し、骨幹端の内側の、X 線で透けて見える欠けを色で示す。点は [l, u] (内側ほど l が小さい)。
 * edge: 欠けの下の縁。A は一部だけ、B は下へ傾いたくちばしの内側の端が上を向く、C は上を向かずに下がり続ける。形と変形の程度は推定
 */
export const LAMONT: Record<LamontType, { amount: number; edge: [number, number][] }> = {
  A: { amount: 0.35, edge: [[-12, -17], [-28, -27]] },
  B: { amount: 0.7, edge: [[-1, -17], [-11, -33], [-27, -21]] },
  C: { amount: 1, edge: [[-3, -17], [-24, -50]] },
};
export const LAMONT_TINTS = { lucent: "#6fa8dc", physis: "#8fd3c0" } as const;
export function lamontTibia(side: Side, type?: LamontType): FractureSpec[] {
  const { amount, edge } = type ? LAMONT[type] : { amount: 0, edge: [] };
  const { level, thickness } = PROXIMAL_TIBIAL_PHYSIS;
  const above = (u: number): CutPlane => ({ n: [0, 1, 0], k: u });
  const below = (u: number): CutPlane => ({ n: [0, -1, 0], k: -u });
  /** 縁の線より上の側 */
  const over = edge.slice(1).map(([l1, u1], i): CutPlane => {
    const [l0, u0] = edge[i];
    const n = normalize([u1 - u0, l0 - l1, 0]) as Local;
    return { n, k: n[0] * l0 + n[1] * u0 };
  });
  return blountTibia(side, { amount }).map((f) => {
    const { twist: _, ...rest } = f;
    if (f.bone !== `tibia_${side}`) return rest;
    const held = f.fragments[f.fragments.length - 1];
    return {
      ...rest,
      fragments: [
        { ...held, planes: [{ n: [0, 0, 1], k: 4 }, above(-85)], removed: true },
        { ...held, planes: [above(level)] },
        { ...held, planes: [above(level - thickness)], tint: LAMONT_TINTS.physis },
        ...(over.length ? [{ ...held, planes: [...over, below(level - thickness)], tint: LAMONT_TINTS.lucent }] : []),
        held,
      ],
    };
  });
}

/** 骨巨細胞腫 (大腿骨外側顆) の中心と、左右・上下・前後の半径 (膝の向きの座標。mm。骨の中に収まるように決めた推定) */
export const GIANT_CELL_TUMOR = { center: [20.5, 33, 0] as Local, size: [14.5, 18.5, 18] as Local };

/** 骨巨細胞腫の掻爬: 外側の皮質に開ける窓 (上下 22 mm、前後 24 mm) */
export function condylarWindow(side: Side): FractureSpec {
  const planes = [kneePlane([1, 0, 0], 24), kneePlane([0, 1, 0], 20), kneePlane([0, -1, 0], -42), kneePlane([0, 0, 1], -11), kneePlane([0, 0, -1], -13)];
  return { bone: `femur_${side}`, osteotomy: true, fragments: [{ planes, removed: true }, { planes: [] }] };
}

// ------------------------------------------------------------ ブロディ膿瘍 (脛骨近位の骨幹端)

/** 膿のたまった所の中心と、肉芽まで含めた左右・上下・前後の半径 (脛骨の座標系。mm)、まわりの硬くなった骨の厚さ。骨の中に収まるように決めた推定 */
export const BRODIE = { center: [4, -38, 12] as Local, size: [10.5, 13.5, 9] as Local, rim: 1.8, sclerosis: 4 };
/** 抗菌薬入りのビーズの中心 (BRODIE.center からの左右・上下) と半径、面から奥への深さ。並び方は推定 */
export const ANTIBIOTIC_BEADS = { radius: 2.8, depth: 2.9, at: [[-3, 8.2], [3, 8], [6, 2.6], [0, 2.2], [-6, 2.4], [-5.7, -3.5], [0, -3.8], [5.7, -3.4], [2.81, -8.7], [-2.81, -8.7]] as [number, number][] };
/** 掻き出したあとの空洞の壁。楕円体に外から接する面で囲む */
const BRODIE_WALL: CutPlane[] = [[0, 12], [45, 8], [90, 1]].flatMap(([tilt, n]) =>
  Array.from({ length: n }, (_, i): CutPlane => {
    const [t, q] = [(tilt * Math.PI) / 180, (i / n) * 2 * Math.PI];
    const out: Local = [Math.cos(t) * Math.cos(q), Math.cos(t) * Math.sin(q), -Math.sin(t)];
    const reach = Math.hypot(...out.map((x, j) => x * BRODIE.size[j]));
    return { n: out.map((x) => -x) as Local, k: -(reach + dot(out, BRODIE.center)) };
  }),
);
/** 脛骨近位の前半分を外して中を見せる。cleared: 膿と肉芽を掻き出して空洞になった状態 */
export function brodieTibia(side: Side, cleared?: boolean): FractureSpec {
  const front: CutPlane[] = [{ n: [0, 0, 1], k: BRODIE.center[2] }, { n: [0, 1, 0], k: -100 }];
  return { bone: `tibia_${side}`, osteotomy: true, fragments: [{ planes: front, removed: true }, ...(cleared ? [{ planes: BRODIE_WALL, removed: true }] : []), { planes: [] }] };
}

// ------------------------------------------------------------ 単顆置換 (内側)

/** 内側の顆だけの骨切り: 遠位・後方・その間の斜め。顆間窩より内側で、前は膝蓋骨と向き合う面の手前まで (mm。推定) */
const MEDIAL_CONDYLE = kneePlane([-1, 0, 0], 8);
const UKA_FEMUR: CutPlane[][] = [
  [kneePlane([0, -1, 0], -14), MEDIAL_CONDYLE, kneePlane([0, 0, -1], -19)],
  [kneePlane([0, 0, -1], 22), MEDIAL_CONDYLE, kneePlane([0, -1, 0], -40)],
  [kneePlane([0, -DIAG, -DIAG], -4 * DIAG), MEDIAL_CONDYLE],
];
/** 脛骨の内側: 関節面を後ろへ 5° 下がるように切る面と、前十字靱帯の付着部のすぐ内側を縦に切る面。pipeline/uka.py と同じ */
export const UKA_SLOPE = 5;
export const UKA_CUT = -5.5;
const UKA_TIBIA: CutPlane[] = [{ n: [0, Math.cos((UKA_SLOPE * Math.PI) / 180), -Math.sin((UKA_SLOPE * Math.PI) / 180)], k: UKA_CUT }, { n: [-1, 0, 0], k: 12 }];

/**
 * 内側型の変形性膝関節症と、内側だけの人工膝関節 (単顆置換)。脛骨の部品は `medialTibialTray` で描く。
 * varus: 脛骨近位の内反 (手術でも変えない)、narrowing: 内側の裂隙が狭くなった分の内反 (度)。
 * stage: cut は骨を切った状態、implant は大腿骨の部品をかぶせた状態。
 */
export function partialKnee(side: Side, { varus = 0, narrowing = 0, stage }: { varus?: number; narrowing?: number; stage?: "cut" | "implant" } = {}): FractureSpec[] {
  const bend = { from: -6, to: -60, angle: -varus };
  const move: FragmentSpec = { planes: [], ...tilted(-narrowing) };
  return [
    { bone: `femur_${side}`, osteotomy: true, fragments: [...(stage ? UKA_FEMUR.map((planes): FragmentSpec => ({ planes, ...(stage === "cut" ? { removed: true } : { material: "metal" }) })) : []), { planes: [] }] },
    { bone: `tibia_${side}`, bend, osteotomy: true, fragments: [...(stage ? [{ ...move, planes: UKA_TIBIA, removed: true }] : []), move] },
    { bone: `fibula_${side}`, bend, osteotomy: true, fragments: [move] },
  ];
}

// ------------------------------------------------------------ 膝離断性骨軟骨炎

/** 大腿骨内側顆の、顆間窩寄りの荷重面の病巣。膝の中心から外側・前へ mm、半径と、底の高さ (関節面は 8 mm ほど。推定)。中心は pipeline/knee_ocd.py と同じ */
const KNEE_OCD = { l: -17, a: -2, radius: 9, bottom: 14 };
const kneeOcdCylinder = (radius: number, bottom: number): CutPlane[] => [
  ...Array.from({ length: 14 }, (_, i): CutPlane => {
    const t = (i * 2 * Math.PI) / 14;
    const n: Local = [-Math.cos(t), 0, -Math.sin(t)];
    return kneePlane(n, n[0] * KNEE_OCD.l + n[2] * KNEE_OCD.a - radius);
  }),
  kneePlane([0, -1, 0], -bottom),
];

/**
 * 膝離断性骨軟骨炎。loose: まわりに溝ができ、離れかけたかけら、lifted: かけらを起こして底を新しくした状態、fixed: もとの位置に戻した状態。
 */
export function kneeOsteochondritis(side: Side, stage: "loose" | "lifted" | "fixed"): FractureSpec {
  const { l, a, radius, bottom } = KNEE_OCD;
  const at = (p: Local): Local => [0, 1, 2].map((i) => p[0] * KNEE_AXES[0][i] + p[1] * KNEE_AXES[1][i] + p[2] * KNEE_AXES[2][i] + KNEE_ORIGIN[i]) as Local;
  const flake: FragmentSpec = { planes: kneeOcdCylinder(radius - (stage === "fixed" ? 0.3 : 0.9), bottom - (stage === "fixed" ? 0.3 : 1)), material: "necrotic" };
  // 前の縁を蝶番にして、本を開くように起こす
  if (stage === "lifted") Object.assign(flake, { pivot: at([l, 9, a + radius]), rotate: [-100, 0, 0], shift: [0, -2, 2] });
  if (stage === "loose") Object.assign(flake, { shift: [0, -0.8, 0] });
  return { bone: `femur_${side}`, osteotomy: true, fragments: [flake, { planes: kneeOcdCylinder(radius, bottom), removed: true }, { planes: [] }] };
}

// ------------------------------------------------------------ 大腿骨内側顆の骨壊死・骨軟骨柱移植

/** 膝の向きの柱 (中心軸は u または a の向き)。half: 横と、もう一方の向きの半径、bottom: 骨の中の底の位置 (膝の中心から mm) */
function kneeColumn(axis: "u" | "a", center: [number, number], half: [number, number], bottom: number): CutPlane[] {
  return [
    ...Array.from({ length: 12 }, (_, i): CutPlane => {
      const [c, s] = [Math.cos((i * Math.PI) / 6), Math.sin((i * Math.PI) / 6)];
      return kneePlane(axis === "u" ? [-c, 0, -s] : [-c, -s, 0], -(c * center[0] + s * center[1]) - Math.hypot(half[0] * c, half[1] * s));
    }),
    axis === "u" ? kneePlane([0, -1, 0], -bottom) : kneePlane([0, 0, 1], bottom),
  ];
}

/** 大腿骨内側顆の荷重面の壊死の範囲。底は中心ほど深い (膝の中心から mm。推定) */
const KNEE_NECROSIS = { l: -21, a: -2, half: [9.5, 12] as [number, number], apex: 18 };
const kneeNecrosis = (lower: number, grow = 0): CutPlane[] => {
  const { l, a, half, apex } = KNEE_NECROSIS;
  return [
    ...kneeColumn("u", [l, a], [half[0] + grow, half[1] + grow], 99),
    ...Array.from({ length: 12 }, (_, i): CutPlane => {
      const n = normalize([0.35 * Math.cos((i * Math.PI) / 6), -1, 0.35 * Math.sin((i * Math.PI) / 6)]) as Local;
      return kneePlane(n, n[0] * l + n[1] * (apex - lower) + n[2] * a);
    }),
  ];
};

/** 大腿骨内側顆の骨壊死 (軟骨下脆弱性骨折)。collapse: 壊死した部分が潰れて、関節面が沈む量 (mm) */
export function kneeOsteonecrosis(side: Side, collapse = 0): FractureSpec {
  const [l, u, a] = KNEE_AXES[1];
  return {
    bone: `femur_${side}`,
    osteotomy: true,
    fragments: [
      { planes: kneeNecrosis(collapse), material: "necrotic", shift: [l * collapse, u * collapse, a * collapse] },
      ...(collapse ? [{ planes: kneeNecrosis(0), removed: true }] : []),
      { planes: [] },
    ],
  };
}

/** 骨軟骨柱移植。大腿骨内側顆の軟骨の傷に、滑車の外側の縁から取った 2 本の柱を植える (膝の中心から mm。場所と大きさは推定) */
const CARTILAGE_DEFECT = { l: -19, a: -0.5, half: [5, 9.5] as [number, number], bottom: 10.5 };
const PLUGS = [
  { from: [21, 36.5, 30.9], to: [-19, 8.1, 4.3] },
  { from: [21, 27, 29], to: [-19, 7, -5.3] },
] as { from: Local; to: Local }[];
const PLUG = { radius: 4, length: 15 };
const alongKnee = (p: Local): [Local, Local] => [p, add(p, KNEE_AXES[0]) as Local];

/**
 * 大腿骨内側顆の軟骨の傷と、骨軟骨柱移植。膝を flexion 度曲げて、大腿骨の関節面を前に向けた姿勢。
 * intact: 傷のない状態、defect: 軟骨の傷、cored: 傷に 2 つの孔をあけ、柱を滑車から抜いた状態、grafted: 柱を孔に植えた状態。
 */
export function kneeOsteochondralAutograft(side: Side, stage: "intact" | "defect" | "cored" | "grafted", flexion = 55): FractureSpec {
  const bend = turnAbout(alongKnee(KNEE_ORIGIN), -flexion);
  const [c, d] = [CARTILAGE_DEFECT, PLUG];
  const plugs = PLUGS.map(({ from, to }): FragmentSpec => {
    const planes = kneeColumn("a", [from[0], from[1]], [d.radius, d.radius], from[2] - d.length);
    const [p, q] = [kneePoint(from), kneePoint(to)];
    const move: Turn = stage === "grafted" ? { ...turnAbout(alongKnee(p), 90) } : { shift: KNEE_AXES[2].map((v) => v * 22) as Local };
    return { planes, material: "graft", ...composeTurns([move, ...(stage === "grafted" ? [{ shift: sub(q, p) as Local }] : []), bend]) };
  });
  // 柱を抜いたあとの孔は、柱が動くことでそのまま空く。傷の側の孔は、柱が収まるようにわずかに広い
  const holes = PLUGS.map(({ to }): FragmentSpec => ({ planes: kneeColumn("u", [to[0], to[2]], [d.radius + 0.15, d.radius + 0.15], to[1] + d.length + 0.2), removed: true }));
  const operated = stage === "cored" || stage === "grafted";
  return {
    bone: `femur_${side}`,
    osteotomy: true,
    fragments: [...(operated ? [...plugs, ...holes] : []), ...(stage === "intact" ? [] : [{ planes: kneeColumn("u", [c.l, c.a], c.half, c.bottom), removed: true }]), { planes: [], ...bend }],
  };
}

// ------------------------------------------------------------ 膝蓋大腿関節

/** 滑車を前の皮質と段差なく切る面と、部品の上の縁・上の角の丸み (mm。このモデルの骨に合わせて決めた値) */
const TROCHLEAR_COMPONENT: CutPlane[] = [kneePlane([0, -0.147, 0.989], 14.6), kneePlane([0, -1, 0], -52), kneePlane([-0.6, -0.8, 0], -52), kneePlane([0.6, -0.8, 0], -46)];
/** 膝蓋骨のうしろを平らに切る深さ (膝蓋骨の中心から後ろへ mm) */
const PATELLAR_CUT: CutPlane = { n: [0, 0, -1], k: 0.5 };

/**
 * 膝蓋大腿関節症と、膝蓋大腿関節だけの人工関節。
 * lateral: 膝蓋骨が外側へずれる量 (mm)、narrowing: 関節の隙間が狭くなる量 (mm)、tilt: 外側へ傾く角度 (度)。
 * stage: cut は骨を切った状態、implant は部品をかぶせた状態。
 */
export function patellofemoralJoint(side: Side, { lateral = 0, narrowing = 0, tilt = 0, stage }: { lateral?: number; narrowing?: number; tilt?: number; stage?: "cut" | "implant" } = {}): FractureSpec[] {
  const move: FragmentSpec = { planes: [], rotate: [0, tilt, 0], shift: [lateral, 0, -narrowing] };
  const part = (planes: CutPlane[], material: FragmentSpec["material"], base: FragmentSpec): FragmentSpec => ({ ...base, planes, ...(stage === "cut" ? { removed: true } : { material }) });
  return [
    { bone: `femur_${side}`, osteotomy: true, fragments: [...(stage ? [part(TROCHLEAR_COMPONENT, "metal", { planes: [] })] : []), { planes: [] }] },
    { bone: `patella_${side}`, osteotomy: true, fragments: [...(stage ? [part([PATELLAR_CUT], "polyethylene", move)] : []), move] },
  ];
}

/** 滑車形成術で、軟骨の付いた骨の薄い板を新しい溝へ押さえるテープ 2 本 (溝の下の端から、内側と外側の上の角へ。大腿骨の座標。位置は推定) */
export const TROCHLEAR_TAPES: Local[][] = [
  [[2, -398, -7], [-1, -393, 0], [-5, -386, 3.6], [-8, -380, 1.8], [-9, -373, 0.8]],
  [[2, -398, -7], [7, -392, -0.5], [12, -386, 6.8], [15, -380, 9], [17, -373, 9]],
];

/**
 * 大腿骨滑車の形成不全 (Dejour B 型) と、浅い溝から外側へ寄った膝蓋骨。
 * bump: 溝の底と上の縁の盛り上がり (0〜1。1 で最大 8 mm)、lateral: 膝蓋骨が外側へずれる量 (mm)、tilt: 外側へ傾く角度 (度)、forward: 前へ押し出される量 (mm)
 */
export function trochlearDysplasia(side: Side, m: { bump?: number; lateral?: number; tilt?: number; forward?: number; medial?: number } = {}): FractureSpec[] {
  return [
    { bone: `femur_${side}`, bump: { center: [2, -384, 2], dir: [0, 0, 1], half: 0, radius: 25, rise: 8, swell: true, fine: true, amount: m.bump ?? 0, ...(m.medial !== undefined && { twin: { center: [-9, -390, 6] as Local, amount: -m.medial } }) }, fragments: [{ planes: [] }] },
    { bone: `patella_${side}`, fragments: [{ planes: [], rotate: [0, m.tilt ?? 0, 0], shift: [m.lateral ?? 0, 0, m.forward ?? 0] }] },
  ];
}
export type DejourType = "A" | "B" | "C" | "D";
/** 滑車の形成不全の Dejour 分類。A: 浅い、B: 平らで突起がある、C: 内側の面が小さい、D: 突起と、両側の面の間の段差。形と膝蓋骨のずれは推定 */
const DEJOUR: Record<DejourType, Required<NonNullable<Parameters<typeof trochlearDysplasia>[1]>>> = {
  A: { bump: 0.45, medial: 0, lateral: 4, tilt: 8, forward: 2.5 },
  B: { bump: 1, medial: 0, lateral: 8, tilt: 14, forward: 6 },
  C: { bump: 0.6, medial: 0.75, lateral: 9, tilt: 16, forward: 3 },
  D: { bump: 1.15, medial: 1.35, lateral: 12, tilt: 22, forward: 6 },
};
export const dejourTrochlea = (side: Side, type: DejourType): FractureSpec[] => trochlearDysplasia(side, DEJOUR[type]);

export type SlacStage = 1 | 2 | 3;
/** 舟状月状骨靱帯の断裂に続く関節症 (SLAC) の手根骨のずれ。3 期では有頭骨が舟状骨と月状骨の間へ沈む (量は推定) */
export function slacWrist(side: Side, stage: SlacStage): FractureSpec[] {
  const t = { 1: 0.6, 2: 0.85, 3: 1 }[stage];
  const sink = stage === 3 ? 1 : 0;
  return [...scapholunateDissociation(side, { flexion: 22 * t, extension: 16 * t, gap: 3.5 * t }), ...HAND_BONES.filter((b) => b !== "scaphoid" && b !== "lunate").map((b): FractureSpec => ({ bone: `${b}_${side}`, fragments: [{ planes: [], shift: [0, 1.5 * sink, -1.5 * sink] }] }))];
}

export type LewisRorabeckType = 1 | 2 | 3;
/** 人工膝関節の上の骨折の Lewis–Rorabeck 分類。1: ずれなし、2: ずれあり、3: 大腿骨の部品がゆるむ (骨から浮いて傾く)。量は推定 */
export function lewisRorabeckFracture(side: Side, type: LewisRorabeckType): FractureSpec[] {
  const m = { 1: { extension: 1.5, shortening: -1.2, posterior: 0.8 }, 2: { extension: 20, shortening: 12, posterior: 6 }, 3: { extension: 9, shortening: 5, posterior: 3 } }[type];
  return periprostheticKneeFracture(side, m).map((f) => (type === 3 && f.bone === `femur_${side}` ? { ...f, fragments: f.fragments.map((x) => (x.material ? { ...x, rotate: [(x.rotate?.[0] ?? 0) + 5, x.rotate?.[1] ?? 0, x.rotate?.[2] ?? 0] as Local, shift: [x.shift?.[0] ?? 0, (x.shift?.[1] ?? 0) - 4, (x.shift?.[2] ?? 0) - 1.5] as Local } : x)) } : f));
}

export type JohnsonStromStage = 1 | 2 | 3 | 4;
/** 距骨が足関節の中で傾く軸 (かかとの座標系。推定) と角度 (度) */
const TALAR_TILT = { pivot: [-6, 22, 14] as Local, angle: 10 };
/** 後脛骨筋腱の機能不全の Johnson–Strom 分類 (4 期は Myerson が追加)。1: 変形なし、2・3: 扁平足、4: 足全体が足関節で外反する */
export function johnsonStromFoot(side: Side, stage: JohnsonStromStage): FractureSpec[] {
  const foot = adultFlatfoot(side, { collapse: { 1: 0, 2: 0.8, 3: 1, 4: 1 }[stage] });
  if (stage !== 4) return foot;
  const axes = { origin: [0, 0, 0], left: [1, 0, 0], up: [0, 1, 0], ant: [0, 0, 1] } as unknown as Axes;
  const tilt: FragmentSpec = { planes: [], pivot: TALAR_TILT.pivot, rotate: [0, 0, TALAR_TILT.angle] };
  return foot.map((f) => ({ ...f, fragments: f.fragments.map((x) => {
    const at = (p: Local) => moveFragment(tilt, axes, moveFragment(x, axes, p));
    const o = at([0, 0, 0]);
    const [l, u, a] = ([[1, 0, 0], [0, 1, 0], [0, 0, 1]] as Local[]).map((p) => sub(at(p), o));
    return { ...x, pivot: [0, 0, 0] as Local, rotate: eulerOf(l, u, a), shift: o as Local };
  }) }));
}

/** 頸部の軸に平行に骨頭中心を通る線が、骨頭の面と交わる点までの、先端からの距離 (正面と側面の和)。 */
export function tipApexDistance(get: (id: string) => Vec3, side: Side): number {
  const [tip, apex, head, prox, dist] = ["femoral_lag_tip", "femoral_head_apex", "femoral_head_center", "femoral_shaft_prox", "femoral_shaft_dist"].map((id) => get(`${id}_${side}`));
  const axis = normalize(sub(apex, head));
  const up = normalize(sub(prox, dist));
  // 正面像は頸部と骨幹を含む面、側面像はそれに直角で頸部の軸を含む面に写る
  const front = normalize(cross(up, axis));
  const side2 = cross(front, axis);
  const d = sub(tip, apex);
  const seen = (view: Vec3) => distance(d, scale(view, dot(d, view)));
  return seen(front) + seen(side2);
}

// ------------------------------------------------------------ 小児の大腿骨頸部骨折・鉤状突起・関節窩の分類

export type DelbetType = 1 | 2 | 3 | 4;
/** 骨頭側の骨片の範囲 (どれも推定)。1 (成長軟骨) は `PHYSIS`、2: 頸部の中央、3: 頸部の付け根、4: 大転子から小転子の線 */
const DELBET: Record<Exclude<DelbetType, 1>, CutPlane[]> = {
  2: [{ n: [-0.76, 0.65, 0], k: 26 }],
  3: [{ n: [-0.8, 0.6, 0], k: 16.5 }],
  4: [{ n: [-0.906, 0.423, 0], k: 1 }],
};
export const DELBET_TINT = "#e9b949";
/** 小児の大腿骨近位部骨折の Delbet 分類。骨頭側が内反し、骨幹が上・外へずれる (量は推定) */
export function delbetFracture(side: Side, type: DelbetType): FractureSpec {
  const up = { 1: 6, 2: 7, 3: 7, 4: 8 }[type];
  const head = { pivot: HEAD_CENTER, rotate: [0, 0, type === 1 ? 14 : 10] as Local, tint: DELBET_TINT };
  const shaft = { shift: [3, up, 0] as Local };
  // 成長軟骨の面 (`PHYSIS`) は、頸部と骨幹の側を囲む
  return { bone: `femur_${side}`, fragments: type === 1 ? [{ planes: PHYSIS, ...shaft }, { planes: [], ...head }] : [{ planes: DELBET[type], ...head }, { planes: [], ...shaft }] };
}

export type ReganType = 1 | 2 | 3;
/** 鉤状突起の先からの、骨片の高さの割合 (Regan–Morrey 分類の範囲に入る値) */
export const REGAN: Record<ReganType, number> = { 1: 0.2, 2: 0.42, 3: 0.7 };
/** 鉤状突起の先と底の高さ (肘の座標系で、`CORONOID_AXIS` の向きに測った値。mm。底は推定) */
const CORONOID_AXIS: Local = [0, 0.35, 0.94];
const [CORONOID_APEX, CORONOID_BASE] = [17.3, 1.5];
export function reganFracture(side: Side, type: ReganType): FractureSpec {
  const k = CORONOID_APEX - (CORONOID_APEX - CORONOID_BASE) * REGAN[type];
  return { bone: `ulna_${side}`, frame: `elbow_${side}`, fragments: [{ planes: [{ n: CORONOID_AXIS, k }, { n: [0, 1, 0], k: -30 }], pivot: [0, -9, 18], rotate: [-8, 0, 0], shift: [0, 2, 4.5], tint: DELBET_TINT }, { planes: [] }] };
}

export type GehweilerType = "1" | "2" | "3a" | "3b" | "4" | "5";
/** 外側塊が外へ動く量 (片側、mm)。3b 型は環椎横靱帯が切れて大きく開く。推定 */
export const GEHWEILER_SPREAD = { "3a": 1, "3b": 4.5 } as const;
/** 環椎骨折の Gehweiler 分類。環椎の局所座標 (l: 左、u: 上、a: 前) の面で書く。黄色は折れて動いた部分。骨折線の位置と動く量は推定 */
export function gehweilerFracture(type: GehweilerType): FractureSpec {
  const tint = DELBET_TINT;
  const arch = (sign: 1 | -1, half: number, from: number): CutPlane[] => [{ n: [0, 0, sign], k: from }, { n: [1, 0, 0], k: -half }, { n: [-1, 0, 0], k: -half }];
  const [front, back] = [arch(1, 8.5, 7), arch(-1, 13.5, 9)];
  const rest: FragmentSpec = { planes: [] };
  const by: Record<GehweilerType, () => FragmentSpec[]> = {
    "1": () => [{ planes: front, tint, shift: [0, 0, 2.5] }, rest],
    "2": () => [{ planes: back, tint, shift: [0, 0, -2.5] }, rest],
    "3a": () => burst(GEHWEILER_SPREAD["3a"]),
    "3b": () => burst(GEHWEILER_SPREAD["3b"]),
    "4": () => [{ planes: [{ n: [1, 0, 0.1], k: 17.5 }], tint, shift: [2.5, 0, 0] }, rest],
    "5": () => [{ planes: [{ n: [1, 0, 0], k: 31 }], tint, shift: [2.5, -1, 0] }, rest],
  };
  const burst = (out: number): FragmentSpec[] => [{ planes: front }, { planes: back }, { planes: [{ n: [1, 0, 0], k: 0 }], tint, shift: [out, 0, 0] }, { planes: [], tint, shift: [-out, 0, 0] }];
  return { bone: "C1", fragments: by[type]() };
}

export type ODriscollType = "1" | "2-1" | "2-2" | "2-3" | "3";
const TIP_PIECE: CutPlane[] = [{ n: CORONOID_AXIS, k: CORONOID_APEX - (CORONOID_APEX - CORONOID_BASE) * 0.2 }, { n: [0, 1, 0], k: -30 }];
/**
 * 鉤状突起の先・前内側面・底で分ける O'Driscoll (Mayo) 分類。肘の座標系 (l: 外側、u: 上、a: 前) の面で書く。
 * 前内側面は、先より内側の縁。鉤状結節 (内側側副靱帯の前の束が付く) は、その後ろ下。面の位置と、骨片を離した量は推定
 */
export const ODRISCOLL: Record<ODriscollType, CutPlane[][]> = {
  "1": [TIP_PIECE],
  "2-1": [[{ n: [-0.8, 0, 0.6], k: 13.5 }, { n: [0, 0, 1], k: 12 }, { n: [0, 1, 0], k: -20 }]],
  "2-2": [[{ n: [-0.8, 0, 0.6], k: 13.5 }, { n: [0, 0, 1], k: 12 }, { n: [0, 1, 0], k: -20 }], TIP_PIECE],
  "2-3": [[{ n: [-0.97, 0, 0.243], k: 7.5 }, { n: [0, 0, 1], k: 2 }, { n: [0, 1, 0], k: -24 }]],
  "3": [[{ n: CORONOID_AXIS, k: CORONOID_APEX - (CORONOID_APEX - CORONOID_BASE) * 0.75 }, { n: [0, 1, 0], k: -30 }, { n: [0, -1, 0], k: -2 }]],
};
export function odriscollFracture(side: Side, type: ODriscollType): FractureSpec {
  const shift: Local = type[0] === "2" ? [-4, 1, 3] : [0, 2, 4.5];
  return { bone: `ulna_${side}`, frame: `elbow_${side}`, fragments: [...ODRISCOLL[type].map((planes): FragmentSpec => ({ planes, shift, tint: DELBET_TINT })), { planes: [] }] };
}

export type JudetType = "I" | "II" | "III" | "IVa" | "IVb";
/** 小児の橈骨頸部骨折の Judet 分類。橈骨頭の傾き (度)。範囲 (30° まで・30〜60°・60〜80°・80° 超) の中の例 */
export const JUDET: Record<JudetType, number> = { I: 0, II: 20, III: 45, IVa: 70, IVb: 90 };
export function judetFracture(side: Side, type: JudetType): FractureSpec {
  const f = radialNeckFracture(side, JUDET[type]);
  // I 型はずれないが、骨折線が見えるように 0.8 mm だけ離す
  return { ...f, fragments: f.fragments.map((x, i) => (i ? x : { ...x, tint: DELBET_TINT, ...(type === "I" && { shift: [0, 0.8, 0] as Local }) })) };
}

export type IdebergType = "Ia" | "Ib" | "II" | "III" | "IV" | "V" | "VI";
export const IDEBERG_TINT = { rim: "#d9534f", lower: "#5b9bd5", upper: "#e8a33d", body: "#7bbf6a", small: "#b07cc6" };
/** 肩甲骨関節窩骨折の Ideberg 分類 (VI 型は Goss の追加)。骨折線は平面の模式で、位置と離した量は推定 */
export function idebergFracture(side: Side, type: IdebergType): FractureSpec {
  const c = IDEBERG_TINT;
  const front: FragmentSpec = { planes: [{ n: [0, 0, 1], k: 5 }, { n: [0, -1, 0], k: -6 }, { n: [1, 0, 0], k: -11 }], shift: [-2, -2, 6], tint: c.rim };
  const back: FragmentSpec = { planes: [{ n: [0, 0, -1], k: 8 }, { n: [0, -1, 0], k: -6 }, { n: [1, 0, 0], k: -11 }], shift: [-1, -2, -6], tint: c.rim };
  const lower: FragmentSpec = { planes: GLENOID_INFERIOR, shift: [2, -7, 0], tint: c.lower };
  const upper: FragmentSpec = { planes: [{ n: [0.5, 0.75, 0.43], k: 2 }, { n: [0, -0.35, 0.94], k: -10 }, { n: [0, -1, 0], k: -29 }, { n: [-0.8, 0, 0.6], k: -9 }], shift: [2, 6, 3], tint: c.upper };
  const body: FragmentSpec = { planes: [{ n: [0.12, -0.99, 0], k: 0 }], shift: [-1, -6, 0], tint: c.body };
  const fragments: Record<IdebergType, FragmentSpec[]> = {
    Ia: [front], Ib: [back], II: [lower], III: [upper], IV: [body], V: [{ ...lower, shift: [6, -11, 2] }, body],
    VI: [{ ...front, shift: [2, 0, 6], tint: c.small }, { ...back, shift: [2, -1, -5], tint: c.rim }, lower, { ...upper, shift: [2, 5, 3] }],
  };
  return { bone: `scapula_${side}`, frame: `glenoid_${side}`, fragments: [...fragments[type], { planes: [] }] };
}

// ------------------------------------------------------------ 脛骨結節・舟状骨・第5中足骨の分類

export type OgdenType = "IA" | "IB" | "II" | "III" | "IV" | "V";
/** 脛骨結節の裂離骨折の Ogden 分類。どの型も、骨折線の位置と骨片の動きは推定 */
export function ogdenFracture(side: Side, type: OgdenType): FractureSpec[] {
  const tint = DELBET_TINT;
  const pulled = (t: number) => ({ pivot: [14, -2, 9] as Local, rotate: [-16 * t, 0, 0] as Local, shift: [0, 3 * t, 6 * t] as Local, tint });
  const { level } = PROXIMAL_TIBIAL_PHYSIS;
  // IV・V 型: 骨端は大腿骨の下に残り、骨幹がうしろの縁を支点に前へ開く
  const shaft = { pivot: [0, level, -20] as Local, rotate: [11, 0, 0] as Local, shift: [0, 0, -2] as Local };
  const fragments: Record<OgdenType, FragmentSpec[]> = {
    IA: [{ planes: [TUBERCLE[0], { n: [0, -1, 0], k: 20 }], shift: [0, 0.5, 1.6], tint }, { planes: [] }],
    IB: [{ planes: [TUBERCLE[0], { n: [0, -1, 0], k: 20 }], pivot: [13, -28, 24], rotate: [-22, 0, 0], shift: [0, 4, 7], tint }, { planes: [] }],
    II: [{ planes: [TUBERCLE[0], { n: [0, -1, 0], k: 8 }], ...pulled(0.9), pivot: [14, -9, 14] }, { planes: [] }],
    III: [{ planes: TUBERCLE, ...pulled(1) }, { planes: [] }],
    IV: [{ planes: [{ n: [0, 1, 0], k: level }], tint }, { planes: [TUBERCLE[0]], tint }, { planes: [], ...shaft }],
    V: [{ planes: TUBERCLE, ...pulled(1) }, { planes: [{ n: [0, 1, 0], k: level }], tint: "#5b9bd5" }, { planes: [], ...shaft }],
  };
  const up = { IA: 0, IB: 9, II: 10, III: 11, IV: 2, V: 11 }[type];
  return [
    { bone: `tibia_${side}`, fragments: fragments[type] },
    ...(type === "IV" || type === "V" ? [{ bone: `fibula_${side}`, frame: `tibia_${side}`, fragments: [{ planes: [], ...shaft }] }] : []),
    patellaAlta(side, { up, forward: up / 3 }),
  ];
}

export type HerbertType = "A1" | "A2" | "B1" | "B2" | "B3" | "B4" | "C" | "D1" | "D2";
/** 舟状骨骨折の Herbert 分類。遠位の骨片に色を付ける。骨折線の位置とすき間の幅は推定 */
export function herbertFracture(side: Side, type: HerbertType): FractureSpec[] {
  const bone = `scaphoid_${side}`;
  const tint = DELBET_TINT;
  const n = normalize(SCAPHOID_WAIST.n);
  /** 長軸の向きに k の高さから width だけ骨の抜けたすき間 */
  const line = (width: number): FragmentSpec => ({ planes: [{ n, k: 13.5 - width / 2 }, { n: scale(n, -1), k: -13.5 - width / 2 }], removed: true });
  const distal: FragmentSpec = { planes: [{ n, k: 13.5 }], tint };
  const one = (fragments: FragmentSpec[]): FractureSpec[] => [{ bone, fragments: [...fragments, { planes: [] }] }];
  switch (type) {
    case "A1": return one([{ planes: [{ n: normalize([0.6, -0.35, 0.72]), k: 29.5 }], shift: [1.6, -0.6, 1.2], tint }]);
    case "A2": return one([{ planes: [...line(0.9).planes, { n: [0, -1, 0], k: 52.5 }], removed: true }]);
    case "B1": return one([{ planes: [{ n: normalize([0.5, -0.85, 0.17]), k: 47.5 }], shift: [1.2, -1.2, 0.4], tint }]);
    case "B2": return [{ ...scaphoidWaistFracture(side, { flexion: 18, gap: 1.4 }), fragments: scaphoidWaistFracture(side, { flexion: 18, gap: 1.4 }).fragments.map((f, i) => (i ? f : { ...f, tint })) }];
    case "B3": return one([{ planes: [{ n: scale(n, -1), k: -6.5 }], shift: [-1.2, 0.5, -0.6], tint }]);
    case "B4": {
      const move = { back: 13, up: 3, tilt: 12 };
      return perilunateDislocation(side, move).map((f) =>
        f.bone === bone ? { bone, fragments: [{ ...distal, shift: [0, move.up, -move.back] }, { planes: [], pivot: [-20, -48, 6], rotate: [-move.tilt, 0, 0] }] } : f);
    }
    case "C": return one([line(1.2), distal]);
    case "D1": return one([line(2.6), distal]);
    case "D2": return scaphoidNonunion(side, { collapse: 1 }).map((f) => (f.bone === bone ? { ...f, fragments: f.fragments.map((x, i) => (i ? x : { ...x, tint })) } : f));
  }
}

export const LAWRENCE_TINT = { 1: "#d9534f", 2: "#e8a33d", 3: "#5b9bd5" } as const;
/** Zone 1 の面 (粗面の裂離) と、Zone 3 の骨折の高さ、Zone 3 の範囲の遠位の端 (推定) */
const TUBEROSITY_AVULSION: CutPlane = { n: normalize([0.55, 0, -0.83]), k: -4.5 };
const [ZONE3_FRACTURE, ZONE3_END] = [27, 34];
/** 第5中足骨の基部の骨折の Lawrence–Botte 分類。"zones" は範囲の色分けだけ */
export function lawrenceBotteFracture(side: Side, zone: "zones" | 1 | 2 | 3): FractureSpec[] {
  const frame = `ray5_${side}`;
  const bone = `metatarsal5_${side}`;
  const across = (a: number): CutPlane => ({ n: JONES.n, k: -a });
  const c = LAWRENCE_TINT;
  if (zone === "zones") return [{ bone, frame, fragments: [{ planes: [TUBEROSITY_AVULSION], tint: c[1] }, { planes: [across(21.5)], tint: c[2] }, { planes: [across(ZONE3_END)], tint: c[3] }, { planes: [] }] }];
  if (zone === 1) return [{ bone, frame, fragments: [{ planes: [TUBEROSITY_AVULSION], shift: [1.8, 0, -3], tint: c[1] }, { planes: [] }] }];
  const a = zone === 2 ? 18.5 : ZONE3_FRACTURE;
  const move: FragmentSpec = { planes: [], pivot: [-6, 0, a], rotate: [0, -6, 0], shift: [0, 0, 0.6] };
  return [{ bone, frame, fragments: [{ planes: [across(a)], tint: c[zone] }, move] }, { bone: `toe5_${side}`, frame, fragments: [{ ...move }] }];
}

export type TorgType = 1 | 2 | 3;
/** 第5中足骨の近位の骨折の Torg 分類。gap: 骨折線の幅 (mm)、dense: 髄腔が硬くなった長さ (骨折の両側それぞれ、mm)、open: 硬化した所に残る髄腔の幅の半分。値は推定 */
export const TORG: Record<TorgType, { gap: number; dense: number; open: number }> = {
  1: { gap: 0.7, dense: 0, open: 2.2 },
  2: { gap: 2.2, dense: 6, open: 0.8 },
  3: { gap: 1.8, dense: 9, open: 0 },
};
export const TORG_TINTS = { canal: "#e58b84", dense: "#4f8fd0" } as const;
export function torgMetatarsal(side: Side, type?: TorgType): FractureSpec {
  const { gap, dense, open } = type ? TORG[type] : { gap: 0, dense: 0, open: 2.2 };
  const level = 25;
  const proximal = (a: number): CutPlane => ({ n: JONES.n, k: -a });
  const distal = (a: number): CutPlane => ({ n: [-JONES.n[0], 0, -JONES.n[2]], k: a });
  /** 骨幹の軸 (遠位ほど内側へ寄る) から w の幅の帯 */
  const band = (w: number): CutPlane[] => [1, -1].map((x) => ({ n: normalize([x, 0, x * 0.05]), k: x * 1.9 - w }));
  const top: CutPlane = { n: [0, 1, 0], k: 0.2 };
  const depth: CutPlane = { n: [0, 1, 0], k: -3 };
  const marrow = (w: number, from: number, to: number, tint: string): FragmentSpec => ({ planes: [...band(w), depth, distal(from), proximal(to)], tint });
  return {
    bone: `metatarsal5_${side}`,
    frame: `ray5_${side}`,
    osteotomy: true,
    fragments: [
      { planes: [top, distal(9), proximal(58)], removed: true },
      ...(gap ? [{ planes: [distal(level - gap / 2), proximal(level + gap / 2)], removed: true }] : []),
      ...(open && dense ? [marrow(open, level - dense, level + dense, TORG_TINTS.canal)] : []),
      ...(dense ? [marrow(2.2, level - dense, level + dense, TORG_TINTS.dense)] : []),
      marrow(2.2, 12, 55, TORG_TINTS.canal),
      { planes: [] },
    ],
  };
}

// ------------------------------------------------------------ 大腿骨骨幹部・肘頭・骨盤輪の分類

export type WinquistType = 1 | 2 | 3 | 4;
/** 楔の頂の位置 (l)。骨幹の幅は l が -13〜13 (推定)。残る外側の幅が、主な骨片どうしの接触の割合になる */
export const WINQUIST_APEX: Record<1 | 2 | 3, number> = { 1: -7, 2: -2.5, 3: 5 };
/**
 * 大腿骨骨幹部骨折の粉砕の Winquist–Hansen 分類。I: 小さな骨片、II: 接触が 50% を超えて残る、III: 50% 未満、IV: 接触がない。
 * 主な骨片は整復した位置に置く。骨片の大きさと動きは推定
 */
export function winquistFracture(side: Side, type: WinquistType): FractureSpec {
  const bone = `femur_${side}`;
  const tint = DELBET_TINT;
  const main: FragmentSpec[] = [{ planes: [{ n: [0, 1, 0], k: SHAFT_LEVEL }] }, { planes: [], shift: [0, -0.8, 0] }];
  if (type === 4) {
    const segment: CutPlane[] = [{ n: [0.2, 0.98, 0], k: -182 }, { n: [0.15, -0.99, 0], k: 137 }];
    return {
      bone,
      fragments: [
        { planes: [...segment, { n: [-0.8, 0.6, 0], k: -91 }], shift: [-6, 0, 1], rotate: [0, 0, 5], pivot: [-7, -148, 0], tint },
        { planes: [...segment, { n: [0.8, 0.6, 0], k: -93 }], shift: [6, 1, -1], rotate: [0, 0, -5], pivot: [7, -148, 0], tint: "#d98e73" },
        { planes: segment, shift: [0, -2, 5], tint: "#5fa8d3" },
        ...main,
      ],
    };
  }
  const [s, c] = [Math.sin((35 * Math.PI) / 180), Math.cos((35 * Math.PI) / 180)];
  const edge = (up: 1 | -1): CutPlane => ({ n: [-s, up * c, 0], k: -s * WINQUIST_APEX[type] + up * c * SHAFT_LEVEL });
  return { bone, fragments: [{ planes: [edge(1), edge(-1)], shift: [-5, 0, 0], tint }, ...main] };
}

export type MayoType = "IA" | "IB" | "IIA" | "IIB" | "IIIA" | "IIIB";
/** 肘頭骨折の Mayo 分類。I: ずれがない、II: ずれるが肘は安定、III: 前腕が前へ外れる。B は骨片が割れる。動く量と割れ方は推定 */
export function mayoFracture(side: Side, type: MayoType, reduced = false): FractureSpec[] {
  const stage = type.replace(/[AB]$/, "") as "I" | "II" | "III";
  const { n } = OLECRANON_SPLIT;
  const gap = { I: 0.5, II: 8, III: 5 }[stage];
  const olecranon: FragmentSpec = { planes: [OLECRANON_SPLIT], pivot: [0, 0, 0], rotate: [stage === "I" ? 0 : -10, 0, 0], shift: [0, gap, stage === "I" ? 0 : -3], tint: MASON_TINTS[0] };
  // B: 折れた面の近くが前後 2 つの骨片に割れて、間に残る
  const pieces: FragmentSpec[] = [
    { planes: [OLECRANON_SPLIT, { n: scale(n, -1) as Local, k: -5 }, { n: [0, 0.34, 0.94], k: -9 }], shift: [0, gap * 0.45, stage === "I" ? 0 : -2], tint: MASON_TINTS[1] },
    { planes: [OLECRANON_SPLIT, { n: scale(n, -1) as Local, k: -5 }], shift: [0, gap * 0.3, stage === "I" ? -0.5 : -4], tint: MASON_TINTS[2] },
  ];
  const forearm: FragmentSpec = stage === "III" ? { planes: [], pivot: [0, -10, 10], rotate: [-8, 0, 0], shift: [0, 5, 15] } : { planes: [] };
  const frame = `elbow_${side}`;
  // 戻したあと。骨片の色は残して、割れ方が分かるようにする
  if (reduced) return [{ bone: `ulna_${side}`, frame, fragments: [...(type.endsWith("B") ? pieces : []), olecranon, forearm].map((x) => ({ ...x, pivot: undefined, rotate: undefined, shift: undefined })) }];
  return [
    { bone: `ulna_${side}`, frame, fragments: [...(type.endsWith("B") ? pieces : []), olecranon, forearm] },
    ...(stage === "III" ? ["radius", ...HAND_BONES].map((b): FractureSpec => ({ bone: `${b}_${side}`, frame, fragments: [forearm] })) : []),
  ];
}

/**
 * 肘頭のプレート (座標系 elbow)。points: 肘頭の先から後ろの面に沿う点 (メッシュの面で測った)、normals: 面の向き、
 * screws: [点の番号, 先]。1 本目は肘頭の先から髄腔へ入れる長いスクリュー。長さと向きは推定
 */
export const OLECRANON_PLATE: { points: Local[]; normals: Local[]; screws: [number, Local][] } = {
  points: [[1, 8.4, -8.5], [1, 4.4, -11], [1.5, -6.5, -14.6], [2.5, -17.2, -12.1], [4.5, -27.2, -9.6], [7, -39.2, -6.3], [9.8, -52.2, -2.6], [12, -66.2, 1.5], [14, -80.2, 6]],
  normals: [[0, 0.95, -0.3], [0, 0.62, -0.78], [0, 0.05, -1], [0, -0.1, -1], [0, -0.2, -1], [-0.1, -0.25, -1], [-0.15, -0.28, -1], [-0.2, -0.3, -1], [-0.2, -0.3, -1]],
  screws: [[2, [6.5, -46, 0.5]], [3, [2, -4, -2.5]], [6, [9, -42, 6]], [7, [11.8, -55, 9.5]], [8, [14.4, -69, 13]], [9, [16.4, -83, 16.5]]],
};

/**
 * 膝関節固定術 (感染した人工膝関節を抜いたあと)。大腿骨を下ろし、切った面どうしを合わせる。下ろす量 (mm) は推定で、その分だけ脚が短い。
 * 実際は脛骨のほうが上がるが、足まで動かさないで済むように大腿骨を動かす
 */
export const KNEE_FUSION_SHORTENING = 20;
export function fusedKneeFemur(side: Side): FractureSpec {
  const open = kneeFemur(side, "open");
  const shift = KNEE_AXES[1].map((v) => -v * KNEE_FUSION_SHORTENING) as Local;
  return { ...open, fragments: open.fragments.map((x) => ({ ...x, shift })) };
}

/**
 * 腕神経叢麻痺でゆるんだ肩と、肩関節固定術 (座標系 humerus)。flail: 骨頭が重みで下がる、fused: 屈曲・外転・内旋 30° ずつで関節窩に押し当てる。
 * 下がる量と、関節窩へ寄せる量は推定
 */
export function shoulderFusion(side: Side, stage: "flail" | "fused"): FractureSpec {
  const move: FragmentSpec = stage === "flail" ? { planes: [], shift: [1, -14, 0] } : { planes: [], pivot: [0, 0, 0], rotate: [-30, -30, 30], shift: [-2.5, 1.5, 0] };
  return { bone: `humerus_${side}`, fragments: [move] };
}
/** 肩関節固定のスクリュー [外側の入口, 先] (座標系 glenoid)。1〜3 は骨頭から関節窩へ、4 は肩峰から骨頭へ。推定 */
export const SHOULDER_FUSION_SCREWS: [Local, Local][] = [[[42, 9, 0], [-20, 6, -2]], [[43, -4, 5], [-14, -4, 1]], [[43, -3, -6], [-18, 0, -5]], [[24, 42, 2], [20, 2, 0]]];

export type TileType = "A" | "B1" | "B2" | "B3" | "C1" | "C2" | "C3";
/** Tile 分類の図の色: 回旋だけ不安定な半骨盤と、上下にも不安定な半骨盤 */
export const TILE_TINT = { rotation: "#e9b949", vertical: "#d9776c" } as const;
/** 腸骨翼の骨折 (Tile A)。上前腸骨棘を含む前上の部分 (推定) */
const ILIAC_WING: CutPlane = { n: [0, 0.85, 0.527], k: 97 };
/** 骨盤輪損傷の Tile 分類。A: 安定、B: 回旋だけ不安定 (1: 開く、2: 閉じる、3: 両側)、C: 上下にも不安定 (1: 片側、2: 反対側が B、3: 両側)。動く量は推定 */
export function tileInjury(type: TileType): FractureSpec[] {
  const tint = (specs: FractureSpec[], color: string) => specs.map((f) => (f.bone.startsWith("hip") ? { ...f, fragments: f.fragments.map((x) => ({ ...x, tint: color })) } : f));
  const { rotation, vertical } = TILE_TINT;
  const right: FractureSpec = { bone: "hip_R", fragments: [{ planes: [], shift: [2, 14, -5] }] };
  switch (type) {
    case "A": return [{ bone: "hip_L", fragments: [{ planes: [ILIAC_WING], shift: [5, 3, 3], tint: "#8fc1e3" }, { planes: [] }] }];
    case "B1": return tint(openBookInjury("L", 14), rotation);
    case "B2": return tint(fragilityPelvicFracture("L", { inward: 7, out: -3 }), rotation);
    case "B3": return tint([...openBookInjury("L", 11), ...openBookInjury("R", 11)], rotation);
    case "C1": return tint(verticalShearInjury({ up: 22, back: 8 }), vertical);
    case "C2": return [...tint(verticalShearInjury({ up: 22, back: 8 }), vertical), ...tint(openBookInjury("R", 11), rotation)];
    case "C3": return tint([...verticalShearInjury({ up: 24, back: 8 }), right], vertical);
  }
}

// ------------------------------------------------------------ リスフラン・ピロン・鎖骨遠位端・外側顆・距骨滑車の分類

export type MyersonType = "A" | "B1" | "B2" | "C1" | "C2";
/** リスフラン損傷の分類の図の色: 外側へずれた列と、内側へずれた列 */
export const MYERSON_TINT = { lateral: "#e9b949", medial: "#5fa8d3" } as const;
/** 各型で内側・外側へずれる列 */
export const MYERSON_RAYS: Record<MyersonType, { medial: number[]; lateral: number[] }> = {
  A: { medial: [], lateral: [1, 2, 3, 4, 5] },
  B1: { medial: [1], lateral: [] },
  B2: { medial: [], lateral: [2, 3, 4, 5] },
  C1: { medial: [1], lateral: [2, 3] },
  C2: { medial: [1], lateral: [2, 3, 4, 5] },
};
/** リスフラン損傷の Hardcastle–Myerson 分類。A: すべてが同じ向き、B: 一部だけ、C: 内側と外側に分かれる。動く量は推定 */
export function myersonInjury(side: Side, type: MyersonType): FractureSpec[] {
  const frame = `heel_${side}`;
  const { medial, lateral } = MYERSON_RAYS[type];
  // C1 型は、動かない第4列に重ならないように小さくずらす
  const [turn, slide] = type === "C1" ? [3, 4.5] : [5, 7];
  const out: FragmentSpec = { planes: [], pivot: TMT_HINGE, rotate: [0, turn, 0], shift: [slide, 3, 0], tint: MYERSON_TINT.lateral };
  const inward: FragmentSpec = { planes: [], pivot: [-20, -14, 55], rotate: [0, -5, 0], shift: [-8, 2, 0], tint: MYERSON_TINT.medial };
  return [...medial.map((i) => [i, inward] as const), ...lateral.map((i) => [i, out] as const)].flatMap(([i, move]): FractureSpec[] => ["metatarsal", "toe"].map((b) => ({ bone: `${b}${i}_${side}`, frame, fragments: [move] })));
}

/** ピロン骨折の Rüedi–Allgöwer 分類。1: ずれがない、2: 関節面がずれる、3: 砕けて、骨幹端へめり込む。動く量と割れ方は推定 */
export function ruediAllgowerFracture(side: Side, type: 1 | 2 | 3): FractureSpec[] {
  const tints = [MASON_TINTS[0], MASON_TINTS[1], MASON_TINTS[2]];
  const specs = pilonFracture(side, { 1: { gap: 0.5 }, 2: { gap: 5 }, 3: { gap: 6, impaction: 10 } }[type]);
  const [tibia, ...rest] = specs;
  const fragments = tibia.fragments.map((f, i) => (i < 3 ? { ...f, tint: tints[i] } : f));
  if (type === 3) {
    fragments.unshift(
      { planes: [PILON_FRONT, { n: [1, 0, 0], k: 6 }, { n: [0, -0.94, 0.342], k: 326 }], pivot: [14, -340, 18], rotate: [-26, 0, 16], shift: [7, 7, 9], tint: "#a98bd0" },
      { planes: [PILON_FRONT, { n: [0, 0.94, -0.2], k: -314 }, { n: [0, -0.94, 0.342], k: 307 }], pivot: [2, -322, 18], rotate: [-14, 0, -8], shift: [-2, 3, 8], tint: "#7fb77e" },
    );
  }
  // I・II 型は腓骨と足を動かさない
  return [{ ...tibia, fragments }, ...(type === 3 ? rest : [])];
}

export type AllmanGroup = 1 | 2 | 3;
/**
 * 鎖骨骨折を折れた場所で分ける Allman 分類。1: 中央 1/3、2: 外側 1/3、3: 内側 1/3。鎖骨は l = −72 (胸骨側) 〜 80 (肩峰側)。
 * level は折れる位置 (l)。黄色は外側の骨片。肩甲骨と上腕骨は外側の骨片と一緒に動く。位置とずれは推定
 */
export const ALLMAN: Record<AllmanGroup, { level: number; tilt: number; shift: Local }> = {
  1: { level: 0, tilt: 6, shift: [-12, -10, 4] },
  2: { level: 40, tilt: 4, shift: [-2, -3, 1] },
  3: { level: -48, tilt: 0, shift: [-4, 5, 3] },
};
export function allmanFracture(side: Side, group: AllmanGroup): FractureSpec[] {
  const { level, tilt, shift } = ALLMAN[group];
  const frame = `clavicle_${side}`;
  return [
    { bone: frame, fragments: [{ planes: [{ n: [-0.9, 0.2, 0.387], k: -0.9 * level }], pivot: [-72, 0, 0], rotate: [0, 0, tilt] }, { planes: [], shift, tint: MASON_TINTS[0] }] },
    ...["scapula", "humerus"].map((b): FractureSpec => ({ bone: `${b}_${side}`, frame, fragments: [{ planes: [], shift }] })),
  ];
}

export type RobinsonType = "1A1" | "1B1" | "2A1" | "2A2" | "2B1" | "2B2" | "3A1" | "3B1";
const clavicleCut = (level: number): CutPlane => (level > 40 ? { n: [-1, 0, 0], k: -level } : { n: [-0.9, 0.2, 0.387], k: -0.9 * level });
/**
 * 鎖骨骨折の Robinson (Edinburgh) 分類のうち、関節にかからない 8 つの型。1: 内側 1/5、2: 中央 3/5、3: 外側 1/5。A は皮質が接し、B は離れる。
 * 黄色は外側の骨片、青は間の骨片 (2B2)。tilt: 内側の骨片が胸鎖関節を中心に上がる角度 (度)、shift: 外側の骨片のずれ (mm)。位置とずれは推定
 */
export const ROBINSON: Record<RobinsonType, { level: number; tilt: number; shift: Local; bend?: number }> = {
  "1A1": { level: -52, tilt: 0, shift: [1, 0, 0] },
  "1B1": { level: -52, tilt: 14, shift: [-4, -12, 4] },
  "2A1": { level: 0, tilt: 0, shift: [1, 0, 0] },
  "2A2": { level: 0, tilt: 11, shift: [0, 0, 0], bend: -11 },
  "2B1": { level: 0, tilt: 8, shift: [-12, -10, 4] },
  "2B2": { level: -18, tilt: 10, shift: [-12, -12, 4] },
  "3A1": { level: 56, tilt: 0, shift: [1, 0, 0] },
  "3B1": { level: 56, tilt: 6, shift: [-2, -5, 1] },
};
export function robinsonFracture(side: Side, type: RobinsonType): FractureSpec[] {
  const { level, tilt, shift, bend } = ROBINSON[type];
  const frame = `clavicle_${side}`;
  return [
    {
      bone: frame,
      fragments: [
        { planes: [clavicleCut(level)], pivot: [-72, 0, 0], rotate: [0, 0, tilt] },
        ...(type === "2B2" ? [{ planes: [clavicleCut(18)], pivot: [0, 0, 0] as Local, rotate: [0, 0, -32] as Local, shift: [-7, 0, 3] as Local, tint: MASON_TINTS[1] }] : []),
        { planes: [], pivot: [75, 0, 0], rotate: [0, 0, bend ?? 0], shift, tint: MASON_TINTS[0] },
      ],
    },
    ...["scapula", "humerus"].map((b): FractureSpec => ({ bone: `${b}_${side}`, frame, fragments: [{ planes: [], shift }] })),
  ];
}

export type DistalClavicleType = "I" | "IIA" | "IIB" | "IIC" | "III" | "V";
/** 鎖骨遠位端骨折の折れる位置 (l)。円錐靱帯の付着が 40〜43、菱形靱帯が 49〜58、肩鎖関節が 75 あたり (推定) */
export const DISTAL_CLAVICLE_LEVEL: Record<Exclude<DistalClavicleType, "III">, number> = { I: 62, IIA: 33, IIB: 46.5, IIC: 62, V: 62 };
/** 鎖骨遠位端のプレートの穴とスクリューの先 (鎖骨の座標。外側から。上面と下面はメッシュで測り、間隔と本数は推定)。4 は骨折線の上で、スクリューを入れない */
export const DISTAL_CLAVICLE_PLATE: { points: Local[]; tips: Record<number, Local> } = {
  points: [[69, 3.4, -7], [61.5, 5.9, -9.7], [54, 6.5, -13], [45, 7.2, -16.5], [36, 7.9, -16.9], [27, 8, -13.8], [18, 7, -9.3]],
  tips: { 1: [67.5, -5, -7], 2: [60.5, -4, -9.7], 3: [53, -3.5, -13], 5: [36, -3.2, -16.9], 6: [27, -2.8, -13.8], 7: [18, -2.5, -9.3] },
};
/** 鎖骨遠位端骨折の Neer 分類 (IIC と V は後から加わった型)。内側の骨片が僧帽筋などに引かれて上と後ろへずれる。動く量は推定 */
export function distalClavicleFracture(side: Side, type: DistalClavicleType, reduced?: /** clear: 外側の骨片を透かす */ "opaque" | "clear"): FractureSpec[] {
  const bone = `clavicle_${side}`;
  const tint = MASON_TINTS[0];
  if (type === "III") return [{ bone, fragments: [{ planes: [{ n: [0.707, 0.707, 0], k: 47.5 }], shift: [0.8, 1.6, 0], tint }, { planes: [] }] }];
  const lateral: FragmentSpec = { planes: [{ n: [1, 0, 0], k: DISTAL_CLAVICLE_LEVEL[type] }], tint };
  if (type === "I") return [{ bone, fragments: [{ ...lateral, shift: [0.8, 0, 0] }, { planes: [] }] }];
  if (reduced) return [{ bone, fragments: [{ ...lateral, clear: reduced === "clear" }, { planes: [] }] }];
  // 胸鎖関節を中心に、内側の骨片の先が上がる
  const medial: FragmentSpec = { planes: [], pivot: [-72, 0, 0], rotate: [0, 0, 5.5], shift: [0, 0, -3] };
  const under: FragmentSpec = { planes: [{ n: [1, 0, 0], k: 35 }, { n: [0, -1, 0], k: 0.5 }], tint: MASON_TINTS[1] };
  return [{ bone, fragments: [lateral, ...(type === "V" ? [under] : []), medial] }];
}

/** 小児の上腕骨外側顆骨折の Jakob 分類。1: 2 mm 未満で関節の軟骨がつながる、2: 2〜4 mm で回らない、3: 4 mm を超えて回る。推定 */
export const JAKOB = { 2: { out: 3 }, 3: { out: 10, down: 1, front: 3, turn: 55 } } as const;
export function jakobFracture(side: Side, stage: 1 | 2 | 3): FractureSpec {
  const tint = DELBET_TINT;
  if (stage !== 1) {
    const f = lateralCondyleFracture(side, JAKOB[stage]);
    return { ...f, fragments: f.fragments.map((x, i) => (i ? x : { ...x, tint })) };
  }
  // 線は外側から入り、関節の手前で止まる
  const { n, k } = LATERAL_CONDYLE;
  return { bone: `humerus_${side}`, frame: `elbow_${side}`, fragments: [{ planes: [{ n, k: k - 0.7 }, { n: scale(n, -1) as Local, k: -k - 0.7 }, { n: [0, 1, 0], k: 2 }], material: "stress" }, { planes: [LATERAL_CONDYLE], tint }, { planes: [] }] };
}

/** 距骨滑車の骨軟骨損傷の Berndt–Harty 分類。1: 圧迫、2: 一部が離れる、3: 完全に離れるが動かない、4: 外れて動く。沈む量と傾きは推定 */
export function berndtHartyLesion(side: Side, stage: 1 | 2 | 3 | 4): FractureSpec[] {
  const { l, a, radius, bottom } = DOME_LESION;
  // 前額断で見るので、傾きは断面の中で起こす。II 型は外側の半分がつながったまま、内側の縁が浮く
  const rim: FragmentSpec = { planes: domeCylinder(radius, bottom), removed: true };
  const flake: FragmentSpec = { planes: domeCylinder(radius - 0.7, bottom + 1), material: "necrotic" };
  const attached: FragmentSpec = { planes: domeCylinder(radius, bottom), material: "necrotic" };
  const fragments: FragmentSpec[] = {
    1: [{ ...attached, shift: [0, -1.5, 0] as Local }],
    2: [{ ...attached, pivot: [l + radius, bottom, a] as Local, rotate: [0, 0, -13] as Local }],
    3: [flake, rim],
    4: [{ ...flake, pivot: [l, 19, a] as Local, rotate: [0, 0, 28] as Local, shift: [-1, 7, 0] as Local }, rim],
  }[stage];
  return [{ bone: `talus_${side}`, frame: `heel_${side}`, fragments: [...fragments, { planes: [] }] }];
}

// ------------------------------------------------------------ 月状骨周囲・肩峰の分類

export type MayfieldStage = 1 | 2 | 3 | 4;
/** 月状骨周囲の不安定症の Mayfield 分類。1: 舟状骨と月状骨、2: 有頭骨も、3: 三角骨も (周囲脱臼)、4: 月状骨が掌側へ外れる。動く量は推定 */
export function mayfieldInstability(side: Side, stage: MayfieldStage): FractureSpec[] {
  if (stage === 1) return scapholunateDissociation(side, { flexion: 18, extension: 10, gap: 3 });
  if (stage === 3) return perilunateDislocation(side, { back: 13, up: 3, tilt: 12 });
  if (stage === 2) {
    // 三角骨と豆状骨は、まだ月状骨と一緒に残る
    const stay = ["lunate", "triquetrum", "pisiform"];
    return perilunateDislocation(side, { back: 7, up: 0.5, tilt: 6 }).filter((f) => !stay.some((b) => f.bone === `${b}_${side}`) || f.bone.startsWith("lunate"));
  }
  return perilunateDislocation(side, { back: 1, up: 6 }).map((f) => (f.bone === `lunate_${side}` ? { bone: f.bone, fragments: [{ planes: [], pivot: [-20, -48, 6] as Local, rotate: [-75, 0, 0] as Local, shift: [0, 4, 15] as Local }] } : f));
}

export type BiglianiType = 1 | 2 | 3;
/** 肩峰の前の端を下へ曲げる量 (mm)。モデルの下の面は平らなので 1 型はそのまま。2 型と 3 型の量は推定 */
export const BIGLIANI_DROP: Record<BiglianiType, number> = { 1: 0, 2: 6, 3: 13 };
export function biglianiAcromion(side: Side, type: BiglianiType): FractureSpec {
  return { bone: `scapula_${side}`, frame: `glenoid_${side}`, osteotomy: true, bump: { center: [13, 35, 10], dir: [-0.1, -0.95, -0.25], half: 0, radius: 24, rise: BIGLIANI_DROP[3], swell: true, fine: true, amount: BIGLIANI_DROP[type] / BIGLIANI_DROP[3] }, fragments: [{ planes: [{ n: [0.768, 0.64, 0], k: 20 }, { n: [0, 1, 0], k: 14 }, { n: [0, 0, 1], k: -14 }, { n: [0, 0, -1], k: -17 }], tint: "#e9b949" }, { planes: [] }] };
}

// ------------------------------------------------------------ 移行椎・橈骨遠位端・転子下・小頭の分類

/** 移行椎の分類の図の色: 大きいだけ・関節をつくる、骨で癒合する */
export const CASTELLVI_TINT = { free: "#e9b949", fused: "#d98e73" } as const;
export type CastellviType = "I" | "II" | "III" | "IV";
/** 左右の股関節の中心の間 (左の寛骨の座標系で、右の横突起を左と対称に置くため) */
const HIP_SPAN = 174.8;
/** 横突起の大きさ (transitionalVertebra と同じ。1 で仙骨翼に触れる)。III 型は食い込ませて、つながって見せる (推定) */
export const CASTELLVI_SIZE: Record<Exclude<CastellviType, "IV">, number> = { I: 0.45, II: 1, III: 1.75 };
/** 癒合した仙骨翼の上の部分 (推定) */
const ALA_FUSED: CutPlane[] = [{ n: [0, 1, 0], k: 90 }, { n: [1, 0, 0], k: -60 }, { n: [-1, 0, 0], k: 34 }];
/** 腰仙部の移行椎の Castellvi 分類。I〜III 型は左だけ (a)、IV 型は左が関節 (II)・右が癒合 (III) */
export function castellviVertebra(type: CastellviType): FractureSpec[] {
  const base = transitionalVertebra(type === "IV" ? CASTELLVI_SIZE.II : CASTELLVI_SIZE[type]);
  const both = type === "IV";
  const fused = type === "III" || both;
  const center = base.bump!.center!;
  const tip: FragmentSpec = { planes: [L5_TRANSVERSE], tint: type === "III" ? CASTELLVI_TINT.fused : CASTELLVI_TINT.free };
  const other: FragmentSpec = { planes: [acrossMidline(L5_TRANSVERSE)], tint: CASTELLVI_TINT.fused };
  return [
    { ...base, bump: { ...base.bump!, twin: { center: [-center[0] - HIP_SPAN, center[1], center[2]], amount: both ? CASTELLVI_SIZE.III : 0 } }, fragments: [tip, ...(both ? [other] : []), { planes: [] }] },
    ...(fused ? [{ bone: "sacrum", frame: "hip_L", osteotomy: true, fragments: [{ planes: both ? ALA_FUSED.map(acrossMidline) : ALA_FUSED, tint: CASTELLVI_TINT.fused }, { planes: [] }] } satisfies FractureSpec] : []),
  ];
}

export type FrykmanType = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
/** Frykman 分類の図の色: 遠位の骨片、橈骨手根関節に及ぶ骨片、遠位橈尺関節に及ぶ骨片、尺骨茎状突起 */
export const FRYKMAN_TINT = { distal: "#e9b949", radiocarpal: "#5b9bd5", radioulnar: "#7fb069", styloid: "#d9534f" } as const;
/** 型ごとに、骨折が及ぶ所 */
export const frykmanParts = (type: FrykmanType) => ({ radiocarpal: [3, 4, 7, 8].includes(type), radioulnar: type >= 5, styloid: type % 2 === 0 });
/** 橈骨遠位端骨折の Frykman 分類。遠位の骨片は背側へ傾き、手も一緒に動く。線の位置と動きは推定 */
export function frykmanFracture(side: Side, type: FrykmanType): FractureSpec[] {
  const { radiocarpal, radioulnar, styloid } = frykmanParts(type);
  const move = { pivot: [0, -22, 9] as Local, rotate: [12, 0, 3] as Local };
  const at = (l: number, u: number, a: number): Omit<FragmentSpec, "planes"> => ({ ...move, shift: [l, 1 + u, -2 + a] });
  const radius: FragmentSpec[] = [
    { planes: [DISTAL_RADIUS] },
    // 尺側の切痕を含み、手根骨の側の関節面には届かない骨片
    ...(radioulnar ? [{ planes: [{ n: [-1, 0, 0] as Local, k: 8 }, { n: [0.35, 0.937, 0] as Local, k: -40.5 }], ...at(-2.2, 1, 0), tint: FRYKMAN_TINT.radioulnar }] : []),
    ...(radiocarpal ? [{ planes: [{ n: [0.94, -0.34, 0] as Local, k: 10.5 }], ...at(2.4, 1, 0), tint: FRYKMAN_TINT.radiocarpal }] : []),
    { planes: [], ...at(0, 0, 0), tint: FRYKMAN_TINT.distal },
  ];
  const ulna: FractureSpec = { bone: `ulna_${side}`, frame: `radius_${side}`, fragments: [{ planes: [{ n: [0, -1, 0], k: 42.3 }, { n: [-1, 0, 0], k: 24 }], shift: [-1.5, -2.5, -1], tint: FRYKMAN_TINT.styloid }, { planes: [] }] };
  return [{ bone: `radius_${side}`, fragments: radius }, ...(styloid ? [ulna] : []), ...HAND_BONES.map((b): FractureSpec => ({ bone: `${b}_${side}`, fragments: [{ planes: [], ...at(0, 0, 0) }] }))];
}

export type SeinsheimerType = "I" | "IIA" | "IIB" | "IIC" | "IIIA" | "IIIB" | "IV" | "V";
/** 転子下骨折の Seinsheimer 分類の図の色: 小転子の骨片、第3の骨片、さらに砕けた骨片、大転子の骨片 */
export const SEINSHEIMER_TINTS = ["#e9b949", "#5b9bd5", "#7fb069", "#d98e73"] as const;
const SUB_LINES = {
  transverse: { n: [0, 1, 0], k: -60 } as CutPlane,
  /** 小転子の上を通り、外側の下へ抜ける線 (小転子は遠位に付く) */
  above: { n: [0.62, 0.785, 0], k: -24 } as CutPlane,
};
/** 小転子から下へとがる骨片 */
const LESSER_SPIKE: CutPlane[] = [{ n: normalize([-0.75, -0.2, -0.63]), k: 24 }, { n: [0, -1, 0], k: 14 }, { n: [0, 1, 0], k: -88 }];
/** 外側の蝶形の骨片 (上の境は主な骨折線) */
const LATERAL_BUTTERFLY: CutPlane = { n: normalize([0.72, 0.69, 0]), k: -46 };
const GREATER_PIECE: CutPlane = { n: normalize([0.86, 0.5, 0]), k: 17 };
/** 転子下骨折の Seinsheimer 分類。線の位置と骨片の動きは推定 */
export function seinsheimerFracture(side: Side, type: SeinsheimerType): FractureSpec {
  const still = type === "I";
  const line = type === "IIA" ? SUB_LINES.transverse : type === "IIC" ? SUB_LINES.above : SUBTROCHANTERIC;
  const crushed = type === "IV" || type === "V";
  const head = { pivot: [-37, 32, 0] as Local, rotate: (still ? [0, 0, 0] : [-14, 4, 9]) as Local };
  const [lesser, third, extra, greater] = SEINSHEIMER_TINTS;
  return {
    bone: `femur_${side}`,
    fragments: [
      ...(type === "V" ? [{ planes: [GREATER_PIECE], pivot: [14, 20, -10] as Local, rotate: [0, 0, -8] as Local, shift: [6, 7, -3] as Local, tint: greater }] : []),
      ...(type === "IIIA" || crushed ? [{ planes: LESSER_SPIKE, shift: [-9, 4, 2] as Local, rotate: [0, 0, -6] as Local, pivot: [-19, -32, -30] as Local, tint: lesser }] : []),
      { planes: [line], ...head },
      ...(crushed ? [{ planes: [LATERAL_BUTTERFLY, { n: [0, 0, 1] as Local, k: -1 }], shift: [11, 9, 12] as Local, pivot: [8, -70, 4] as Local, rotate: [0, 8, 8] as Local, tint: extra }] : []),
      ...(type === "IIIB" || crushed ? [{ planes: [LATERAL_BUTTERFLY], shift: [crushed ? 17 : 14, crushed ? -8 : -2, crushed ? -3 : 2] as Local, pivot: [8, -70, 0] as Local, rotate: [0, 0, 7] as Local, tint: third }] : []),
      { planes: [], shift: still ? [0, -1.6, 0] : [-5, 3, 0] },
    ],
  };
}

export type BryanMorreyType = 1 | 2 | 3 | 4;
/** 骨片の内側の端 (肘の外側の座標、mm)。滑車との溝が 21.5、滑車の中ほどが 7 (推定) */
export const BRYAN_MORREY_EDGE: Record<BryanMorreyType, number> = { 1: 21.5, 2: 21.5, 3: 21.5, 4: 7 };
/** 上腕骨小頭骨折の Bryan–Morrey 分類 (4 型は McKee が足した)。1: 大きな骨片、2: 関節軟骨の薄い殻、3: 粉砕、4: 滑車の外側半分まで。厚みと動きは推定 */
export function bryanMorreyFracture(side: Side, type: BryanMorreyType): FractureSpec {
  const face = (k: number): CutPlane => ({ n: elbowPoint(0, 0, 1), k });
  const out = (k: number): CutPlane => ({ n: elbowPoint(1, 0, 0), k });
  const edge = out(BRYAN_MORREY_EDGE[type]);
  // 骨幹の前の面まで割らないように、関節面の上の縁で止める
  const top: CutPlane = { n: [0, -1, 0], k: 260 };
  const moved = (e: number, u: number, f: number, turn: number, planes: CutPlane[], tint: string): FragmentSpec => {
    const pivot = elbowPoint(type === 4 ? 21 : 28, -272, 25);
    return { planes: [...planes, top], tint, ...composeTurns([{ pivot, rotate: [0, -ELBOW_TURN, 0] }, { pivot, rotate: [-turn, 0, 0] }, { pivot, rotate: [0, ELBOW_TURN, 0], shift: elbowPoint(e, u, f) }]) };
  };
  const [a, b, c] = MASON_TINTS;
  const pieces: Record<BryanMorreyType, FragmentSpec[]> = {
    1: [moved(0, 5, 6, 25, [face(21), edge], a)],
    2: [moved(0, 4, 5, 20, [face(28), edge], a)],
    3: [
      moved(3, 2, 6, 15, [face(21), out(31)], a),
      moved(-1, 7, 7, 30, [face(21), edge, { n: [0, 1, 0], k: -270 }], b),
      moved(-1, -2, 5, -12, [face(21), edge], c),
    ],
    4: [moved(0, 5, 6, 25, [face(21), edge], a)],
  };
  return { bone: `humerus_${side}`, fragments: [...pieces[type], { planes: [] }] };
}

export type DubberleyType = "1A" | "1B" | "2A" | "2B" | "3A" | "3B";
/**
 * 上腕骨小頭・滑車骨折の Dubberley 分類。1: 小頭 (滑車の外側の縁を含むことがある)、2: 小頭と滑車が 1 つの骨片、3: 小頭と滑車が別の骨片。
 * A: うしろの粉砕がない、B: 外側顆のうしろが粉砕する。骨片の境目と動きは推定
 */
export const DUBBERLEY_TINTS = { capitellum: "#e9b949", trochlea: "#6fa8dc", posterior: "#e07b6a" } as const;
export function dubberleyFracture(side: Side, type: DubberleyType): FractureSpec {
  const face: CutPlane = { n: elbowPoint(0, 0, 1), k: 20.5 };
  const back = (k: number): CutPlane => ({ n: elbowPoint(0, 0, -1), k: -k });
  const out = (k: number): CutPlane => ({ n: elbowPoint(1, 0, 0), k });
  const into = (k: number): CutPlane => ({ n: elbowPoint(-1, 0, 0), k: -k });
  const top: CutPlane = { n: [0, -1, 0], k: 259 };
  const moved = (at: Local, by: Local, turn: number, planes: CutPlane[], tint: string): FragmentSpec => {
    const pivot = elbowPoint(...at);
    return { planes: [...planes, top], tint, ...composeTurns([{ pivot, rotate: [0, -ELBOW_TURN, 0] }, { pivot, rotate: [-turn, 0, 0] }, { pivot, rotate: [0, ELBOW_TURN, 0], shift: elbowPoint(...by) }]) };
  };
  const c = DUBBERLEY_TINTS;
  const kind = type[0];
  const front =
    kind === "1"
      ? [moved([28, -272, 25], [1, 4, 8], 18, [face, out(18)], c.capitellum)]
      : kind === "2"
        ? [moved([12, -272, 25], [0, 4, 8], 18, [face, out(-13)], c.capitellum)]
        : [moved([28, -272, 25], [4, 5, 9], 20, [face, out(20)], c.capitellum), moved([4, -272, 25], [-3, 2, 6], 10, [face, out(-13)], c.trochlea)];
  const rear =
    type[1] === "B"
      ? [
          moved([24, -270, 9], [-2, -4, -5], -8, [out(19), into(28), back(12.5)], c.posterior),
          moved([33, -270, 9], [4, -2, -6], 10, [out(28), back(12.5)], c.posterior),
          moved([28, -272, 16], [3, -5, -1], 6, [out(24), back(17.5)], c.posterior),
        ]
      : [];
  return { bone: `humerus_${side}`, osteotomy: true, fragments: [...front, ...rear, { planes: [] }] };
}

// ------------------------------------------------------------ 終板の変化 (Modic)

/** Modic 分類の図の色: 1 骨髄の浮腫、2 脂肪、3 硬化 */
export const MODIC_TINT: Record<1 | 2 | 3, string> = { 1: "#e0604f", 2: "#f2cf45", 3: "#ffffff" };
/** 変化が終板から広がる深さ (mm。推定) */
export const MODIC_DEPTH = 8;
/** 椎間板をはさむ上の椎体の下の終板と、下の椎体の上の終板に沿う変化。椎体の角へ向かって浅くなる台形で描く */
export function modicChange(upper: string, lower: string, type: 1 | 2 | 3): FractureSpec[] {
  const tint = MODIC_TINT[type];
  // 椎体の中心からの座標。後ろは椎体の後壁まで
  const band = (up: 1 | -1, edge: number): CutPlane[] => {
    const inner = edge - MODIC_DEPTH;
    return [
      { n: [0, up, 0], k: inner },
      { n: normalize([0, up, -0.62]), k: (inner - 0.62 * 9) / Math.hypot(1, 0.62) },
      { n: normalize([0, up, 0.62]), k: (inner - 0.62 * 9) / Math.hypot(1, 0.62) },
      { n: [0, 0, 1], k: -18.6 },
    ];
  };
  return [
    { bone: upper, fragments: [{ planes: band(-1, 12.8), tint }, { planes: [] }] },
    { bone: lower, fragments: [{ planes: band(1, 12.6), tint }, { planes: [] }] },
  ];
}

// ------------------------------------------------------------ 単純性骨嚢腫 (上腕骨近位)

/** 上腕骨近位の単純性骨嚢腫: 中心と、左右・上下・前後の半径 (上腕骨の座標。mm)。lean は、下るほど外側へ寄る骨幹の傾き。骨の中に収まるように決めた推定 */
export const BONE_CYST = { center: [13.2, -58, 0] as Local, size: [11.4, 34, 11] as Local, lean: 0.12 };

/** 弾性髄内釘 2 本の通り道 (上腕骨の座標。外側顆の上から髄腔を上り、嚢腫を貫いて骨頭へ。位置は推定) */
export const HUMERAL_ELASTIC_NAILS: Local[][] = [
  [[38, -256, -5], [29, -240, -3], [15, -205, -1], [11.5, -170, -1], [12.5, -130, -1], [13.5, -95, 0], [11, -62, 2], [5, -32, 2], [-4, 0, 3]],
  [[33, -238, -5], [25, -221, -3], [18.5, -190, -2], [19.5, -155, -2], [22, -120, -2], [20, -90, -2], [16, -62, -2], [17, -32, -2], [21.5, 0, -3]],
];

/** 嚢腫で薄くなり、わずかに膨らんだ上腕骨 */
export function cysticHumerus(side: Side): FractureSpec[] {
  return [{ bone: `humerus_${side}`, waist: { at: BONE_CYST.center, half: 48, amount: -0.25 }, fragments: [{ planes: [] }] }];
}

// ------------------------------------------------------------ 大腿骨頸部の類骨骨腫

/** 頸部の内下方の皮質の近くにある芯 (nidus) の中心・半径と、外側の皮質から入れる針の入口。位置は推定 (大腿骨の座標系) */
export const OSTEOID_OSTEOMA: { center: Local; radius: number; entry: Local } = { center: [-22, 2, -8.7], radius: 4, entry: [18, -27, -8.7] };
/** 中の病巣が見えるように、大腿骨近位の前半分を取り除いた形 */
export function neckWindow(side: Side): FractureSpec {
  return { bone: `femur_${side}`, fragments: [{ planes: [{ n: [0, 0, 1], k: OSTEOID_OSTEOMA.center[2] }, { n: [0, 1, 0], k: -44 }], removed: true }, { planes: [] }] };
}

// ------------------------------------------------------------ 大腿骨の転移性骨腫瘍

/** 転子下の外側の皮質を溶かす病巣の中心と大きさ (半径)。位置と大きさは推定 (大腿骨の座標系) */
export const FEMORAL_METASTASIS: { center: Local; size: Local } = { center: [8, -61, -5], size: [10, 22.5, 13] };
/** 転移で外側の皮質が溶けた大腿骨。欠けた所は外側ほど広く、深さは骨の太さの約 1/3 */
export function lyticFemur(side: Side): FractureSpec {
  return { bone: `femur_${side}`, fragments: [{ planes: [{ n: [1, 0, 0], k: 4 }, { n: [0.768, -0.64, 0], k: 38.5 }, { n: [0.768, 0.64, 0], k: -40.9 }], removed: true }, { planes: [] }] };
}

// ------------------------------------------------------------ 線維性骨異形成

/** 羊飼いの杖変形: 大腿骨の近位が外側へ凸に曲がる範囲 (大腿骨の座標の高さ)・角度 (度)・病巣の下の端・膨らみ。推定 */
export const SHEPHERD = { from: 30, to: -130, angle: -38, tilt: 28, lesion: -128 };
/** 2 か所の骨切り。くさびの先 (内側の皮質。まっすぐな骨での位置) と角度 (度)。推定 */
export const SHEPHERD_CUTS: { hinge: [number, number]; angle: number }[] = [{ hinge: [-22, -32], angle: 16 }, { hinge: [-14, -84], angle: 16 }];

/**
 * 線維性骨異形成の大腿骨 (羊飼いの杖変形)。骨頭は寛骨臼に残り、近位が外側へ曲がって頸体角が減る。
 * stage: 省略で変形したまま、"cut" で 2 か所から外側を底辺にしたくさびを抜いたところ、
 * "closed" で閉じたところ (もとの骨の形に戻し、切った線だけを残す。残る曲がりと短縮は描かない)
 */
export function shepherdFemur(side: Side, stage?: "cut" | "closed"): FractureSpec {
  const { from, to, angle, tilt, lesion } = SHEPHERD;
  const bone = `femur_${side}`;
  const above = (u: number): CutPlane => ({ n: [0, 1, 0], k: u });
  if (stage === "closed") {
    const [a, b] = SHEPHERD_CUTS.map((c) => c.hinge[1]);
    const gap = (n: number): Local => [0, n, 0]; // 切った線が見えるだけのすき間
    return { bone, osteotomy: true, fragments: [
      { planes: [above(a)], material: "fibrous", shift: gap(0.8) },
      { planes: [above(b)], material: "fibrous" },
      { planes: [above(lesion)], material: "fibrous", shift: gap(-0.8) },
      { planes: [], shift: gap(-0.8) },
    ] };
  }
  const mid = (from + to) / 2;
  const rad = (d: number) => (d * Math.PI) / 180;
  const spin = (l: number, u: number, d: number): Local => [l * Math.cos(rad(d)) - u * Math.sin(rad(d)), l * Math.sin(rad(d)) + u * Math.cos(rad(d)), 0];
  const turned = (u: number) => {
    const t = Math.max(0, Math.min(1, (from - u) / (from - to)));
    return angle * t * t * (3 - 2 * t);
  };
  /** 曲げた形の上の点 (`bendPoint` の bend と同じ式) */
  const bent = (l: number, u: number, a: number): Local => {
    const p = spin(l, u - mid, turned(u));
    return [p[0], p[1] + mid, a];
  };
  /** 曲げた形の上で、点 (l, u) を通り、骨の軸に垂直な面を extra 度傾けたもの */
  const across = (l: number, u: number, extra = 0): CutPlane => {
    const n = spin(0, 1, turned(u) + extra);
    return { n, k: dot(n, bent(l, u, 0)) };
  };
  // 骨頭を元の位置に戻し、膝が体の下に来るように全体を傾ける
  const head = bent(...HEAD_CENTER);
  const whole: Turn = { pivot: head, rotate: [0, 0, tilt], shift: HEAD_CENTER.map((v, i) => v - head[i]) as Local };
  const cuts = stage === "cut" ? SHEPHERD_CUTS : [];
  return {
    bone,
    bend: { from, to, angle, fine: true },
    ...(stage && { osteotomy: true }),
    fragments: [
      ...cuts.flatMap(({ hinge: [l, u], angle: w }): FragmentSpec[] => [
        { planes: [across(l, u, w / 2)], material: "fibrous", ...whole },
        { planes: [across(l, u, -w / 2)], removed: true, ...whole },
      ]),
      { planes: [across(0, lesion)], material: "fibrous", ...whole },
      { planes: [], ...whole },
    ],
  };
}

// ------------------------------------------------------------ 上腕骨遠位の AO 分類・股関節後方脱臼・シャルコー足・脛骨側の人工膝関節周囲骨折

export type Ao13Type = "A1" | "A2" | "A3" | "B1" | "B2" | "B3" | "C1" | "C2" | "C3";
/** 上腕骨遠位の骨折面 (肘の局所座標。どれも推定)。骨幹端の横の面、粉砕の上の端、滑車から外側・内側の皮質へ抜ける面、滑車と小頭の間 */
const AO13_LEVEL: CutPlane = { n: [0.17, 0.985, 0], k: 27 };
const AO13_CRUSH: CutPlane = { n: [0.17, 0.985, 0], k: 43 };
const AO13_LATERAL: CutPlane = { n: [0.9, -0.43, 0], k: 12.3 };
const AO13_MEDIAL: CutPlane = { n: [-0.9, -0.43, 0], k: 3.4 };
const AO13_CAPITELLAR: CutPlane = { n: [1, 0, 0], k: 14 };
/**
 * 上腕骨遠位部骨折の AO/OTA 分類 (13)。A: 関節外 (A1 上顆の裂離、A2 単純、A3 骨幹端の粉砕)。B: 関節面の一部 (B1 外側、B2 内側、B3 前額面)。
 * C: 関節面が骨幹からすべて離れる (C1 どちらも単純、C2 骨幹端が粉砕、C3 関節面も粉砕)。前腕と手は、骨幹から離れた骨片に付いて動く。骨片の形とずれは推定
 */
export function ao13Fracture(side: Side, type: Ao13Type): FractureSpec[] {
  const [MAIN, MEDIAL, THIRD, CRUSHED] = AO_33_TINTS;
  const [bone, frame] = [`humerus_${side}`, `elbow_${side}`];
  const one = (piece: FragmentSpec): FractureSpec[] => [{ bone, frame, fragments: [{ ...piece, tint: MAIN }, { planes: [] }] }];
  if (type === "A1") return one({ planes: [{ n: [-1, 0, 0], k: 17 }, { n: [0, -1, 0], k: -27 }], shift: [-5, -8, 1] });
  if (type === "B1") return one({ planes: [AO13_LATERAL], pivot: [20, 0, 10], rotate: [0, 0, -8], shift: [4, 2, 0] });
  if (type === "B2") return one({ planes: [AO13_MEDIAL], pivot: [-14, 0, 10], rotate: [0, 0, 8], shift: [-4, 2, 0] });
  if (type === "B3") {
    const shear = capitellarFracture(side, { up: 7, front: 4, turn: 22 });
    return [{ ...shear, fragments: [{ ...shear.fragments[0], tint: MAIN }, ...shear.fragments.slice(1)] }];
  }
  const crushed = type === "A3" || type === "C2" || type === "C3";
  const shift: Local = [type === "A2" ? 5 : 0, crushed ? 5 : 3, crushed ? -4 : -3];
  const beside = (l: number, u: number, turn = 0): Omit<FragmentSpec, "planes"> => ({ pivot: [0, 5, 8], rotate: [0, 0, turn], shift: [shift[0] + l, shift[1] + u, shift[2]] });
  const pieces: FragmentSpec[] = crushed
    ? [
        { planes: [AO13_LEVEL, { n: [0.9, 0.44, 0], k: 22 }], pivot: [14, 34, 0], rotate: [0, 0, -14], shift: [6, 1, 0], tint: CRUSHED },
        { planes: [AO13_LEVEL, { n: [-0.94, 0.34, 0], k: 13 }], pivot: [-10, 34, 0], rotate: [0, 0, 12], shift: [-6, 0, 1], tint: CRUSHED },
        { planes: [AO13_LEVEL], pivot: [2, 34, 2], rotate: [8, 0, 0], shift: [0, 1, 4], tint: CRUSHED },
      ]
    : [];
  const joint: FragmentSpec[] =
    type[0] === "A"
      ? [{ planes: [], ...beside(0, 0), rotate: [8, 0, 0], tint: MAIN }]
      : type === "C3"
        ? [
            { planes: [AO13_CAPITELLAR], ...beside(6, 1, -10), tint: MAIN },
            { planes: [{ n: [1, 0, 0], k: 2.5 }], ...beside(1, -1), tint: THIRD },
            { planes: [], ...beside(-5, 0, 10), tint: MEDIAL },
          ]
        : [{ planes: [{ n: [1, 0, 0], k: 2.5 }], ...beside(4, 0, -9), tint: MAIN }, { planes: [], ...beside(-4, 0, 9), tint: MEDIAL }];
  return [
    { bone, frame, fragments: [{ planes: crushed ? [AO13_CRUSH] : type === "C1" ? HUMERAL_WEDGE : [AO13_LEVEL] }, ...pieces, ...joint] },
    ...["ulna", "radius", ...HAND_BONES].map((b): FractureSpec => ({ bone: `${b}_${side}`, frame, fragments: [{ planes: [], shift }] })),
  ];
}

export type ThompsonEpsteinType = 1 | 2 | 3 | 4 | 5;
export const THOMPSON_TINTS = ["#e9b949", "#d9534f", "#7fb069"] as const;
/**
 * 股関節の後方脱臼の Thompson–Epstein 分類。1: 骨折がないか小さい、2: 後ろの縁の大きな 1 つの骨片、3: 縁の粉砕、4: 寛骨臼の底にも及ぶ、5: 大腿骨頭の骨折。
 * 脱臼した位置はどの型も同じにし、骨片の形とずれは推定
 */
export function thompsonEpsteinInjury(side: Side, type: ThompsonEpsteinType): FractureSpec[] {
  const [MAIN, FLOOR, HEAD] = THOMPSON_TINTS;
  const [wall, femur] = posteriorWallFracture(side, { displaced: 18, dislocated: 1 });
  const piece = wall.fragments[0];
  const split = (planes: CutPlane[], more: Local, turn: Local): FragmentSpec => ({ ...piece, planes: [...piece.planes!, ...planes], rotate: turn, shift: add(piece.shift as Local, more) as Local, tint: MAIN });
  if (type === 1) return [femur];
  if (type === 2) return [{ ...wall, fragments: [{ ...piece, tint: MAIN }, wall.fragments[1]] }, femur];
  if (type === 5) {
    const head = femoralHeadFracture(side, { displaced: 4, posture: { shift: [11, 24, -51], flexion: 25, internal: 30, adduction: 12 } });
    return [{ ...head, fragments: [{ ...head.fragments[0], tint: HEAD }, ...head.fragments.slice(1)] }];
  }
  const rim = [
    split([{ n: WALL_ABOVE, k: 13 }], scale(WALL_ABOVE, 9) as Local, [0, 30, 14]),
    split([{ n: WALL_ABOVE, k: 1 }], scale(WALL_BEHIND, 4) as Local, [0, 14, 0]),
    split([], add(scale(WALL_ABOVE, -9), scale(WALL_BEHIND, -5)) as Local, [12, 34, -10]),
  ];
  // 底の骨片: 骨頭が乗っていた面の奥を、内側 (骨盤の中) へ押し込む
  const floor: FragmentSpec = { planes: [{ n: WALL_OPENING, k: -46 }, { n: scale(WALL_OPENING, -1) as Local, k: 16 }, { n: WALL_ABOVE, k: -15 }, { n: scale(WALL_ABOVE, -1) as Local, k: -14 }, { n: WALL_BEHIND, k: -14 }, { n: scale(WALL_BEHIND, -1) as Local, k: -16 }], rotate: [0, 0, 8], shift: scale(WALL_OPENING, -9) as Local, tint: FLOOR };
  return [{ ...wall, fragments: [...rim, ...(type === 4 ? [floor] : []), wall.fragments[1]] }, femur];
}

export type BrodskyType = "1" | "2" | "3A" | "3B";
export const BRODSKY_TINT = "#e07a5f";
/** シャルコー足の Brodsky 分類で、壊れる場所の骨 */
const BRODSKY_BONES: Record<BrodskyType, string[]> = {
  "1": ["navicular", "cuboid", "cuneiform1", "cuneiform2", "cuneiform3", ...[1, 2, 3, 4, 5].map((i) => `metatarsal${i}`)],
  "2": ["talus", "calcaneus", "navicular", "cuboid"],
  "3A": ["talus"],
  "3B": ["calcaneus"],
};
/** シャルコー足の Brodsky 分類。1: 中足部、2: 後足部 (距骨下関節とショパール関節)、3A: 足関節、3B: 踵骨の後ろの結節。つぶれ方は推定 */
export function brodskyFoot(side: Side, type: BrodskyType): FractureSpec[] {
  const frame = `heel_${side}`;
  const tint = (specs: FractureSpec[]) => specs.map((f) => (BRODSKY_BONES[type].some((b) => f.bone === `${b}_${side}`) ? { ...f, fragments: f.fragments.map((x) => ({ ...x, tint: BRODSKY_TINT })) } : f));
  if (type === "1")
    // 中足骨は、足根中足関節の側だけに色を付ける
    return tint(charcotFoot(side, { collapse: 0.85 })).map((f) => (f.bone.startsWith("metatarsal") ? { ...f, fragments: [{ ...f.fragments[0], planes: [{ n: [0, 0, -1], k: -78 }] }, { ...f.fragments[0], tint: undefined }] } : f));
  if (type === "2") return tint(adultFlatfoot(side, { collapse: 1.5 }));
  if (type === "3B") return [{ ...heelAvulsionFracture(side, 0.7), fragments: heelAvulsionFracture(side, 0.7).fragments.map((x, i) => (i ? x : { ...x, tint: BRODSKY_TINT })) }];
  // 足関節がつぶれ、足が内側へ倒れる
  const move: FragmentSpec = { planes: [], pivot: [-18, 20, 14], rotate: [0, 0, -14], shift: [4, 3, 0] };
  return [
    ...tint(FOOT_BONES.map((b): FractureSpec => ({ bone: `${b}_${side}`, frame, fragments: [move] }))),
    { bone: `tibia_${side}`, frame, fragments: [{ planes: [{ n: [0, -1, 0], k: -36 }], tint: BRODSKY_TINT }, { planes: [] }] },
  ];
}

export type FelixType = 1 | 2 | 3 | 4;
export const FELIX_TINT = "#e9b949";
/** 人工膝関節の脛骨側の骨折の Felix 分類。1: 受け皿の下の顆部、2: 軸の横、3: 軸より下、4: 脛骨粗面。部品は骨に付いたまま描く。位置とずれは推定 */
export function felixFracture(side: Side, type?: FelixType): FractureSpec[] {
  const [tibia, fibula] = kneeTibia(side, { stage: "implant" });
  const parts = tibia.fragments.slice(0, -1);
  const rest = tibia.fragments.at(-1)!;
  if (!type) return [tibia, fibula];
  if (type === 1) return [{ ...tibia, fragments: [...parts, { ...rest, planes: [{ n: [-0.78, 0.62, 0], k: -3 }], pivot: [-20, -10, 0], rotate: [0, 0, 9], shift: [-3, -5, 0], tint: FELIX_TINT }, rest] }, fibula];
  if (type === 4) return [{ ...tibia, fragments: [...parts, { ...rest, planes: TUBERCLE_TONGUE, shift: [0, 9, 8], rotate: [-10, 0, 0], pivot: [8, -40, 28], tint: FELIX_TINT }, rest] }, fibula];
  const level: CutPlane = type === 2 ? { n: [0.42, 0.907, 0], k: -30 } : { n: [0.3, 0.954, 0], k: -72 };
  const low: Pick<FragmentSpec, "pivot" | "rotate" | "shift"> = { pivot: [0, type === 2 ? -36 : -74, 8], rotate: [type === 2 ? 5 : 8, 0, type === 2 ? -5 : -8], shift: [type === 2 ? 3 : 7, type === 2 ? 1 : 4, -3] };
  // 上の骨片に部品と軸が残り、下の骨片は足まで一緒に動く
  return [{ ...tibia, fragments: [...parts, { ...rest, planes: [level] }, { planes: [], ...low, tint: FELIX_TINT }] }, { bone: `fibula_${side}`, bend: fibula.bend, frame: `tibia_${side}`, fragments: [{ planes: [{ n: [0, 1, 0], k: level.k + 4 }] }, { planes: [], ...low }] }, ...footMoved(side, { planes: [], ...low })];
}

// ------------------------------------------------------------ 人工膝関節の上の骨折の高さ・足関節症の程度

export type SuType = 1 | 2 | 3;
export const SU_TINT = "#e9b949";
/** 骨折面 (大腿骨の局所座標。推定)。1: 部品より上、2: 部品の前の縁から後ろ上へ、3: 前の縁より下 */
const SU_PLANE: Record<SuType, CutPlane> = {
  1: { n: [0.12, 0.985, 0.12], k: -330 },
  2: { n: [0, 0.8, 0.6], k: -283 },
  3: { n: [0, 1, 0], k: -371 },
};
/** 人工膝関節の上の大腿骨骨折の Su 分類。ずれは推定 */
export function suFracture(side: Side, type: SuType): FractureSpec[] {
  return periprostheticKneeFracture(side, { ...(type === 3 ? { extension: 5, shortening: -2, posterior: 0 } : { extension: 9, shortening: 3, posterior: 4 }), plane: SU_PLANE[type] }).map((f) => (f.bone === `femur_${side}` ? { ...f, fragments: f.fragments.map((x, i) => (i === f.fragments.length - 1 ? { ...x, tint: SU_TINT } : x)) } : f));
}

export type TakakuraStage = "1" | "2" | "3A" | "3B" | "4";
/** 足関節症の Takakura (Tanaka) 分類の、内反 (度)・足が上がる量 (mm)・骨棘 (0〜1)。どれも推定 */
export const TAKAKURA: Record<TakakuraStage, { varus: number; narrowing: number; spur: number }> = {
  "1": { varus: 0, narrowing: 0, spur: 0.45 },
  "2": { varus: 2.5, narrowing: 0.4, spur: 0.6 },
  "3A": { varus: 5, narrowing: 0.8, spur: 0.75 },
  "3B": { varus: 8, narrowing: 1.4, spur: 0.9 },
  "4": { varus: 6, narrowing: 3, spur: 1 },
};
/** Takakura 分類の足関節。前額断で見えるように、骨棘は内果の先に付ける (位置と形は推定) */
export function takakuraAnkle(side: Side, stage?: TakakuraStage): FractureSpec[] {
  const bump = { center: [-24, -356, 9] as Local, dir: [-0.5, -0.86, 0] as Local, half: 55, radius: 6.5, rise: 5, fine: true, amount: stage ? TAKAKURA[stage].spur : 0 };
  return ankleArthritis(side, stage && { ...TAKAKURA[stage], spur: 0 }).map((f) => (f.bone === `tibia_${side}` ? { ...f, bump } : f));
}
/** 内果の関節面の中ほど (下腿の局所座標。推定) */
export const MEDIAL_GUTTER: Local = [-18.5 * TURN_COS, ANKLE - 5, 18.5 * TURN_SIN];
/** 天蓋の外側の中ほど (下腿の局所座標。推定) */
export const LATERAL_PLAFOND: Local = [8 * TURN_COS, ANKLE, -8 * TURN_SIN];

/** 踵骨の関節内骨折の Essex-Lopresti 分類の、二次骨折線。舌状型は後距踵関節面の下を通って踵骨隆起の後面へ抜け、陥没型は関節面のすぐうしろで上へ抜ける (推定) */
const HEEL_TONGUE: CutPlane = { n: [0, 0.986, -0.164], k: -19.5 };
export type EssexLoprestiType = "primary" | "tongue" | "depression";
/** 踵骨の関節内骨折の Essex-Lopresti 分類。primary: Gissane 角から足底へ抜ける一次骨折線だけ。ずれの量と、つぶれて無くなる骨の厚さは推定 */
export function essexLoprestiFracture(side: Side, type: EssexLoprestiType): FractureSpec {
  const tint = DELBET_TINT;
  const body = (m: { rise: number; lateral: number; back: number; varus?: number }): FragmentSpec => ({ planes: [HEEL_BODY], pivot: [-5, -25, -10], rotate: [0, 0, -(m.varus ?? 0)], shift: [m.lateral, m.rise, -m.back] });
  const below = (planes: CutPlane[], n: Local, k: number, thick: number): FragmentSpec => ({ planes: [...planes, { n, k: k - thick }], removed: true });
  if (type === "primary") return { bone: `calcaneus_${side}`, frame: `heel_${side}`, fragments: [body({ rise: 0.3, lateral: 0.5, back: 1.5 }), { planes: [] }] };
  if (type === "tongue") {
    const move = { pivot: [0, -14, -14] as Local, rotate: [13, 0, 0] as Local, shift: [1, -1, -1.5] as Local, tint };
    const facet: CutPlane[] = [HEEL_FACET[0], HEEL_BODY];
    return {
      bone: `calcaneus_${side}`,
      frame: `heel_${side}`,
      fragments: [
        { planes: [HEEL_TONGUE, { n: [0, 0, -1], k: 10 }], ...move },
        { planes: [HEEL_TONGUE, ...facet], ...move },
        below([...facet, { n: [0, 0, 1], k: -12 }], [0, 0.986, 0.066], -16.6, 5),
        { planes: HEEL_SUSTENTACULUM },
        body({ rise: 0, lateral: 2, back: 1.5, varus: 3 }),
        { planes: [] },
      ],
    };
  }
  return {
    bone: `calcaneus_${side}`,
    frame: `heel_${side}`,
    fragments: [
      { planes: [HEEL_FACET[0], HEEL_FACET[1], HEEL_FACET[2], HEEL_BODY, { n: [0, 1, 0], k: -14 }], pivot: [0, -4, -8], rotate: [14, 0, 0], shift: [0, -7, -1.5], tint },
      below([HEEL_FACET[0], HEEL_FACET[2], HEEL_BODY], HEEL_FACET[1].n, HEEL_FACET[1].k, 6.5),
      { planes: HEEL_SUSTENTACULUM },
      body({ rise: 1.5, lateral: 4, back: 1.5, varus: 5 }),
      { planes: [] },
    ],
  };
}

/** 小児の上腕骨外側顆骨折の Milch 分類の面。I 型は小頭と滑車の境の溝へ、II 型は滑車の溝へ抜ける (推定) */
const MILCH: Record<1 | 2, CutPlane> = { 1: { n: [0.92, -0.392, 0], k: 16.8 }, 2: { n: [0.79, -0.613, 0], k: 6.1 } };
/** II 型で、前腕が骨片といっしょに外側へずれる量 (mm。推定) */
export const MILCH_SHIFT = 5;
/** 小児の上腕骨外側顆骨折の Milch 分類。II 型は滑車の外側の縁が骨片に付くので、前腕も外側へずれる */
export function milchFracture(side: Side, type: 1 | 2): FractureSpec[] {
  const frame = `elbow_${side}`;
  const shift: Local = type === 1 ? [3, -0.5, 0] : [MILCH_SHIFT, -0.5, 0];
  return [
    { bone: `humerus_${side}`, frame, fragments: [{ planes: [MILCH[type]], shift, tint: DELBET_TINT }, { planes: [] }] },
    ...["ulna", "radius", ...HAND_BONES].map((b): FractureSpec => ({ bone: `${b}_${side}`, frame, fragments: [{ planes: [], shift: type === 1 ? [0, 0, 0] : shift }] })),
  ];
}

/** 足の舟状骨の体部骨折の Sangeorzan 分類。1: 背側の骨片 (体部の半分未満)、2: 背外側から底内側への斜めの線で、大きな背内側の骨片が内側へ、3: 中央が砕ける。面とずれは推定 */
export function sangeorzanFracture(side: Side, type: 1 | 2 | 3): FractureSpec {
  const [gold, blue, red] = MASON_TINTS;
  if (type === 3) {
    const f = navicularBodyFracture(side);
    return { ...f, fragments: f.fragments.map((x, i) => ({ ...x, tint: [gold, blue, red, red][i] })) };
  }
  const part: FragmentSpec = type === 1
    ? { planes: [{ n: [0, 0.98, 0.199], k: 13.5 }], pivot: [-28, 5, 47], rotate: [-5, 0, 0], shift: [0, 3.5, 0] }
    : { planes: [{ n: [-0.61, 0.792, 0], k: 19.3 }], pivot: [-32, 6, 46], rotate: [0, 0, 5], shift: [-4, 2, 0] };
  return { bone: `navicular_${side}`, frame: `heel_${side}`, fragments: [{ ...part, tint: gold }, { planes: [], tint: blue }] };
}

export type LetenneurType = "I" | "IIa" | "IIb" | "IIc" | "III";
/**
 * Hoffa 骨折の Letenneur 分類の、外側顆の骨片の面 (下腿の座標系)。I: 大腿骨の後面の皮質の延長、II: それより後ろ (顆の後ろの部分の 75・50・25%)、
 * III: 膝窩筋腱と外側側副靱帯の付着部より前から、うしろ上へ斜め。位置は推定
 */
export const LETENNEUR: Record<LetenneurType, CutPlane> = {
  I: { n: [0, 0, -1], k: 6.5 },
  IIa: { n: [0, 0, -1], k: 12 },
  IIb: { n: [0, 0, -1], k: 17.7 },
  IIc: { n: [0, 0, -1], k: 23.3 },
  III: { n: [0, -0.447, -0.894], k: -17.9 },
};
export function letenneurFracture(side: Side, type: LetenneurType): FractureSpec {
  return {
    bone: `femur_${side}`,
    frame: `tibia_${side}`,
    fragments: [{ planes: [LETENNEUR[type], { n: [1, 0, 0], k: 2 }, { n: [0, -1, 0], k: -57 }], shift: [1, 4, -6], tint: DELBET_TINT }, { planes: [] }],
  };
}

export type MutchType = "avulsion" | "split" | "depression";
/** 上腕骨大結節骨折の Mutch 分類。裂離: 腱板の付着部の小さな骨片、縦割れ: 外科頸まで届く大きな骨片、陥没: 骨頭より外側が下へつぶれる。面とずれは推定 */
export function mutchFracture(side: Side, type: MutchType): FractureSpec {
  const bone = `humerus_${side}`;
  const tint = DELBET_TINT;
  if (type === "avulsion") return { bone, fragments: [{ planes: [{ n: [0.17, 0.985, 0], k: 10.5 }, { n: [1, 0, 0], k: 12.5 }], pivot: [18, 12, 0], rotate: [0, 0, 8], shift: [-3, 6, -2], tint }, { planes: [] }] };
  if (type === "split") return { bone, fragments: [{ planes: [{ n: [0.975, 0.222, 0], k: 16.2 }], pivot: [20, -5, 0], rotate: [0, 0, -4], shift: [4, 3, -2], tint }, { planes: [] }] };
  const top: CutPlane = { n: [0.35, 0.937, 0], k: 9 };
  const edge: CutPlane = { n: [1, 0, 0], k: 17 };
  return { bone, fragments: [{ planes: [top, edge], shift: [1, -6, 0], tint }, { planes: [{ ...top, k: top.k - 6 }, edge], removed: true }, { planes: [] }] };
}

// ------------------------------------------------------------ 骨幹部の AO/OTA 分類 (32・42)・変形性膝関節症の Ahlbäck 分類

export type AoShaftType = "A1" | "A2" | "A3" | "B2" | "B3" | "C2" | "C3";
/** 骨幹の中心 (l, a)、骨折の高さ、らせんの上下の幅、らせんがたどる 4 点 (外側から前へ回る角度と、中心からの距離)。mm。形はモデルから測った値、高さは推定 */
interface ShaftTube { l: number; a: number; level: number; spiral: number; corners: readonly (readonly [number, number])[] }
/** 脛骨。らせんは三角形の断面の 3 つの角 (後外側・前縁・後内側) をたどる */
const TIBIAL_TUBE: ShaftTube = { l: 6, a: 15.5, level: -168, spiral: 62, corners: [[-50, 13.2], [45, 13.4], [210, 12], [310, 15.4]] };
/** 大腿骨。らせんは、うしろの粗線から始まって粗線に戻る */
const FEMORAL_TUBE: ShaftTube = { l: 0, a: 0, level: -150, spiral: 70, corners: [[-90, 14.5], [30, 14.8], [150, 14], [270, 13.8]] };
const flipped = ({ n, k }: CutPlane): CutPlane => ({ n: scale(n, -1) as Local, k: -k });

/**
 * らせん骨折の近位の骨片。骨幹を角どうしの間の 3 つの扇に分け、角の高さを少しずつ上げて 1 周させる。
 * どの面でも、骨折線は角から角への斜めの線になる。始まりと終わりはうしろの縦の線でつながる
 */
function spiralPieces({ l, a, level, spiral, corners }: ShaftTube): FragmentSpec[] {
  const corner = ([deg, r]: readonly [number, number]) => {
    const t = (deg * Math.PI) / 180;
    return { t, p: [l + r * Math.cos(t), level + spiral * ((deg - corners[0][0]) / 360 - 0.5), a + r * Math.sin(t)] as Local };
  };
  const radial = (t: number, sign: 1 | -1): CutPlane => ({ n: [-sign * Math.sin(t), 0, sign * Math.cos(t)], k: sign * (a * Math.cos(t) - l * Math.sin(t)) });
  // らせんより上は 1 つの骨片にする
  const whole: FragmentSpec = { planes: [{ n: [0, 1, 0], k: level + spiral / 2 + 3 }] };
  return [whole, ...[0, 1, 2].map((i): FragmentSpec => {
    const [from, to] = [corner(corners[i]), corner(corners[i + 1])];
    const [x, y] = [from.p, to.p].map((q) => sub(q, [l, (from.p[1] + to.p[1]) / 2, a]));
    const m = normalize([y[1] * x[2] - y[2] * x[1], y[2] * x[0] - y[0] * x[2], y[0] * x[1] - y[1] * x[0]]) as Local;
    const n = (m[1] < 0 ? scale(m, -1) : m) as Local;
    return { planes: [radial(from.t, 1), radial(to.t, -1), { n, k: n[0] * from.p[0] + n[1] * from.p[1] + n[2] * from.p[2] }] };
  })];
}

/** 骨幹部骨折の AO/OTA 分類 (2018 年版) の骨片。主な骨片はほとんどずらさず、折れ方だけを見せる。骨片の大きさと動きは推定 */
function shaftPieces(tube: ShaftTube, type: AoShaftType, distal: FragmentSpec): FragmentSpec[] {
  const { l, a, level } = tube;
  const [tint, second, third] = [DELBET_TINT, "#d98e73", "#5fa8d3"];
  /** 水平から deg 度傾いた、骨幹を横切る面の上側。at: 骨幹の中心での高さ */
  const across = (deg: number, at: number): CutPlane => {
    const [s, c] = [Math.sin((deg * Math.PI) / 180), Math.cos((deg * Math.PI) / 180)];
    return { n: [s, c, 0], k: s * l + c * at };
  };
  if (type === "A1") return [...spiralPieces(tube), distal];
  if (type === "A2") return [{ planes: [across(45, level)] }, distal];
  if (type === "A3") return [{ planes: [across(8, level)] }, distal];
  if (type === "B2" || type === "B3") {
    // 内側に底のある楔。外側には、主な骨片どうしが直に接する所が残る
    const [s, c] = [Math.sin((38 * Math.PI) / 180), Math.cos((38 * Math.PI) / 180)];
    const edge = (up: 1 | -1): CutPlane => ({ n: [-s, up * c, 0], k: -s * (l + 5) + up * c * level });
    const wedge = [edge(1), edge(-1)];
    const main: FragmentSpec = { planes: [across(0, level)] };
    if (type === "B2") return [{ planes: wedge, shift: [-3, -0.7, 0], tint }, main, distal];
    return [
      { planes: [...wedge, { n: [0.3, 0.95, 0], k: 0.95 * level + 0.3 * (l - 6) + 1 }], shift: [-3.5, 1, 0.5], tint },
      { planes: [...wedge, { n: [0, 0, 1], k: a - 0.5 }], shift: [-2.5, -1.5, 2.5], tint: second },
      { planes: wedge, shift: [-4, -2, -1], tint: third },
      main,
      distal,
    ];
  }
  const top = across(20, level + 38);
  const segment = [flipped(top), across(-20, level - 38)];
  if (type === "C2") return [{ planes: segment, shift: [-2.5, -0.7, 0], tint }, { planes: [top] }, distal];
  return [
    { planes: [...segment, { n: [-0.75, 0.66, 0], k: -0.75 * (l - 1) + 0.66 * (level + 6) }], shift: [-4, 0.5, 0.5], tint },
    { planes: [...segment, { n: [0.8, 0.6, 0], k: 0.8 * (l + 2) + 0.6 * (level - 8) }], shift: [3, 0, 1], tint: second },
    { planes: segment, shift: [-1, -1.5, 2.5], tint: third },
    { planes: [top] },
    distal,
  ];
}

/** よちよち歩きの子どもの、ずれのない脛骨のらせん骨折。腓骨は折れない。線の太さと高さは推定 */
const TODDLER_TUBE: ShaftTube = { l: 3.5, a: 11.5, level: -240, spiral: 74, corners: [[-50, 12.5], [45, 12.5], [210, 11.5], [310, 13.5]] };
export function toddlerFracture(side: Side): FractureSpec {
  const above = spiralPieces(TODDLER_TUBE);
  // 骨折線は、らせんの面のすぐ下の薄い帯に色を付けて示す
  const line = above.map((x): FragmentSpec => ({ planes: x.planes.map((p) => (p.n[1] > 0.2 ? { ...p, k: p.k - 1.3 } : p)), material: "stress" }));
  return { bone: `tibia_${side}`, fragments: [...above, ...line, { planes: [] }] };
}
/** 小児の橈骨遠位の隆起骨折 (torus)。背側の皮質が押しつぶされて盛り上がる。高さ (手首から約 2.5 cm) と盛り上がり (3 mm) は推定 */
export const torusFracture = (side: Side, amount = 1): FractureSpec => ({ bone: `radius_${side}`, bump: { center: [-3, -26, -2.5], dir: [-0.15, 0, -1], half: 0, radius: 10, rise: 3, swell: true, fine: true, amount }, fragments: [{ planes: [] }] });
/** 肩の下方脱臼 (直立脱臼)。out: 1 で骨頭が関節窩の下へ外れ、腕が上がったまま動かない。角度とずれは推定 */
export function inferiorShoulderDislocation(side: Side, out = 1): FractureSpec {
  return { bone: `humerus_${side}`, fragments: [{ planes: [], rotate: [0, 0, 135 * out], shift: [-10 * out, -36 * out, 4 * out] }] };
}
/** 脛骨骨幹部骨折の AO/OTA 分類 (42、2018 年版) */
export function ao42Fracture(side: Side, type: AoShaftType): FractureSpec[] {
  const distal: FragmentSpec = { planes: [], shift: [0, -1.4, 0] };
  return [{ bone: `tibia_${side}`, fragments: shaftPieces(TIBIAL_TUBE, type, distal) }, ...movedFoot(side, distal)];
}
/** 上腕骨の骨幹。らせんは後内側から始まって 1 周する */
const HUMERAL_TUBE: ShaftTube = { l: 17.3, a: -0.6, level: -150, spiral: 125, corners: [[-113, 10.2], [43, 12.2], [145, 12], [247, 10.2]] };
/** 上腕骨骨幹部骨折の AO/OTA 分類 (12、2018 年版)。遠位の骨片と一緒に前腕と手も動く */
export function ao12Fracture(side: Side, type: AoShaftType): FractureSpec[] {
  const distal: FragmentSpec = { planes: [], shift: [0, -1.4, 0] };
  const frame = `humerus_${side}`;
  return [{ bone: frame, fragments: shaftPieces(HUMERAL_TUBE, type, distal) }, ...["ulna", "radius", ...HAND_BONES].map((b): FractureSpec => ({ bone: `${b}_${side}`, frame, fragments: [distal] }))];
}
/** 大腿骨骨幹部骨折の AO/OTA 分類 (32、2018 年版)。膝から下は動かさない */
export function ao32Fracture(side: Side, type: AoShaftType): FractureSpec {
  return { bone: `femur_${side}`, fragments: shaftPieces(FEMORAL_TUBE, type, { planes: [], shift: [0, -1.4, 0] }) };
}

/** 前腕の骨幹の、骨折の高さでの中心・骨の向き・大きさの比 (橈骨の座標系。モデルから測った値) と、らせんがたどる 4 点 */
const FOREARM_TUBES: Record<"radius" | "ulna", { center: Local; axis: Local; corners: ShaftTube["corners"] }> = {
  radius: { center: [0.5, 85, -2.7], axis: [-0.022, 0.997, 0.07], corners: [[-202.3, 8.7], [-47, 6.7], [3, 8.1], [157.7, 8.7]] },
  ulna: { center: [-19.8, 85.2, -5.8], axis: [0.1, 0.987, -0.123], corners: [[-110, 7], [45, 8.8], [180, 6.9], [250, 7]] },
};
/** 脛骨に合わせた骨片の寸法を、前腕の太さに縮める比 (推定) */
const FOREARM_SCALE = 0.52;

/** 前腕骨幹部骨折の AO/OTA 分類 (22、2018 年版。橈骨 2R2・尺骨 2U2)。2 本とも同じ型で折る。まっすぐな骨幹で作った骨片を、骨の向きに合わせて傾けて縮める */
export function ao22Fracture(side: Side, type: AoShaftType): FractureSpec[] {
  const distal: FragmentSpec = { planes: [], shift: [0, -1.2, 0] };
  const bones = (["radius", "ulna"] as const).map((bone): FractureSpec => {
    const { center, axis, corners } = FOREARM_TUBES[bone];
    const up = normalize([...axis] as Local) as Local;
    const x = normalize([1 - up[0] * up[0], -up[0] * up[1], -up[0] * up[2]]) as Local;
    const z: Local = [x[1] * up[2] - x[2] * up[1], x[2] * up[0] - x[0] * up[2], x[0] * up[1] - x[1] * up[0]];
    const turn = (p: Local): Local => [0, 1, 2].map((i) => p[0] * x[i] + p[1] * up[i] + p[2] * z[i]) as Local;
    const straight: ShaftTube = { l: 0, a: 0, level: 0, spiral: 110, corners: corners.map(([deg, r]) => [deg, r / FOREARM_SCALE] as const) };
    const pieces = shaftPieces(straight, type, distal).map((f): FragmentSpec => {
      if (!f.planes.length) return f;
      const planes = f.planes.map(({ n, k }): CutPlane => {
        const m = turn(n as Local);
        return { n: m, k: k * FOREARM_SCALE + m[0] * center[0] + m[1] * center[1] + m[2] * center[2] };
      });
      return { ...f, planes, ...(f.shift && { shift: turn(scale(f.shift, 0.75) as Local) }) };
    });
    return { bone: `${bone}_${side}`, frame: `radius_${side}`, fragments: pieces };
  });
  return [...bones, ...HAND_BONES.map((b): FractureSpec => ({ bone: `${b}_${side}`, fragments: [distal] }))];
}

export type FraserType = "I" | "IIa" | "IIb" | "IIc";
/** 上下の骨折に挟まれて浮いた部分の色と、関節面の骨片の色 */
export const FRASER_TINTS = { floating: "#e9b949", joint: "#d9534f" } as const;
/**
 * フローティングニー (同じ側の大腿骨と脛骨の骨折) の Fraser 分類。I: どちらも骨幹部、IIa: 脛骨が関節内、IIb: 大腿骨が関節内、IIc: 両方。
 * 2 つの骨折に挟まれた膝の部分を外へ 8 mm ずらし、色を付ける。骨折の高さとずれは推定
 */
export function fraserFracture(side: Side, type: FraserType): FractureSpec[] {
  const { floating, joint } = FRASER_TINTS;
  const off: Local = [8, 0, 0];
  const float = { shift: off, tint: floating };
  const beside = (l: number): Omit<FragmentSpec, "planes"> => ({ shift: [off[0] + l, 0, 0] });
  const femoral = type === "IIb" || type === "IIc";
  const tibial = type === "IIa" || type === "IIc";
  const femur: FragmentSpec[] = femoral
    ? [{ planes: [{ n: [0.17, 0.985, 0], k: DISTAL_LEVEL }] }, { planes: [CONDYLE_SPLIT], ...beside(2.5), tint: floating }, { planes: [], ...beside(-2.5), tint: joint }]
    : [{ planes: [{ n: [0.14, 0.99, 0], k: -0.99 * 190 }] }, { planes: [], ...float }];
  const tibia: FragmentSpec[] = tibial
    ? [{ planes: [PLATEAU_SHAFT] }, { planes: [MEDIAL_PLATEAU], ...beside(-3), tint: joint }, { planes: [], ...beside(1.5), tint: floating }]
    : [{ planes: [{ n: [0.14, 0.99, 0], k: -0.99 * 150 }], ...float }, { planes: [] }];
  return [
    { bone: `femur_${side}`, fragments: femur },
    { bone: `patella_${side}`, frame: `tibia_${side}`, fragments: [{ planes: [], ...float }] },
    { bone: `tibia_${side}`, fragments: tibia },
    { bone: `fibula_${side}`, frame: `tibia_${side}`, fragments: [{ planes: [{ n: [0, 1, 0], k: tibial ? -48 : -140 }], ...float }, { planes: [] }] },
  ];
}

export type AhlbackGrade = 0 | 1 | 2 | 3 | 4 | 5;
/** Ahlbäck 分類で見せる、内側の脛骨の骨の減り (mm)。3: 5 mm 未満、4: 5〜15 mm、5: 15 mm を超える (境は 1980 年の定義、値は例) */
export const AHLBACK_ATTRITION: Record<AhlbackGrade, number> = { 0: 0, 1: 0, 2: 0, 3: 4, 4: 10, 5: 17 };
/** もとのモデルは骨どうしが近いので、軟骨の分だけ脛骨を下げて、すき間が見えるようにする (mm。推定) */
const AHLBACK_CARTILAGE = 2.5;
/** 外側の関節面を支点に、すり減った面が大腿骨に当たるまで内反する角度 (度)。骨の減りからの幾何学的な計算 */
export function ahlbackVarus(grade: AhlbackGrade): number {
  if (!grade) return 0;
  const [arm, drop, gap] = [60, AHLBACK_ATTRITION[grade] + 0.3, 2 + AHLBACK_CARTILAGE];
  const closed = Math.atan(drop / arm) + Math.asin(gap / Math.hypot(arm, drop));
  return ((grade === 1 ? closed * 0.5 : closed) * 180) / Math.PI;
}
/** 内側型の変形性膝関節症の Ahlbäck 分類。脛骨の内側の関節面が、大腿骨に当たる向きにすり減る。大腿骨の側の減りは描かない */
export function ahlbackKnee(side: Side, grade: AhlbackGrade): FractureSpec[] {
  const varus = ahlbackVarus(grade);
  const loss = AHLBACK_ATTRITION[grade];
  const turn = tilted(-varus);
  const move: Partial<FragmentSpec> = { ...turn, shift: [turn.shift![0], turn.shift![1] - AHLBACK_CARTILAGE, 0] };
  const held: FragmentSpec = { planes: [], ...move };
  const [s, c] = [Math.sin((varus * Math.PI) / 180), Math.cos((varus * Math.PI) / 180)];
  const spine: CutPlane = { n: [-0.97, 0.24, 0], k: 7.5 };
  const floor = (depth: number): CutPlane => ({ n: [-s, c, 0], k: s * 30 + c * (4.7 - depth) });
  const worn: FragmentSpec[] = loss ? [{ planes: [spine, floor(loss)], ...move, removed: true }, { planes: [spine, floor(loss + 2.5)], ...move, tint: DELBET_TINT }] : [];
  return [
    { bone: `tibia_${side}`, osteotomy: true, fragments: [...worn, held] },
    { bone: `fibula_${side}`, osteotomy: true, fragments: [held] },
    ...movedFoot(side, held),
  ];
}

// ------------------------------------------------------------ 脛骨の両端の AO/OTA 分類 (41・43)

export type AoEndType = "A1" | "A2" | "A3" | "B1" | "B2" | "B3" | "C1" | "C2" | "C3";
/** 骨幹とつながらない関節面の骨片は黄色と青、骨幹端の骨片は茶色と紫、沈んだ関節面は緑 */
const AO_END_TINT = { first: MASON_TINTS[0], second: MASON_TINTS[1], shaft: MASON_TINTS[2], other: "#a98bd0", sunk: "#7fb77e" } as const;

/**
 * 脛骨近位の骨折の AO/OTA 分類 (41)。A: 関節の外、B: 関節面の一部、C: 関節面のすべてが骨幹から離れる。
 * 骨幹と足は動かさず、上の骨片の動きだけで見せる。骨片の形と動く量は推定
 */
export function ao41Fracture(side: Side, type: AoEndType): FractureSpec {
  const c = AO_END_TINT;
  const spec = (...fragments: FragmentSpec[]): FractureSpec => ({ bone: `tibia_${side}`, fragments: [...fragments, { planes: [] }] });
  const at = (n: Local, u: number): CutPlane => ({ n, k: n[1] * u });
  // 沈んだ関節面と、その下でつぶれた骨の範囲
  const sunk = (planes: CutPlane[], depth: number): FragmentSpec[] => [{ planes: [...planes, { n: [0, 1, 0], k: BLOCK_BOTTOM }], pivot: [10, 0, 0], rotate: [0, 0, -depth * 0.6], shift: [0, -depth, 0], tint: c.sunk }, { planes: [...planes, { n: [0, 1, 0], k: BLOCK_BOTTOM - depth }], removed: true }];
  const split: FragmentSpec = { planes: [PLATEAU_SPLIT], pivot: [26, -40, 0], rotate: [0, 0, -4], shift: [5, -2, 0], tint: c.first };
  if (type === "A1") return spec({ planes: EMINENCE, pivot: [-1, 5, -8], rotate: [-13, 0, 0], shift: [0, 3.5, 0], tint: c.first });
  if (type === "B1") return spec(split);
  if (type === "B2") return spec(...sunk(PLATEAU_BLOCK, 8));
  if (type === "B3") return spec(...sunk(PLATEAU_BLOCK, 8), split);
  // 骨幹端の線は u = −41 のあたり。C は顆間を縦に割る線が加わる
  const joint = flip(PLATEAU_SHAFT);
  const lift = 1.6;
  const sagittal: CutPlane = { n: [-1, 0.05, 0], k: 0 };
  const whole: FragmentSpec[] = type[0] === "A"
    ? [{ planes: [joint], shift: [0, lift, 0], tint: c.first }]
    : [{ planes: [joint, sagittal], pivot: [-14, -50, 0], rotate: [0, 0, 2], shift: [-2, lift - 1, 0], tint: c.first }, { planes: [joint], pivot: [22, -45, 0], rotate: [0, 0, -2], shift: [2, lift - 1, 0], tint: c.second }];
  if (type === "A2" || type === "C1") return spec(...whole);
  const band: CutPlane = { n: [-0.2, 0.98, 0], k: -64 };
  const metaphysis: FragmentSpec[] = [
    { planes: [band, at([-0.8, 0.6, 0], -50)], shift: [-3.5, 0, 1], tint: c.shaft },
    { planes: [band, at([0.8, 0.6, 0], -44)], shift: [3.5, 0.5, 0], tint: c.other },
  ];
  if (type === "A3" || type === "C2") return spec(...whole, ...metaphysis);
  return spec(...sunk(PLATEAU_BLOCK, 7), { planes: [joint, PLATEAU_SPLIT], pivot: [26, -40, 0], rotate: [0, 0, -5], shift: [6, 0, 0], tint: "#c2703d" }, ...whole, ...metaphysis);
}

/**
 * 脛骨遠位の骨折の AO/OTA 分類 (43)。B と C がピロン骨折。足は骨折の前の位置から動かさず、下の骨片の動きだけで見せる。
 * 骨片の形と動く量は推定
 */
export function ao43Fracture(side: Side, type: AoEndType): FractureSpec {
  const c = AO_END_TINT;
  const spec = (...fragments: FragmentSpec[]): FractureSpec => ({ bone: `tibia_${side}`, fragments: [...fragments, { planes: [] }] });
  const at = (n: Local, l: number, u: number): CutPlane => ({ n, k: n[0] * l + n[1] * u });
  // 内側の骨片 (内果を含む) と、その隣で突き上げられた関節面
  const medial: FragmentSpec = { planes: [PILON_MEDIAL, { n: [0.45, -0.893, 0], k: 283 }], pivot: [-10, -325, 3], rotate: [0, 0, -5], shift: [-3, 1.5, 0], tint: c.first };
  const driven = (from: number, to: number, up: number, turn = 0, tint: string = c.sunk): FragmentSpec[] => {
    const sides: CutPlane[] = [{ n: [1, 0, 0], k: from }, { n: [-1, 0, 0], k: -to }];
    return [{ planes: [...sides, { n: [0, -1, 0], k: 347 }], pivot: [(from + to) / 2, -350, 0], rotate: [0, 0, turn], shift: [0, up, 0], tint }, { planes: [...sides, { n: [0, -1, 0], k: 347 - up }], removed: true }];
  };
  if (type === "B1") return spec(medial);
  if (type === "B2") return spec(medial, ...driven(-5, 7, 6));
  if (type === "B3") return spec(medial, ...driven(-5, 4, 7, 6), ...driven(3.8, 11, 4, -5, c.second));
  const cut: CutPlane = at([0.25, -0.968, 0], 4, -322);
  const whole: FragmentSpec[] = type[0] === "A"
    ? [{ planes: [cut], shift: [0, -1.6, 0], tint: c.first }]
    : [{ planes: [cut, { n: [-1, 0, 0], k: -3 }], pivot: [-10, -325, 3], rotate: [0, 0, -2], shift: [-1.8, -0.8, 0], tint: c.first }, { planes: [cut], pivot: [12, -325, 0], rotate: [0, 0, 1.5], shift: [1.5, -0.8, 0], tint: c.second }];
  if (type === "A1" || type === "C1") return spec(...whole);
  // A2 は楔が 1 つ。A3・C2・C3 は骨幹端が砕ける
  if (type === "A2") return spec(...whole, { planes: [at([-0.6, -0.8, 0], 5, -319)], shift: [-3, -0.5, 0], tint: c.shaft });
  const band = at([0.25, -0.968, 0], 4, -299);
  const metaphysis: FragmentSpec[] = [
    { planes: [band, at([-0.8, -0.6, 0], 0, -312)], shift: [-3, -0.6, 1], tint: c.shaft },
    { planes: [band, at([0.8, -0.6, 0], 5, -308)], shift: [3, -0.6, 0], tint: c.other },
    { planes: [band], shift: [0, -0.8, 0], tint: "#c2703d" },
  ];
  if (type === "A3" || type === "C2") return spec(...whole, ...metaphysis);
  return spec(...driven(-4, 4, 7, 6), ...driven(3.8, 11, 4, -5, "#c9d36a"), ...whole, ...metaphysis);
}

/** 前腕の骨折の高さ (肘の座標系) と、折れた所の中心。推定 */
const FLOATING_CUT: CutPlane = { n: [0, 1, 0], k: -165 };
/** 小児のフローティングエルボー。上腕骨顆上骨折と前腕の両骨の骨折が同じ腕に起こり、肘が上下から切り離される。ずれは推定 */
export function floatingElbow(side: Side): FractureSpec[] {
  const frame = `elbow_${side}`;
  const [{ fragments: [, move] }] = supracondylarFracture(side, { back: 10, medial: 4, up: 4, extend: 14 });
  const elbow: Turn = { pivot: move.pivot!, rotate: move.rotate!, shift: move.shift! };
  const wrist: Turn = { pivot: [8, -165, 0], rotate: [-16, 0, 0], shift: [-3, 5, 6] };
  const hand: FragmentSpec = { planes: [], ...composeTurns([wrist, elbow]) };
  return [
    { bone: `humerus_${side}`, frame, fragments: [{ planes: [SUPRACONDYLAR] }, move] },
    ...["ulna", "radius"].map((b): FractureSpec => ({ bone: `${b}_${side}`, frame, fragments: [{ ...move, planes: [FLOATING_CUT] }, hand] })),
    ...HAND_BONES.map((b): FractureSpec => ({ bone: `${b}_${side}`, frame, fragments: [hand] })),
  ];
}

/**
 * プライザー病 (舟状骨の特発性壊死)。proximal: 近位だけが硬くなった状態、collapsed: 全体が壊死し、近位がつぶれて手根骨の間に隙ができる。
 * 範囲とつぶれる量は推定
 */
export function preiserScaphoid(side: Side, stage: "proximal" | "collapsed"): FractureSpec {
  const material = "necrotic" as const;
  if (stage === "proximal") return { bone: `scaphoid_${side}`, osteotomy: true, fragments: [{ planes: [SCAPHOID_WAIST] }, { planes: [], material }] };
  const cap: CutPlane = { n: SCAPHOID_WAIST.n.map((v) => -v) as Local, k: -4 };
  return {
    bone: `scaphoid_${side}`,
    fragments: [
      { planes: [SCAPHOID_WAIST], material, pivot: [-4, -56, 12], rotate: [-2.5, -8, 0], shift: SCAPHOID_WAIST.n.map((v) => v * -1.2) as Local },
      { planes: [cap], material, shift: SCAPHOID_WAIST.n.map((v) => v * 2.2) as Local },
      { planes: [], material },
    ],
  };
}

/** 骨髄の浮腫 (MRI) を示す色 */
export const MARROW_EDEMA_TINT = "#8fb7d9";
/** 大腿骨頭の一過性骨粗鬆症。骨頭から頸部の骨髄のむくみ。内側の軟骨下は保たれることが多い。範囲は推定 */
export function transientHipEdema(side: Side): FractureSpec {
  return {
    bone: `femur_${side}`,
    frame: `hip_${side}`,
    osteotomy: true,
    fragments: [{ planes: [{ n: normalize([-0.9, -0.3, 0]), k: 15 }] }, { planes: [{ n: [-0.8, 0.6, 0], k: -34 }, { n: [-1, 0, 0], k: -36 }], tint: MARROW_EDEMA_TINT }, { planes: [] }],
  };
}
