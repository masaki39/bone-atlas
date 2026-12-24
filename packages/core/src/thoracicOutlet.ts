import { sideOf } from "./mediastinum";
import type { CutTree } from "./deform";
import type { Side, Vec3 } from "./types";

/**
 * 胸郭出口 (第1肋骨・斜角筋・腕神経叢)。左の atlas 座標 (mm) の点で、右は x を反転する。
 * 元データに斜角筋と神経がないため、頸椎の横突起・第1肋骨・鎖骨下動脈の位置に合わせて通り道を引いた。太さと通り道は推定。
 */
export interface OutletPoint {
  p: Vec3;
  /** 横幅と厚みの半分 */
  w: number;
  h: number;
}
const pt = (x: number, y: number, z: number, w: number, h: number): OutletPoint => ({ p: [x, y, z], w, h });

export type OutletState = "normal" | "tight" | "girdle" | "released";

/** 前斜角筋は動脈の前、中斜角筋は神経のうしろで第1肋骨に付く */
export const SCALENES: Record<"anterior" | "middle", OutletPoint[]> = {
  anterior: [pt(25, 616, 2, 2.5, 1.8), pt(27.5, 594, 10, 5, 3.4), pt(33, 566, 20, 6, 4), pt(41, 540, 31, 5.5, 3.6), pt(47.5, 521, 35, 4.5, 2)],
  middle: [pt(27, 622, -10, 3, 2.2), pt(32, 596, -13, 6, 4), pt(42, 566, -9, 7, 4.4), pt(53, 545, 0, 6.5, 3.6), pt(57, 537, 4, 6, 2)],
};

const TRUNKS: Record<"upper" | "middle" | "lower", Vec3[]> = {
  upper: [[37, 573, 7], [46, 560, 11], [57, 550.5, 13.5], [73, 535.5, 12], [87, 517, 7.5], [100, 501, 0]],
  middle: [[34, 567, 2], [45, 555, 10], [56, 545.5, 13], [72, 531, 12.5], [86, 513.5, 8.5], [98, 497, 1]],
  lower: [[40, 547, 4], [47, 545, 9.5], [56, 540.5, 12.5], [71, 526.5, 14], [84, 510, 10], [96, 493, 3]],
};
/** 神経根から幹への道。C5・C6 は上神経幹、C7 は中神経幹、C8・T1 は下神経幹になる */
const ROOTS: Record<string, { to: keyof typeof TRUNKS; at: Vec3[] }> = {
  C5: { to: "upper", at: [[18, 607, -5], [26, 598, -1]] },
  C6: { to: "upper", at: [[18, 591, -5], [27, 583, 0]] },
  C7: { to: "middle", at: [[19, 577, -7], [27, 572, -2]] },
  C8: { to: "lower", at: [[18, 561, -11], [30, 553, -4]] },
  T1: { to: "lower", at: [[20, 543, -15], [32, 540, -3]] },
};

/** 肩を引き下げたとき、鎖骨の下の神経が一緒に下がる量 (mm、点ごと。推定) */
const SINK = [0, 0, 0, 5, 12, 9];

/** 頸肋の型 (Gruber): 1 横突起をわずかに越える、2 先が第1肋骨の近くまで伸びる、3 線維の帯か軟骨で第1肋骨につながる、4 第1肋骨と骨でつながる */
export type GruberType = 1 | 2 | 3 | 4;
/** 頸肋の通り道。C7 の横突起の先から、中斜角筋の中を通って、動脈のすぐうしろで第1肋骨に届く (推定) */
export const CERVICAL_RIB: Vec3[] = [[28, 570, -8], [36, 568.5, -7], [45, 562, -4], [53, 551.5, 0], [59, 540, 6], [61.5, 531, 11]];
/** 型ごとの骨の長さ (通り道の点の番号)。3 は残りが帯になる (長さは推定) */
export const CERVICAL_RIB_LENGTH: Record<GruberType, number> = { 1: 1.3, 2: 3.4, 3: 3, 4: 5 };

const along = (t: number): Vec3 => {
  const i = Math.min(CERVICAL_RIB.length - 2, Math.floor(t));
  return CERVICAL_RIB[i].map((x, k) => x + (CERVICAL_RIB[i + 1][k] - x) * (t - i)) as Vec3;
};
/** 頸肋の骨と、第1肋骨への帯 */
export function cervicalRib(type: GruberType): { bone: OutletPoint[]; band: OutletPoint[] } {
  const end = CERVICAL_RIB_LENGTH[type];
  const pick = (from: number, to: number, n: number) => Array.from({ length: n + 1 }, (_, i) => along(from + ((to - from) * i) / n));
  const bone = pick(0, end, 8).map((p, i): OutletPoint => ({ p, w: i === 8 && type !== 4 ? 2.4 : 3.6 - i * 0.06, h: i === 8 && type !== 4 ? 2 : 2.8 }));
  return { bone, band: type === 3 ? pick(end - 0.15, 5, 5).map((p): OutletPoint => ({ p, w: 2, h: 1.4 })) : [] };
}

/** 腕神経叢の線。押される所では前後に薄くなる */
export function brachialPlexus(state: OutletState, rib?: GruberType): { name: string; points: OutletPoint[]; pressed: boolean }[] {
  const tight = state === "tight" || state === "girdle";
  const trunks = (Object.keys(TRUNKS) as (keyof typeof TRUNKS)[]).map((name) => {
    // 斜角筋の間 (点 1・2) で、下の幹ほど強く押される。肩を引き下げると鎖骨の下 (点 3・4) でも押される
    const k = tight ? { upper: 0.8, middle: 0.7, lower: 0.5 }[name] : 1;
    const g = state === "girdle" ? 0.6 : 1;
    const swell = tight && name === "lower" ? 1.25 : 1;
    const scale = [swell, k, k, g, g, 1];
    return { name, pressed: tight && name !== "upper", points: TRUNKS[name].map((p, i): OutletPoint => ({ p: state === "girdle" ? [p[0], p[1] - SINK[i], p[2] - SINK[i] / 3] : p, w: 2.3, h: 2.1 * scale[i] })) };
  });
  // 第1肋骨につながった頸肋は、下と中の神経幹を後ろから持ち上げる (量は推定)
  if (rib && rib >= 3) {
    for (const t of trunks) {
      if (t.name === "upper") continue;
      const lift = [0, 0.5, 1, 0.3, 0, 0];
      t.pressed = true;
      t.points = t.points.map((x, i) => ({ p: [x.p[0], x.p[1] + 2.5 * lift[i], x.p[2] + 2.5 * lift[i]] as Vec3, w: x.w, h: x.h * (1 - 0.4 * lift[i]) }));
    }
  }
  const roots = Object.entries(ROOTS).map(([name, r]) => ({
    name,
    pressed: false,
    points: [...r.at, TRUNKS[r.to][0], TRUNKS[r.to][1]].map((p, i): OutletPoint => ({ p, w: [1.6, 1.7, 1.7, 1.2][i], h: [1.6, 1.6, 1.6, 1][i] })),
  }));
  return [...trunks, ...roots];
}

/** 斜角筋。tight: 厚くなって間がせまくなる。released: 第1肋骨から切り離し、下の端を取り除く */
export function scalene(name: keyof typeof SCALENES, state: OutletState): OutletPoint[] {
  const q = SCALENES[name];
  if (state === "normal") return q;
  if (state === "released") {
    const mix = (a: OutletPoint, b: OutletPoint, t: number): OutletPoint => ({ p: a.p.map((x, i) => x + (b.p[i] - x) * t) as Vec3, w: a.w + (b.w - a.w) * t, h: a.h });
    return [q[0], q[1], mix(q[1], q[2], 0.55), mix(q[1], q[2], 0.95)];
  }
  const toward = name === "anterior" ? -2 : 1.5;
  return q.map((x, i) => ({ p: [x.p[0], x.p[1], x.p[2] + (i > 0 && i < 4 ? toward : 0)] as Vec3, w: x.w * (i ? 1.2 : 1), h: x.h * (i > 0 && i < 4 ? 1.4 : 1) }));
}

/** 切り取る第1肋骨の範囲: 肋軟骨の手前から、うしろの端を 2 cm ほど残した所まで (推定) */
export const RIB_RESECTION = { medial: 37, front: 49 };
export function firstRibCut(side: Side): CutTree {
  const { medial, front } = RIB_RESECTION;
  return {
    plane: { n: sideOf(side, [1, 0, 0]), k: medial },
    below: "keep",
    above: { plane: { n: [0, 0, 1], k: front }, below: "removed", above: "keep" },
  };
}
