import type { Local } from "./anatomy";
import type { HipJointSpec, SoftTissueSpec } from "./scene";
import type { Side, Vec3 } from "./types";

/** 臼蓋カップの角度の既定値 (度、X 線像での定義)。よく使われる目標の中央 */
export const CUP_INCLINATION = 40;
export const CUP_ANTEVERSION = 15;

/** このモデルの臼蓋が開いている向き (骨の面に球を当てて求めた)。外転角 46°・前捻角 12° にあたる */
const NATURAL = { inclination: 46, anteversion: 12 };

/**
 * 臼蓋 (カップ) の開いている向き。X 線像での定義:
 * 外転角は正面に写した軸と体の縦軸の角度、前捻角は軸と前額面の角度。
 */
export function cupOpening(side: Side, inclination = NATURAL.inclination, anteversion = NATURAL.anteversion): Vec3 {
  const [i, a] = [inclination, anteversion].map((d) => (d * Math.PI) / 180);
  return [(side === "R" ? -1 : 1) * Math.sin(i) * Math.cos(a), -Math.cos(i) * Math.cos(a), Math.sin(a)];
}

/** 関節軟骨の厚さ (臼蓋と骨頭の両方を合わせた、関節裂隙の幅。mm)。骨頭の面と臼蓋の面の間に合わせた */
export const HIP_JOINT_SPACE = 2.7;
/** 裂隙がなくなったときに、骨頭が外上方へ動く量 (外側, 上, 前。mm。大腿骨の局所座標) */
export const HIP_MIGRATION: Local = [1, 2.2, 0];

/** 股関節の状態を描くための量。cartilage は軟骨の濃さ、ほかは 0–1 */
export interface HipShape {
  side: Side;
  cartilage: number;
  wear: number;
  femurSpurs: number;
  rimSpurs: number;
}

const shapeOf = (side: Side, s: HipJointSpec | undefined, other: HipJointSpec | undefined): HipShape => ({
  side,
  cartilage: s ? 1 : 0,
  // 片方にしかないものは、すり減り方を変えずに濃さだけを変える
  wear: (s ?? other)?.wear ?? 0,
  femurSpurs: s?.femurSpurs ?? 0,
  rimSpurs: s?.rimSpurs ?? 0,
});

/** 2 つの状態の間の、割合 k の股関節。 */
export function blendHips(from: SoftTissueSpec, to: SoftTissueSpec | undefined, k: number): HipShape[] {
  const find = (s: SoftTissueSpec | undefined, side: Side) => s?.hips?.find((h) => h.side === side);
  return (["L", "R"] as const).flatMap((side) => {
    const [a, b] = [find(from, side), to ? find(to, side) : find(from, side)];
    if (!a && !b) return [];
    const [p, q] = [shapeOf(side, a, b), shapeOf(side, b, a)];
    const mix = (x: number, y: number) => x + (y - x) * k;
    return [{ side, cartilage: mix(p.cartilage, q.cartilage), wear: mix(p.wear, q.wear), femurSpurs: mix(p.femurSpurs, q.femurSpurs), rimSpurs: mix(p.rimSpurs, q.rimSpurs) }];
  });
}
