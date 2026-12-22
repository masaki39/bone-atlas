import type { Atlas } from "./atlas";
import type { Vec3 } from "./types";
import { add, cross, distance, dot, midpoint, normalize, scale, sub } from "./vec";

/** 頭側 → 尾側の椎骨の並び。 */
export const VERTEBRAE = [
  "C1", "C2", "C3", "C4", "C5", "C6", "C7",
  "T1", "T2", "T3", "T4", "T5", "T6", "T7", "T8", "T9", "T10", "T11", "T12",
  "L1", "L2", "L3", "L4", "L5",
] as const;
export type VertebraId = (typeof VERTEBRAE)[number];

/** 椎間関節 (椎間板) は上位椎の ID で呼ぶ。"L4" = L4/5、"L5" = L5/S1。 */
export const JOINTS = VERTEBRAE;

export const isVertebra = (id: string): id is VertebraId => (VERTEBRAE as readonly string[]).includes(id);

/** 1 つ下の骨 (L5 の下は sacrum)。 */
export function below(id: string): string | null {
  const i = (VERTEBRAE as readonly string[]).indexOf(id);
  if (i < 0) return null;
  return i === VERTEBRAE.length - 1 ? "sacrum" : VERTEBRAE[i + 1];
}

export function above(id: string): string | null {
  if (id === "sacrum") return "L5";
  const i = (VERTEBRAE as readonly string[]).indexOf(id);
  return i > 0 ? VERTEBRAE[i - 1] : null;
}

/** "T4".."L1" のような範囲 (両端を含む、頭側 → 尾側)。 */
export function vertebraRange(from: string, to: string): VertebraId[] {
  const a = (VERTEBRAE as readonly string[]).indexOf(from);
  const b = (VERTEBRAE as readonly string[]).indexOf(to);
  if (a < 0 || b < 0) throw new Error(`unknown vertebra: ${from}..${to}`);
  return VERTEBRAE.slice(Math.min(a, b), Math.max(a, b) + 1) as VertebraId[];
}

/** 終板の接頭辞。仙骨は "S1"。 */
export const endplateKey = (bone: string) => (bone === "sacrum" ? "S1" : bone);

export const regionOf = (id: string): "cervical" | "thoracic" | "lumbar" | "sacral" =>
  id === "sacrum" ? "sacral" : id[0] === "C" ? "cervical" : id[0] === "T" ? "thoracic" : "lumbar";

/** 骨の局所座標系の軸と原点 (atlas 座標)。 */
export interface Axes {
  origin: Vec3;
  /** 椎骨では患者の左、四肢の骨では外側 */
  left: Vec3;
  up: Vec3;
  ant: Vec3;
}

/**
 * 椎骨の局所座標系 (静止姿勢、atlas 座標)。
 * left = 患者の左, up = 頭側, ant = 前方。原点 = 椎体中心 (仙骨は S1 上終板中点)。
 */
export interface VertebraFrame extends Axes {
  bone: string;
  /** 椎体高 (mm) */
  height: number;
  /** 椎体の前後径 (mm) */
  depth: number;
  /** 椎体の横径の半分 (mm) */
  halfWidth: number;
  /** 局所座標 (u) での上・下終板の高さ */
  uSup: number;
  uInf: number;
  /** 局所座標 (a) での椎体前縁・後縁 (脊柱管前壁)・脊柱管後壁 (椎弓前面) */
  aAnt: number;
  aPost: number;
  aCanalPost: number;
  /** 椎弓の半幅 (椎弓根間の距離の半分弱) */
  laminaHalf: number;
}

export type Local = [l: number, u: number, a: number];

export function toLocal(f: Axes, p: Vec3): Local {
  const d = sub(p, f.origin);
  return [dot(d, f.left), dot(d, f.up), dot(d, f.ant)];
}

export function fromLocal(f: Axes, [l, u, a]: Local): Vec3 {
  return add(f.origin, add(scale(f.left, l), add(scale(f.up, u), scale(f.ant, a))));
}

/** 局所座標の向きを atlas 座標に。 */
export function dirFromLocal(f: Axes, [l, u, a]: Local): Vec3 {
  return add(scale(f.left, l), add(scale(f.up, u), scale(f.ant, a)));
}

function orthoFrame(up: Vec3, antHint: Vec3) {
  const u = normalize(up);
  const a = normalize(sub(antHint, scale(u, dot(antHint, u))));
  return { up: u, ant: a, left: cross(u, a) };
}

const cache = new WeakMap<Atlas, Map<string, VertebraFrame | null>>();

/** 椎骨 (C1–L5) と仙骨の局所座標系。ランドマークが足りなければ null。 */
export function vertebraFrame(atlas: Atlas, bone: string): VertebraFrame | null {
  let m = cache.get(atlas);
  if (!m) cache.set(atlas, (m = new Map()));
  if (m.has(bone)) return m.get(bone)!;
  const f = computeFrame(atlas, bone);
  m.set(bone, f);
  return f;
}

function computeFrame(atlas: Atlas, bone: string): VertebraFrame | null {
  const has = (id: string) => atlas.landmarks.has(id);
  const p = (id: string) => atlas.landmark(id).position;
  const k = endplateKey(bone);

  if (bone === "sacrum") {
    if (!has("S1_sup_ant")) return null;
    const ant = p("S1_sup_ant");
    const post = p("S1_sup_post");
    const along = normalize(sub(ant, post));
    let n: Vec3 = [0, along[2], -along[1]];
    if (n[1] < 0) n = scale(n, -1);
    const fr = orthoFrame(n, along);
    const origin = midpoint(ant, post);
    const depth = distance(ant, post);
    const halfWidth = has("S1_sup_L") ? distance(p("S1_sup_L"), p("S1_sup_R")) / 2 : 25;
    return { bone, origin, ...fr, height: 30, depth, halfWidth, uSup: 0, uInf: -30, aAnt: depth / 2, aPost: -depth / 2, aCanalPost: -depth / 2 - 15, laminaHalf: halfWidth * 0.6 };
  }

  if (!has(`${k}_body_center`)) return null;
  const origin = p(`${k}_body_center`);
  const sup = has(`${k}_sup_ant`) ? midpoint(p(`${k}_sup_ant`), p(`${k}_sup_post`)) : null;
  const inf = has(`${k}_inf_ant`) ? midpoint(p(`${k}_inf_ant`), p(`${k}_inf_post`)) : null;

  let fr: ReturnType<typeof orthoFrame>;
  if (sup && inf) {
    const antHint = sub(midpoint(p(`${k}_sup_ant`), p(`${k}_inf_ant`)), midpoint(p(`${k}_sup_post`), p(`${k}_inf_post`)));
    fr = orthoFrame(sub(sup, inf), antHint);
  } else if (inf) {
    fr = orthoFrame(sub(origin, inf), sub(p(`${k}_inf_ant`), p(`${k}_inf_post`)));
  } else {
    // C1: 下の C2 の向きを使う
    const c2 = vertebraFrame(atlas, "C2");
    fr = c2 ? { up: c2.up, ant: c2.ant, left: c2.left } : orthoFrame([0, 1, 0], [0, 0, 1]);
  }
  const loc = (q: Vec3): Local => {
    const d = sub(q, origin);
    return [dot(d, fr.left), dot(d, fr.up), dot(d, fr.ant)];
  };
  const uSup = sup ? loc(sup)[1] : inf ? -loc(inf)[1] : 8;
  const uInf = inf ? loc(inf)[1] : -8;
  const antPts = [`${k}_sup_ant`, `${k}_inf_ant`].filter(has).map((id) => loc(p(id))[2]);
  const postPts = [`${k}_sup_post`, `${k}_inf_post`].filter(has).map((id) => loc(p(id))[2]);
  const aAnt = antPts.length ? Math.max(...antPts) : 8;
  const aPost = has(`${k}_canal_ant`) ? loc(p(`${k}_canal_ant`))[2] : postPts.length ? Math.min(...postPts) : -8;
  const aCanalPost = has(`${k}_canal_post`) ? loc(p(`${k}_canal_post`))[2] : aPost - 14;
  const widths = (["sup", "inf"] as const).filter((s) => has(`${k}_${s}_L`)).map((s) => distance(p(`${k}_${s}_L`), p(`${k}_${s}_R`)));
  const depth = Math.max(aAnt - aPost, ...(inf ? [distance(p(`${k}_inf_ant`), p(`${k}_inf_post`)) * 0.9] : []));
  // 頸椎の冠状断は鉤状突起・横突起を拾いやすいので、前後径で頭打ちにする
  let halfWidth = widths.length ? Math.min(...widths) / 2 : 12;
  if (regionOf(bone) === "cervical") halfWidth = Math.min(halfWidth, depth * 0.85);
  const laminaHalf = has(`${k}_pedicle_L`) && has(`${k}_pedicle_R`) ? (distance(p(`${k}_pedicle_L`), p(`${k}_pedicle_R`)) / 2) * 0.85 : halfWidth * 0.6;
  return { bone, origin, ...fr, height: uSup - uInf, depth, halfWidth, uSup, uInf, aAnt, aPost: Math.min(aPost, aAnt - depth), aCanalPost, laminaHalf };
}

/** 椎間板 (joint) の静止姿勢での高さと前後径。 */
export function discInfo(atlas: Atlas, joint: string) {
  const lower = below(joint);
  if (!lower) return null;
  const lk = endplateKey(lower);
  const ids = [`${joint}_inf_ant`, `${joint}_inf_post`, `${lk}_sup_ant`, `${lk}_sup_post`];
  if (!ids.every((id) => atlas.landmarks.has(id))) return null;
  const [ua, up, la, lp] = ids.map((id) => atlas.landmark(id).position);
  const top = midpoint(ua, up);
  const bottom = midpoint(la, lp);
  return {
    upper: joint,
    lower,
    height: distance(top, bottom),
    anteriorHeight: distance(ua, la),
    posteriorHeight: distance(up, lp),
    depth: distance(la, lp),
    /** 下位終板の前後方向 (後 → 前) */
    endplateDir: normalize(sub(la, lp)),
    center: midpoint(top, bottom),
  };
}
