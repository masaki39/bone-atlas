import type { Local } from "./anatomy";
import type { CutPlane } from "./deform";
import type { FractureSpec, FragmentSpec } from "./scene";
import type { Side } from "./types";

/**
 * 長い骨の骨髄炎の Cierny–Mader 分類の、骨のどこが感染しているか (解剖学的な型)。脛骨の骨幹部を輪切りにして見せる。
 * 脛骨の座標系 (l: 外側, u: 上, a: 前。mm) で書く。骨のモデルに髄腔はないので、中央の八角形の柱を髄腔と見立てて色を付ける。
 * 髄腔の太さ、感染の範囲と深さは推定
 */
export type CiernyMaderType = 0 | 1 | 2 | 3 | 4;
export const MARROW_TINT = "#f2dc9a";
export const INFECTED_TINT = "#d4574e";

/** 骨幹の中心 (l, a) と、輪切りの高さ。モデルから測った値 */
const CENTER: [number, number] = [7.1, 13.1];
const LEVEL = -178.9;
const CANAL = 5.4;
/** 皮膚のすぐ下にある内側前方の面の向き (度) */
const FACE = 128;

const plane = (deg: number, r: number): CutPlane => {
  const [c, s] = [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
  return { n: [c, 0, s], k: c * CENTER[0] + s * CENTER[1] + r };
};
const span = (half: number): CutPlane[] => [{ n: [0, 1, 0], k: LEVEL - half }, { n: [0, -1, 0], k: -LEVEL - half }];
const canal = (half: number): CutPlane[] => [...Array.from({ length: 12 }, (_, i) => plane(i * 30, -CANAL)), ...span(half)];
/** 内側前方の骨皮質。from: 中心からの深さ、half: 半分の幅 */
const cortex = (from: number, half: number, height: number): CutPlane[] => [plane(FACE, from), plane(FACE + 90, -half), plane(FACE - 90, -half), ...span(height)];

export function ciernyMaderTibia(side: Side, type: CiernyMaderType): FractureSpec {
  const marrow: FragmentSpec = { planes: canal(34), tint: MARROW_TINT };
  const sick = (planes: CutPlane[], shift?: Local): FragmentSpec => ({ planes, tint: INFECTED_TINT, ...(shift && { shift }) });
  const parts: Record<CiernyMaderType, FragmentSpec[]> = {
    0: [marrow],
    1: [sick(canal(34))],
    2: [sick(cortex(6.2, 6, 14)), marrow],
    3: [sick(cortex(0, 4.5, 14)), sick(canal(20)), marrow],
    4: [sick([...span(16), plane(20, 0)], [0.7, 0, 0.25]), sick(span(16), [-0.7, 0, -0.25])],
  };
  return { bone: `tibia_${side}`, osteotomy: true, fragments: [...parts[type], { planes: [] }] };
}
