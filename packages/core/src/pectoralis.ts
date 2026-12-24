import type { Vec3 } from "./types";

/**
 * 大胸筋の 2 つの頭の線維の通り道 (上腕骨頭の中心から [外側, 上, 前] mm。体の軸に沿う)。
 * 付着部は上腕骨の結節間溝のすぐ外側で、胸骨頭が近位、鎖骨頭が遠位。胸骨と肋骨のモデルがないので、胸の側の位置と形は推定。
 * 上の端と下の端の線を書き、その間を補う
 */
const HEADS: Record<PectoralisHead, [Vec3[], Vec3[]]> = {
  clavicular: [
    [[-92, 8, 52], [-48, -20, 52], [-6, -53, 39], [22.5, -66, 14]],
    [[-140, -3, 67], [-86, -38, 82], [-27, -70, 51], [29, -89, 13]],
  ],
  sternal: [
    [[-150, -14, 62], [-95, -32, 72], [-36, -42, 27], [20, -45, 13.5]],
    [[-152, -140, 92], [-100, -118, 92], [-36, -84, 34], [24, -66, 13]],
  ],
};
export type PectoralisHead = "clavicular" | "sternal";
/** 筋が腱に変わる所 (胸の側から、長さの割合) */
export const PECTORALIS_TENDON = 0.8;
/** 腱が切れて縮む割合 (長さに対して。約 45 mm。推定) */
export const PECTORALIS_RETRACTION = 0.26;

/** 線維の上の、胸の側から s (0〜1)、上の端から t (0〜1) の点 (4 点を通る Catmull–Rom 曲線) */
export function pectoralisPoint(head: PectoralisHead, s: number, t: number): Vec3 {
  const line = HEADS[head][0].map((p, i) => p.map((x, k) => x + (HEADS[head][1][i][k] - x) * t) as Vec3);
  const u = Math.min(s * 3, 3 - 1e-9);
  const i = Math.floor(u);
  const f = u - i;
  const ext = (a: Vec3, b: Vec3) => a.map((x, k) => 2 * x - b[k]) as Vec3;
  const p = [i ? line[i - 1] : ext(line[0], line[1]), line[i], line[i + 1], i < 2 ? line[i + 2] : ext(line[3], line[2])];
  return [0, 1, 2].map((k) => 0.5 * (2 * p[1][k] + (p[2][k] - p[0][k]) * f + (2 * p[0][k] - 5 * p[1][k] + 4 * p[2][k] - p[3][k]) * f * f + (3 * p[1][k] - p[0][k] - 3 * p[2][k] + p[3][k]) * f ** 3)) as Vec3;
}
