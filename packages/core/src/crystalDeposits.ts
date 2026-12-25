import type { Vec3 } from "./types";

/**
 * ピロリン酸カルシウム結晶の沈着 (偽痛風)。
 * 環椎横靱帯の通り道 (環椎の左右の結節の間、歯突起のうしろ) と、歯突起をかこむ石灰化の粒 (atlas 座標 mm)、半月板の中の粒。
 * 起こりやすい場所は報告のとおり、粒の数・大きさ・並びは推定
 */
export interface Deposit { at: Vec3; radius: number }

export const TRANSVERSE_LIGAMENT: Vec3[] = [[-11.5, 658, -5.5], [-6.5, 658.8, -9], [-1, 659.2, -10.6], [4.5, 658.8, -9], [9.8, 658, -5.5]];
/** 環椎横靱帯が切れたときに、両端が外へ離れる量 (mm)。外側塊のずれ (Gehweiler 分類の 3b 型) に合わせた推定 */
export const TORN_LIGAMENT_GAP = 4.5;

/** 0〜1 の決まった並びの数 (見た目を毎回同じにする) */
const noise = (i: number, k: number) => {
  const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/** 歯突起のうしろ半分を、冠のように 4 段でかこむ。上の段ほど先端に寄る */
export const CROWN: Deposit[] = [
  { y: 660.2, rx: 5, back: 6.6, n: 19 },
  { y: 662.4, rx: 4.6, back: 6.3, n: 18 },
  { y: 664.6, rx: 3.8, back: 5, n: 15 },
  { y: 666.6, rx: 2.6, back: 3.2, n: 10 },
].flatMap(({ y, rx, back, n }, row) =>
  Array.from({ length: n }, (_, i): Deposit => {
    const a = (-0.08 + (1.16 * i) / (n - 1)) * Math.PI;
    const k = row * 25 + i;
    return { at: [-1 + rx * Math.cos(a), y + 1.5 * (noise(k, 1) - 0.5), -2.4 - back * Math.sin(a)], radius: 0.75 + 0.6 * noise(k, 2) };
  }),
);

/** 半月板の粒。t: 外縁に沿った位置の割合、f: 外縁 0〜内縁 1、size: 大きさ (mm) */
export const MENISCAL_SPECKS = Array.from({ length: 46 }, (_, i) => ({ t: (i + 0.5 + 0.6 * (noise(i, 3) - 0.5)) / 46, f: 0.14 + 0.62 * noise(i, 4), size: 0.55 + 0.75 * noise(i, 5) }));
