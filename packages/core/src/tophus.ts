import type { Local } from "./anatomy";
import type { FractureSpec } from "./scene";
import type { Side } from "./types";

/**
 * 母趾の付け根 (MTP 関節) の内側の痛風結節と、骨の削れ。座標は "mtp1" の座標系 (l: 外側, u: 背側, a: 遠位。mm)。
 * 結節の大きさ・形と削れの深さはすべて推定
 */
export type TophusState = "full" | "residual";
type Lobe = [l: number, u: number, a: number, r: number];
/** 結節のまとまり。中心から見て、いちばん外にある球の面をつなぐ */
const LOBES: Record<TophusState, { center: Local; lobes: Lobe[] }[]> = {
  full: [{ center: [-11.5, 1.5, 2], lobes: [[-12, 2, -3, 8.5], [-13.5, 5, 5, 7.5], [-12, -3.5, 4, 6.5], [-10.5, 6, -5, 5.5], [-15.5, 0, 1, 6.5], [-10, 2.5, 12, 5.5], [-12, -4, -4, 5]] }],
  residual: [
    { center: [-7.5, 1, -3], lobes: [[-7.5, 1, -3, 4.2], [-8, 3.5, -4.5, 2.6], [-8, -1.5, -1, 2.8]] },
    { center: [-8.4, 1.5, 14], lobes: [[-8.4, 1.5, 14, 2.4], [-8.6, 3, 13, 1.7]] },
  ],
};
export const tophusLobes = (state: TophusState) => LOBES[state];

/** 中心から単位ベクトル d の向きに見た、まとまりの面までの距離 (球のつなぎ目はなめらかにする) */
export function tophusRadius(center: Local, lobes: Lobe[], d: Local): number {
  let sum = 0;
  for (const [l, u, a, r] of lobes) {
    const c = [l - center[0], u - center[1], a - center[2]];
    const along = c[0] * d[0] + c[1] * d[1] + c[2] * d[2];
    const inside = r * r - (c[0] ** 2 + c[1] ** 2 + c[2] ** 2 - along * along);
    if (inside > 0) sum += Math.max(0, along + Math.sqrt(inside)) ** 10;
  }
  return sum ** 0.1;
}

/** 結節に接した骨頭と基節骨の内側の削れ。amount 0–1 */
export function goutErosion(side: Side, amount: number): FractureSpec[] {
  const frame = `mtp1_${side}`;
  const dent = (center: Local, radius: number, rise: number): FractureSpec["bump"] => ({ center, dir: [1, 0, 0], half: 0, radius, rise, swell: true, fine: true, amount });
  return [
    { bone: `metatarsal1_${side}`, frame, osteotomy: true, bump: dent([-9.5, 1, -3], 9, 6), fragments: [{ planes: [] }] },
    { bone: `toe1_${side}`, frame, osteotomy: true, bump: dent([-9, 1.5, 14], 6, 3), fragments: [{ planes: [] }] },
  ];
}
