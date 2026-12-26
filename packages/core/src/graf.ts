/**
 * 乳児の股関節の超音波の Graf 分類。左の股関節の前額断を、骨のモデルではなく模式図で描く (成人の骨では軟骨の屋根を見せられないため)。
 * 座標は骨頭の中心から [外側, 上] (mm。見やすいように成人ほどの大きさ)。骨の縁 (P)・骨の屋根の下の端 (Q)・関節唇 (L) を、
 * 骨頭と同心の円の上に置く。円の弦と縦の基準線の角度は、両端の角度の平均で決まるので、α 角と β 角がそのまま図の角度になる。
 */
import type { Point2 } from "./crossSection";

export type GrafType = "I" | "IIab" | "IIc" | "D" | "III" | "IV";
/** alpha・beta: 図の角度 (度。範囲の中から選んだ例)、shift: 骨頭のずれ (mm。推定)、roof: 軟骨の屋根が押される向き */
export const GRAF: Record<GrafType, { alpha: number; beta: number | null; shift: Point2; roof?: "up" | "down" }> = {
  I: { alpha: 65, beta: 50, shift: [0, 0] },
  IIab: { alpha: 55, beta: 65, shift: [0, 0] },
  IIc: { alpha: 46, beta: 72, shift: [0, 0] },
  D: { alpha: 46, beta: 82, shift: [3.5, 0.5] },
  III: { alpha: 39, beta: null, shift: [16, 14], roof: "up" },
  IV: { alpha: 35, beta: null, shift: [26, 26], roof: "down" },
};
export const GRAF_HEAD = 24;
/** 骨と軟骨の屋根が乗る円 */
const SOCKET = 27;
/** 骨の屋根の下の端の、円の上の角度 */
const FLOOR = 164;

const on = (r: number, deg: number, [x, y]: Point2 = [0, 0]): Point2 => [x + r * Math.cos((deg * Math.PI) / 180), y + r * Math.sin((deg * Math.PI) / 180)];
const arc = (r: number, from: number, to: number, c?: Point2, n = 16): Point2[] => Array.from({ length: n + 1 }, (_, i) => on(r, from + ((to - from) * i) / n, c));
const add = (p: Point2[], [x, y]: Point2): Point2[] => p.map(([a, b]) => [a + x, b + y]);
/** a から b への線 (両端を over だけ伸ばす) */
const line = (a: Point2, b: Point2, before: number, after: number, w = 0.55): Point2[] => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [x, y] = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
  const [p, q]: Point2[] = [[a[0] - x * before, a[1] - y * before], [b[0] + x * after, b[1] + y * after]];
  return [[p[0] - y * w, p[1] + x * w], [q[0] - y * w, q[1] + x * w], [q[0] + y * w, q[1] - x * w], [p[0] + y * w, p[1] - x * w]];
};

export interface GrafSection {
  rim: Point2; floor: Point2; labrumTip: Point2;
  bone: Point2[]; femur: Point2[]; head: Point2[]; trochanter: Point2[]; cartilage: Point2[]; labrum: Point2[];
  baseline: Point2[]; alphaLine: Point2[]; betaLine: Point2[] | null;
}

export function grafSection(type: GrafType): GrafSection {
  const { alpha, beta, shift, roof } = GRAF[type];
  const at = 2 * (180 - alpha) - FLOOR;
  const [rim, floor] = [on(SOCKET, at), on(SOCKET, FLOOR)];
  // I 型の骨の縁は角ばり、ほかは丸い
  const corner: Point2[] = type === "I" ? [rim] : [on(SOCKET, at + 7), [rim[0] - 0.9, rim[1] + 1.2], [rim[0], rim[1] + 5]];
  const bone: Point2[] = [...arc(SOCKET, FLOOR, at + (type === "I" ? 0 : 8)), ...corner, [rim[0], 64], [rim[0] - 9, 64], [rim[0] - 12, 47], [floor[0] - 8, floor[1] + 14], [floor[0] - 7, floor[1] + 1]];
  let cartilage: Point2[];
  let labrum: Point2[];
  let labrumTip: Point2;
  if (beta !== null) {
    const end = 2 * beta - at;
    labrumTip = on(SOCKET, end);
    cartilage = [...arc(SOCKET, at, end), ...arc(SOCKET + 5, end, at - 4), [rim[0], rim[1] + 7]];
    labrum = [...arc(SOCKET - 1.2, end + 3, end - 11, undefined, 6), on(SOCKET + 5.6, end + 1)];
  } else if (roof === "up") {
    // 骨頭に押し上げられ、骨頭の上に乗る
    const r = GRAF_HEAD + 2;
    labrumTip = on(r + 2, 62, shift);
    cartilage = [[rim[0], rim[1] - 1], ...arc(r, 128, 66, shift), ...arc(r + 6, 66, 112, shift), [rim[0], rim[1] + 12]];
    labrum = [...arc(r - 0.4, 69, 55, shift, 6), on(r + 7, 67, shift)];
  } else {
    // 骨頭と臼蓋の間に押し込まれ、下を向く
    labrumTip = [rim[0] + 5, rim[1] - 20];
    cartilage = [[rim[0] - 1, rim[1] - 1], [rim[0], rim[1] + 5], [rim[0] + 5, rim[1] + 1], [rim[0] + 7, rim[1] - 8], [rim[0] + 7, rim[1] - 14], [rim[0] + 1, rim[1] - 14], [rim[0] - 2, rim[1] - 8]];
    labrum = [[rim[0] + 0.5, rim[1] - 13], [rim[0] + 7.6, rim[1] - 13], [rim[0] + 5, rim[1] - 22]];
  }
  return {
    rim, floor, labrumTip, bone, cartilage, labrum,
    head: arc(GRAF_HEAD, 0, 351, shift, 39),
    femur: add([on(GRAF_HEAD - 3, -112), on(GRAF_HEAD - 3, -12), [34, -14], [46, -24], [45, -62], [21, -62], [17, -42], [2, -27]], shift),
    trochanter: add(arc(1, 0, 340, undefined, 17).map(([x, y]): Point2 => [39 + 9 * x, -10 + 14 * y]), shift),
    baseline: line([rim[0], 64], rim, 0, 40),
    alphaLine: line(floor, rim, 12, 26),
    betaLine: beta === null ? null : line(rim, labrumTip, 14, 22),
  };
}
