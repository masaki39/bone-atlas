import type { Pose } from "./pose";
import type { Side, Vec3 } from "./types";

/**
 * 筋性斜頸と、胸鎖乳突筋の下端を切り離す手術。筋は実物の形 (`structures` の sternocleidomastoid_L / _R)。左の atlas 座標 (mm)
 */
export type TorticollisStage = "tight" | "released";
export interface TorticollisSpec {
  /** 縮んだ胸鎖乳突筋の側 */
  side: Side;
  /** tight: かたく縮んだ、released: 胸骨と鎖骨に付く 2 つの頭を切り離し、上へ縮んだ */
  stage: TorticollisStage;
}
export type ScmId = "sternocleidomastoid_L" | "sternocleidomastoid_R";
export const isScm = (id: string): id is ScmId => id.startsWith("sternocleidomastoid_");

/** 筋の上の端 (乳様突起) と、下の端 (胸骨と鎖骨) の高さ */
export const SCM_RANGE = { top: 675, bottom: 505 };
const MASTOID: Vec3 = [56, 680, -20];
/** 切り離した下の端が、乳様突起の側へ縮む割合 (推定) */
export const RETRACTION = 0.17;

/** 頭について動く割合 (1: 頭と一緒、0: 胸と一緒)。間は 2 つの端を結ぶまっすぐな帯になる */
export const scmFollow = (y: number): number => Math.min(1, Math.max(0, (y - SCM_RANGE.bottom) / (SCM_RANGE.top - SCM_RANGE.bottom)));

/** 切り離して縮んだ筋の上の点。上の半分は動かず、下の端ほど大きく上がる */
export function retracted(p: Vec3, side: Side): Vec3 {
  const t = Math.min(1, Math.max(0, (610 - p[1]) / 90));
  const k = RETRACTION * t * t * (3 - 2 * t);
  const m: Vec3 = [side === "L" ? MASTOID[0] : -1.5 - MASTOID[0], MASTOID[1], MASTOID[2]];
  return p.map((x, i) => x + (m[i] - x) * k) as Vec3;
}

/** 頭の傾きと顔の向き (推定)。頭は縮んだ側へ傾き、顔は反対を向く。amount: 0 で正常、1 で斜頸 */
export function torticollisPose(side: Side, amount: number): Pose {
  const s = side === "L" ? amount : -amount;
  const bend = (deg: number, turn: number) => ({ lateralBend: deg * s, axialRotation: -turn * s });
  return { joints: { C1: bend(7, 14), C2: bend(4, 2), C3: bend(3.8, 2), C4: bend(3, 2), C5: bend(2.2, 1), C6: bend(1.3, 1) } };
}
