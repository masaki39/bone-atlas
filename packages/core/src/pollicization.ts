import type { Local } from "./anatomy";
import { eulerOf } from "./fracture";
import type { FragmentSpec, FractureSpec } from "./scene";
import type { Side } from "./types";
import { add, cross, dot, normalize, scale, sub } from "./vec";

/**
 * 母指形成不全 (Blauth 分類、Manske の修飾) と、示指の母指化術。
 * 母指は母指の座標系 (`thumbAxis`。l: 橈側, u: 近位, a: 掌側、原点は MP 関節)、示指は前腕の座標系で書く。
 * 骨の大きさの割合・位置は推定
 */
export type BlauthType = "1" | "2" | "3A" | "3B" | "4" | "5";

/** CM 関節 (縮めるときの中心) */
const CMC: Local = [-4, 44, 2];
/** 縮める割合 [長さ, 太さ] と、示指の側への傾き (度) */
const SMALL: Record<Exclude<BlauthType, "5">, { thumb: [number, number]; metacarpal: [number, number]; lean: number }> = {
  1: { thumb: [0.9, 0.88], metacarpal: [0.9, 0.88], lean: 0 },
  2: { thumb: [0.8, 0.76], metacarpal: [0.8, 0.74], lean: -10 },
  "3A": { thumb: [0.7, 0.62], metacarpal: [0.7, 0.5], lean: -14 },
  "3B": { thumb: [0.66, 0.56], metacarpal: [0.66, 0.46], lean: -14 },
  4: { thumb: [0.45, 0.45], metacarpal: [0.45, 0.45], lean: 0 },
};
/** IIIB 型で残る中手骨の近位の端 (縮めたあとの高さ) */
const REMNANT = 30;
const TAPER = { at: [-2.2, REMNANT, 0.2] as Local, half: 14, amount: 0.55 };
/** 皮膚だけでつながる母指 (IV 型) の骨の動きと、皮膚の通り道 (示指の基節骨の橈側から) と太さ */
const FLOATING: Omit<FragmentSpec, "planes"> = { pivot: [-2.2, 24.2, 1.1], rotate: [0, 0, 15], shift: [-25.8, -54.2, -5.1] };
const [NECK, TIP]: [Local, Local] = [[-29, -26.5, -4], [-24, -58, -1.8]];
export const FLOATING_SKIN: { p: Local; r: number }[] = [
  { p: [-39, -25, -4], r: 1.9 },
  { p: [-34, -25.5, -4], r: 1.9 },
  // 指は先の丸い形にふくらむ
  ...Array.from({ length: 17 }, (_, i) => {
    const t = i / 16;
    return { p: NECK.map((x, k) => x + (TIP[k] - x) * t) as Local, r: Math.max(t < 0.5 ? 1.9 : 0.2, 6.6 * Math.sqrt(Math.max(0, 1 - Math.abs(2 * t - 1) ** 2.6))) };
  }),
];

/** 母指形成不全の骨 */
export function hypoplasticThumb(side: Side, type: BlauthType): FractureSpec[] {
  const frame = `thumbAxis_${side}`;
  const gone = (bone: string): FractureSpec => ({ bone: `${bone}_${side}`, frame, osteotomy: true, fragments: [{ planes: [], removed: true }] });
  if (type === "5") return [gone("metacarpal1"), gone("finger1")];
  const { thumb, metacarpal, lean } = SMALL[type];
  const turn = type === "4" ? FLOATING : { pivot: CMC, rotate: [0, 0, lean] as Local };
  const small = (bone: string, [length, width]: [number, number], fragments: FragmentSpec[]): FractureSpec => ({ bone: `${bone}_${side}`, frame, osteotomy: true, shrink: { center: CMC, length, width }, ...(type === "3B" && bone === "metacarpal1" && { waist: TAPER }), fragments });
  return [
    type === "4" ? gone("metacarpal1") : small("metacarpal1", metacarpal, [...(type === "3B" ? [{ planes: [{ n: [0, 1, 0] as Local, k: REMNANT }], removed: true }] : []), { planes: [], ...turn }]),
    small("finger1", thumb, [{ planes: [], ...turn }]),
  ];
}

/** 母指化術の向き (度): 掌側と橈側への外転、回内。中手骨の骨頭は、MP 関節が反りきるまで掌側へ倒す (hyperextension は推定) */
export const POLLICIZED = { palmar: 40, radial: 20, pronation: 100, hyperextension: 65 };
/** 示指の中手骨の骨頭の中心と PIP 関節、移したあとの骨頭の中心 (前腕の座標系) */
const HEAD: Local = [6, -134, 11];
const PIP: Local = [13.6, -179.7, 21.7];
const SEAT: Local = [6, -89, 16];
/** 抜く骨幹の近位と遠位の切り口の高さ */
export const SHAFT_CUT = { base: -82, head: -127 };

type Basis = [Local, Local, Local];
/** 遠位・掌側・橈側の向き */
const basis = (along: Local, palmar: Local): Basis => {
  const d = normalize(along) as Local;
  const p = normalize(sub(palmar, scale(d, dot(palmar, d)))) as Local;
  return [d, p, cross(p, d) as Local];
};
const mix = (a: Local, b: Local, angle: number) => add(scale(a, Math.cos((angle * Math.PI) / 180)), scale(b, Math.sin((angle * Math.PI) / 180))) as Local;
const motion = (from: Basis, to: Basis): Omit<FragmentSpec, "planes"> => {
  const turned = (v: Local) => from.reduce<Local>((sum, axis, i) => add(sum, scale(to[i], dot(v, axis))) as Local, [0, 0, 0]);
  return { pivot: HEAD, rotate: eulerOf(turned([1, 0, 0]), turned([0, 1, 0]), turned([0, 0, 1])), shift: sub(SEAT, HEAD) as Local };
};
const tan = (deg: number) => Math.tan((deg * Math.PI) / 180);
const INDEX = basis(sub(PIP, HEAD) as Local, [0, 0, 1]);
const REST = basis([tan(POLLICIZED.radial), -1, tan(POLLICIZED.palmar)], [0, 0, 1]);
/** 母指の位置での示指の向き: 回内して、指の腹がほかの指を向く */
export const THUMB_BASIS: Basis = basis(REST[0], mix(REST[1], scale(REST[2], -1) as Local, POLLICIZED.pronation));

/** cut: 示指の中手骨の骨幹を抜いた、seated: 骨頭と指を母指の位置へ移した */
export function pollicizedIndex(side: Side, stage: "cut" | "seated"): FractureSpec[] {
  const finger = motion(INDEX, THUMB_BASIS);
  const head = motion(INDEX, basis(mix(THUMB_BASIS[0], THUMB_BASIS[1], POLLICIZED.hyperextension), mix(THUMB_BASIS[1], scale(THUMB_BASIS[0], -1) as Local, POLLICIZED.hyperextension)));
  const moved = stage === "seated";
  return [
    { bone: `metacarpal2_${side}`, osteotomy: true, fragments: [{ planes: [{ n: [0, 1, 0], k: SHAFT_CUT.base }] }, { planes: [{ n: [0, -1, 0], k: -SHAFT_CUT.head }], ...(moved && head) }, { planes: [], removed: true }] },
    { bone: `finger2_${side}`, osteotomy: true, fragments: [{ planes: [], ...(moved && finger) }] },
  ];
}

/** 中手骨の底から骨頭を通り、基節骨へ入る鋼線 (直径 1.0 mm) */
export const POLLEX_WIRE = { from: add(SEAT, scale(THUMB_BASIS[0], -17)) as Local, to: add(SEAT, scale(THUMB_BASIS[0], 40)) as Local, radius: 0.5 };
