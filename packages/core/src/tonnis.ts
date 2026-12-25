import type { Local } from "./anatomy";
import type { CutPlane } from "./deform";
import { HIP_MIGRATION } from "./hip";
import type { FractureSpec, FragmentSpec, HipJointSpec } from "./scene";
import type { Side } from "./types";

/**
 * 変形性股関節症の Tönnis 分類。骨頭の中心を原点とする寛骨の座標 (l: 外側, u: 上, a: 前。mm) で書き、前額断で見せる。
 * 骨硬化と嚢胞の場所と大きさ、骨頭のつぶれ、すき間の狭まり、骨棘の量は、すべて推定
 */
export type TonnisGrade = 0 | 1 | 2 | 3;
interface Shape {
  /** すき間の狭まり・大腿骨の骨棘・臼蓋の骨棘 (0〜1) */
  hip: Omit<HipJointSpec, "side">;
  /** 骨硬化の帯の厚さ (mm) */
  sclerosis: number;
  /** 骨頭のてっぺんのつぶれ (mm) */
  flat: number;
  cysts: { bone: "femur" | "hip"; at: Local; radius: number }[];
}
export const TONNIS: Record<TonnisGrade, Shape> = {
  0: { hip: {}, sclerosis: 0, flat: 0, cysts: [] },
  1: { hip: { wear: 0.3, femurSpurs: 0.25, rimSpurs: 0.25 }, sclerosis: 2.5, flat: 0, cysts: [] },
  2: { hip: { wear: 0.65, femurSpurs: 0.55, rimSpurs: 0.55 }, sclerosis: 4, flat: 1.2, cysts: [{ bone: "femur", at: [2, 14.5, 0], radius: 2.6 }, { bone: "hip", at: [6, 32.5, 0], radius: 2.6 }] },
  3: { hip: { wear: 1, femurSpurs: 1, rimSpurs: 1 }, sclerosis: 5.5, flat: 3.5, cysts: [{ bone: "femur", at: [3, 10, 0], radius: 5 }, { bone: "femur", at: [-8, 13, 0], radius: 3 }, { bone: "hip", at: [6, 35, 0], radius: 4.8 }, { bone: "hip", at: [-5, 33, 0], radius: 2.8 }] },
};
export const TONNIS_SCLEROSIS = "#c98f3f";
const CYST = "#7d2b26";

const at = (deg: number): Local => [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180), 0];
const flip = (n: Local): Local => [-n[0], -n[1], -n[2]];
/** 嚢胞: 前後に長い十角柱 */
const cyst = ([l, u]: Local, radius: number): CutPlane[] => [
  // 広く切り落とす面を先に置く (骨の面を細かく分けすぎないため)
  { n: [0, 0, 1], k: -8 },
  { n: [0, 0, -1], k: -8 },
  ...Array.from({ length: 10 }, (_, i): CutPlane => ({ n: at(36 * i), k: at(36 * i)[0] * l + at(36 * i)[1] * u - radius })),
];

export function tonnisHip(side: Side, grade: TonnisGrade): FractureSpec[] {
  const { hip, sclerosis, flat, cysts } = TONNIS[grade];
  const wear = hip.wear ?? 0;
  const shift = HIP_MIGRATION.map((v, i) => v * wear + (i === 1 ? flat * 0.6 : 0)) as Local;
  const holes = (bone: "femur" | "hip", move: Partial<FragmentSpec>) => cysts.filter((c) => c.bone === bone).map((c): FragmentSpec => ({ ...move, planes: cyst(c.at, c.radius), tint: CYST }));
  // 荷重のかかる外上方の関節面に沿う帯。骨頭は接する面、臼蓋は面の間で切る
  const head = sclerosis ? [60, 75, 90, 105].map((d): FragmentSpec => ({ planes: [{ n: at(d), k: 22.6 - flat - sclerosis }, { n: [-1, 0, 0], k: -22 }], tint: TONNIS_SCLEROSIS, shift })) : [];
  const roof = sclerosis
    ? [62.5, 82.5, 102.5].map((d): FragmentSpec => ({
        planes: [{ n: [0, 0, 1], k: -14 }, { n: [0, 0, -1], k: -14 }, { n: at(d), k: 18 }, { n: flip(at(d)), k: -(27 + sclerosis) }, { n: flip(at(d + 100)), k: 0 }, { n: at(d + 80), k: 0 }],
        tint: TONNIS_SCLEROSIS,
      }))
    : [];
  return [
    {
      bone: `femur_${side}`,
      frame: `hip_${side}`,
      osteotomy: true,
      fragments: [...holes("femur", { shift }), ...(flat ? ([{ planes: [{ n: at(80), k: 22.9 - flat }, { n: [-1, 0, 0], k: -22 }], removed: true }] satisfies FragmentSpec[]) : []), ...head, { planes: [], shift }],
    },
    { bone: `hip_${side}`, osteotomy: true, fragments: [...holes("hip", {}), ...roof, { planes: [] }] },
  ];
}
