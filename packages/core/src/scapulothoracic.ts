import type { Vec3 } from "./types";

/**
 * 弾発肩甲: 肩甲骨の上の角と胸郭 (第2・第3肋骨) の間の滑液包。左の atlas 座標 (mm) で、右は x を反転する。
 * すき間は 8 mm ほど。位置はすき間の中ほどで、大きさは推定
 */
export const SCAPULOTHORACIC_BURSA: { center: Vec3; /** 面の向き (肩甲骨から胸郭へ) */ normal: Vec3; /** 面の中の半径 2 つと、厚さの半分 */ half: [number, number, number] } = {
  center: [83, 498, -44],
  normal: [-0.3, 0.45, 0.84],
  half: [15, 20, 4.5],
};
