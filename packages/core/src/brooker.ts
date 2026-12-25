import type { Vec3 } from "./types";

/**
 * 人工股関節のまわりの異所性骨化 (Brooker 分類)。左右同じ数で書ける股関節の座標系 (原点は骨頭の中心、l: 外側, u: 上, a: 前。mm)。
 * 臼蓋の外側の縁から大転子の先までの弧に沿って置く。位置・太さ・形は推定。分類の決まりは、向かい合う骨のすき間 (1 cm 以上か未満か)
 */
export type BrookerStage = 1 | 2 | 3 | 4 | "cut";

/** 骨のかたまり。path に沿った節ごとの半径で書く。両端は丸く閉じる */
export interface BoneLump {
  bone: "hip" | "femur";
  path: Vec3[];
  radii: number[];
}

/** 骨盤の側の付け根から、大転子の側の付け根まで */
export const BRIDGE: Vec3[] = [[13, 45, -3], [25, 43, -3], [37, 38, -4], [46, 29, -5], [50, 18, -7], [50, 7, -9], [48, -7, -11]];
const R = [10.5, 8, 6.8, 6.2, 6.6, 8, 11];

const lerp = (a: Vec3, b: Vec3, t: number) => a.map((x, i) => x + (b[i] - x) * t) as Vec3;
/** 弧の、割合 from から to まで (0: 骨盤、1: 大転子) */
function piece(bone: BoneLump["bone"], from: number, to: number, end = 1): BoneLump {
  const n = 7;
  const at = (t: number) => {
    const f = Math.min(BRIDGE.length - 1.0001, t * (BRIDGE.length - 1));
    const k = Math.floor(f);
    return { p: lerp(BRIDGE[k], BRIDGE[k + 1], f - k), r: R[k] + (R[k + 1] - R[k]) * (f - k) };
  };
  const rows = Array.from({ length: n }, (_, i) => at(from + ((to - from) * i) / (n - 1)));
  // 先へ向けて細くなるとげ (end: 先の太さの割合)
  return { bone, path: rows.map((x) => x.p), radii: rows.map((x, i) => x.r * (1 - (1 - end) * (bone === "hip" ? i / (n - 1) : 1 - i / (n - 1)))) };
}
const island = (c: Vec3, along: Vec3, r: number): BoneLump => ({ bone: "hip", path: [-1, 0, 1].map((t) => c.map((x, i) => x + along[i] * t) as Vec3), radii: [r * 0.8, r, r * 0.75] });

export function heterotopicBone(stage: BrookerStage): BoneLump[] {
  if (stage === 1) return [island([36, 37, -4], [5, -2, 0], 4.2), island([48, 24, -4], [2, -4, 1], 3.6), island([55, 11, -5], [1, -2.5, 1], 2.6)];
  if (stage === 2) return [piece("hip", 0, 0.33, 0.6), piece("femur", 0.64, 1, 0.6)];
  if (stage === 3) return [piece("hip", 0, 0.46, 0.75), piece("femur", 0.54, 1, 0.75)];
  if (stage === "cut") return [piece("hip", 0, 0.46), piece("femur", 0.52, 1)];
  return [piece("hip", 0, 1)];
}

/** 向かい合うとげの先のすき間 (mm)。path の端が、丸く閉じた骨の先になる */
export function boneGap([pelvic, femoral]: BoneLump[]): number {
  const [a, b] = [pelvic.path.at(-1)!, femoral.path[0]];
  return Math.hypot(...a.map((x, i) => x - b[i]));
}
