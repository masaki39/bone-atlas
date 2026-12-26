import type { FractureSpec } from "./scene";
import type { PointLookup, Side, Vec3 } from "./types";
import { acetabularDysplasia, dislocatedHip } from "./fracture";

/**
 * 発育性股関節形成不全の脱臼の程度 (IHDI 分類と Tönnis 分類)。骨盤の正面像の線に対する、骨幹端の上の縁の中央 (H 点) と骨端核の位置で分ける。
 * 大人の骨のモデルに、小児の成長軟骨の位置を当てはめる (推定)
 */
export type DdhGrade = 1 | 2 | 3 | 4;
/** 大腿骨の外・上・後ろへのずれ (mm。大腿骨の座標系)。型の範囲に入る例として決めた値 (推定) */
export const DDH_SHIFTS: Record<"ihdi" | "tonnis", Record<DdhGrade, { lateral: number; up: number; posterior: number }>> = {
  ihdi: { 1: { lateral: 0, up: 0, posterior: 0 }, 2: { lateral: 14, up: 0, posterior: 4 }, 3: { lateral: 27, up: 6, posterior: 8 }, 4: { lateral: 27, up: 36, posterior: 14 } },
  tonnis: { 1: { lateral: 0, up: 0, posterior: 0 }, 2: { lateral: 20, up: 4, posterior: 6 }, 3: { lateral: 27, up: 34, posterior: 12 }, 4: { lateral: 27, up: 54, posterior: 14 } },
};
/** 外れた側の寛骨臼が浅くなる角度 (度。推定) */
const DYSPLASIA = 20;
/** Y 軟骨の上の縁を通る線 (Hilgenreiner 線) の、反対側の骨頭の中心からの高さ (mm。推定) */
const TRIRADIATE = 12;
/** 骨幹端の上の縁の中央の、骨頭の中心からの位置 (外・上。推定) */
const METAPHYSIS = [4.6, -3.9] as const;

export const ddhHip = (side: Side, kind: "ihdi" | "tonnis", grade: DdhGrade): FractureSpec[] => [acetabularDysplasia(side, { dysplasia: DYSPLASIA }), dislocatedHip(side, DDH_SHIFTS[kind][grade])];

/** 作図の線。h: Hilgenreiner 線の高さ、p: Perkins 線 (寛骨臼の外側の縁) の正中からの距離、rim: 寛骨臼の外側の縁の高さ */
export function ddhLines(g: PointLookup, side: Side): { h: number; p: number; rim: number } {
  const edge = g(`acetabular_edge_${side}`);
  return { h: g(`femoral_head_center_${side === "L" ? "R" : "L"}`)[1] + TRIRADIATE, p: Math.abs(edge[0]), rim: edge[1] };
}
export const hPoint = (g: PointLookup, side: Side): Vec3 => {
  const c = g(`femoral_head_center_${side}`);
  return [c[0] + (side === "L" ? 1 : -1) * METAPHYSIS[0], c[1] + METAPHYSIS[1], c[2]];
};

/** IHDI 分類。I: P 線の上か内側、II: P 線より外で D 線 (45°) の上か内側、III: D 線より外で H 線の上か下、IV: H 線より上 */
export function ihdiGrade(g: PointLookup, side: Side): DdhGrade {
  const { h, p } = ddhLines(g, side);
  const [x, y] = hPoint(g, side);
  const out = Math.abs(x) - p;
  return y > h ? 4 : out <= 0 ? 1 : out <= h - y ? 2 : 3;
}
/** Tönnis 分類。骨端核 (骨頭の中心とする) が、P 線の内側、外側で寛骨臼の縁より下、縁の高さ (上下 5 mm まで。推定)、縁より上 */
export function tonnisDdhGrade(g: PointLookup, side: Side): DdhGrade {
  const { p, rim } = ddhLines(g, side);
  const [x, y] = g(`femoral_head_center_${side}`);
  return y > rim + 5 ? 4 : y >= rim - 5 ? 3 : Math.abs(x) <= p ? 1 : 2;
}
