import { inside, type Point2 } from "./crossSection";

/**
 * 骨巨細胞腫の Campanacci 分類。左の大腿骨遠位を前額断 (z = CAMPANACCI_Z) で切り、皮質と見立てた帯と腫瘍を描く。
 * 元のモデルには皮質と海綿骨の区別がないので、帯の厚さと腫瘍の大きさ・形は推定
 */
export type CampanacciGrade = "normal" | "I" | "II" | "III";
export const CAMPANACCI_Z = 4;
/** 骨の輪郭 (atlas の x, y)。外側の骨幹から下へまわり、内側の骨幹まで。モデルの断面から引いた */
const OUTLINE: Point2[] = [
  [97, -280], [96.9, -288], [96.2, -309.9], [95.4, -328.1], [97.3, -343.7], [98.2, -358], [99.6, -366.5], [100.6, -373.5], [101.4, -381.4], [103.9, -389.6], [106, -395.3], [108.5, -401.8], [110, -408], [111.3, -413.2], [111.4, -418.3], [110, -423.5],
  [107.4, -428.5], [105.2, -432.5], [104, -435.8], [102.4, -437.2], [98, -438], [94, -437.6], [89.7, -436.5], [85.5, -435.2], [79.4, -432.9], [74.1, -431.6], [70.3, -433.7], [64.2, -437.4], [61, -440], [55.6, -441.9],
  [50, -442.2], [45, -441.7], [41.5, -439.8], [39.4, -436.4], [37.6, -431.8], [35.4, -427.3], [34.1, -420.7], [33.6, -414], [33.9, -408.4], [35.2, -404.3], [38.2, -399.6], [41.4, -396.5], [46.6, -390.1], [53.3, -379.2],
  [59.5, -369.3], [64.6, -361.8], [70, -355.8], [75.3, -340.8], [78.1, -332.8], [80.9, -317.5], [82.4, -309.9], [86.1, -288], [87.5, -280],
];
export { OUTLINE as FEMUR_OUTLINE };
const CENTER: Point2 = [94, -413];
const CORTEX = 2.4;
interface Row { outer: Point2; inner: Point2; weight: number; }

/** 輪郭に沿って細かく並べた皮質の外と内の縁。bulge: 外側の膨らみ、thin: 膨らんだ所に残る厚さの割合 */
function cortexRows(bulge: number, thin: number): Row[] {
  const line: Point2[] = OUTLINE.slice(1).flatMap((b, i): Point2[] => {
    const a = OUTLINE[i];
    const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.2));
    return Array.from({ length: n }, (_, k): Point2 => [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
  });
  return line.map((p, i) => {
    const [a, b] = [line[Math.max(0, i - 3)], line[Math.min(line.length - 1, i + 3)]];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    // 外側から下、内側へ (時計まわりに) 進むので、進む向きの左が外
    const n: Point2 = [-(b[1] - a[1]) / len, (b[0] - a[0]) / len];
    const t = p[0] > 95 ? Math.max(0, 1 - Math.abs((p[1] + 412) / 22)) : 0;
    const weight = t * t * (3 - 2 * t);
    const out = bulge * weight;
    const thick = CORTEX * (1 - (1 - thin) * Math.min(1, weight * 2));
    return { outer: [p[0] + n[0] * out, p[1] + n[1] * out], inner: [p[0] + n[0] * (out - thick), p[1] + n[1] * (out - thick)], weight };
  });
}
const strip = (rows: Row[]): Point2[] => [...rows.map((r) => r.outer), ...rows.map((r) => r.inner).reverse()];

export interface CampanacciSection { cortex: Point2[][]; tumor: Point2[]; rim: Point2[][]; }
export function campanacciSection(grade: CampanacciGrade): CampanacciSection {
  if (grade === "normal") return { cortex: [strip(cortexRows(0, 1))], tumor: [], rim: [] };
  const rows = grade === "I" ? cortexRows(0, 1) : grade === "II" ? cortexRows(6, 0.4) : cortexRows(15, 1);
  const wall = rows.map((r) => r.inner);
  const N = 180;
  const polar = (r: (q: number) => number): Point2[] => Array.from({ length: N }, (_, i) => { const q = (i / N) * 2 * Math.PI; const k = r(q); return [CENTER[0] + k * Math.cos(q), CENTER[1] + k * Math.sin(q)]; });
  const oval = (q: number, a: number, b: number) => 1 / Math.hypot(Math.cos(q) / a, Math.sin(q) / b);
  if (grade === "I") {
    const at = (grow: number) => polar((q) => oval(q, 11.5 + grow, 15 + grow) * (1 + 0.03 * Math.sin(3 * q)));
    const [inner, outer] = [at(0), at(1.7)];
    const half = (from: number): Point2[] => { const k = Array.from({ length: N / 2 + 1 }, (_, i) => (from + i) % N); return [...k.map((i) => outer[i]), ...k.reverse().map((i) => inner[i])]; };
    return { cortex: [strip(rows)], tumor: inner, rim: [half(0), half(N / 2)] };
  }
  /** 骨の中では皮質の内の縁まで、外へ出た所では rough のゆらぎまで */
  const limit = (q: number, r: number): number => {
    let k = 2;
    while (k < r && inside([CENTER[0] + k * Math.cos(q), CENTER[1] + k * Math.sin(q)], wall)) k += 0.1;
    return Math.min(k, r);
  };
  if (grade === "II") return { cortex: [strip(rows)], tumor: polar((q) => limit(q, oval(q, 24, 21) * (1 + 0.025 * Math.sin(4 * q + 1)))), rim: [] };
  // III: 境目がぼやけるので、縁を細かく入り組ませる。外側の皮質は壊れて、かたまりが骨の外へ出る
  const rough = (q: number) => 1 + 0.045 * Math.sin(5 * q + 0.7) + 0.035 * Math.sin(13 * q) + 0.025 * Math.sin(23 * q + 2);
  const lost = 0.16;
  const kept = cortexRows(0, 1);
  const first = rows.findIndex((r) => r.weight > lost);
  const last = rows.length - 1 - [...rows].reverse().findIndex((r) => r.weight > lost);
  return { cortex: [strip(kept.slice(0, first)), strip(kept.slice(last + 1))], tumor: polar((q) => limit(q, oval(q, 34, 23) * rough(q))), rim: [] };
}
/** 骨のもとの輪郭の外へ出た点の数 (テスト用) */
export const outsideBone = (p: Point2[]): number => p.filter((q) => !inside(q, OUTLINE)).length;
/** ふつうの厚さの皮質の帯 (lodwick.ts と共有) */
export const cortexBand = (): Point2[] => strip(cortexRows(0, 1));
/** 骨の輪郭までの距離 (mm)。外では負 */
export function femurOutlineDistance(p: Point2): number {
  const d = Math.min(...OUTLINE.slice(1).map((b, i) => {
    const a = OUTLINE[i];
    const [u, v] = [b[0] - a[0], b[1] - a[1]];
    const t = Math.min(1, Math.max(0, ((p[0] - a[0]) * u + (p[1] - a[1]) * v) / (u * u + v * v)));
    return Math.hypot(p[0] - a[0] - u * t, p[1] - a[1] - v * t);
  }));
  return inside(p, OUTLINE) ? d : -d;
}
