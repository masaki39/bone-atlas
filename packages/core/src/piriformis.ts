import type { Local } from "./anatomy";
import { distance } from "./vec";

/**
 * 梨状筋と、その前から下へ出る坐骨神経。点は寛骨の座標系 (`limbAxes` の "hip_*"。原点は骨頭の中心、l: 外側, u: 上, a: 前。mm)。
 * 仙骨の前面から大坐骨孔を通り、大転子の先へ向かう。太さと縮む量は推定
 */
export type PiriformisState = "normal" | "tight" | "released";
/** w: 上下の半分の幅、h: 前後の半分の厚さ */
export interface MusclePoint {
  p: Local;
  w: number;
  h: number;
}
const MUSCLE: MusclePoint[] = [
  { p: [-65, 55, -44], w: 13, h: 3 },
  { p: [-52, 48, -50], w: 12, h: 5 },
  { p: [-41, 43, -55], w: 10, h: 6 },
  { p: [-24, 36, -55], w: 10, h: 6 },
  { p: [-5, 27, -50], w: 9, h: 5.5 },
  { p: [16, 17, -40], w: 6, h: 4 },
  { p: [32, 9, -29], w: 3.4, h: 2.4 },
  { p: [44, -3, -17], w: 3, h: 2 },
];
/** 腱はここから外側 (MUSCLE の番号) */
export const TENDON_FROM = 5;
/** 硬くなった筋の太さの倍率と、切ったあとに縮む量 (mm)。推定 */
export const SWELLING = 1.35;
export const RETRACTION = 25;

export function piriformisPath(state: PiriformisState): MusclePoint[] {
  if (state === "normal") return MUSCLE;
  // 前の面 (神経の側) は、太くなった分だけ前へ張り出す
  const thick = MUSCLE.map((m, i) => (i > 0 && i < TENDON_FROM ? { ...m, w: m.w * 1.12, h: m.h * SWELLING } : m));
  if (state === "tight") return thick;
  // 腱を大転子の近くで切ると、残りが仙骨の側へ縮む (縮みは切り口で最も大きく、起始で 0)
  const cut = MUSCLE.slice(0, -1);
  const along = cut.reduce<number[]>((s, m, i) => [...s, i ? s[i - 1] + distance(m.p, cut[i - 1].p) : 0], []);
  const total = along[along.length - 1];
  return cut.map((m, i) => {
    const d = along[i] - RETRACTION * (along[i] / total) ** 2;
    const k = Math.max(1, along.findIndex((x) => x >= d));
    const t = (d - along[k - 1]) / (along[k] - along[k - 1]);
    return { ...m, p: cut[k - 1].p.map((x, j) => x + (cut[k].p[j] - x) * t) as Local };
  });
}
/** 大転子に残った腱の端 */
export const TENDON_STUMP: MusclePoint[] = [{ p: [38.5, 3, -22], w: 3.2, h: 2.2 }, MUSCLE[7]];

/** 坐骨神経。骨盤の中から、梨状筋の前を通って下の縁から出る */
export const SCIATIC_NERVE: Local[] = [[-51, 66, -24], [-46, 52, -35], [-42, 38, -44], [-37, 22, -52], [-32, 5, -57], [-28, -30, -58], [-24, -70, -50], [-18, -120, -40], [-12, -160, -36]];
/** 押される所 (SCIATIC_NERVE の上から 3 点目) */
export const PINCH = 2;
/** 神経の半分の幅と厚さ。押されると平たくなる */
export const nerveSize = (state: PiriformisState, i: number): [w: number, h: number] => (state === "tight" && i === PINCH ? [6, 2] : [5, 3.2]);
export const nervePath = (state: PiriformisState): Local[] => SCIATIC_NERVE.map((p, i) => (state === "tight" && i === PINCH ? [p[0], p[1], p[2] + 2] : p));
