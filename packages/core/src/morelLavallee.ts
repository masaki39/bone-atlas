import type { Point2 } from "./crossSection";

/**
 * モレル・ラバレー病変 (皮下が筋膜からはがれる閉鎖性の剥脱損傷) と、その手術。
 * 左の股関節の外側を前額断 (z = MOREL_Z) で切り、筋・腸脛靱帯 (大腿筋膜)・皮下脂肪・皮膚・血管を多角形で描く。
 * 骨のモデルの外側に置いた模式図で、各層の厚さ、はがれる範囲、液の厚さは推定
 */
export type MorelStage = "normal" | "sheared" | "fluid" | "drained" | "healed";
export const MOREL_Z = 0;
/** 骨の外側の縁 [y, x]。上から下へ。モデルの断面から引いた */
const BONE: Point2[] = [[132, 136], [110, 125], [90, 114.4], [70, 108.8], [50, 105.3], [36, 106.5], [26, 108.4], [18, 108], [8, 109], [1, 113], [-5, 132], [-10, 144.6], [-20, 148.5], [-30, 148.4], [-40, 144.8], [-50, 139], [-60, 135.3], [-80, 131.3], [-100, 127.7], [-120, 124.3], [-130, 121.9], [-140, 116.4], [-150, 110.4]];
/** 筋膜の外の面 [y, x] */
const FASCIA: Point2[] = [[132, 141], [110, 146], [80, 151], [50, 154], [20, 155.5], [-10, 156], [-30, 155.5], [-50, 154.5], [-80, 153], [-110, 151], [-150, 147]];
const TOP = 130;
const BOTTOM = -148;
const FAT = 24;
const SKIN = 3;
/** 液のたまる範囲の中心の高さと、半分の長さ */
const POCKET = { y: -24, half: 74 };

const on = (line: Point2[], y: number): number => {
  const k = line.findIndex(([v]) => v <= y);
  const i = k < 0 ? line.length - 1 : Math.max(1, k);
  const [a, b] = [line[i - 1], line[i]];
  return a[1] + ((b[1] - a[1]) * (y - a[0])) / (b[0] - a[0]);
};
const range = (a: number, b: number, n = 70) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
const band = (outer: (y: number) => number, inner: (y: number) => number, a = TOP, b = BOTTOM, n = 110): Point2[] => [...range(a, b, n).map((y): Point2 => [outer(y), y]), ...range(b, a, n).map((y): Point2 => [inner(y), y])];
/** 筋膜の外の面のなだらかな曲線 */
const fascia = (y: number) => (on(FASCIA, y + 8) + on(FASCIA, y) + on(FASCIA, y - 8)) / 3;
const pocket = (y: number, k: number) => k * Math.max(0, 1 - ((y - POCKET.y) / POCKET.half) ** 2) ** 0.75;
const disc = (x: number, y: number, r: number, wobble = 0): Point2[] => Array.from({ length: 20 }, (_, i) => {
  const q = (i / 20) * 2 * Math.PI;
  const k = r * (1 + 0.16 * Math.sin(2 * q + wobble) + 0.1 * Math.sin(3 * q + 2 * wobble));
  return [x + k * Math.cos(q), y + k * Math.sin(q)];
});
/** 曲がった細い線を帯にする */
function stroke(line: Point2[], w: number): Point2[] {
  const side = (d: 1 | -1) => line.map((p, i): Point2 => {
    const [a, b] = [line[Math.max(0, i - 1)], line[Math.min(line.length - 1, i + 1)]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [p[0] - ((b[1] - a[1]) / l) * w * d, p[1] + ((b[0] - a[0]) / l) * w * d];
  });
  return [...side(1), ...side(-1).reverse()];
}
/** 筋から筋膜を貫いて皮膚へ向かう血管 (穿通枝) の高さ */
const VESSELS = [70, 28, -6, -40, -74, -112];
/** 切開する高さ (上と下) */
export const MOREL_PORTS = [48, -92] as const;

export interface MorelSection { muscle: Point2[][]; fascia: Point2[][]; fat: Point2[][]; skin: Point2[][]; vessels: Point2[][]; fluid: Point2[][]; lobules: Point2[][]; capsule: Point2[][]; drain: Point2[][]; }

export function morelSection(stage: MorelStage): MorelSection {
  const depth = { normal: 0, sheared: 2.4, fluid: 17, drained: 4.5, healed: 0 }[stage];
  // はがれた皮下は、下へずれる
  const slip = stage === "sheared" ? -9 : 0;
  const lift = (y: number) => pocket(y, depth);
  const under = (y: number) => fascia(y) + lift(y);
  // ふくらんだ所では、脂肪が押されてすこし薄くなる
  const fatAt = (y: number) => FAT - 0.25 * lift(y);
  const gaps = stage === "drained" ? MOREL_PORTS.map((y): [number, number] => [y + 6, y - 6]) : [];
  const spans: [number, number][] = [];
  let from = TOP;
  for (const [a, b] of gaps) { spans.push([from, a]); from = b; }
  spans.push([from, BOTTOM]);
  const inPocket = (y: number) => Math.abs(y - POCKET.y) < POCKET.half - 4;
  const torn = stage !== "normal";
  const vessels = VESSELS.flatMap((y, i): Point2[][] => {
    const wave = (k: number, dy = 0): Point2 => [0, y + dy + 1.8 * Math.sin(k * 5 + i)];
    const deep = range(-9, 0, 6).map((d, j): Point2 => [fascia(y) + d, wave(j / 6)[1]]);
    const outer = (dy: number) => range(0, FAT * 0.75, 10).map((d, j): Point2 => [under(y + dy) + d, wave(1 + j / 10, dy)[1]]);
    if (stage === "healed" && inPocket(y)) return [stroke(deep, 0.8)];
    if (!torn || !inPocket(y)) return [stroke([...deep, ...outer(0)], 0.8)];
    return [stroke(deep, 0.8), stroke(outer(slip), 0.8)];
  });
  const out: MorelSection = {
    muscle: [band((y) => fascia(y) - 1.6, (y) => Math.min(on(BONE, y) + 0.4, fascia(y) - 2))],
    fascia: [band(fascia, (y) => fascia(y) - 1.8)],
    fat: spans.map(([a, b]) => band((y) => under(y) + fatAt(y), under, a, b)),
    skin: spans.map(([a, b]) => band((y) => under(y) + fatAt(y) + SKIN, (y) => under(y) + fatAt(y), a, b)),
    vessels, fluid: [], lobules: [], capsule: [], drain: [],
  };
  const [hi, lo] = [POCKET.y + POCKET.half, POCKET.y - POCKET.half];
  if (stage === "sheared" || stage === "fluid") out.fluid = [band(under, fascia, hi, lo)];
  if (stage === "fluid") {
    out.lobules = ([[6, 14, 2.6], [10, -4, 3.4], [6.5, -22, 2.4], [11, -38, 3], [6, -58, 2.8]] as const).map(([d, y, r], i) => disc(fascia(y) + d, y, r, i));
    out.capsule = [band(under, (y) => under(y) - Math.min(1.2, lift(y) * 0.4), hi, lo), band((y) => fascia(y) + Math.min(1.2, lift(y) * 0.4), fascia, hi, lo)];
  }
  if (stage === "drained") {
    const y = MOREL_PORTS[1];
    const line = [...range(34, y + 8, 30).map((v): Point2 => [fascia(v) + 2.2, v]), ...([[0.45, 3], [0.8, -2], [1.05, -8], [1.7, -15]] as Point2[]).map(([k, d]): Point2 => [fascia(y) + 2 + k * FAT, y + d])];
    out.drain = [stroke(line, 1.5)];
  }
  return out;
}
