import type { Point2 } from "./crossSection";
import type { FractureSpec } from "./scene";

/**
 * 骨折の治り方の模式図。左の大腿骨の骨幹を前額断 (z = HEALING_Z) で切り、皮質・骨髄・血腫・仮骨・プレートを面に描く。
 * indirect: 仮骨ができる間接治癒、direct: すき間なく固めたときの直接治癒。
 * 元のモデルには髄腔がないので、皮質の厚さと髄腔は推定。血腫と仮骨の大きさ、すき間も推定
 */
export type HealingStage = "intact" | "hematoma" | "soft" | "hard" | "remodeled" | "plated" | "cones" | "united";
export const HEALING_Z = 15;
/** 骨折の中心 (atlas の x, y) と、骨幹の軸の向き (上向き) */
const CENTER: Point2 = [102.4, -185];
const AXIS: Point2 = [0.134, 0.991];
/** 高さごとの、骨の内側と外側の縁 (atlas の x)。モデルの輪切りから引いた */
const EDGE: [y: number, medial: number, lateral: number][] = [[-280, 74.8, 106.4], [-260, 77.7, 108.4], [-240, 80.7, 110.4], [-220, 83.9, 112.3], [-200, 87, 114.4], [-180, 89.2, 116.8], [-160, 91.4, 119.1], [-140, 93.6, 121.8], [-120, 95.4, 124.8], [-100, 97.2, 127.7]];
const CANAL = 0.47;
const END = 80;
const GAP = 1.5;

/** s: 骨の縁を ±1 とした横の位置 (外側が +)、out: 縁からさらに外へ出す mm、t: 骨折からの高さ (mm) */
function at(s: number, t: number, out = 0): Point2 {
  const y = CENTER[1] + AXIS[1] * t;
  const i = Math.min(EDGE.length - 2, Math.max(0, EDGE.findIndex(([v]) => v > y) - 1));
  const [a, b] = [EDGE[i], EDGE[i + 1]];
  const k = (y - a[0]) / (b[0] - a[0]);
  const [m, l] = [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const across = ((l - m) / 2) * s + out * Math.sign(s || 1);
  return [(m + l) / 2 + across * AXIS[1], y - across * AXIS[0]];
}
const range = (a: number, b: number, n = 24) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
/** 骨折の端のぎざぎざ */
const ragged = (s: number) => 0.55 * Math.sin(s * 23) + 0.35 * Math.sin(s * 41 + 1);
/** 皮質の帯。from から to まで。broken: 骨折の側の端をぎざぎざにする */
function cortex(side: 1 | -1, from: number, to: number, broken = false, swell = 0): Point2[] {
  const bulge = (t: number) => swell * Math.exp(-((t / 16) ** 2));
  const end = range(1, CANAL, 12).map((s) => at(side * s, from + (broken ? ragged(side * s) * Math.sign(to) : 0)));
  return [...range(to, from).map((t) => at(side, t, bulge(t))), ...(broken ? end : []), ...range(from, to).map((t) => at(side * CANAL, t, -bulge(t) * 0.5))];
}
/** 骨折を囲む紡錘形の片側。from 〜 to の高さで、骨の縁から外の部分 */
const cuff = (side: 1 | -1, rise: (t: number) => number, from: number, to: number): Point2[] => [...range(from, to).map((t) => at(side, t, rise(t))), ...range(to, from).map((t) => at(side * 0.97, t))];
/** 髄腔の、from 〜 to の部分。端は丸くふくらむ */
const canal = (from: number, to: number, dome = 0): Point2[] => [...range(-CANAL, CANAL, 14).map((s) => at(s, to + dome * (1 - (s / CANAL) ** 2))), ...range(CANAL, -CANAL, 14).map((s) => at(s, from - dome * (1 - (s / CANAL) ** 2)))];
/** 骨片の間のすき間 (皮質の幅) */
const gap = (side: 1 | -1): Point2[] => [at(side * CANAL, GAP + 1.4), at(side * 0.99, GAP + 1.4), at(side * 0.99, -GAP - 1.4), at(side * CANAL, -GAP - 1.4)];
const lens = (height: number, half: number) => (t: number) => height * Math.max(0, 1 - (t / half) ** 2) ** 0.8;
const SIDES = [1, -1] as const;

export interface HealingSection {
  marrow: Point2[][];
  hematoma: Point2[][];
  cartilage: Point2[][];
  woven: Point2[][];
  cortex: Point2[][];
  /** 骨を溶かしながら進み、うしろに新しい骨を残す穴 (破骨細胞が先頭のカッティングコーン) */
  cones: Point2[][];
  plate: Point2[][];
}
/** 骨折線を縦に越えるカッティングコーン。k: 進んだ割合 */
function cones(k: number): Point2[][] {
  return SIDES.flatMap((side) => [0.6, 0.72, 0.84, 0.94].map((s, i) => {
    const up = (i + (side > 0 ? 0 : 1)) % 2 ? 1 : -1;
    const [tail, tip] = [-9 * up, (-9 + 17 * k) * up];
    const wide = 0.036;
    return [...range(0, 1, 8).map((q) => at(side * (s + wide * Math.sqrt(1 - q * q)), tip - up * 3 * (1 - q))), ...range(1, 0, 8).map((q) => at(side * (s - wide * Math.sqrt(1 - q * q)), tip - up * 3 * (1 - q))), at(side * s, tail)];
  }));
}
/** 外側に当てたプレートと、両側の皮質を貫く 6 本のスクリュー */
function plate(): Point2[][] {
  const bar = [...range(-46, 46).map((t) => at(1, t, 0.4)), ...range(46, -46).map((t) => at(1, t, 4.6))];
  const screws = [-39, -27, -15, 15, 27, 39].flatMap((t) => [
    [at(1, t - 1.7, 0), at(1, t + 1.7, 0), at(-1, t + 1.7, 1), at(-1, t, 2.6), at(-1, t - 1.7, 1)],
    [at(1, t - 3.6, 4.4), at(1, t - 2.6, 6), at(1, t + 2.6, 6), at(1, t + 3.6, 4.4)],
  ]);
  return [bar, ...screws];
}

export function healingSection(stage: HealingStage): HealingSection {
  const s: HealingSection = { marrow: [], hematoma: [], cartilage: [], woven: [], cortex: [], cones: [], plate: [] };
  const whole = stage === "intact" || stage === "remodeled";
  if (stage === "plated" || stage === "cones" || stage === "united") {
    s.marrow = [canal(-END, END)];
    // 整復した骨折は、細い線としてだけ見える
    s.cortex = SIDES.flatMap((side) => (stage === "united" ? [cortex(side, -END, END)] : [cortex(side, 0.22, END), cortex(side, -0.22, -END)]));
    if (stage === "cones") s.cones = cones(1);
    s.plate = plate();
    return s;
  }
  if (whole) {
    s.marrow = [canal(-END, END)];
    s.cortex = SIDES.map((side) => cortex(side, -END, END, false, stage === "remodeled" ? 1.3 : 0));
    return s;
  }
  s.cortex = SIDES.flatMap((side) => [cortex(side, GAP, END, true), cortex(side, -GAP, -END, true)]);
  if (stage === "hematoma") {
    s.marrow = [canal(14, END), canal(-END, -14)];
    s.hematoma = [canal(-13, 13, 4), ...SIDES.flatMap((side) => [gap(side), cuff(side, lens(7, 23), -23, 23)])];
  } else if (stage === "soft") {
    const rise = lens(8.5, 27);
    s.marrow = [canal(12, END), canal(-END, -12)];
    s.cartilage = [canal(-11, 11, 3.5), ...SIDES.flatMap((side) => [gap(side), cuff(side, rise, -14, 14)])];
    s.woven = SIDES.flatMap((side) => [1, -1].map((d) => [...range(27, 9).map((t) => at(side, t * d, rise(t))), at(side * 0.97, 15 * d), at(side * 0.97, 27 * d)]));
  } else {
    s.marrow = [canal(15, END), canal(-END, -15)];
    s.woven = [canal(-14, 14, 4), ...SIDES.flatMap((side) => [gap(side), cuff(side, lens(8.5, 28), -28, 28)])];
  }
  return s;
}

/** 断面のうしろの立体の骨。折れている間は、すき間を空ける */
export function healingBone(): FractureSpec {
  const n: [number, number, number] = [0.008, 0.9987, 0.0497];
  const k = -151.05;
  return { bone: "femur_L", fragments: [{ planes: [{ n, k: k + GAP }] }, { planes: [{ n, k: k - GAP }], removed: true }, { planes: [] }] };
}
