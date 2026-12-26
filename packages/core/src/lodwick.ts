import { cortexBand, femurOutlineDistance } from "./campanacci";
import type { Point2 } from "./crossSection";

/**
 * 骨の壊れ方の型 (Lodwick 分類)。Campanacci 分類と同じ、左の大腿骨遠位の前額断に描く。
 * IA〜IC は 1 つのかたまり (地図状)、II は中くらいの穴の集まり (虫食い状)、III は細かい穴の広がり (浸透状)。穴の位置・大きさ・数は推定
 */
export type LodwickType = "normal" | "IA" | "IB" | "IC" | "II" | "III";
export interface LodwickSection { cortex: Point2[][]; rim: Point2[][]; holes: Point2[][]; }

const CENTER: Point2 = [77, -396];
/** 位置から決まる 0〜1 の値。描くたびに同じ形になる */
const noise = (i: number, j: number, k: number) => { const v = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
/** ゆがんだ円。long: 縦の伸び */
const blob = ([x, y]: Point2, r: number, seed: number, wobble = 0.14, long = 1, n = 22): Point2[] => Array.from({ length: n }, (_, i) => {
  const q = (i / n) * 2 * Math.PI;
  const k = r * (1 + wobble * Math.sin(2 * q + seed) + wobble * 0.7 * Math.sin(3 * q + seed * 2.3));
  return [x + k * Math.cos(q), y + k * long * Math.sin(q)];
});
/** 範囲の中に、ずらした格子で穴を並べる。中心ほど大きく密にし、端へ向かってまばらにする */
function scatter(step: number, reach: Point2, size: [number, number], long: number, wall: number): Point2[][] {
  const out: Point2[][] = [];
  const [nx, ny] = reach.map((r) => Math.ceil(r / step));
  for (let i = -nx; i <= nx; i++) for (let j = -ny; j <= ny; j++) {
    const p: Point2 = [CENTER[0] + (i + 0.8 * (noise(i, j, 1) - 0.5)) * step, CENTER[1] + (j + 0.8 * (noise(i, j, 2) - 0.5)) * step];
    const d = Math.hypot((p[0] - CENTER[0]) / reach[0], (p[1] - CENTER[1]) / reach[1]);
    if (d > 1 || noise(i, j, 3) < d * d * 0.75) continue;
    const r = (size[0] + (size[1] - size[0]) * noise(i, j, 4)) * (1 - 0.35 * d);
    if (femurOutlineDistance(p) < r * long + wall) continue;
    out.push(blob(p, r, 6 * noise(i, j, 5), 0.14, long, r > 1.2 ? 22 : 10));
  }
  return out;
}

export function lodwickSection(type: LodwickType): LodwickSection {
  const cortex = [cortexBand()];
  if (type === "normal") return { cortex, rim: [], holes: [] };
  if (type === "II") return { cortex, rim: [], holes: scatter(6.2, [27, 33], [1.5, 3.1], 1.15, 0.2) };
  if (type === "III") return { cortex, rim: [], holes: scatter(3, [32, 52], [0.45, 1], 1.5, 0.1) };
  const shape = (grow: number, rough = 0): Point2[] => Array.from({ length: 240 }, (_, i) => {
    const q = (i / 240) * 2 * Math.PI;
    const k = 1 / Math.hypot(Math.cos(q) / (15 + grow), Math.sin(q) / (19 + grow)) * (1 + 0.03 * Math.sin(3 * q + 0.6));
    const jag = 1 + rough * (0.5 * Math.sin(9 * q) + 0.4 * Math.sin(17 * q + 1) + 0.3 * Math.sin(31 * q + 2));
    return [CENTER[0] + k * jag * Math.cos(q), CENTER[1] + k * jag * Math.sin(q)];
  });
  if (type === "IC") {
    // 境目がにじむ: 縁を入り組ませ、まわりに小さな穴を散らす
    const fringe = scatter(2.7, [21, 26], [0.5, 1], 1, 2.6).filter((h) => { const [x, y] = [h[0][0] - CENTER[0], h[0][1] - CENTER[1]]; return Math.hypot(x / 15, y / 19) > 1.06; });
    return { cortex, rim: [], holes: [shape(-0.6, 0.1), ...fringe] };
  }
  const inner = shape(0);
  if (type === "IB") return { cortex, rim: [], holes: [inner] };
  const outer = shape(2);
  const half = (from: number): Point2[] => { const k = Array.from({ length: 121 }, (_, i) => (from + i) % 240); return [...k.map((i) => outer[i]), ...k.reverse().map((i) => inner[i])]; };
  return { cortex, rim: [half(0), half(120)], holes: [inner] };
}
