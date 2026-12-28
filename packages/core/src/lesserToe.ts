import type { Local } from "./anatomy";
import { hammertoe, TOE2_DIP, TOE2_PIP } from "./fracture";
import type { FractureSpec, SceneSpec } from "./scene";
import type { Side } from "./types";

/**
 * 小さい趾 (第2趾) の変形と、長趾屈筋腱。座標系 toe2Axis (l・u・a)。
 * 角度は図のための例で推定。曲がる関節の組み合わせは Coughlin と Stainsby の定義による
 */
export interface ToePosture {
  /** 付け根 (MTP 関節) が反る角度、PIP 関節と DIP 関節が曲がる角度 (度) */
  mtp: number;
  pip: number;
  dip: number;
}
export const TOE_SHAPES = {
  normal: { mtp: 0, pip: 0, dip: 0 },
  mallet: { mtp: 0, pip: 0, dip: 55 },
  hammer: { mtp: 14, pip: 60, dip: -10 },
  claw: { mtp: 32, pip: 50, dip: 42 },
  /** 腱を切ったあと。付け根の反りとわずかな曲がりは残る */
  released: { mtp: 14, pip: 16, dip: 4 },
} satisfies Record<string, ToePosture>;
export type ToeShape = keyof typeof TOE_SHAPES;

export const toePosture = (side: Side, { mtp, pip, dip }: ToePosture): FractureSpec => hammertoe(side, { mtp, pip, dip: -dip });

/** 横軸 (l) まわりの回転。FragmentSpec の rotate[0] と同じ向き */
const turn = (p: Local, about: Local, deg: number): Local => {
  const r = (deg * Math.PI) / 180;
  const [u, a] = [p[1] - about[1], p[2] - about[2]];
  return [p[0], about[1] + u * Math.cos(r) - a * Math.sin(r), about[2] + u * Math.sin(r) + a * Math.cos(r)];
};
type Part = "foot" | "mtp" | "proximal" | "pip" | "middle" | "dip" | "distal";
/** 長趾屈筋腱の通り道 (中足骨頭の下 → 趾の底側 → 末節骨の付け根。推定) と、一緒に動く骨。関節の上の点は半分だけ回る */
const FDL: { p: Local; on: Part }[] = [
  { p: [7, 6, -42], on: "foot" },
  { p: [4.4, -1.5, -26], on: "foot" },
  { p: [1.5, -8, -11], on: "foot" },
  { p: [0.5, -10.2, -2], on: "foot" },
  { p: [0.5, -8.6, 6], on: "mtp" },
  { p: [1, -6.8, 13], on: "proximal" },
  { p: [1.5, -4.6, 21], on: "proximal" },
  { p: [1.7, -4.8, 27], on: "proximal" },
  { p: [1.9, -5.6, 32.5], on: "pip" },
  { p: [2, -5.2, 38], on: "middle" },
  { p: [2.1, -3.6, 43], on: "middle" },
  { p: [2.3, -3.8, 47.5], on: "dip" },
  { p: [2.4, -2.5, 53], on: "distal" },
];
const ORDER: Part[] = ["foot", "mtp", "proximal", "pip", "middle", "dip", "distal"];
export function onToe(m: ToePosture, on: Part, p: Local): Local {
  const n = ORDER.indexOf(on);
  let q = p;
  if (n >= 5) q = turn(q, TOE2_DIP, m.dip * (n === 5 ? 0.5 : 1));
  if (n >= 3) q = turn(q, TOE2_PIP, m.pip * (n === 3 ? 0.5 : 1));
  if (n >= 1) q = turn(q, [0, 0, 0], -m.mtp * (n === 1 ? 0.5 : 1));
  return q;
}
/** 腱の通り道。cut: DIP 関節の手前で切り、近位の端が引き込まれた 2 本 */
export function flexorPath(m: ToePosture, cut = false): Local[][] {
  const at = (x: { p: Local; on: Part }) => onToe(m, x.on, x.p);
  if (!cut) return [FDL.map(at)];
  return [FDL.slice(0, 9).map(at), [{ p: [2.15, -3.7, 44.5] as Local, on: "middle" as const }, ...FDL.slice(11)].map(at)];
}

/** 動きの途中の腱。いまの関節の角度で作り直す */
export function toeFlexorBetween(from: SceneSpec, to: SceneSpec, e: number): SceneSpec | null {
  const at = (s: SceneSpec) => s.jointLigaments?.find((x) => x.kind === "toeFlexor")?.toe;
  const [a, b] = [at(from), at(to)];
  if (!a || !b || (a.mtp === b.mtp && a.pip === b.pip && a.dip === b.dip)) return null;
  const mix = (k: "mtp" | "pip" | "dip") => a[k] + (b[k] - a[k]) * e;
  return { ...from, jointLigaments: from.jointLigaments!.map((x) => (x.kind === "toeFlexor" ? { ...x, toe: { mtp: mix("mtp"), pip: mix("pip"), dip: mix("dip") } } : x)) };
}
