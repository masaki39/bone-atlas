import type { Local } from "./anatomy";
import type { FragmentSpec, FractureSpec } from "./scene";
import type { Side } from "./types";

/**
 * 裂手 (中央列の欠損) と、示指を中指の位置へ移す手術 (Snow–Littler 法の骨の部分)。前腕の座標系 (l: 橈側, u: 近位, a: 掌側。mm と度)。
 * 中指の列は、中手骨の底を残して欠ける。傾き・切る高さは推定
 */
export type CleftStage = "cleft" | "moved" | "closed";

/** 中手骨を切る高さ (示指) と、中指の中手骨の残る底の高さ */
export const BASE_CUT = -88;
/** 示指と中指の中手骨の、切る高さでの中心 (骨のメッシュから読んだ) */
export const INDEX_SHAFT: Local = [0.5, BASE_CUT, 8.3];
export const MIDDLE_SHAFT: Local = [-11.6, BASE_CUT, 3.5];
/** 中指の中手骨の向きに合わせるための傾き */
const TO_MIDDLE = -8;
const LEAN = { index: 8, ulnar: -7, thumb: -4 };
/** 母指の CM 関節 (母指の座標系) */
const CMC: Local = [-4, 44, 2];

export function cleftHand(side: Side, stage: CleftStage): FractureSpec[] {
  const spec = (bone: string, fragments: FragmentSpec[], frame?: string): FractureSpec => ({ bone: `${bone}_${side}`, osteotomy: true, ...(frame && { frame: `${frame}_${side}` }), fragments });
  const index: FragmentSpec = stage === "cleft"
    ? { planes: [], pivot: [0, -78, 9], rotate: [0, 0, LEAN.index] }
    : { planes: [], pivot: INDEX_SHAFT, rotate: [0, 0, TO_MIDDLE], shift: [0, 1, 2].map((i) => MIDDLE_SHAFT[i] - INDEX_SHAFT[i]) as Local };
  const ulnar: FragmentSpec = { planes: [], pivot: [-24, -78, 6], rotate: [0, 0, stage === "closed" ? 0 : LEAN.ulnar] };
  const thumb: FragmentSpec = { planes: [], pivot: CMC, rotate: [0, 0, stage === "closed" ? 0 : LEAN.thumb] };
  return [
    spec("metacarpal2", stage === "cleft" ? [index] : [{ planes: [{ n: [0, 1, 0], k: BASE_CUT }] }, index]),
    spec("finger2", [index]),
    spec("metacarpal3", [{ planes: [{ n: [0, 1, 0], k: BASE_CUT }] }, { planes: [], removed: true }]),
    spec("finger3", [{ planes: [], removed: true }]),
    ...["metacarpal4", "finger4", "metacarpal5", "finger5"].map((b) => spec(b, [ulnar])),
    ...["metacarpal1", "finger1"].map((b) => spec(b, [thumb], "thumbAxis")),
  ];
}

/** 移した中手骨を留める鋼線: 骨幹から中指の中手骨の底へ斜めに 2 本 (本数・向きは推定) */
export const CLEFT_WIRES: [Local, Local][] = [
  [[-6.5, -106, 5], [-15.5, -74, 4]],
  [[-17.5, -106, 5], [-8, -74, 4]],
];
