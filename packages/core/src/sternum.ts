import type { CutTree } from "./deform";
import type { RibPlate } from "./flail";
import type { Landmark, Vec3 } from "./types";
import { add, dot, scale } from "./vec";

/**
 * 胸骨体の骨折 (横に折れ、下の骨片が後ろへずれて重なる) と、縦の 2 枚のプレート。atlas 座標 (mm)。
 * 折れる高さ、ずれの量、プレートの長さは推定
 */
export interface SternumSpec {
  /** displaced: ずれた、reduced: 元に戻した、plated: プレートで留めた */
  stage: "displaced" | "reduced" | "plated";
}
/** 胸骨体の長軸 (上向き) と、前の面の向き */
const UP: Vec3 = [0, 0.92, -0.39];
const FRONT: Vec3 = [0, 0.39, 0.92];
const BREAK: Vec3 = [0, 442, 105];
/** すこし斜めに折れる。表側が上の骨片 */
const N: Vec3 = [0.05, 0.985, -0.165];
export const sternumCut = (): CutTree => ({ plane: { n: N, k: dot(N, BREAK) }, below: "removed", above: "keep" });
/** 下の骨片のずれ: 後ろへ 11 mm、上へ 6 mm */
export const STERNUM_SHIFT = add(scale(FRONT, -11), scale(UP, 6)) as Vec3;

/** 胸骨体の前の面 [高さ, 前後]。輪切りから取った */
const SURFACE: [number, number][] = [[404, 126.3], [412, 123.6], [420, 121.2], [428, 118.8], [436, 116.2], [444, 113.6], [452, 110], [460, 106.4], [468, 103.6], [476, 101.8]];
const frontAt = (y: number): number => {
  const i = Math.max(1, SURFACE.findIndex(([v]) => v >= y));
  const [[y0, z0], [y1, z1]] = [SURFACE[i - 1], SURFACE[i]];
  return z0 + ((z1 - z0) * (y - y0)) / (y1 - y0);
};
export function sternumPlates(): RibPlate[] {
  return [-7.5, 7.5].map((x) => ({
    path: Array.from({ length: 17 }, (_, i) => ({ p: [x, 474 - i * 4, frontAt(474 - i * 4) + 0.6] as Vec3, out: FRONT, wide: [1, 0, 0] as Vec3 })),
    screws: [1, 3, 5, 11, 13, 15],
  }));
}

/** 図の画角を合わせるための胸骨の点。胸骨は骨の一覧にないので、同じ高さの胸椎に付ける */
export const STERNUM_LANDMARKS: Landmark[] = [
  { id: "sternum_body_top", bone: "T5", name_en: "Upper end of the body of the sternum", name_ja: "胸骨体の上端", position: [0, 484, 94.7], method: "auto" },
  { id: "sternum_body_low", bone: "T8", name_en: "Lower end of the body of the sternum", name_ja: "胸骨体の下端", position: [0, 384, 132], method: "auto" },
];
