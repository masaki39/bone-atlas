import type { Local } from "./anatomy";
import type { FractureSpec, SceneSpec } from "./scene";
import type { Side } from "./types";

/**
 * 小児の強剛母指。長母指屈筋腱のこぶ (Notta 結節) が A1 滑車の手前で止まり、IP 関節が曲がったまま伸びない。
 * 座標はどれも母指の座標系 (`thumbAxis`。l: 橈側, u: 近位, a: 掌側。原点は MP 関節)。通り道・太さ・滑車の範囲・角度は推定
 */
export interface TriggerThumb {
  /** IP 関節の曲がり (度) */
  flexion: number;
  /** 腱のこぶがあるか */
  nodule?: boolean;
  /** A1 滑車を縦に切り開いた状態 */
  open?: boolean;
}

/** IP 関節の曲がる軸の点 */
const IP: Local = [-3.5, -29.5, 2.5];
/** 固まった位置の曲がり (推定) */
export const LOCKED = 40;

const turned = (p: Local, deg: number): Local => {
  const r = (deg * Math.PI) / 180;
  const [u, a] = [p[1] - IP[1], p[2] - IP[2]];
  return [p[0], IP[1] + u * Math.cos(r) + a * Math.sin(r), IP[2] - u * Math.sin(r) + a * Math.cos(r)];
};

/** 腱の点が骨と一緒に曲がる割合。IP 関節の前後で 0 から 1 へ */
const share = (u: number): number => Math.min(1, Math.max(0, (-26 - u) / 8));

/** 長母指屈筋腱の通り道 (手首の先から末節骨の底まで) */
const FPL: Local[] = [
  [-14.8, 46, 12.6],
  [-12, 36, 10.4],
  [-6.5, 24, 8.4],
  [-2, 14, 7.8],
  [-0.6, 6, 8],
  [-0.6, 0, 8],
  [-1, -6, 7.2],
  [-1.8, -13, 5.8],
  [-2.8, -20, 6.2],
  [-3.6, -26, 8.8],
  [-3.9, -30, 10],
  [-4.2, -34, 9.8],
  [-4.5, -39, 9.2],
  [-4.7, -44, 8.2],
];
export const tendonPath = (flexion: number): Local[] => FPL.map((p) => turned(p, flexion * share(p[1])));

/** 腱のこぶの中心の高さ (u)。IP 関節を伸ばすと、曲がる軸から腱までの距離と角度の分だけ先へ動く */
export const noduleHeight = (flexion: number): number => 9.6 - ((LOCKED - flexion) * Math.PI * 7.5) / 180;

/** 滑車。from・to: 橈側と尺側の付け根の u の範囲 (斜走滑車は、近位の尺側から遠位の橈側へ走る) */
export const PULLEYS = {
  A1: { ulnar: [5, -2], radial: [5, -2] },
  oblique: { ulnar: [-5.5, -11.5], radial: [-13, -19] },
  A2: { ulnar: [-22.5, -25.5], radial: [-22.5, -25.5] },
} as const;

/** 腱の中心線の、高さ u の点 */
const along = (u: number): Local => {
  const i = Math.max(1, FPL.findIndex((p) => p[1] <= u));
  const [p, q] = [FPL[i - 1], FPL[i]];
  const t = (p[1] - u) / (p[1] - q[1]);
  return p.map((x, k) => x + (q[k] - x) * t) as Local;
};

/** 滑車の弧。[行][列] の点。from・to: 弧の範囲 (0 が橈側の付け根、1 が尺側の付け根) */
export function pulleyArc(key: keyof typeof PULLEYS, from = -0.1, to = 1.1): Local[][] {
  const { ulnar, radial } = PULLEYS[key];
  return Array.from({ length: 6 }, (_, j) => Array.from({ length: 21 }, (_, i) => {
    const x = from + (i / 20) * (to - from);
    const edge = (k: 0 | 1) => radial[k] + (ulnar[k] - radial[k]) * Math.min(1, Math.max(0, x));
    const u = edge(0) + (edge(1) - edge(0)) * (j / 5);
    const c = along(u);
    return [c[0] + 3.9 * Math.cos(x * Math.PI), u, c[2] - 2 + 4.1 * Math.sin(x * Math.PI)] as Local;
  }));
}

/** 橈側の指神経: 尺側の手前から、A1 滑車のすぐ近位で腱の上を斜めに越えて橈側へ (越える高さは推定) */
export const radialNervePath = (flexion: number): Local[] => ([
  [-20, 40, 14.5],
  [-13, 28, 14.6],
  [-5, 19, 14.6],
  [2, 12, 13.6],
  [6.4, 5, 10],
  [6.6, -4, 7.4],
  [5, -15, 6],
  [3.4, -25, 7.6],
  [2.8, -33, 7.8],
  [1.4, -42, 7.6],
] as Local[]).map((p) => turned(p, flexion * share(p[1])));

/** 末節骨を IP 関節で曲げる。どの段階でも同じ分け方にして、動きがつながるようにする */
export const thumbTip = (side: Side, flexion: number): FractureSpec => ({
  bone: `finger1_${side}`,
  frame: `thumbAxis_${side}`,
  fragments: [
    { planes: [{ n: [0, 1, 0], k: -29 }], whole: true },
    { planes: [], whole: true, pivot: IP, rotate: [-flexion, 0, 0] },
  ],
});

/** 動きの途中の腱。いまの IP 関節の角度で作り直す */
export function triggerThumbBetween(from: SceneSpec, to: SceneSpec, e: number): SceneSpec | null {
  const at = (s: SceneSpec) => s.jointLigaments?.find((x) => x.kind === "triggerThumb")?.trigger;
  const [a, b] = [at(from), at(to)];
  if (!a || !b || a.flexion === b.flexion) return null;
  return { ...from, jointLigaments: from.jointLigaments!.map((x) => (x.kind === "triggerThumb" ? { ...x, trigger: { ...a, flexion: a.flexion + (b.flexion - a.flexion) * e } } : x)) };
}
