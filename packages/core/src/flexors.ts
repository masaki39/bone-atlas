import type { Local } from "./anatomy";

/** 筋の通り道の 1 点: 肘の座標系 (l: 外側, u: 近位, a: 前。単位 mm) での位置と、幅・厚さの半分 */
export interface FlexorPoint {
  at: Local;
  w: number;
  h: number;
}

const path = (...rows: [l: number, u: number, a: number, w: number, h: number][]): FlexorPoint[] => rows.map(([l, u, a, w, h]) => ({ at: [l, u, a], w, h }));

/**
 * 内側上顆から起こる 2 本の筋。円回内筋は橈骨の中ほどの外側へ、橈側手根屈筋は第2中手骨の基部へ向かう。
 * 手首の近くの橈側手根屈筋は、pipeline/thumb_cmc.py の腱 (fcr) に合わせる。起始と停止の骨のほかは、並び方・太さとも推定。belly: 筋腹の終わりの点の番号
 */
export const FLEXORS: Record<"pronatorTeres" | "flexorCarpiRadialis", { points: FlexorPoint[]; belly: number }> = {
  pronatorTeres: { points: path([-25, 8, 14, 3.4, 1.8], [-20, -4, 18.5, 5, 3], [-12.5, -20, 25, 7, 4.4], [3, -46, 26, 7.5, 4.6], [19, -70, 33, 6.5, 3.8], [33, -92, 31.5, 5, 2.4], [43, -110, 31.5, 4, 1.2]), belly: 5 },
  flexorCarpiRadialis: { points: path([-28, 5, 11, 3.4, 1.8], [-25, -8, 14.5, 5, 3], [-19, -29, 20, 7, 4.4], [-7, -62, 24, 7.5, 4.6], [9, -100, 32, 6.5, 3.8], [27, -135, 45, 4.4, 2.6], [42, -168, 58, 3, 1.5], [53.5, -195, 66.4, 2.8, 1.3], [57.5, -235, 73.4, 2.6, 1.2], [61.5, -258, 71.4, 2.4, 1.1]), belly: 6 },
};
