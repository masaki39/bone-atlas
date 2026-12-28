import type { Local } from "./anatomy";
import { type Carrier, carried, handPosture, MP, type Posture } from "./radialPalsy";
import type { FractureSpec } from "./scene";
import type { Side } from "./types";

/**
 * 尺骨神経麻痺の鷲手 (環指と小指) と、ラッソ法 (浅指屈筋腱を A1 滑車に巻いて、MP 関節の反りを止める)。
 * 点は肘の座標系 (l: 外側, u: 近位, a: 前 = 手のひらの側。mm)。角度と腱の通り道・太さは推定
 */
export type ClawStage = "normal" | "clawed" | "cut" | "lasso";
export type ClawFinger = 4 | 5;
export const CLAW_FINGERS: ClawFinger[] = [4, 5];
const CLAW: Posture = { wrist: 0, mp: -32, pip: 62, dip: 34 };
export const CLAW_POSTURES: Record<ClawStage, Posture> = { normal: { wrist: 0, mp: 2, pip: 4, dip: 2 }, clawed: CLAW, cut: CLAW, lasso: { wrist: 0, mp: 16, pip: 8, dip: 4 } };
/** 環指と小指だけを動かす */
export const clawPosture = (side: Side, m: Posture): FractureSpec[] => handPosture(side, m).filter((f) => CLAW_FINGERS.some((k) => f.bone === `finger${k}_${side}`));

type Point = { on: Carrier; at: Local };
/** 浅指屈筋の腱 (手首から中節骨まで)。先の 4 点は指と動く */
const FDS: Record<ClawFinger, Point[]> = {
  4: [
    { on: "hand", at: [40, -252, 78] }, { on: "hand", at: [39.5, -280, 82] }, { on: "hand", at: [40, -300, 87.5] },
    { on: "knuckle4", at: [40.3, -309, 89] }, { on: "finger4", at: [40.6, -319, 93] }, { on: "finger4", at: [40.9, -333, 102] }, { on: "pip4", at: [41.2, -345, 109] }, { on: "middle4", at: [41.6, -354, 113.5] },
  ],
  5: [
    { on: "hand", at: [29, -250, 73.5] }, { on: "hand", at: [27, -275, 79.5] }, { on: "hand", at: [25, -294, 85.5] },
    { on: "knuckle5", at: [23.6, -302.5, 88.5] }, { on: "finger5", at: [22.2, -311, 91.5] }, { on: "finger5", at: [20.3, -322.6, 97.5] }, { on: "pip5", at: [18.4, -333, 102.5] }, { on: "middle5", at: [17, -342, 106] },
  ],
};
/** 滑車の中を通って折り返し、滑車の手前の面を越えて自分に縫い付ける (滑車の中心からの u・a) */
const LOOP: [number, number][] = [[-7, 1.4], [-9.2, 3.4], [-7, 5.4], [0, 6], [9, -0.4], [17, -3.4]];

const volar = (k: ClawFinger): Point => FDS[k][3];
export function clawTendon(k: ClawFinger, stage: ClawStage): Local[] {
  const m = CLAW_POSTURES[stage];
  const move = ({ on, at }: Point) => carried(m, on, at);
  if (stage === "normal" || stage === "clawed") return FDS[k].map(move);
  if (stage === "cut") return FDS[k].slice(0, 5).map(move);
  const [l, u, a] = volar(k).at;
  return [...FDS[k].slice(0, 4), ...LOOP.map(([du, da], i): Point => ({ on: i < 4 ? `knuckle${k}` : "hand", at: [l, u + du, a + da] }))].map(move);
}
/** A1 滑車: 輪の中心と、腱の向き・手のひらの向き */
export function clawPulley(k: ClawFinger, stage: ClawStage): { center: Local; along: Local } {
  const m = CLAW_POSTURES[stage];
  const [l, u, a] = volar(k).at;
  const at = (du: number): Local => carried(m, `knuckle${k}`, [l, u + du, a]);
  const [p, q] = [at(3), at(-3)];
  return { center: at(0), along: q.map((x, i) => x - p[i]) as Local };
}
/** 腱を自分に縫い付けた所 */
export const clawKnots = (k: ClawFinger): Local[] => [10, 14].map((du) => [volar(k).at[0], volar(k).at[1] + du, volar(k).at[2] + 1.2 - 0.36 * du] as Local);
export const CLAW_ANCHOR: Local = [MP[4][0], -285, 72];
