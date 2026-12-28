import type { Axes, Local } from "./anatomy";
import { bendPoint } from "./fracture";
import type { FractureSpec } from "./scene";
import { fingerAt, type SkinMesh, skinBuilder, webSheet } from "./syndactyly";
import type { Side } from "./types";

/**
 * 巨指症の中指 (前腕の座標系。l: 橈側, u: 近位, a: 掌側)。骨と皮膚に同じ変形を当てる。
 * static: 生まれたときからほぼ 1.5 倍で、ほかの指と同じ割合で育つ。progressive: さらに速く大きくなり、曲がる (大きさと曲がりは推定)
 */
export type MacrodactylyStage = "normal" | "static" | "progressive";

/** 中指の MP 関節の中心 (大きくするときの中心) */
const MP: Local = [-13, -137, 12];
export const GROWTH: Record<MacrodactylyStage, { length: number; width: number; bend: number }> = {
  normal: { length: 1, width: 1, bend: 0 },
  static: { length: 1.45, width: 1.55, bend: 0 },
  progressive: { length: 1.6, width: 1.8, bend: 20 },
};
const shape = ({ length, width, bend }: { length: number; width: number; bend: number }): Pick<FractureSpec, "shrink" | "bend"> => ({ shrink: { center: MP, length, width }, bend: { from: -165, to: -235, angle: bend, fine: true } });

/** 大きくなった中指に押されて、示指が橈側へ傾く角度 (度) */
const PUSHED: Record<MacrodactylyStage, number> = { normal: 0, static: 5, progressive: 12 };

export function giantFinger(side: Side, stage: MacrodactylyStage): FractureSpec[] {
  return [{ bone: `finger3_${side}`, osteotomy: true, ...shape(GROWTH[stage]), fragments: [{ planes: [] }] }, { bone: `finger2_${side}`, osteotomy: true, fragments: [{ planes: [], pivot: [6, -138, 11], rotate: [0, 0, PUSHED[stage]] }] }];
}

/** 中指の列の切除で中手骨を切る高さ。底は残す (推定) */
const RAY_CUT = -88;

/** 進行型の中指の列を、中手骨の底で切って取り除く (皮膚・神経・脂肪は扱わない) */
export function giantRayRemoved(side: Side): FractureSpec[] {
  const [middle, index] = giantFinger(side, "progressive");
  return [
    { ...middle, fragments: [{ planes: [], removed: true }] },
    { bone: `metacarpal3_${side}`, osteotomy: true, fragments: [{ planes: [{ n: [0, 1, 0], k: RAY_CUT }] }, { planes: [], removed: true }] },
    index,
  ];
}

const LOCAL: Axes = { origin: [0, 0, 0], left: [1, 0, 0], up: [0, 1, 0], ant: [0, 0, 1] };

/** 中指と環指の皮膚。中指だけを骨と同じ割合で大きくする (手のひらの側はもとのまま、だんだん効かせる) */
export function giantFingerSkin(stage: MacrodactylyStage): SkinMesh {
  const { out, grid } = skinBuilder();
  const [rows, cols] = [260, 120];
  const spec: FractureSpec = { bone: "finger3", fragments: [], ...shape(GROWTH[stage]) };
  for (const finger of [0, 1] as const) grid(rows, cols, (i, j) => {
    const t = i / (rows - 1);
    const f = fingerAt(finger, t);
    const q = (j * 2 * Math.PI) / cols;
    const p = f.c.map((v, k) => v + f.r * (Math.cos(q) * f.radial[k] + 0.94 * Math.sin(q) * f.dorsal[k])) as Local;
    const x = Math.max(0, Math.min(1, t / 0.2));
    const w = finger === 0 ? x * x * (3 - 2 * x) : 0;
    const big = w ? (bendPoint(spec, LOCAL, p) as Local) : p;
    return { p: p.map((v, k) => v + (big[k] - v) * w) as Local, kind: Math.sin(q) > 0.62 && t > 0.8 && t < 0.95 ? "nail" : "skin" };
  }, true);
  webSheet(grid, 0.3);
  return out;
}
