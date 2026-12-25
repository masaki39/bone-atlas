import type { Vec3 } from "./types";

/**
 * 外側大腿皮神経 (大腿神経痛) と鼠径靱帯。左の atlas 座標 (mm) の点で、右は x を反転する。
 * 腸骨筋・縫工筋・大腰筋は元データの実物 (`structures`)。神経と靱帯は元データにないので、筋の面の前に引いた。
 * 靱帯をくぐる所は、上前腸骨棘から靱帯に沿って 19 mm 内側 (報告の平均)。ほかの通り道・太さ・枝は推定
 */
export type FemoralCutaneousStage = "normal" | "compressed" | "released";

export const LFCN: { name: "trunk" | "anterior" | "posterior"; path: Vec3[]; radius: number }[] = [
  { name: "trunk", radius: 1.8, path: [[60, 172, 8], [69, 158, 6], [79, 137, -6], [91, 118, 14], [102, 99, 38], [110, 82, 52.5], [115, 71.5, 56.5], [115.5, 60, 59.5], [115, 42, 60.5], [115, 18, 61.5]] },
  { name: "anterior", radius: 1.3, path: [[115, 18, 61.5], [115, -15, 63], [116, -60, 64], [116, -115, 66], [114, -180, 67]] },
  { name: "posterior", radius: 1.1, path: [[115, 18, 61.5], [123, -8, 57], [134, -40, 48], [143, -80, 36], [148, -120, 26]] },
];
/** 靱帯に押さえられる所 (本幹の点の番号) */
export const LFCN_CROSSING = 6;

/** 鼠径靱帯: 上前腸骨棘から恥骨結節へ、少し下へたわんで張る */
export const INGUINAL_LIGAMENT: Vec3[] = [[128, 83, 62], [115, 71, 61.5], [92, 48, 62], [66, 23, 64], [40, 2, 63], [19, -11, 60]];
/** 神経を通すために切り開く範囲 (靱帯の道のりの割合) */
export const LIGAMENT_CUT: [number, number] = [0.055, 0.22];
