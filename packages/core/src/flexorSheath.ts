import type { Local } from "./anatomy";

/** 示指の屈筋腱の腱鞘。infected: 膿がたまってふくらむ、opened: 手前と先に窓を開け、管を入れる、irrigated: 洗い終わり、管だけが残る */
export type FlexorSheathState = "infected" | "opened" | "irrigated";

/** 腱鞘の広がり。深指屈筋腱の通り道 (fdp1〜14) の何番目から何番目までか。A1 滑車の約 8 mm 手前から DIP 関節まで (推定) */
export const SHEATH_SPAN: [number, number] = [2.75, 11.4];
/** 膿がたまった腱鞘の半径 (mm): 手前、先 (推定) */
export const SHEATH_RADIUS: [number, number] = [6.6, 4.9];

const lerp = (a: Local, b: Local, t: number): Local => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/** 通り道の from 番目から to 番目 (小数でよい) までを、n 個の点に分ける */
export function alongPath(path: Local[], from: number, to: number, n: number): Local[] {
  return Array.from({ length: n }, (_, i) => {
    const x = Math.min(path.length - 1, Math.max(0, from + ((to - from) * i) / (n - 1)));
    const k = Math.min(path.length - 2, Math.floor(x));
    return lerp(path[k], path[k + 1], x - k);
  });
}

/** 腱鞘の袋: 中心の点と半径。両端は丸く閉じる */
export function sheathSac(path: Local[], grow = 1): { points: Local[]; radii: number[] } {
  const n = 36;
  const points = alongPath(path, ...SHEATH_SPAN, n);
  const radii = points.map((_, i) => {
    const t = i / (n - 1);
    const cap = Math.min(1, Math.min(t, 1 - t) / 0.09);
    return Math.max(0.05, (SHEATH_RADIUS[0] + (SHEATH_RADIUS[1] - SHEATH_RADIUS[0]) * t) * Math.sqrt(1 - (1 - cap) ** 2) * grow);
  });
  return { points, radii };
}
