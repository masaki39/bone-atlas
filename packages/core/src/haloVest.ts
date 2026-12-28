import type { Vec3 } from "./types";

/**
 * ハローベスト (atlas 座標。mm)。輪は眉の約 1 cm 上で、頭のいちばん太い所より下。
 * ピンの位置は、前が眉の外側 1/3 の上、うしろが耳のうしろの上 (骨の面はモデルから読んだ)。輪・支柱・ベストの大きさと形は推定
 */
export const HALO_RING = { center: [0, 740, 6] as Vec3, x: 94, z: 114 };
/** ピンの、輪の中心から見た向き (度。0: 左、90: 前) と、骨の面までの距離 */
export const HALO_PINS: [angle: number, skull: number][] = [[58, 88], [122, 89], [235, 96], [307, 93]];

const rad = (deg: number) => (deg * Math.PI) / 180;
/** 輪の上の点 */
export const haloAt = (deg: number, grow = 0): Vec3 => [HALO_RING.center[0] + (HALO_RING.x + grow) * Math.cos(rad(deg)), HALO_RING.center[1], HALO_RING.center[2] + (HALO_RING.z + grow) * Math.sin(rad(deg))];
/** ピンの外の端と先 (先は骨の外板に 2 mm 入る) */
export function haloPin([angle, skull]: [number, number]): [Vec3, Vec3] {
  const [c, s] = [Math.cos(rad(angle)), Math.sin(rad(angle))];
  const ring = 1 / Math.hypot(c / HALO_RING.x, s / HALO_RING.z);
  const at = (r: number): Vec3 => [HALO_RING.center[0] + r * c, HALO_RING.center[1], HALO_RING.center[2] + r * s];
  return [at(ring + 15), at(skull - 2)];
}

/** ベストの高さごとの、左右の半径と、前・うしろの面の z */
const VEST: [y: number, x: number, front: number, back: number][] = [[492, 104, 92, -86], [470, 116, 116, -100], [430, 134, 136, -106], [380, 146, 148, -106], [330, 150, 148, -104], [290, 148, 144, -98]];
/** 前とうしろの板。側面は開けて、帯でつなぐ */
export function vestPanel(front: boolean, rows = 24, cols = 40): Vec3[][] {
  return Array.from({ length: rows + 1 }, (_, i) => {
    const t = (i / rows) * (VEST.length - 1);
    const k = Math.min(VEST.length - 2, Math.floor(t));
    const [, x, f, b] = VEST[k].map((v, j) => v + (VEST[k + 1][j] - v) * (t - k));
    const y = VEST[k][0] + (VEST[k + 1][0] - VEST[k][0]) * (t - k);
    const mid = 10;
    return Array.from({ length: cols + 1 }, (_, j): Vec3 => {
      const a = rad(14 + (152 * j) / cols);
      return front ? [x * Math.cos(a), y, mid + (f - mid) * Math.sin(a)] : [-x * Math.cos(a), y, mid + (b - mid) * Math.sin(a)];
    });
  });
}
/** 支柱: 輪の上の点 → ベストの面 */
export const HALO_RODS: [Vec3, Vec3][] = [1, -1].flatMap((s): [Vec3, Vec3][] => [
  [[s * 84, 740, 64], [s * 84, 440, 118]],
  [[s * 84, 740, -52], [s * 84, 440, -84]],
]);
