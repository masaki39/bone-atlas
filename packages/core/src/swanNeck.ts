import type { Local } from "./anatomy";
import { handPosture, type Posture } from "./radialPalsy";
import type { FingerSpec, FractureSpec, SceneSpec } from "./scene";
import type { Side } from "./types";

/**
 * 白鳥のくび変形の Nalebuff 分類 (示指)。PIP 関節を他動的に曲げてみたときの形で型を見せる。
 * 角度はまっすぐを 0、曲げると正、反ると負 (度)。値は推定
 */
export type NalebuffStage = "rest" | "I" | "II-straight" | "II-bent" | "III" | "IV";
export const NALEBUFF: Record<NalebuffStage, { mp: number; pip: number; dip: number; worn: number }> = {
  rest: { mp: 0, pip: -20, dip: 40, worn: 0 },
  I: { mp: 0, pip: 90, dip: 30, worn: 0 },
  "II-straight": { mp: 0, pip: 15, dip: 35, worn: 0 },
  "II-bent": { mp: 60, pip: 80, dip: 30, worn: 0 },
  III: { mp: 60, pip: -10, dip: 40, worn: 0 },
  IV: { mp: 60, pip: -10, dip: 40, worn: 1 },
};
/** モデルの示指は、MP 関節が約 15°、PIP 関節が約 21° 曲がっている */
const REST = { mp: 15, pip: 21 };
const TINT = "#e9b949";

/** 1 本の指だけを動かした形。worn: PIP 関節の破壊 (0〜1)。中節骨が近位・手のひらの側へ寄り、すき間がなくなる (量は推定) */
export function fingerPosture({ side, finger, posture, worn = 0 }: FingerSpec): FractureSpec[] {
  const spec = handPosture(side, posture).find((f) => f.bone === `finger${finger}_${side}`)!;
  // 基節骨の向き (MP 関節を曲げた分だけ回る) に沿って寄せる
  const r = ((posture.mp + 26.3) * Math.PI) / 180;
  const [up, front] = [3.5 * Math.cos(r) + 2 * Math.sin(r), -3.5 * Math.sin(r) + 2 * Math.cos(r)].map((x) => x * worn);
  return [{ ...spec, fragments: spec.fragments.map((f, i) => (i === 2 ? f : { ...f, tint: TINT, shift: [f.shift![0], f.shift![1] + up, f.shift![2] + front] as Local })) }];
}

export function nalebuffFinger(side: Side, stage: NalebuffStage): Pick<SceneSpec, "finger" | "fractures"> {
  const { mp, pip, dip, worn } = NALEBUFF[stage];
  const posture: Posture = { wrist: 0, mp: mp - REST.mp, pip: pip - REST.pip, dip };
  const finger: FingerSpec = { side, finger: 2, posture, worn };
  return { finger, fractures: fingerPosture(finger) };
}

/** 2 つの状態の間の指。角度を補って骨を置き直す */
export function fingerBetween(from: SceneSpec, to: SceneSpec, t: number): FractureSpec[] {
  const [a, b] = [from.finger, to.finger];
  if (!a || !b || a.finger !== b.finger || a.side !== b.side) return [];
  const mix = (x = 0, y = 0) => x + (y - x) * t;
  const [p, q] = [a.posture, b.posture];
  return fingerPosture({ ...a, posture: { wrist: mix(p.wrist, q.wrist), mp: mix(p.mp, q.mp), pip: mix(p.pip, q.pip), dip: mix(p.dip, q.dip) }, worn: mix(a.worn, b.worn) });
}
