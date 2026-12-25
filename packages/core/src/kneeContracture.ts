import type { Local } from "./anatomy";
import { KNEE_FLEXION_PIVOT } from "./flexors";
import type { SceneSpec } from "./scene";

/**
 * 膝の拘縮 (伸展拘縮) の、大腿四頭筋と癒着の形。座標は脛骨の座標系 (膝を伸ばした位置) で、太さ・癒着の場所・滑る量は推定。
 * stuck: 膝の中と大腿骨の前の両方で癒着、joint: 膝の中とまわりの癒着をはがした、lifted: 筋を大腿骨からはがして起こした、free: 癒着がない
 */
export type KneeContractureStage = "stuck" | "joint" | "lifted" | "free";
export interface KneeContracture {
  /** 膝を曲げた角度 (度) */
  angle: number;
  stage: KneeContractureStage;
}
export interface BandPoint {
  p: Local;
  w: number;
  h: number;
}

const RAD = Math.PI / 180;
/** 膝蓋骨は脛骨より遅れて回る (fracture.ts の kneeFlexion と同じ割合) */
export const PATELLA_LAG = 0.75;
/** 深く曲げると膝蓋骨が大腿骨の溝へ近づく量 (mm) */
const inward = (angle: number) => 9 * Math.min(1, angle / 90);
/** 膝蓋骨のずれ (曲げたあとの l・u・a) */
export const patellaShift = (angle: number): Local => {
  const t = angle * PATELLA_LAG * RAD;
  return [0, inward(angle) * Math.sin(t), -inward(angle) * Math.cos(t)];
};

const turn = (p: Local, deg: number): Local => {
  const [, u0, a0] = KNEE_FLEXION_PIVOT;
  const [c, s] = [Math.cos(deg * RAD), Math.sin(deg * RAD)];
  return [p[0], u0 + (p[1] - u0) * c - (p[2] - a0) * s, a0 + (p[1] - u0) * s + (p[2] - a0) * c];
};
export const onTibia = (angle: number, p: Local): Local => turn(p, angle);
export const onPatella = (angle: number, p: Local): Local => turn(p, angle * PATELLA_LAG).map((x, i) => x + patellaShift(angle)[i]) as Local;

/** 大腿四頭筋の腱が膝蓋骨に付く所 */
const POLE: Local = [12.6, 37.7, 35.6];
/** 筋の上の端の高さ (図の上の切れ目) */
export const MUSCLE_TOP = 232;
/** 膝蓋骨からの道のり (mm) と、幅・厚みの半分 */
const GIRTH = [[0, 14, 1.6], [11, 16.5, 3.4], [33, 17, 3.6], [63, 19, 6], [98, 25, 11], [133, 28, 13.5], [400, 28, 13.5]];
function girth(s: number): { w: number; h: number } {
  const i = Math.max(1, GIRTH.findIndex(([x]) => x >= s));
  const [a, b] = [GIRTH[i - 1], GIRTH[i]];
  const t = (s - a[0]) / (b[0] - a[0]);
  return { w: a[1] + (b[1] - a[1]) * t, h: a[2] + (b[2] - a[2]) * t };
}
/** 大腿骨の前の面と、骨幹部の中心の左右の位置 */
export const femurFront = (u: number) => 25 - 0.1 * Math.max(0, u - 150);
export const femurMid = (u: number) => 12.6 + 0.085 * Math.max(0, u - 40);

/** 膝蓋骨から上へ向かう大腿四頭筋。曲げると腱が大腿骨の溝に巻き付き、筋が下へ引き出される */
export function quadricepsPath(angle: number, lift = 0): BandPoint[] {
  const points: Local[] = [];
  const steps = Math.ceil((angle * PATELLA_LAG) / 10);
  for (let i = steps; i > 0; i--) points.push(onPatella((angle * i) / steps, POLE));
  points.push(POLE);
  let length = 0;
  const out: BandPoint[] = points.map((p, i) => {
    if (i) length += Math.hypot(...p.map((x, k) => x - points[i - 1][k]));
    return { p, ...girth(length) };
  });
  // まっすぐな所: 骨の前の面から、厚みの半分だけ前
  for (let u = POLE[1] + 14; u < MUSCLE_TOP + 1; u += 14) {
    length += 14;
    const g = girth(length);
    const up = Math.min(1, (u - POLE[1]) / 60);
    out.push({ p: [femurMid(u), u, Math.max(femurFront(u) + g.h, u < 75 ? POLE[2] - (u - POLE[1]) * 0.12 : 0) + lift * up * (1 - Math.max(0, u - 170) / 80)], ...g });
  }
  return out;
}

/** 膝蓋骨の下の端から脛骨粗面までの膝蓋腱 */
export function patellarTendonPath(angle: number): BandPoint[] {
  const [a, b] = [onPatella(angle, [11.4, 11, 33]), onPatella(angle, [12, 2.5, 31.5])];
  const [c, d] = [onTibia(angle, [16, -26, 35.4]), onTibia(angle, [16, -35, 33.5])];
  return [{ p: a, w: 12, h: 1 }, { p: b, w: 13, h: 2 }, { p: b.map((x, i) => (x + c[i]) / 2) as Local, w: 12.5, h: 2.4 }, { p: c, w: 12.5, h: 2.2 }, { p: d, w: 12, h: 1 }];
}

/** 大腿骨の外側で、筋の縁と骨をつなぐ癒着のすじ (骨の側, 筋の側) */
export function shaftAdhesions(): [Local, Local][] {
  return Array.from({ length: 13 }, (_, i) => {
    const u = 80 + i * 10;
    const m = femurMid(u);
    return [[m + 13, u + 7 * Math.sin(i * 2.3), 8 + 4 * Math.sin(i * 1.7)], [m + 19, u + 5 * Math.sin(i * 3.7), femurFront(u) + 4]];
  });
}
/** 膝蓋骨の上の袋の癒着 (だ円体) と、膝蓋骨の外側の縁から大腿骨外側顆への癒着のすじ */
export const POUCH_ADHESION = { center: [13, 62, 27.5] as Local, radii: [17, 19, 5] as Local };
export function gutterAdhesions(angle: number): [Local, Local][] {
  return [30, 24, 18, 12].map((u, i) => [[37, 40 - i * 6, 14 - i * 2], onPatella(angle, [29 - i, u, 30])]);
}

/** 膝が動いている途中 (割合 e) の from。膝の角度だけを from と to の間にする。角度が変わらなければ null */
export function kneeBetween(from: SceneSpec, to: SceneSpec, e: number): SceneSpec | null {
  const at = (s: SceneSpec, side: string) => s.jointLigaments?.find((x) => x.kind === "kneeContracture" && x.side === side)?.contracture;
  let moved = false;
  const jointLigaments = from.jointLigaments?.map((x) => {
    const [a, b] = [x.kind === "kneeContracture" ? x.contracture : undefined, at(to, x.side)];
    if (!a || !b || a.angle === b.angle) return x;
    moved = true;
    return { ...x, contracture: { ...a, angle: a.angle + (b.angle - a.angle) * e } };
  });
  return moved ? { ...from, jointLigaments } : null;
}
