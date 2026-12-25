import type { Local } from "./anatomy";
import { type Carrier, carried, handPosture, type Posture } from "./radialPalsy";
import type { FractureSpec } from "./scene";
import type { Side } from "./types";

/**
 * 屈指症の小指と、短い浅指屈筋の腱 (肘の座標系。l: 外側, u: 近位, a: 前)。
 * PIP 関節だけが曲がったまま伸びない。角度と腱の通り道・太さは推定
 */
export type CamptodactylyStage = "normal" | "bent" | "released";
export const POSTURES: Record<CamptodactylyStage, Posture> = {
  normal: { wrist: 0, mp: 0, pip: 0, dip: 0 },
  bent: { wrist: 0, mp: -12, pip: 58, dip: -8 },
  released: { wrist: 0, mp: 0, pip: 12, dip: 0 },
};
export const bentFinger = (side: Side, stage: CamptodactylyStage): FractureSpec[] => handPosture(side, POSTURES[stage]).filter((f) => f.bone === `finger5_${side}`);

/** 腱の通り道 (掌の側)。on: いっしょに動く骨 */
const PATH: { on: Carrier; at: Local }[] = [
  { on: "hand", at: [29, -250, 76] },
  { on: "hand", at: [27, -275, 82] },
  { on: "hand", at: [25, -294, 88] },
  { on: "finger5", at: [22.3, -310.2, 91.2] },
  { on: "finger5", at: [20.3, -322.6, 98.3] },
  { on: "middle5", at: [17.7, -336.6, 106.1] },
  { on: "middle5", at: [16.3, -343.9, 110.5] },
];
export const superficialisPath = (stage: CamptodactylyStage): Local[] => PATH.map(({ on, at }) => carried(POSTURES[stage], on, at));
/** 切り離す範囲 (道のりの割合) */
export const RELEASED: [number, number] = [0.5, 0.82];
