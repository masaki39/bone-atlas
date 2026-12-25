import type { Local } from "./anatomy";

/**
 * 恥骨結合の線維軟骨と、恥骨結合炎の骨髄の浮腫の広がり。座標は atlas 座標 (x: 左, y: 上, z: 前。mm)。
 * 向きは左右の恥骨の面から引いた。大きさは推定
 */
export type SymphysisState = "normal" | "inflamed" | "curetted" | "graft";
const CENTER: Local = [0, -21.5, 36.5];
/** 恥骨結合の面の長い軸 (上前 → 下後)。x には直交する */
const LONG: [y: number, z: number] = [0.79, 0.613];
/** 面の半分の長さと厚み */
export const SYMPHYSIS_HALF = { long: 14.5, thick: 7.2 };

/** x: 左右の位置、t: 長い軸 (-1–1)、s: 厚み (-1–1) */
export const symphysisPoint = (x: number, t: number, s: number): Local => {
  const [a, b] = [t * SYMPHYSIS_HALF.long, s * SYMPHYSIS_HALF.thick];
  return [x, CENTER[1] + LONG[0] * a - LONG[1] * b, CENTER[2] + LONG[1] * a + LONG[0] * b];
};

/** 骨の点での浮腫の強さ (0–1)。恥骨結合に近いほど強く、25 mm ほど離れると無くなる (推定) */
export function edemaAt([x, y, z]: Local): number {
  const [dy, dz] = [y - CENTER[1], z - CENTER[2]];
  const long = (dy * LONG[0] + dz * LONG[1]) / 21;
  const thick = (-dy * LONG[1] + dz * LONG[0]) / 16;
  const d = Math.hypot(x / 25, Math.max(0, Math.hypot(long, thick) - 0.55));
  const k = Math.min(1, Math.max(0, (1 - d) / 0.55));
  return k * k * (3 - 2 * k);
}
