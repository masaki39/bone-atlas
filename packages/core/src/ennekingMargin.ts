import { cortexBand, femurOutlineDistance, FEMUR_OUTLINE } from "./campanacci";
import type { Point2 } from "./crossSection";

/**
 * 腫瘍の切除縁の Enneking 分類。Campanacci 分類と同じ、左の大腿骨遠位の前額断に、皮質を破った腫瘍・反応層・筋と、切る線を描く。
 * 腫瘍・反応層・筋の形と、線までの距離は推定
 */
export type EnnekingMargin = "none" | "intralesional" | "marginal" | "wide" | "radical";
export interface EnnekingSection { muscle: Point2[][]; cortex: Point2[][]; reactive: Point2[]; tumor: Point2[]; cut: Point2[][]; }

const CENTER: Point2 = [68, -379];
/** 腫瘍の縁から grow (mm) だけ離れた輪 */
const ring = (grow: number, n = 160): Point2[] => Array.from({ length: n }, (_, i) => {
  const q = (i / n) * 2 * Math.PI;
  const r = 1 / Math.hypot(Math.cos(q) / 24, Math.sin(q) / 18) * (1 + 0.035 * Math.sin(3 * q + 0.5) + 0.025 * Math.sin(5 * q)) + grow;
  return [CENTER[0] + r * Math.cos(q), CENTER[1] + r * Math.sin(q)];
});
/** 折れ線の角をならす (両端はそのまま) */
const smooth = (p: Point2[]): Point2[] => {
  let q = p;
  for (let k = 0; k < 3; k++) q = [q[0], ...q.slice(1).flatMap((b, i): Point2[] => { const a = q[i]; return [[a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]]; }), q[q.length - 1]];
  return q;
};
/** 角を丸めた四角。左右は骨と筋の外の縁に合わせる */
const box = (x0: number, x1: number, y0: number, y1: number, r: number): Point2[] =>
  ([[x1 - r, y1 - r, 0], [x0 + r, y1 - r, 1], [x0 + r, y0 + r, 2], [x1 - r, y0 + r, 3]] as const).flatMap(([x, y, k]) =>
    Array.from({ length: 13 }, (_, i): Point2 => { const q = ((k + i / 12) * Math.PI) / 2; return [x + r * Math.cos(q), y + r * Math.sin(q)]; }));

/** 閉じた線を破線にする。1 本ずつ細い四角 */
function dashes(line: Point2[], dash = 5, space = 2.6, width = 1.5): Point2[][] {
  const pts = [...line, line[0]];
  const at = [0];
  for (let i = 1; i < pts.length; i++) at.push(at[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = at[at.length - 1];
  const n = Math.max(3, Math.round(total / (dash + space)));
  const unit = total / n;
  const point = (s: number): Point2 => {
    const i = Math.min(pts.length - 1, Math.max(1, at.findIndex((v) => v >= s)));
    const t = (s - at[i - 1]) / (at[i] - at[i - 1] || 1);
    return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t];
  };
  return Array.from({ length: n }, (_, k) => {
    const c = Array.from({ length: 5 }, (_, i) => point(k * unit + (i / 4) * unit * (dash / (dash + space))));
    const side = (w: number) => c.map((p, i): Point2 => {
      const [a, b] = [c[Math.max(0, i - 1)], c[Math.min(4, i + 1)]];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [p[0] - ((b[1] - a[1]) / l) * w, p[1] + ((b[0] - a[0]) / l) * w];
    });
    return [...side(width / 2), ...side(-width / 2).reverse()];
  });
}

const CUTS: Record<Exclude<EnnekingMargin, "none">, () => Point2[]> = {
  intralesional: () => ring(-7),
  marginal: () => ring(2.5),
  // 骨は腫瘍の上端から離れた高さで切り、関節ごと 1 かたまりで取る。横は筋の中を通る
  wide: () => box(29.5, 115.5, -447, -338, 9),
  // 骨 (と筋の区画) を丸ごと取る。上は図の外まで続く
  radical: () => box(15, 130, -457, -270, 12),
};

export function ennekingSection(margin: EnnekingMargin): EnnekingSection {
  const lateral = FEMUR_OUTLINE.filter(([x, y]) => x > 91 && y > -402);
  const medial = FEMUR_OUTLINE.filter(([x, y]) => x < 91 && y > -409);
  return {
    muscle: [
      [...lateral, ...smooth([[107, -400], [113, -397], [120, -385], [123, -368], [123, -345], [121, -320], [117, -280]])],
      [...medial, ...smooth([[42, -280], [32, -315], [25, -342], [22, -368], [24, -388], [28, -400], [34, -408]])],
    ],
    cortex: [cortexBand()],
    reactive: ring(5),
    tumor: ring(0),
    cut: margin === "none" ? [] : dashes(CUTS[margin]()),
  };
}
/** 切る線から腫瘍の縁までの距離 (mm)。腫瘍の中を通るときは負 (テスト用) */
export function marginToTumor(margin: Exclude<EnnekingMargin, "none">): number {
  const tumor = ring(0);
  const inner = (p: Point2) => Math.hypot(p[0] - CENTER[0], p[1] - CENTER[1]);
  return Math.min(...CUTS[margin]().map((p) => {
    const near = tumor.reduce((a, b) => (Math.hypot(a[0] - p[0], a[1] - p[1]) < Math.hypot(b[0] - p[0], b[1] - p[1]) ? a : b));
    return Math.hypot(near[0] - p[0], near[1] - p[1]) * (inner(p) < inner(near) ? -1 : 1);
  }));
}
/** 腫瘍が骨の外へ出ているか (テスト用) */
export const breaksOut = (): boolean => ring(0).some((p) => femurOutlineDistance(p) < -5);
