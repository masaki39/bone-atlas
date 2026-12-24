import type { Local } from "./anatomy";

/**
 * 前十字靱帯の再建が失敗した膝の、古い骨孔。脛骨側は `acl_tibia_*` の骨孔と同じ位置で、太く広がったものとして描く。
 * 大腿骨側は、付着部より前で高い位置から、立った向きに掘られた例。位置・向き・太さとも推定
 */
/** 大腿骨の古い骨孔の関節側の口と、外側の皮質への出口 (大腿骨の座標 `limbAxes`。l: 外側, u: 近位, a: 前。mm) */
export const OLD_FEMORAL: { inner: Local; exit: Local } = { inner: [9, -375, -32], exit: [25.3, -339, -10.8] };
/** 骨孔の半径 (mm): 掘ったとき・広がったあと (大腿骨・脛骨のいちばん太い所) */
export const DRILLED = 4;
export const WIDENED = { femur: 5.5, tibia: 6.5 };
/** 骨孔に沿った半径。口と出口は掘ったままに近く、途中が広がる (t: 関節側 0 → 皮質側 1) */
export function widenedRadius(bone: "femur" | "tibia", t: number): number {
  const s = Math.sin(Math.PI * Math.min(1, 0.22 + t * 0.78));
  return DRILLED + (WIDENED[bone] - DRILLED) * s;
}
/** vertical: 前の再建が保たれている、torn: 移植腱が切れて骨孔が広がった、cleared: 腱と金具を除いた、grafted: 骨を詰めた、healed: 骨が付いた */
export type AclRevisionStage = "vertical" | "torn" | "cleared" | "grafted" | "healed";
