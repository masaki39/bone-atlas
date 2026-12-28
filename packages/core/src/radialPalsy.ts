import type { Local } from "./anatomy";
import { FLEXORS, type FlexorPoint } from "./flexors";
import type { FragmentSpec, FractureSpec, SceneSpec } from "./scene";
import type { Side } from "./types";

/**
 * 橈骨神経麻痺の下垂手と、腱移行術。点はどれも肘の座標系 (`limbAxes` の "elbow_*"。l: 外側, u: 近位, a: 前 = 手のひらの側。mm)。
 * 手首と指の動きは骨 (`handPosture`) と腱 (`carried`) に同じ関数を当てる
 */
/** 手首の曲がる軸の点 (月状骨と有頭骨の間) と、示指〜小指の MP 関節の中心 */
const WRIST: Local = [46, -239, 64];
export type Finger = 2 | 3 | 4 | 5;
export const MP: Record<number, Local> = { 2: [77.3, -316.2, 77.2], 3: [57.8, -315.2, 76.2], 4: [40.3, -310.8, 75.1], 5: [23.8, -304.1, 79.7] };
/** 示指〜小指の PIP 関節と DIP 関節の中心 (示指と環指の PIP は `finger*_pip`、ほかは指の骨の端のメッシュから) */
export const PIP: Record<number, Local> = { 2: [91.6, -353, 95.4], 3: [65.6, -354.5, 101.5], 4: [41.1, -347.4, 100.2], 5: [18.8, -335.2, 97.6] };
export const DIP: Record<number, Local> = { 2: [97.3, -367.1, 111.2], 3: [67.7, -376.2, 119.9], 4: [42, -368.4, 119.7], 5: [15.2, -352.2, 110.3] };
const CARPUS = ["scaphoid", "lunate", "triquetrum", "pisiform", "trapezium", "trapezoid", "capitate", "hamate", "metacarpal1", "metacarpal2", "metacarpal3", "metacarpal4", "metacarpal5", "finger1"];

/** wrist: 手首が手のひらの側へ曲がる角度、mp: 指の付け根が曲がる角度 (度。負は反る)。pip・dip: 指の先の 2 つの関節 (書かなければ元のまま) */
export interface Posture {
  wrist: number;
  mp: number;
  pip?: number;
  dip?: number;
}
/** 下垂手と、移行術のあとに手首と指を起こした形 (角度は推定) */
export const DROPPED: Posture = { wrist: 60, mp: 30 };
export const RAISED: Posture = { wrist: -20, mp: 0 };

const turn = (p: Local, about: Local, deg: number): Local => {
  const r = (-deg * Math.PI) / 180;
  const [u, a] = [p[1] - about[1], p[2] - about[2]];
  return [p[0], about[1] + u * Math.cos(r) - a * Math.sin(r), about[2] + u * Math.sin(r) + a * Math.cos(r)];
};

/** 腱の点が、骨と一緒にどこへ動くか。to: 前腕・手首の関節の上 (半分だけ回る)・手の甲・指の付け根の関節の上・指 (基節骨)・PIP 関節の上・中節骨・DIP 関節の上・末節骨 */
export type Carrier = "forearm" | "wrist" | "hand" | `knuckle${Finger}` | `finger${Finger}` | `pip${Finger}` | `middle${Finger}` | `dip${Finger}` | `tip${Finger}`;
export function carried(m: Posture, to: Carrier, p: Local): Local {
  if (to === "forearm") return p;
  if (to === "wrist") return turn(p, WRIST, m.wrist / 2);
  const k = Number(to.at(-1));
  if (/^(dip|tip)/.test(to)) p = turn(p, DIP[k], (m.dip ?? 0) / (to.startsWith("dip") ? 2 : 1));
  if (/^(pip|middle|dip|tip)/.test(to)) p = turn(p, PIP[k], (m.pip ?? 0) / (to.startsWith("pip") ? 2 : 1));
  const mp = /\d/.test(to) ? MP[k] : null;
  const q = mp ? turn(p, mp, to.startsWith("knuckle") ? m.mp / 2 : m.mp) : p;
  return turn(q, WRIST, m.wrist);
}

/** 手首と指の付け根の動き。前腕の骨は動かさない */
export function handPosture(side: Side, m: Posture): FractureSpec[] {
  const spec = (bone: string, ...fragments: FragmentSpec[]): FractureSpec => ({ bone: `${bone}_${side}`, frame: `elbow_${side}`, osteotomy: true, fragments });
  return [
    ...CARPUS.map((b) => spec(b, { planes: [], pivot: WRIST, rotate: [-m.wrist, 0, 0] })),
    ...([2, 3, 4, 5] as const).map((k) => {
      const part = (to: Carrier, pivot: Local, angle: number): FragmentSpec => ({ planes: [], pivot, rotate: [-m.wrist - angle, 0, 0], shift: carried(m, to, pivot).map((x, i) => x - pivot[i]) as Local });
      const [pip, dip] = [m.pip ?? 0, m.dip ?? 0];
      const base = part(`finger${k}`, MP[k], m.mp);
      if (m.pip === undefined && m.dip === undefined) return spec(`finger${k}`, base);
      // 3 つの指骨は 1 つのモデルに入っているので、関節で丸ごと分ける
      const beyond = (joint: Local) => [{ n: [0, -1, 0] as Local, k: 0.5 - joint[1] }];
      return spec(`finger${k}`, { ...part(`tip${k}`, DIP[k], m.mp + pip + dip), planes: beyond(DIP[k]), whole: true }, { ...part(`middle${k}`, PIP[k], m.mp + pip), planes: beyond(PIP[k]), whole: true }, { ...base, whole: true });
    }),
  ];
}

/** 2 つの状態の間の手の形。角度を補って骨を置き直す (位置をまっすぐ補うと、指が手から離れて見えるため) */
export function handBetween(from: SceneSpec, to: SceneSpec, t: number): FractureSpec[] {
  const at = (s: SceneSpec) => s.jointLigaments?.find((x) => x.kind === "radialPalsy" || x.kind === "volkmann" || x.kind === "clawHand");
  const [a, b] = [at(from), at(to)];
  if (!a?.posture || !b?.posture) return [];
  const [p, q] = [a.posture, b.posture];
  const mix = (x = 0, y = 0) => x + (y - x) * t;
  const distal = p.pip === undefined && q.pip === undefined ? {} : { pip: mix(p.pip, q.pip), dip: mix(p.dip, q.dip) };
  const all = handPosture(a.side, { wrist: mix(p.wrist, q.wrist), mp: mix(p.mp, q.mp), ...distal });
  // 鷲手で動くのは環指と小指だけ
  return a.kind === "clawHand" ? all.filter((f) => f.bone === `finger4_${a.side}` || f.bone === `finger5_${a.side}`) : all;
}

interface Guided extends FlexorPoint {
  on: Carrier;
}
const on = (to: Carrier, ...rows: [l: number, u: number, a: number, w: number, h: number][]): Guided[] => rows.map(([l, u, a, w, h]) => ({ at: [l, u, a], w, h, on: to }));

/** 骨の背側の面 (MP 関節の中心から [外側, 近位, 前]。中手骨の 3 点と基節骨の 2 点を、メッシュから測って 1〜2 mm 離した) */
const DORSUM: Record<2 | 3 | 4 | 5, Local[]> = {
  2: [[-4, 28, -15.5], [-3, 14, -12.8], [-1, 3, -10.5], [4, -14, -3], [7, -28, 4.8]],
  3: [[-3, 28, -17.5], [-3, 14, -13.8], [0, 3, -9.5], [4, -14, 1.2], [4, -28, 9]],
  4: [[0, 28, -16.5], [1, 14, -13.2], [1, 3, -8.6], [1, -14, 1.2], [1, -28, 11.5]],
  5: [[3, 28, -16.5], [3, 14, -14.2], [1, 3, -10], [-1, -14, 2.4], [-1, -28, 11.2]],
};
/** 総指伸筋の 4 本の腱: 手首の背側から、中手骨頭の背側を越えて基節骨へ (手首の近くの並び方は推定) */
export const EXTENSOR_SLIPS: Guided[][] = ([2, 3, 4, 5] as const).map((k) => {
  const start = 56 - (k - 2) * 1.6;
  const q = DORSUM[k].map((p) => p.map((x, i) => x + MP[k][i]) as Local);
  const row = (i: number, w: number, h: number): [number, number, number, number, number] => [...q[i], w, h];
  return [
    ...on("wrist", [start, -243, 49.5, 1.4, 0.8]),
    ...on("hand", [start - (k - 2) * 2.4 - 1, -262, 53, 1.5, 0.8], row(0, 1.6, 0.8), row(1, 1.7, 0.8)),
    ...on(`knuckle${k}`, row(2, 1.8, 0.8)),
    ...on(`finger${k}`, row(3, 1.7, 0.7), row(4, 1.2, 0.5)),
  ];
});

const taken = (key: keyof typeof FLEXORS, n: number): Guided[] => FLEXORS[key].points.slice(0, n).map((x) => ({ ...x, on: "forearm" }));

/**
 * 移す 3 本の筋。donor: もとの通り道、moved: 移したあと。belly: 筋腹の終わりの点の番号。
 * 円回内筋 → 短橈側手根伸筋、橈側手根屈筋 → 総指伸筋、長掌筋 → 長母指伸筋。橈骨の外側を皮膚の下でまわる (通り道・縫う高さとも推定)
 */
export const TRANSFERS: Record<"pronatorTeres" | "flexorCarpiRadialis" | "palmarisLongus", { donor: Guided[]; moved: Guided[]; belly: number }> = {
  pronatorTeres: {
    donor: taken("pronatorTeres", 7),
    moved: [...taken("pronatorTeres", 5), ...on("forearm", [38, -92, 35, 4.6, 2.4], [51, -112, 34, 3.6, 1.6], [56, -130, 28, 3, 1.3], [54, -148, 25, 2.6, 1.2], [53, -164, 28, 2.2, 1])],
    belly: 5,
  },
  flexorCarpiRadialis: {
    donor: [...taken("flexorCarpiRadialis", 8), ...on("wrist", [60, -243, 74, 2.6, 1.4]), ...on("hand", [61.5, -258.5, 71.8, 2, 0.9])],
    moved: [...taken("flexorCarpiRadialis", 5), ...on("forearm", [27, -135, 47, 4.4, 2.6], [46, -160, 59, 2.8, 1.5], [61, -178, 55, 2.4, 1.3], [65, -194, 45, 2.4, 1.2], [60, -210, 39.5, 2.3, 1.1], [58, -224, 42.5, 2, 1])],
    belly: 6,
  },
  palmarisLongus: {
    donor: [...on("forearm", [-29, 3, 9.5, 2.4, 1.4], [-28, -14, 15, 3.4, 2.2], [-24, -38, 22, 4.6, 3], [-14, -74, 29, 4.6, 3], [2, -108, 40, 3.4, 2.2], [20, -145, 55, 2, 1.2], [36, -190, 74, 1.8, 0.9], [43, -218, 80, 1.8, 0.9]), ...on("hand", [49, -264, 86, 3.6, 0.7])],
    moved: [...on("forearm", [-29, 3, 9.5, 2.4, 1.4], [-28, -14, 15, 3.4, 2.2], [-24, -38, 22, 4.6, 3], [-14, -74, 29, 4.6, 3], [2, -108, 40, 3.4, 2.2], [20, -145, 55, 2, 1.2], [42, -186, 73, 1.8, 1], [62, -216, 77, 1.8, 1]), ...on("wrist", [74, -238, 76, 1.8, 1]), ...on("hand", [84, -256, 73, 1.8, 1], [93, -269.5, 73.5, 1.7, 1])],
    belly: 5,
  },
};
export type TransferKey = keyof typeof TRANSFERS;
/** 手術の順番 */
export const TRANSFER_ORDER: TransferKey[] = ["pronatorTeres", "flexorCarpiRadialis", "palmarisLongus"];
