import { FOOT_BONES } from "./fracture";
import type { FragmentSpec, FractureSpec } from "./scene";
import type { Side } from "./types";

/**
 * 腓骨列欠損 (Achterman–Kalamchi 分類)。脛骨の座標系 (l: 外側, u: 近位, a: 前。mm と度)。
 * Ia: 腓骨が短く、上の端は脛骨の成長軟骨より下、下の端の成長軟骨は距骨の滑車より上。Ib: 上の 30〜50% がない。II: 腓骨がない。
 * 脛骨の短さと曲がり、足の外反と欠ける趾は型では決まらず、量は推定
 */
export type FibularType = "Ia" | "Ib" | "II";

/** 腓骨の長さの割合 */
export const FIBULAR_LENGTH = 0.84;
/** Ib で欠ける上の部分の割合と、残る腓骨の上の端の高さ */
export const MISSING = 0.4;
const FIBULA = { top: -3, bottom: -387, center: [27, -200, -16] as [number, number, number] };
export const REMNANT_TOP = FIBULA.center[1] + (FIBULA.top - MISSING * (FIBULA.top - FIBULA.bottom) - FIBULA.center[1]) * FIBULAR_LENGTH;

const SHAPE: Record<FibularType, { short: number; valgus: number; foot: number; equinus: number }> = {
  Ia: { short: 8, valgus: 0, foot: 0, equinus: 0 },
  Ib: { short: 16, valgus: 4, foot: 8, equinus: 0 },
  II: { short: 30, valgus: 14, foot: 16, equinus: 18 },
};
/** II で欠ける、いちばん外側の列 */
export const ABSENT_RAY = ["metatarsal5", "toe5"];

export function fibularHemimelia(side: Side, type: FibularType): FractureSpec[] {
  const { short, valgus, foot, equinus } = SHAPE[type];
  const shape: Partial<FractureSpec> = {
    frame: `tibia_${side}`,
    osteotomy: true,
    stretch: { zones: [[-60, -300, -1]], amount: short },
    bend: { from: -150, to: -290, angle: valgus, fine: true },
  };
  const whole: FragmentSpec = { planes: [] };
  const turned: FragmentSpec = { planes: [], pivot: [-4, -362, 0], rotate: [equinus, 0, foot] };
  const thin: Partial<FractureSpec> = { shrink: { center: FIBULA.center, length: FIBULAR_LENGTH, width: 0.8 }, ...(type === "Ib" && { waist: { at: [28, REMNANT_TOP, -17], half: 45, amount: 0.65 } }) };
  return [
    { bone: `tibia_${side}`, ...shape, fragments: [whole] },
    { bone: `fibula_${side}`, ...shape, ...thin, fragments: type === "Ib" ? [{ planes: [{ n: [0, 1, 0], k: REMNANT_TOP }], removed: true }, whole] : [type === "II" ? { ...whole, removed: true } : whole] },
    ...FOOT_BONES.map((b): FractureSpec => ({ bone: `${b}_${side}`, ...shape, fragments: [type === "II" && ABSENT_RAY.includes(b) ? { ...turned, removed: true } : turned] })),
  ];
}
