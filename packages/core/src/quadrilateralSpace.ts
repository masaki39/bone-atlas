import type { Side, Vec3 } from "./types";

/**
 * 四辺形間隙 (小円筋・大円筋・上腕三頭筋の長頭・上腕骨の外科頸に囲まれたすき間) を通る腋窩神経。左の atlas 座標 (mm) の点で、右は x を反転する。
 * 筋と動脈は元データの実物 (`structures` の teres_minor_L・teres_major_L・triceps_long_L・circumflex_artery_L)。
 * 神経は元データにないので、後上腕回旋動脈の少し上に沿わせた (通り道・太さ・枝の位置は推定)
 */
export type QuadrilateralStage = "normal" | "compressed" | "released";

export interface NervePart {
  name: "trunk" | "anterior" | "posterior" | "teresMinor";
  path: Vec3[];
  radius: number;
}
/** 前枝は動脈と一緒に外科頸を回り、後枝は小円筋へ枝を出してから、小円筋と大円筋の間をうしろへ出る */
export const AXILLARY_NERVE: NervePart[] = [
  { name: "trunk", radius: 1.9, path: [[112, 517, 9], [124, 507, 8], [133, 497, 4], [138.5, 487, 0.5], [144, 481.5, -4], [149, 478.5, -9]] },
  { name: "anterior", radius: 1.35, path: [[149, 478.5, -9], [156, 479.5, -13.2], [163, 479.4, -16], [170, 479.4, -17.2], [177, 480.8, -16.6], [184, 483.4, -13.8], [190, 487, -9.4], [194, 490, -2]] },
  { name: "posterior", radius: 1.35, path: [[149, 478.5, -9], [152.5, 474, -17], [156, 467, -26], [160, 459, -36], [167, 453, -45], [177, 448, -51]] },
  { name: "teresMinor", radius: 0.8, path: [[154, 472.5, -20], [152.5, 471.5, -26], [151, 471, -33]] },
];
/** 上腕三頭筋の長頭と小円筋の間に張った線維の束。後枝をうしろから押さえる (位置・幅は推定) */
export const FIBROUS_BANDS: Vec3[][] = [
  [[146, 459, -33], [152, 466, -29.5], [159, 472, -29], [163, 477, -30]],
  [[149, 452, -36], [156, 459.5, -33.5], [161, 466.5, -34], [165, 474, -35]],
];
/** 押さえられる所 (後枝の道のりの割合) */
export const PINCH_AT = 0.36;

export const mirrored = (side: Side, p: Vec3): Vec3 => (side === "L" ? p : [-p[0], p[1], p[2]]);
