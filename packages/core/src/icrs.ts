import type { Local } from "./anatomy";
import type { CutPlane } from "./deform";
import { kneePlane } from "./fracture";
import type { FractureSpec, FragmentSpec } from "./scene";
import type { Side } from "./types";

/**
 * 軟骨損傷の ICRS 分類。大腿骨内側顆の荷重面を前額断で拡大し、軟骨の厚さのどこまで傷んだかを見せる。
 * 膝の座標系 (原点は膝の中心。l: 外側, u: 上, a: 前。mm) で書く。骨のモデルに軟骨はないので、骨の面から内へ thickness までを
 * 軟骨と見立てて色を付ける。厚さは見やすいように実際より厚くしてある。傷の幅と深さは推定
 */
export type IcrsGrade = 0 | 1 | 2 | 3 | 4;
export const ICRS_THICKNESS = 4.5;
/** 傷の深さの、軟骨の厚さに対する割合 */
export const ICRS_DEPTH: Record<IcrsGrade, number> = { 0: 0, 1: 0.15, 2: 0.4, 3: 0.75, 4: 1.25 };

/** 前額断での、顆の下の面の輪郭 (l, u)。モデルから測った値 */
const OUTLINE: [number, number][] = [[-36, 15], [-33, 9.5], [-30, 7.2], [-27, 6.6], [-18, 6.4], [-15, 7.7], [-12, 9.3], [-9, 14]];
const BOTTOM = 6.3;
/** 色を付ける範囲 */
const SLAB: CutPlane[] = [kneePlane([0, 0, 1], -20), kneePlane([0, 0, -1], -13), kneePlane([1, 0, 0], -38), kneePlane([-1, 0, 0], 8), kneePlane([0, -1, 0], -24)];
/** 軟骨の下の骨: 輪郭の各辺を thickness だけ内へ寄せた面の内側 */
const CORE: CutPlane[] = OUTLINE.slice(1).map(([l, u], i) => {
  const [l0, u0] = OUTLINE[i];
  const len = Math.hypot(l - l0, u - u0);
  const n: Local = [-(u - u0) / len, (l - l0) / len, 0];
  return kneePlane(n, n[0] * l + n[1] * u + ICRS_THICKNESS);
});

export function icrsLesion(side: Side, grade: IcrsGrade): FractureSpec {
  const depth = ICRS_DEPTH[grade] * ICRS_THICKNESS;
  /** 上へ行くほど狭いくぼみ。half: 表面での半分の幅。顆が前後へ反り上がる所で自然に浅くなって終わる */
  const groove = (l: number, half: number, deep: number, slope: number): FragmentSpec => {
    const c = Math.hypot(1, slope);
    return { planes: [kneePlane([0, -1, 0], -(BOTTOM + deep)), kneePlane([1 / c, -slope / c, 0], (l - half - slope * BOTTOM) / c), kneePlane([-1 / c, -slope / c, 0], (-l - half - slope * BOTTOM) / c)], removed: true };
  };
  const lesions = grade === 0 ? [] : grade === 1 ? [groove(-26, 0.35, depth * 1.6, 0.12), groove(-22.5, 1.6, depth * 0.8, 1.2), groove(-19, 0.35, depth * 1.6, 0.12)] : [groove(-22.5, 5, depth, 0.35)];
  return { bone: `femur_${side}`, osteotomy: "shape", fragments: [...lesions, { planes: [...CORE] }, { planes: SLAB, tint: "#8fc7e8" }, { planes: [] }] };
}

export type MicrofractureStage = "lesion" | "debrided" | "holes" | "clot" | "repair";
/** 骨髄刺激 (マイクロフラクチャー) で孔をあける位置 (l。3 mm おき) と深さ (mm)。傷の位置は ICRS 分類と同じ */
const HOLES = [-25.5, -22.5, -19.5];
const HOLE_DEPTH = 4;
/** 傷の中を埋めるものの色 (血のかたまり / 線維軟骨) */
export const MICROFRACTURE_FILL = { clot: "#b8433a", repair: "#a9cf9a" };

/** 骨髄刺激。lesion: 骨まで達する傷、debrided: 縁を垂直に整えて骨を出す、holes: 骨に孔をあける、clot: 血のかたまり、repair: 線維軟骨 */
export function microfracture(side: Side, stage: MicrofractureStage): FractureSpec {
  const base = icrsLesion(side, stage === "lesion" ? 4 : 0);
  if (stage === "lesion") return base;
  const pit = (l: number, half: number, deep: number): CutPlane[] => [kneePlane([0, -1, 0], -(BOTTOM + deep)), kneePlane([1, 0, 0], l - half), kneePlane([-1, 0, 0], -l - half)];
  const fill = stage === "clot" || stage === "repair" ? { tint: MICROFRACTURE_FILL[stage] } : { removed: true };
  const holes: FragmentSpec[] = stage === "debrided" ? [] : HOLES.map((l) => ({ planes: pit(l, 0.55, ICRS_THICKNESS + HOLE_DEPTH), ...fill }));
  return { ...base, fragments: [...holes, { planes: pit(-22.5, 5.5, ICRS_THICKNESS), ...fill }, ...base.fragments] };
}
