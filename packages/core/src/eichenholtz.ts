import type { Local } from "./anatomy";
import { charcotFoot } from "./fracture";
import type { FractureSpec } from "./scene";
import type { Side } from "./types";

/** シャルコー足の Eichenholtz 分類 (0 期は Shibata らが足した)。0: X 線で変化のない時期、1: 破壊、2: 癒合、3: 再構築 */
export type EichenholtzStage = 0 | 1 | 2 | 3;

/** 土踏まずのつぶれの程度 (charcotFoot の collapse) と、炎症のある骨の色。どれも推定 */
const STAGE: Record<EichenholtzStage, { collapse: number; tint?: string }> = {
  0: { collapse: 0, tint: "#e08a78" },
  1: { collapse: 0.6, tint: "#dd6f5a" },
  2: { collapse: 0.9, tint: "#eabf9c" },
  3: { collapse: 1 },
};
const MIDFOOT = ["navicular", "cuboid", "cuneiform1", "cuneiform2", "cuneiform3"];

export const eichenholtzFoot = (side: Side, stage: EichenholtzStage): FractureSpec[] => charcotFoot(side, { collapse: STAGE[stage].collapse });
export function eichenholtzTint(side: Side, stage: EichenholtzStage): Record<string, string> {
  const { tint } = STAGE[stage];
  return tint ? Object.fromEntries(MIDFOOT.map((b) => [`${b}_${side}`, tint])) : {};
}

/** 骨の面から出たかけらやかたまり。dir: 骨の中心から見た向き (足の座標系)、lift: 面からの高さ (mm)、size: 半径 (mm)、ratio: 形の比。置き方は推定 */
export interface CharcotPiece {
  bone: string;
  dir: Local;
  lift: number;
  size: number;
  ratio: Local;
}
const piece = (bone: string, dir: Local, lift: number, size: number, ratio: Local = [1, 1, 1]): CharcotPiece => ({ bone, dir, lift, size, ratio });

/** 1 期: 角ばった細かいかけら。2 期: 小さなものは吸収され、大きなものが骨に付く。3 期: 角の取れた盛り上がりが関節をまたぐ */
export const CHARCOT_PIECES: Record<1 | 2 | 3, CharcotPiece[]> = {
  1: [
    piece("cuneiform1", [-1, 0.5, 0.9], 3, 3.4), piece("cuneiform1", [-1, 0, 0.8], 2.5, 2.8), piece("cuneiform1", [-1, -0.8, 0.9], 3, 3.6), piece("cuneiform1", [-1, 0.1, -0.6], 2, 2.6), piece("cuneiform1", [-0.5, 1, 0.3], 3.5, 3.2),
    piece("navicular", [-1, 1, 0.2], 3, 3.3), piece("navicular", [-1, -0.8, 0.2], 3.5, 3.8), piece("navicular", [-0.4, 1, 1], 5, 2.6), piece("navicular", [-1, 0, 0.6], 2.5, 2.7),
    piece("cuboid", [-0.3, -1, 0.7], 3, 3.4), piece("cuboid", [-0.6, -1, -0.5], 3, 3), piece("metatarsal1", [-1, 0.5, -1], 2.5, 2.9),
  ],
  2: [
    piece("cuneiform1", [-1, 0.5, 0.9], -1, 5, [0.6, 1.1, 1]), piece("cuneiform1", [-1, -0.7, 0.8], -1.5, 5, [0.6, 1.1, 1.1]), piece("cuneiform1", [-0.4, 1, 0.3], -1, 4.6, [1.1, 0.6, 1.2]),
    piece("navicular", [-1, 0.5, 0.6], -1, 5, [0.6, 1.1, 1]), piece("navicular", [-1, -0.8, 0.4], -1.5, 5.2, [0.6, 1.1, 1.1]), piece("cuboid", [-0.3, -1, 0.5], -1.5, 5.2, [1.2, 0.6, 1.3]),
  ],
  3: [
    piece("cuneiform1", [-1, 0.5, 0.9], -3, 8, [0.6, 1.3, 1]), piece("cuneiform1", [-1, -0.7, 0.8], -3.5, 7.5, [0.6, 1.2, 1.1]), piece("cuneiform1", [-0.4, 1, 0.3], -2.5, 7, [1.2, 0.55, 1.5]),
    piece("navicular", [-1, 0.5, 0.6], -3, 8, [0.6, 1.2, 1]), piece("navicular", [-1, -0.8, 0.4], -3.5, 8, [0.6, 1.2, 1.1]), piece("cuboid", [-0.3, -1, 0.5], -3, 8, [1.3, 0.55, 1.6]),
  ],
};
