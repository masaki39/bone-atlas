import type { Local } from "./anatomy";

/**
 * 股関節の関節包と、膿がたまってふくらんだ形。点は大腿骨の座標系 (`limbAxes` の "femur_*"。l: 外側, u: 近位, a: 前。mm)。
 * 臼蓋の縁から、前は転子間線、うしろは頸部の途中まで付く。ふくらむ量は推定
 */
export type HipCapsuleState = "normal" | "effusion" | "opened" | "drained";
/** 骨頭の中心と、頸部の軸 (骨頭から転子へ) */
const HEAD: Local = [-36.4, 31, -8.7];
const AXIS: Local = [0.762, -0.648, 0];
/** 頸部の軸に直交する向き。up: 上外側、前は a */
const UP: Local = [0.648, 0.762, 0];
/** 上外側から前まわりに 30° ごとの、付着の位置 (骨頭の中心から軸に沿う距離) と半径 */
const END: [along: number, radius: number][] = [[30, 19.5], [33, 24], [36, 18.5], [36, 13.5], [35, 13.5], [34, 17.5], [32, 24], [29, 21.5], [27, 16.5], [26, 15], [27, 14.5], [28, 15.5]];
/** 臼蓋の縁の付着。うしろの壁は前より外側まで張り出すので、うしろでは 8 mm 外側から始める */
const RIM = { front: -6, back: 2, radius: 25.8 };

/** t: 臼蓋の縁 0 → 頸部の付着 1、angle: 上外側から前まわりの角度 (度) */
export function capsulePoint(state: HipCapsuleState, t: number, angle: number, inset = 0): Local {
  const k = (((angle % 360) + 360) % 360) / 30;
  const i = Math.floor(k) % 12;
  const f = k - Math.floor(k);
  const w = (1 - Math.cos(f * Math.PI)) / 2;
  const [along, radius] = [0, 1].map((j) => END[i][j] + (END[(i + 1) % 12][j] - END[i][j]) * w);
  // 前と下はよくふくらみ、うしろは少ない
  const front = (1 + Math.sin((angle * Math.PI) / 180)) / 2;
  const bulge = state === "effusion" ? 6 + 5 * front : 2.2;
  const fore = Math.min(1, Math.max(0, 1 + 2 * Math.sin((angle * Math.PI) / 180)));
  const from = RIM.back + (RIM.front - RIM.back) * fore;
  const s = from + (along - from) * t;
  const r = RIM.radius + (radius - RIM.radius) * (t * t * (3 - 2 * t)) + (bulge - inset) * Math.sin(Math.PI * t);
  const c = Math.cos((angle * Math.PI) / 180) * r;
  const a = Math.sin((angle * Math.PI) / 180) * r;
  return HEAD.map((h, j) => h + AXIS[j] * s + UP[j] * c + (j === 2 ? a : 0)) as Local;
}

/** 前から開けた窓の範囲 (t と角度)。推定 */
export const CAPSULE_WINDOW = { t: [0.3, 0.82], angle: [55, 130] } as const;
/** 関節の中から、窓を通って外へ出す管 */
export const DRAIN: Local[] = [[-22, 27, 11], [-15, 21, 16], [-7, 16, 26], [6, 12, 42], [22, 8, 56], [38, 6, 64]];
