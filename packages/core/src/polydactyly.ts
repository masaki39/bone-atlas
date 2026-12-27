import type { Local } from "./anatomy";
import type { FractureSpec } from "./scene";
import type { Side } from "./types";

/**
 * 母指多指症の、余った (橈側の) 母指。元データにないので、同じ手の母指の骨の一部を写して、縮めて傾けた形で描く。
 * 座標はどれも母指の座標系 (`thumbAxis`。l: 橈側, u: 近位, a: 掌側。原点は MP 関節)。大きさ・位置・角度はすべて推定
 */

/** Wassel 分類の型 */
export type WasselType = 1 | 2 | 3 | 4 | 5 | 6 | 7;

/** 写す骨の部分: 基節骨、末節骨、第1中手骨 */
export const THUMB_PARTS = {
  proximal: { bone: "finger1", from: -29.2, to: 5 },
  distal: { bone: "finger1", from: -60, to: -29.2 },
  metacarpal: { bone: "metacarpal1", from: -5, to: 50 },
  /** 枝分かれした中手骨の遠位の部分 */
  metacarpalHead: { bone: "metacarpal1", from: -5, to: 32 },
} as const;
export type ThumbPart = keyof typeof THUMB_PARTS;

/** 骨の部分の三角形。指節骨は 1 つのモデルに 2 本入っているので、つながっている塊ごとに、中心の高さで選ぶ */
export function thumbPartTriangles(part: ThumbPart, points: Local[], index: ArrayLike<number>): number[] {
  const { bone, from, to } = THUMB_PARTS[part];
  const parent = points.map((_, i) => i);
  const root = (i: number): number => {
    while (parent[i] !== i) i = parent[i] = parent[parent[i]];
    return i;
  };
  const seen = new Map<string, number>();
  points.forEach((p, i) => {
    const key = p.map((x) => x.toFixed(2)).join();
    const same = seen.get(key);
    if (same === undefined) seen.set(key, i);
    else parent[root(i)] = root(same);
  });
  for (let i = 0; i < index.length; i += 3) for (const k of [1, 2]) parent[root(index[i + k])] = root(index[i]);
  const range = new Map<number, [number, number]>();
  points.forEach((p, i) => {
    const r = range.get(root(i)) ?? [Infinity, -Infinity];
    range.set(root(i), [Math.min(r[0], p[1]), Math.max(r[1], p[1])]);
  });
  const out: number[] = [];
  for (let i = 0; i < index.length; i += 3) {
    const t = [index[i], index[i + 1], index[i + 2]];
    const [lo, hi] = range.get(root(t[0]))!;
    const u = bone === "finger1" ? (lo + hi) / 2 : (points[t[0]][1] + points[t[1]][1] + points[t[2]][1]) / 3;
    if (u >= from && u <= to) out.push(...t);
  }
  return out;
}

export const IP_JOINT: Local = [-3.5, -29.5, 2.5];

/** 余った母指の置き方。pivot (もとの点) を at へ移し、縮めて (scale)、橈側へ傾ける (tilt。度)。push: 縮めたあとに骨の軸の向きへずらす量 (mm) */
interface Placed { part: ThumbPart; push?: number; thin?: number }
export interface ExtraThumb { parts: Placed[]; pivot: Local; at: Local; scale: number; tilt: number; /** 残る母指の動き: 傾き (橈側へ +) と橈側へのずれ、動かす部分 */ main?: { tilt: number; shift: number; distal?: boolean } }

export const EXTRA_THUMB: Record<WasselType, ExtraThumb> = {
  1: { parts: [{ part: "distal" }], pivot: IP_JOINT, at: IP_JOINT, scale: 0.85, tilt: 24, main: { tilt: -14, shift: 0, distal: true } },
  2: { parts: [{ part: "distal" }], pivot: IP_JOINT, at: [3.2, -30.5, 2.5], scale: 0.72, tilt: 16, main: { tilt: -8, shift: -3.2, distal: true } },
  3: { parts: [{ part: "proximal" }, { part: "distal" }], pivot: [0, 0, 0], at: [2.4, -11, 0], scale: 0.62, tilt: 30, main: { tilt: -10, shift: 0 } },
  4: { parts: [{ part: "proximal" }, { part: "distal" }], pivot: [0, 0, 0], at: [8.2, 1, -0.5], scale: 0.78, tilt: 28, main: { tilt: -12, shift: -3.6 } },
  5: { parts: [{ part: "metacarpalHead" }, { part: "proximal" }, { part: "distal" }], pivot: [-2, 30, -1], at: [-1.5, 28, -1], scale: 0.78, tilt: 36 },
  6: { parts: [{ part: "metacarpal" }, { part: "proximal" }, { part: "distal" }], pivot: [-4, 44, 2], at: [6, 41, 1], scale: 0.78, tilt: 26 },
  // 3 つの節をもつ母指: 基節骨をもう 1 つ短くして、間に入れる
  7: { parts: [{ part: "proximal" }, { part: "proximal", push: -30, thin: 0.55 }, { part: "distal", push: -16.5 }], pivot: [0, 0, 0], at: [8.4, 1.4, -0.5], scale: 0.7, tilt: 34, main: { tilt: -12, shift: -3.6 } },
};

/** もとの骨の上の点を、余った母指の上の点へ */
export function extraThumbPoint(type: WasselType, part: Placed, p: Local): Local {
  const { pivot, at, scale, tilt } = EXTRA_THUMB[type];
  const [l, u, a] = [p[0] - pivot[0], (p[1] - pivot[1]) * (part.thin ?? 1) + (part.push ?? 0), p[2] - pivot[2]].map((x) => x * scale);
  const [c, s] = [Math.cos((tilt * Math.PI) / 180), Math.sin((tilt * Math.PI) / 180)];
  return [at[0] + c * l - s * u, at[1] + s * l + c * u, at[2] + a];
}

/** 余った母指を切ったあとに、第1中手骨の骨頭の橈側から削る面 (l がこれより大きい部分) */
export const HEAD_TRIM = 5;

/** 残る (尺側の) 母指の向き。trimmed: 中手骨の骨頭の、余った側の関節面を削った状態 */
export function duplicatedThumb(side: Side, type: WasselType, trimmed = false): FractureSpec[] {
  const m = EXTRA_THUMB[type].main;
  return [...(m ? [thumbLean(side, m)] : []), ...(trimmed ? [trimmedHead(side)] : [])];
}
const thumbLean = (side: Side, m: NonNullable<ExtraThumb["main"]>): FractureSpec => ({
  bone: `finger1_${side}`,
  frame: `thumbAxis_${side}`,
  osteotomy: true,
  fragments: m.distal
    ? [{ planes: [{ n: [0, 1, 0], k: -29 }], whole: true }, { planes: [], whole: true, pivot: IP_JOINT, rotate: [0, 0, m.tilt], shift: [m.shift, 0, 0] }]
    : [{ planes: [], pivot: [0, 0, 0], rotate: [0, 0, m.tilt], shift: [m.shift, 0, 0] }],
});
const trimmedHead = (side: Side): FractureSpec => ({
  bone: `metacarpal1_${side}`,
  frame: `thumbAxis_${side}`,
  osteotomy: true,
  fragments: [{ planes: [{ n: [1, 0, 0], k: HEAD_TRIM }], removed: true }, { planes: [] }],
});
/** 再建のあとの母指: まっすぐに戻し、中手骨の骨頭は削ったまま */
export const reconstructedThumb = (side: Side): FractureSpec[] => [thumbLean(side, { tilt: 0, shift: 0 }), trimmedHead(side)];

/** 橈側側副靱帯の作り直し: 中手骨から起こした骨膜・関節包 (母指球の筋の付着も一緒) を、基節骨の底へ縫う。通り道と幅 */
export const RADIAL_FLAP: { p: Local; w: number }[] = [
  { p: [6.8, 14, -1.5], w: 5 },
  { p: [6.2, 8, -1.2], w: 5.5 },
  { p: [6.2, 3, -0.8], w: 5.5 },
  { p: [7.4, -1.5, -0.8], w: 5 },
  { p: [6.4, -7, -1], w: 4 },
];
/** 先端から IP・MP 関節を通って中手骨へ入る鋼線 [先, 奥] と半径 */
export const POLYDACTYLY_WIRE = { tip: [-6.4, -58, 6.1] as Local, end: [-1.2, 18, -2] as Local, radius: 0.45 };
