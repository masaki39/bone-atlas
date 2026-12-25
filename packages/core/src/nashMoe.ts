import type { CutPlane } from "./deform";
import type { FractureSpec, FragmentSpec } from "./scene";

/**
 * 側弯の椎体の回旋をみる Nash–Moe 法。正面から見て、椎体の幅を 6 等分し、凸側 (ここでは患者の左) の椎弓根がどの区画まで
 * 中央へ寄ったかで 0〜4 に分ける。L1 を長軸のまわりに回して見せる。回す角度は、椎弓根が各区画に入るように決めた例 (推定)
 */
export type NashMoeGrade = 0 | 1 | 2 | 3 | 4;
export const NASH_MOE_ANGLE: Record<NashMoeGrade, number> = { 0: 0, 1: 6, 2: 13, 3: 29, 4: 50 };
/** L1 の椎弓根の中心 (左右、椎体の中心からの奥行き) と、椎体の幅の半分 (mm)。モデルから測った値 */
export const NASH_MOE_PEDICLE = { side: 12.3, depth: 20, half: 20 };
export const CONVEX_TINT = "#e9b949";
export const CONCAVE_TINT = "#6fb1d6";

/** 正面から見た凸側の椎弓根の中心の、椎体の中央からの距離 (mm)。負なら中央を越えた */
export const convexPedicle = (grade: NashMoeGrade): number => {
  const t = (NASH_MOE_ANGLE[grade] * Math.PI) / 180;
  return NASH_MOE_PEDICLE.side * Math.cos(t) - NASH_MOE_PEDICLE.depth * Math.sin(t);
};

export function nashMoeVertebra(grade: NashMoeGrade): FractureSpec {
  const rotate: [number, number, number] = [0, NASH_MOE_ANGLE[grade], 0];
  const box = (s: 1 | -1): CutPlane[] => [
    { n: [0, 0, -1], k: 17 }, { n: [0, 0, 1], k: -24.5 },
    // 椎弓根の断面に近い、縦に長い十角形
    ...Array.from({ length: 10 }, (_, i): CutPlane => {
      const t = (i * Math.PI) / 5;
      const [l, u] = [Math.cos(t), Math.sin(t)];
      return { n: [-s * l, -u, 0], k: -(12.3 * l + 2.2 * u) - Math.hypot(3.6 * l, 6.6 * u) };
    }),
  ];
  const move = { pivot: [0, 0, 0] as [number, number, number], rotate };
  const pedicle = (s: 1 | -1, tint: string): FragmentSpec => ({ planes: box(s), tint, ...move });
  return { bone: "L1", fragments: [pedicle(1, CONVEX_TINT), pedicle(-1, CONCAVE_TINT), { planes: [], ...move }] };
}
