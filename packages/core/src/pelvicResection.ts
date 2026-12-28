import type { FractureSpec } from "./scene";
import type { Side } from "./types";

/**
 * 骨盤の腫瘍の切除範囲 (Enneking–Dunham 分類)。1: 腸骨、2: 寛骨臼のまわり、3: 恥骨・坐骨、4: 仙骨の片側 (仙腸関節の側)。
 * 境目は股関節の座標系の面で近似した (推定)。shown の範囲に色を付ける
 */
export type PelvicZone = 1 | 2 | 3 | 4;
export const PELVIC_ZONE_TINTS: Record<PelvicZone, string> = { 1: "#5fa8d3", 2: "#e9b949", 3: "#7fb77e", 4: "#c98bb9" };
export function pelvicZones(side: Side, shown: readonly PelvicZone[]): FractureSpec[] {
  const tint = (z: PelvicZone) => (shown.includes(z) ? { tint: PELVIC_ZONE_TINTS[z] } : {});
  const frame = `hip_${side}`;
  return [
    {
      bone: frame,
      osteotomy: "shape",
      fragments: [
        { planes: [{ n: [0, 1, 0], k: 36 }], ...tint(1) },
        { planes: [{ n: [-1, 0, 0], k: 34 }, { n: [0, -1, 0], k: -16 }], ...tint(3) },
        { planes: [{ n: [0, -1, 0], k: 30 }], ...tint(3) },
        { planes: [], ...tint(2) },
      ],
    },
    { bone: "sacrum", frame, osteotomy: "shape", fragments: [{ planes: [{ n: [1, 0, 0], k: -88 }], ...tint(4) }, { planes: [] }] },
  ];
}
