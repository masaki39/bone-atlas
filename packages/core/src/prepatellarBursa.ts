import type { Local } from "./anatomy";

/** 膝蓋骨の前の滑液包。normal: 薄くつぶれた袋、swollen: 液がたまる、scoped: 液を抜いて内視鏡とシェーバーを入れる、half: 近位の半分を削り終えた */
export type PrepatellarBursaState = "normal" | "swollen" | "scoped" | "half";

/** 膝蓋骨の中心から見た、袋の中心と 3 方向の半径 (l: 外側, u: 近位, a: 前。mm)。位置と大きさは推定 */
const SHAPE = {
  normal: { center: [1, 0, 11.4] as Local, radii: [13, 16, 1.6] as Local },
  swollen: { center: [1, -2, 18.8] as Local, radii: [19, 24, 10.5] as Local },
};
export const prepatellarShape = (state: PrepatellarBursaState) => SHAPE[state === "normal" ? "normal" : "swollen"];

/** 単位球の点を袋の面へ写す。骨の丸みに沿って縁がうしろへ下がる。half では近位の半分がない。grow は袋に対する大きさ (中の液は 1 より小さい) */
export function prepatellarBursaPoint(state: PrepatellarBursaState, d: Local, grow = 1): Local {
  const { center, radii } = prepatellarShape(state);
  const y = state === "half" ? Math.min(d[1], 0.06) : d[1];
  const l = d[0] * radii[0] * grow;
  const u = y * radii[1] * grow;
  return [center[0] + l, center[1] + u, center[2] + d[2] * radii[2] * grow - 0.013 * l * l - 0.009 * u * u];
}

/** 左右の 2 つの傷から入れる器具の先と、体の外の端。内側遠位から内視鏡、外側近位からシェーバー (太さと角度は推定) */
export const BURSOSCOPY: Record<"scope" | "shaver", { tip: Local; end: Local; radius: number }> = {
  scope: { tip: [-6, -11, 18], end: [-44, -74, 34], radius: 2 },
  shaver: { tip: [7, 5, 18.5], end: [46, 66, 34], radius: 1.75 },
};
