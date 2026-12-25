import type { Local } from "./anatomy";
import { KNEE_POUCH } from "./kneePouch";

/**
 * 膝の腱滑膜巨細胞腫 (色素性絨毛結節性滑膜炎) の、滑膜に付いたかたまり。
 * 座標は膝の座標系 (`kneePoint`。l: 外側, u: 近位, a: 前。mm)。数・大きさ・位置はすべて推定
 */
export type TgctState = "none" | "localized" | "diffuse" | "posterior";
/** 滑膜に付いた半球のかたまり: 段の位置 (0–7)、まわりの角度 (度。0: 外側、90: 前)、半径 (mm) */
export type Tuft = [row: number, angle: number, radius: number];

/** 限局型: 膝蓋骨の下、外側寄りの 1 つの結節 (いくつかの半球がくっつく) */
const NODULE: Tuft[] = [[1.15, 58, 9], [1.4, 50, 7], [0.95, 49, 6.5], [1.5, 62, 6]];

/** 膝蓋骨の前とまわりの腱には滑膜がない */
const bare = (row: number, angle: number) => row > 1.4 && row < 4.1 && angle > 52 && angle < 128;

/** 番号ごとに決まった 0–1 の値 (いつも同じ形になるように、乱数は使わない) */
const scatter = (i: number, salt: number) => {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};
/** びまん型: 袋の面に散らし、大きさに差をつける */
const DIFFUSE: Tuft[] = Array.from({ length: 330 }, (_, i): Tuft => [0.2 + 6.3 * ((i + scatter(i, 1)) / 330), (i * 137.508 + 22 * (scatter(i, 2) - 0.5) + 360) % 360, 4 + 6 * scatter(i, 3) ** 2]).filter(([row, angle]) => !bare(row, angle));

/** うしろの区画 (関節の前からは届きにくい) */
export const isPosterior = (angle: number): boolean => angle > 200 && angle < 340;

export const tufts = (state: TgctState): Tuft[] =>
  state === "none" ? [] : state === "localized" ? NODULE : state === "diffuse" ? DIFFUSE : DIFFUSE.filter(([row, angle]) => isPosterior(angle) && row < 3.6);

/** 袋の面の点と、外への向き */
export function pouchPoint(row: number, angle: number): { p: Local; out: Local } {
  const i = Math.min(KNEE_POUCH.length - 2, Math.max(0, Math.floor(row)));
  const k = row - i;
  // 段の間は、なめらかな 3 次の曲線でつなぐ
  const at = (j: number) => KNEE_POUCH[Math.min(KNEE_POUCH.length - 1, Math.max(0, j))];
  const [u, w, back, front] = [0, 1, 2, 3].map((n) => {
    const [a, b, c, d] = [at(i - 1)[n], at(i)[n], at(i + 1)[n], at(i + 2)[n]];
    return b + 0.5 * k * (c - a + k * (2 * a - 5 * b + 4 * c - d + k * (3 * (b - c) + d - a)));
  });
  const th = (angle * Math.PI) / 180;
  const depth = (front - back) / 2;
  const [x, y] = [Math.cos(th) / w, Math.sin(th) / depth];
  const n = Math.hypot(x, y);
  return { p: [Math.cos(th) * w, u, (back + front) / 2 + Math.sin(th) * depth], out: [x / n, 0, y / n] };
}

/** 袋の面の点が、いちばん深く入っているかたまりの縁から何 mm 内側か (外なら負)、盛り上がり (mm)、色の濃さ (0–1) */
export function tuftHeight(p: Local, centers: { p: Local; radius: number; shade: number }[]): { inside: number; height: number; shade: number } {
  let [inside, height, shade] = [-Infinity, 0, 0];
  for (const c of centers) {
    const d = Math.hypot(p[0] - c.p[0], p[1] - c.p[1], p[2] - c.p[2]);
    inside = Math.max(inside, c.radius - d);
    if (d >= c.radius) continue;
    const h = 0.8 * Math.sqrt(c.radius ** 2 - d ** 2);
    if (h > height) [height, shade] = [h, c.shade];
  }
  return { inside, height, shade };
}
