import type { Axes, Local } from "./anatomy";
import { bendPoint, eulerOf } from "./fracture";
import type { FragmentSpec, FractureSpec } from "./scene";
import type { Side } from "./types";
import { add, cross, dot, normalize, scale, sub } from "./vec";

/**
 * 橈側列形成不全 (内反手) と中心化術。点は肘の座標系 (`limbAxes` の "elbow_*"。l: 外側 = 橈側, u: 近位, a: 前 = 掌側。mm)。
 * 手の傾き (61°) と尺骨の曲がり (25°)、手術後の残り (7°) は文献の平均、尺骨の長さと手の置き方は推定
 */
export const HAND_ANGLE = 61;
export const ULNAR_BOW = 25;
export const REMAINING_ANGLE = 7;
/** 橈骨と、いっしょに欠ける橈側の骨 */
export const ABSENT = ["radius", "scaphoid", "trapezium", "metacarpal1", "finger1"];
const REST = ["lunate", "triquetrum", "pisiform", "trapezoid", "capitate", "hamate", ...[2, 3, 4, 5].flatMap((k) => [`metacarpal${k}`, `finger${k}`])];
/** 第3中手骨の両端 (メッシュの端の平均) と、尺骨の軸の 2 点 */
const RAY: [Local, Local] = [[52.5, -256.3, 60.5], [57.2, -317.8, 76.3]];
export const ULNAR_AXIS: [Local, Local] = [[22.5, -172, 41.8], [29.4, -233, 52.8]];

/** 短く、橈側へ曲がった尺骨の形 */
export const ULNAR_SHAPE: Pick<FractureSpec, "stretch" | "bend"> = { stretch: { zones: [[-60, -200, -60]], amount: 1 }, bend: { from: -15, to: -165, angle: ULNAR_BOW, fine: true } };
const LOCAL: Axes = { origin: [0, 0, 0], left: [1, 0, 0], up: [0, 1, 0], ant: [0, 0, 1] };
const shaped = (p: Local, shape = ULNAR_SHAPE) => bendPoint({ bone: "ulna", fragments: [], ...shape }, LOCAL, p) as Local;

/** 手を尺骨の先に置く動き。angle: 橈側への傾き (度)、beside: 第3中手骨の底を尺骨の先から橈側・遠位へ離す量 */
export function handOnUlna(angle: number, beside: [radial: number, distal: number], shape = ULNAR_SHAPE): FragmentSpec {
  const [q, end] = ULNAR_AXIS.map((p) => shaped(p, shape));
  const square = (along: Local) => normalize(sub([1, 0, 0], scale(along, along[0]))) as Local;
  const down = normalize(sub(end, q)) as Local;
  const radial = square(down);
  const r = (angle * Math.PI) / 180;
  const to = add(scale(down, Math.cos(r)), scale(radial, Math.sin(r))) as Local;
  const toRadial = sub(scale(radial, Math.cos(r)), scale(down, Math.sin(r))) as Local;
  const from = normalize(sub(RAY[1], RAY[0])) as Local;
  const [a, b] = [[from, square(from), cross(from, square(from))], [to, toRadial, cross(to, toRadial)]];
  const turned = (v: Local) => a.reduce<Local>((sum, axis, i) => add(sum, scale(b[i], dot(v, axis))) as Local, [0, 0, 0]);
  const base = add(end, add(scale(radial, beside[0]), scale(down, beside[1])));
  return { planes: [], pivot: RAY[0], rotate: eulerOf(turned([1, 0, 0]), turned([0, 1, 0]), turned([0, 0, 1])), shift: sub(base, RAY[0]) as Local };
}

/** deviated: 橈側へ傾いた手、stretched: 牽引して伸ばした手、centralized: 尺骨の先に載せた手 */
export type ClubHandStage = "deviated" | "stretched" | "centralized";
const PLACED: Record<ClubHandStage, [number, [number, number]]> = { deviated: [HAND_ANGLE, [24, 6]], stretched: [15, [13, 27]], centralized: [REMAINING_ANGLE, [0, 19]] };
export const clubHandMotion = (stage: ClubHandStage) => handOnUlna(...PLACED[stage]);

export function radialClubHand(side: Side, stage: ClubHandStage): FractureSpec[] {
  const spec = (bone: string, f: FragmentSpec, shape = {}): FractureSpec => ({ bone: `${bone}_${side}`, frame: `elbow_${side}`, osteotomy: true, ...shape, fragments: [f] });
  const hand = clubHandMotion(stage);
  return [
    spec("ulna", { planes: [] }, ULNAR_SHAPE),
    ...ABSENT.map((b) => spec(b, { ...(b === "radius" ? { planes: [] } : hand), removed: true })),
    ...REST.map((b) => spec(b, hand)),
  ];
}

/** 中心化した手を留める鋼線: 尺骨の骨幹から先を抜けて、第3中手骨の頭まで */
export function centralizationWire(): Local[] {
  const [q, end] = ULNAR_AXIS.map((p) => shaped(p));
  const { shift } = clubHandMotion("centralized");
  const base = add(RAY[0], shift!) as Local;
  const down = normalize(sub(end, q)) as Local;
  const radial = normalize(sub([1, 0, 0], scale(down, down[0]))) as Local;
  const r = (REMAINING_ANGLE * Math.PI) / 180;
  const to = add(scale(down, Math.cos(r)), scale(radial, Math.sin(r)));
  return [q, end, base, add(base, scale(to, 60)) as Local];
}

export type BayneType = 1 | 2 | 3 | 4;
/**
 * Bayne–Klug 分類。short: 尺骨の短さと曲がりの程度 (0〜1)、angle: 手の橈側への傾き (度)、beside: 手を置く位置、
 * radius: 橈骨の長さと太さの倍率、keep: 残る近位の端の u 座標 (これより先はない)。IV 型 (橈骨なし) のほかは推定
 */
export const BAYNE: Record<Exclude<BayneType, 4>, { short: number; angle: number; beside: [number, number]; radius: { length: number; width: number }; keep?: number }> = {
  1: { short: 0, angle: 10, beside: [22, 17], radius: { length: 0.93, width: 0.95 } },
  2: { short: 0.5, angle: 32, beside: [23, 12], radius: { length: 0.62, width: 0.72 } },
  3: { short: 0.8, angle: 50, beside: [24, 8], radius: { length: 0.9, width: 0.8 }, keep: -78 },
};
const RADIAL_HEAD: Local = [23, -10, 12];
export function bayneForearm(side: Side, type: BayneType): FractureSpec[] {
  if (type === 4) return radialClubHand(side, "deviated");
  const { short, angle, beside, radius, keep } = BAYNE[type];
  const { stretch, bend } = ULNAR_SHAPE;
  const shape: typeof ULNAR_SHAPE = short ? { stretch: { ...stretch!, amount: short }, bend: { ...bend!, angle: ULNAR_BOW * short } } : {};
  const hand = handOnUlna(angle, beside, shape);
  const spec = (bone: string, fragments: FragmentSpec[], more = {}): FractureSpec => ({ bone: `${bone}_${side}`, frame: `elbow_${side}`, osteotomy: true, ...more, fragments });
  const noThumb = type === 3;
  return [
    spec("ulna", [{ planes: [] }], shape),
    spec("radius", keep === undefined ? [{ planes: [] }] : [{ planes: [{ n: [0, 1, 0], k: keep }] }, { planes: [], removed: true }], { shrink: { center: RADIAL_HEAD, ...radius } }),
    ...ABSENT.slice(1).map((b) => spec(b, [{ ...hand, ...(noThumb && { removed: true }) }])),
    ...REST.map((b) => spec(b, [hand])),
  ];
}
