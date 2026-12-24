import type { Local } from "./anatomy";
import { type Carrier, DIP, type Finger, MP, PIP, type Posture } from "./radialPalsy";

/**
 * フォルクマン拘縮で硬く縮む前腕の深い筋 (深指屈筋と長母指屈筋) と、その腱。点は肘の座標系 (l: 外側, u: 近位, a: 前。mm)。
 * 筋の通り道・太さ・指の角度・ずらす量はどれも推定
 */
/** 指を伸ばした形・手首を曲げれば指が伸びる形・手首を起こすと指が曲がる形 */
export const STRAIGHT: Posture = { wrist: 0, mp: -15, pip: -18, dip: -8 };
export const WRIST_BENT: Posture = { wrist: 60, mp: -5, pip: -10, dip: -5 };
export const CLAWED: Posture = { wrist: 0, mp: 5, pip: 50, dip: 32 };

export interface Pulled {
  at: Local;
  w: number;
  h: number;
  on: Carrier;
}
type Row = [l: number, u: number, a: number, w: number, h: number];
const on = (to: Carrier, ...rows: Row[]): Pulled[] => rows.map(([l, u, a, w, h]) => ({ at: [l, u, a], w, h, on: to }));

/** 深指屈筋の筋腹 (尺骨の前) と、長母指屈筋の筋腹 (橈骨の前) */
export const PROFUNDUS: Pulled[] = on("forearm", [4, -32, 19, 3, 2], [8, -52, 22, 6.5, 4], [13, -80, 29, 8.5, 5], [17, -108, 37, 8.5, 5], [24, -138, 47, 7, 4], [36, -166, 58, 5.5, 2.8], [45, -186, 66, 5, 2]);
export const POLLICIS: Pulled[] = on("forearm", [33, -62, 32.5, 2.6, 1.6], [42, -86, 34, 5, 3], [46, -110, 37, 5.5, 3.4], [47, -138, 41, 5, 3], [52, -168, 53, 3.4, 2], [56, -190, 65, 2.2, 1.4]);

/** 手首から手のひらまでの 4 本の腱 (`carpal.py` の通り道と同じ) */
const PALM: Record<Finger, Local[]> = {
  2: [[53.1, -204, 68.3], [53.2, -235.4, 69.1], [53.2, -253.4, 70.1], [66.8, -287.9, 79.6]],
  3: [[50.2, -204, 68.6], [49.6, -235.4, 68.6], [49.6, -253.4, 69.5], [54.2, -287.1, 77.7]],
  4: [[47.3, -204, 68.7], [46, -235.4, 68.6], [46, -253.4, 69.3], [42.4, -285.4, 77.2]],
  5: [[44.8, -204, 68.7], [42.8, -235.4, 69.1], [42.8, -253.4, 69.6], [31.9, -281.8, 78.7]],
};
/** 指の骨の手のひら側の面 (メッシュから測って 1.3 mm 離した): 基節骨の 2 点、中節骨の 2 点、末節骨の付着部の 2 点 */
const VOLAR: Record<Finger, Local[]> = {
  2: [[82, -328, 86.2], [86.7, -340.8, 91.2], [92.6, -357.2, 103.6], [96, -362.8, 109.2], [97.8, -369.2, 119.2], [98, -371.1, 121]],
  3: [[59.9, -328.5, 89.4], [62.6, -342.5, 96.4], [65.2, -361.7, 110.2], [66.9, -369.3, 115.6], [68.5, -378.1, 127.9], [68.4, -379.8, 129.8]],
  4: [[39.6, -323.2, 88], [38.6, -336.8, 94.4], [41, -355.1, 108.8], [41.5, -361.9, 114.2], [42.1, -369.4, 128], [42.1, -370.6, 130.4]],
  5: [[22.1, -314.1, 89.2], [20, -324.9, 94.2], [17.7, -340.9, 105.3], [15.3, -346.6, 109.5], [15.4, -353.7, 116.3], [15.7, -355.7, 117.7]],
};
const FINGERS: Finger[] = [2, 3, 4, 5];
/** 深指屈筋の 4 本の腱。手首から末節骨の付け根まで */
export const PROFUNDUS_SLIPS: Pulled[][] = FINGERS.map((k) => {
  const row = (p: Local, w = 1.7, h = 1.1): Row => [...p, w, h];
  const near = (c: Local, u: number, a: number): Row => row([c[0], c[1] + u, c[2] + a]);
  const [p1, p2, m1, m2, t1, t2] = VOLAR[k];
  const s = (k - 3.5) * 1.6;
  return [
    ...on("forearm", row([45 + s, -186, 66]), row(PALM[k][0])),
    ...on("wrist", row(PALM[k][1])),
    ...on("hand", row(PALM[k][2]), row(PALM[k][3])),
    ...on(`knuckle${k}`, near(MP[k], 0, 10.5)),
    ...on(`finger${k}`, row(p1), row(p2)),
    ...on(`pip${k}`, near(PIP[k], 3.2, 5.4)),
    ...on(`middle${k}`, row(m1), row(m2)),
    ...on(`dip${k}`, near(DIP[k], 3.6, 3.8)),
    ...on(`tip${k}`, row(t1, 1.5, 0.9), row(t2, 1.2, 0.7)),
  ];
});
/** 長母指屈筋の腱。親指の骨の上は省き、手のひらの付け根まで */
export const POLLICIS_TENDON: Pulled[] = [...on("forearm", [56, -190, 65, 1.8, 1.3], [56.4, -210, 68, 1.7, 1.2]), ...on("wrist", [57.4, -235.4, 69.7, 1.7, 1.2]), ...on("hand", [57.4, -253.4, 70.4, 1.7, 1.2], [70.2, -260.4, 72.5, 1.7, 1.2], [82.5, -267.2, 84.5, 1.6, 1.1], [92, -272.5, 94.4, 1.5, 1])];

/** 筋の起始をはがして遠位へずらす量 (mm)。曲がった指をまっすぐにするのに足りない腱の道のり (約 14 mm) に合わせた */
export const FLEXOR_SLIDE = 15;
/** 筋腹を、それ自身の通り道に沿って遠位へ d だけずらす。lift: 骨から浮かせる量 */
export function slidMuscle(q: Pulled[], d: number, lift = 0): Pulled[] {
  const gap = (i: number) => Math.hypot(...q[i + 1].at.map((v, j) => v - q[i].at[j]));
  return q.map((x, i) => {
    let [k, left] = [i, d];
    while (k < q.length - 2 && left > gap(k)) left -= gap(k++);
    const [a, b] = k < q.length - 1 ? [q[k], q[k + 1]] : [q[k - 1], q[k]];
    const t = k < q.length - 1 ? left / gap(k) : 1 + left / gap(k - 1);
    const p = a.at.map((v, j) => v + (b.at[j] - v) * t) as Local;
    return { ...x, at: [p[0], p[1], p[2] + lift * Math.max(0, 1 - i / 4)] };
  });
}
