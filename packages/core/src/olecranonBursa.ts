import type { Local } from "./anatomy";

/** 肘頭の皮下の滑液包。normal: 薄くつぶれた袋、swollen: 液がたまってふくらんだ袋、lifted: まわりからはがして起こした袋 (摘出の途中) */
export type OlecranonBursaState = "normal" | "swollen" | "lifted";

/** 肘の座標系 (l: 外側, u: 近位, a: 前) での中心と、3 方向の半径 (mm)。位置と大きさは推定 */
export const OLECRANON_BURSA: Record<OlecranonBursaState, { center: Local; radii: Local }> = {
  normal: { center: [1, -9, -16.2], radii: [7, 11, 1.7] },
  swollen: { center: [1, -14, -21], radii: [14, 20, 10.5] },
  lifted: { center: [1, -22, -38], radii: [13, 19, 10] },
};

/** 単位球の点を袋の面へ写す。ふくらんだ液は下へ垂れるので、下ほど太く、うしろへ出る。grow は袋に対する大きさ (中の液は 1 より小さい) */
export function olecranonBursaPoint(state: OlecranonBursaState, d: Local, grow = 1): Local {
  const { center, radii } = OLECRANON_BURSA[state];
  const sag = state === "normal" ? 0 : 0.09 * -d[1];
  // 卵の先のようにとがらないように、上下の端を平たくする
  const plump = (1 + sag) * (1 + 0.14 * d[1] * d[1]) * grow;
  return [center[0] + d[0] * radii[0] * plump, center[1] + d[1] * radii[1] * (1 - 0.08 * d[1] * d[1]) * grow, center[2] + d[2] * radii[2] * plump];
}
