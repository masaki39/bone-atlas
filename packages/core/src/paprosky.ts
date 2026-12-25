import { normalize } from "./vec";
import type { Local } from "./anatomy";
import type { CutPlane } from "./deform";
import type { FractureSpec } from "./scene";
import type { Side, Vec3 } from "./types";

/**
 * 人工股関節の再置換での、寛骨臼の骨欠損の Paprosky 分類。
 * 座標は骨頭の中心を原点とする寛骨の座標系 (l: 外側, u: 上, a: 前。mm)。
 */
export type PaproskyType = "1" | "2A" | "2B" | "2C" | "3A" | "3B";

/** 失われた骨の範囲 (球) */
export interface BoneLoss {
  at: Local;
  radius: number;
}

/**
 * shift: カップと骨頭の中心のずれ。原著の境の 2 cm と、あとの改訂の 3 cm の、どちらで分けても同じ型になる量にした。
 * loss: 骨が失われた範囲。先頭はずれたカップのまわり、残りは涙痕 (寛骨臼の内側の下) と坐骨の骨溶解。場所と大きさは推定
 */
export const PAPROSKY: Record<PaproskyType, { shift: Local; loss: BoneLoss[] }> = {
  "1": { shift: [0, 0, 0], loss: [{ at: [4, 29, -4], radius: 9 }] },
  "2A": { shift: [-3, 10, 0], loss: [{ at: [-3, 11, 0], radius: 30 }] },
  "2B": { shift: [8, 15, 0], loss: [{ at: [8, 16, 0], radius: 30 }, { at: [-20, -36, -26], radius: 7 }] },
  "2C": { shift: [-17, 5, 0], loss: [{ at: [-18, 5, 0], radius: 30 }, { at: [-20, -36, -26], radius: 7 }] },
  "3A": { shift: [9, 33, 0], loss: [{ at: [9, 31, 0], radius: 33 }, { at: [-28, -22, 8], radius: 11 }, { at: [-20, -36, -26], radius: 12 }] },
  "3B": { shift: [-18, 34, 0], loss: [{ at: [-18, 32, 0], radius: 36 }, { at: [-30, -20, 8], radius: 18 }, { at: [-20, -36, -26], radius: 19 }] },
};

/** 失われた骨に付ける色 */
export const PAPROSKY_TINT = "#d9603b";

/** 球を囲む平面の向き (フィボナッチの並び) */
const DIRECTIONS: Local[] = Array.from({ length: 40 }, (_, i) => {
  const y = 1 - (2 * i + 1) / 40;
  const r = Math.sqrt(1 - y * y);
  const t = i * Math.PI * (3 - Math.sqrt(5));
  return normalize([r * Math.cos(t), y, r * Math.sin(t)] as Vec3) as Local;
});

/** 球を平面で近似した範囲 (内側が残る向き) */
export const ballPlanes = ({ at, radius }: BoneLoss): CutPlane[] => DIRECTIONS.map((d) => ({ n: [-d[0], -d[1], -d[2]], k: -(d[0] * at[0] + d[1] * at[1] + d[2] * at[2]) - radius }));

/** 型ごとの寛骨。失われた骨だけに色を付ける */
export const paproskyPelvis = (side: Side, type: PaproskyType): FractureSpec => ({ bone: `hip_${side}`, fragments: [...PAPROSKY[type].loss.map((x) => ({ planes: ballPlanes(x), tint: PAPROSKY_TINT, clear: true })), { planes: [] }] });
