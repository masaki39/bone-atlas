import type { Point2 } from "./crossSection";

/**
 * 肉離れの模式図。左のふくらはぎを矢状断 (x = CALF_X) で切り、腓腹筋の内側頭・ヒラメ筋・深い筋・アキレス腱・脂肪・皮膚と、
 * 切れた所の血腫を描く。点は [前後 (atlas の z), 高さ (atlas の y)]。
 * 筋は元のデータにないので、形と厚さ、切れる位置、血腫の大きさはすべて推定
 */
export type CalfStage = "normal" | "grade1" | "grade2" | "grade3" | "spread";
export const CALF_X = 72;

/** [高さ, 前後]。上から下へ */
const BACK: Point2[] = [[-402, -10], [-420, -24], [-440, -38], [-460, -49], [-490, -59], [-520, -65], [-550, -67.5], [-580, -66.5], [-605, -62.5], [-625, -57.5], [-640, -54]];
const FRONT: Point2[] = [[-402, -7], [-420, -13], [-440, -20], [-460, -27], [-490, -36], [-520, -42], [-550, -45.5], [-580, -48], [-605, -49.5], [-625, -50.8], [-640, -52]];
const DEEP: Point2[] = [[-486, -33], [-500, -28], [-530, -25], [-570, -23.5], [-610, -24], [-650, -27], [-690, -32], [-725, -38], [-750, -43], [-772, -48.5]];
const TIBIA: Point2[] = [[-486, -9], [-500, -4.5], [-540, -1], [-600, 1], [-640, -0.5], [-700, -5.5], [-740, -9.5], [-770, -15.5], [-800, -26], [-806, -28]];
const HEEL: Point2[] = [[-580, -50.2], [-625, -53], [-650, -52], [-690, -51], [-740, -50.5], [-790, -50.5], [-830, -49], [-862, -47.5]];
const TENDON: Point2[] = [[-580, -50.6], [-625, -54.5], [-650, -56.5], [-690, -56], [-740, -55.5], [-790, -57], [-830, -58], [-862, -55.5]];
/** 筋と腱の境目の下の端 */
const END = -640;
const PIVOT = -520;

const on = (line: Point2[], y: number): number => {
  const k = line.findIndex(([v]) => v <= y);
  if (k <= 0) return k ? line.at(-1)![1] : line[0][1];
  const [a, b] = [line[k - 1], line[k]];
  return a[1] + ((b[1] - a[1]) * (y - a[0])) / (b[0] - a[0]);
};
/** 角を丸めた値 */
const soft = (line: Point2[], y: number) => [-9, -4.5, 0, 4.5, 9].reduce((s, d) => s + on(line, y + d), 0) / 5;
const range = (a: number, b: number, n = 60) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
type Edge = (y: number) => number;
const band = (p: Edge, q: Edge, a: number, b: number): Point2[] => [...range(a, b).map((y): Point2 => [p(y), y]), ...range(b, a).map((y): Point2 => [q(y), y])];
const stroke = (a: Point2, b: Point2, w: number): Point2[] => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const n: Point2 = [(-(b[1] - a[1]) / l) * w, ((b[0] - a[0]) / l) * w];
  return [[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]];
};
const blob = ([x, y]: Point2, a: number, b: number, rough = 0.06): Point2[] => Array.from({ length: 48 }, (_, i) => {
  const q = (i / 48) * 2 * Math.PI;
  const k = 1 + rough * Math.sin(3 * q + 1) + rough * 0.7 * Math.sin(7 * q);
  return [x + a * k * Math.cos(q), y + b * k * Math.sin(q)];
});

export interface CalfSection { deep: Point2[][]; muscle: Point2[][]; fibers: Point2[][]; tendon: Point2[][]; edema: Point2[][]; hematoma: Point2[][]; fat: Point2[][]; skin: Point2[][]; }

export function calfSection(stage: CalfStage): CalfSection {
  // 完全に切れると、腓腹筋は上へ縮んで太くなる
  const end = stage === "grade3" ? -590 : END;
  // 先の細い所は腱膜に残り、縮んだ端は鈍くなる
  const k = (end - PIVOT) / ((stage === "grade3" ? -606 : END) - PIVOT);
  const was = (y: number) => (y > PIVOT ? y : PIVOT + (y - PIVOT) / k);
  const swell = (y: number) => (end === END ? 0 : 4 * Math.max(0, 1 - ((y + 560) / 45) ** 2));
  /** 腓腹筋とヒラメ筋の間に広がった血腫の厚さ */
  const film = (y: number) => (stage === "spread" ? 6.5 : stage === "grade3" ? 3 : 0) * Math.max(0, 1 - ((y + 592) / 62) ** 2) ** 0.7;
  const back: Edge = (y) => soft(BACK, was(y)) - swell(y) - film(y);
  const front: Edge = (y) => soft(FRONT, was(y)) - film(y);
  const heel: Edge = (y) => soft(HEEL, y);
  const tendon: Edge = (y) => soft(TENDON, y);
  /** ヒラメ筋の後ろの面。上は腓腹筋の前、下は腱の前 */
  const soleus: Edge = (y) => (y > -580 ? soft(FRONT, y) + 2 : y < -620 ? heel(y) + 0.3 : (soft(FRONT, y) + 2) * ((y + 620) / 40) + (heel(y) + 0.3) * ((-580 - y) / 40));
  const surface: Edge = (y) => {
    const a = y > end ? back(y) : Infinity;
    const b = y < -600 ? tendon(y) : Infinity;
    // 切れて縮んだ所は、皮膚がへこむ
    return Math.min(a, b, stage === "grade3" ? soft(BACK, y) + 3 : soft(BACK, y));
  };
  const skinLine: Edge = (y) => [-12, -6, 0, 6, 12].reduce((s, d) => s + surface(y + d), 0) / 5 - 0.6;
  const out: CalfSection = {
    deep: [band((y) => soft(DEEP, y) + 1.8, (y) => on(TIBIA, y) - 0.6, -490, -800).map(([z, y]): Point2 => [y < -752 ? Math.max(z, on(TIBIA, y) - 0.6 - 22 * Math.max(0, (y + 806) / 54)) : z, y])],
    muscle: [band(back, front, -402, end), band(soleus, (y) => Math.max(soleus(y), soft(DEEP, y)), -488, -770)],
    fibers: [], edema: [], hematoma: [],
    tendon: [band(tendon, heel, -584, -862), band((y) => front(y) - 0.2, (y) => front(y) + 1.1, -470, end + 2)],
    fat: [band((y) => skinLine(y) - 7, skinLine, -412, -850)],
    skin: [band((y) => skinLine(y) - 9.5, (y) => skinLine(y) - 7, -412, -850)],
  };
  // 羽状の線維: 後ろの上から、前の下の腱膜へ斜めに走る
  for (const y of range(-440, end + 16, 13)) {
    const low = Math.max(end + 5, y - 26);
    out.fibers.push(stroke([back(y) + 2, y], [front(low) - 1.2, low], 0.32));
  }
  for (const y of range(-506, -735, 13)) {
    const low = Math.max(-768, y - 24);
    out.fibers.push(stroke([Math.max(soleus(y), soft(DEEP, y)) - 1.5, y], [soleus(low) + 1, low], 0.32));
  }
  const at = -600;
  const mid = (soft(BACK, at) + soft(FRONT, at)) / 2;
  if (stage === "grade1") out.edema = [blob([mid, at + 6], 5.6, 20, 0.05)];
  if (stage === "grade2" || stage === "spread") {
    out.edema = [blob([mid - 1, at + 8], 7, 30, 0.04)];
    // 腱膜の側から、厚みの半分あまりが切れる。口は腱膜の側に開き、奥はぎざぎざ
    out.hematoma = [[[front(at + 20) + 1, at + 20], [mid + 2.2, at + 16], [mid + 0.4, at + 9], [mid - 1.2, at + 10.5], [mid - 3.4, at + 3], [mid - 1.6, at + 0.5], [mid - 2.6, at - 5], [mid + 0.6, at - 8], [mid + 1.4, at - 15], [front(at - 22) + 1, at - 22]]];
  }
  if (stage === "spread") out.hematoma.push(band((y) => front(y) + 1, (y) => soft(FRONT, y) + 1.6, -532, -650));
  if (stage === "grade3") {
    // 上は縮んだ筋の端 (ぎざぎざ)、下は腱膜の上。間は血腫で埋まる
    const top = range(0, 1, 12).map((q, i): Point2 => [back(end + 1) + 0.6 + (front(end + 1) - back(end + 1) - 0.6) * q, end + 2 + (i % 2 ? 5 : -1)]);
    const low = -638;
    out.hematoma = [[...top, ...range(end - 4, low, 16).map((y): Point2 => [soft(FRONT, y) + 1, y]), ...range(low, end - 4, 16).map((y): Point2 => [Math.min(skinLine(y) + 0.5, soft(FRONT, y) - 0.4), y])], band((y) => front(y) + 1, (y) => soft(FRONT, y) + 1.6, -534, end + 2)];
    out.edema = [blob([(back(end + 18) + front(end + 18)) / 2, end + 17], 7.5, 12, 0.04)];
  }
  return out;
}
