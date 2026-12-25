/**
 * 三角線維軟骨複合体 (TFCC) 損傷の Palmer 分類。円板の上の位置は、t: 橈骨の縁 0 → 尺骨の小窩 1、v: 背側 0 → 掌側 1 で書く。
 * 裂け目・穴・すり減りの場所と大きさは、どれも推定。
 */
export type PalmerType = "0" | "1A" | "1B" | "1C" | "1D" | "2A" | "2B" | "2C" | "2D" | "2E";

/** 円板の上の楕円 */
export interface DiscPatch {
  t: number;
  v: number;
  rt: number;
  rv: number;
}

export interface PalmerLesion {
  /** 円板を貫く穴 */
  hole?: DiscPatch;
  /** 付着部からはがれた範囲 (t の両端) */
  torn?: [number, number];
  /** 穴のない、すり減って薄い所 */
  wear?: DiscPatch;
  /** 月状骨・尺骨頭・三角骨の軟骨の傷みの半径 (mm) */
  cartilage?: { lunate: number; ulna: number; triquetrum?: number };
  /** 尺骨月状骨靱帯・尺骨三角骨靱帯の、手根骨の側でのはがれ */
  ulnocarpalTorn?: boolean;
  /** 月状三角骨靱帯の断裂 */
  lunotriquetralTorn?: boolean;
}

const WORN: DiscPatch = { t: 0.46, v: 0.5, rt: 0.2, rv: 0.3 };
const PERFORATION: DiscPatch = { t: 0.46, v: 0.5, rt: 0.17, rv: 0.27 };

export const PALMER: Record<PalmerType, PalmerLesion> = {
  "0": {},
  "1A": { hole: { t: 0.2, v: 0.5, rt: 0.045, rv: 0.32 } },
  "1B": { torn: [0.74, 0.9] },
  "1C": { ulnocarpalTorn: true },
  "1D": { torn: [0.05, 0.2] },
  "2A": { wear: WORN },
  "2B": { wear: WORN, cartilage: { lunate: 4, ulna: 4 } },
  "2C": { hole: PERFORATION, cartilage: { lunate: 4, ulna: 4 } },
  "2D": { hole: PERFORATION, cartilage: { lunate: 5, ulna: 5 }, lunotriquetralTorn: true },
  "2E": { hole: { ...PERFORATION, rt: 0.24, rv: 0.36 }, cartilage: { lunate: 6.5, ulna: 6, triquetrum: 4.5 }, lunotriquetralTorn: true },
};

/** 穴の縁 (0) から円板の縁 (1) まで広がる格子の点。around は円板の縁を 1 周する位置 (0〜4。整数が四隅) */
export function aroundHole(h: DiscPatch, around: number, out: number): [t: number, v: number] {
  const k = Math.floor(around) % 4;
  const f = around - Math.floor(around);
  const edge = ([[f, 0], [1, f], [1 - f, 1], [0, 1 - f]] as const)[k];
  const angle = Math.atan2((edge[1] - h.v) / h.rv, (edge[0] - h.t) / h.rt);
  const inner = [h.t + h.rt * Math.cos(angle), h.v + h.rv * Math.sin(angle)];
  return [inner[0] + (edge[0] - inner[0]) * out, inner[1] + (edge[1] - inner[1]) * out];
}

/** 楕円の中を埋める格子の点。x・y は −1〜1 */
export function insidePatch(p: DiscPatch, x: number, y: number): [t: number, v: number] {
  return [p.t + p.rt * x * Math.sqrt(1 - (y * y) / 2), p.v + p.rv * y * Math.sqrt(1 - (x * x) / 2)];
}
