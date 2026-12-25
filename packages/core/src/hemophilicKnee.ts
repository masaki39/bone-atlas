import type { Local } from "./anatomy";
import { FOOT_BONES } from "./fracture";
import type { CutPlane } from "./deform";
import type { FractureSpec, FragmentSpec } from "./scene";
import type { Side } from "./types";

/**
 * 血友病性関節症の膝 (Arnold–Hilgartner 分類)。下腿の座標系 (原点は膝の中心。l: 外側, u: 上, a: 前。mm) で書き、前額断で見せる。
 * 骨端の広がり、軟骨の下の嚢胞、顆間窩の広がり、すき間の狭まりの量は、すべて推定
 */
export type HilgartnerStage = 0 | 1 | 2 | 3 | 4 | 5;

/** 軟骨の下の嚢胞の中心と半径。前額断の面 (a = −2 の近く) で切れるように置く */
export const SUBCHONDRAL_CYSTS: Record<"femur" | "tibia", { at: Local; radius: number }[]> = {
  femur: [{ at: [-26, 11, -4], radius: 3.8 }, { at: [24, 16.5, -4], radius: 4 }, { at: [33, 21, -4], radius: 2.4 }],
  tibia: [{ at: [-25, -13, -4], radius: 3.6 }, { at: [22, -9.5, -4], radius: 4 }, { at: [10, -9, -4], radius: 2.4 }],
};
/** 嚢胞を、前後に浅い角柱の、色の違う部分として描く。moved: 骨と一緒に動く分 */
const cyst = ({ at: [l, u, a], radius }: { at: Local; radius: number }, moved: Partial<FragmentSpec>): FragmentSpec => ({
  ...moved,
  tint: "#7d2b26",
  planes: [
    ...Array.from({ length: 12 }, (_, i): CutPlane => {
      const [x, y] = [Math.cos((i * Math.PI) / 6), Math.sin((i * Math.PI) / 6)];
      return { n: [x, y, 0], k: x * l + y * u - radius };
    }),
    { n: [0, 0, 1], k: a - radius },
    { n: [0, 0, -1], k: -(a + 8) },
  ],
});

/** 顆間窩の壁から削れる範囲 (上の角は斜めに落とす) */
const NOTCH: CutPlane[] = [
  { n: [1, 0, 0], k: -15 }, { n: [-1, 0, 0], k: -16 }, { n: [0, -1, 0], k: -24 }, { n: [0, 0, -1], k: -4 },
  { n: [0.8, -0.6, 0], k: -23 }, { n: [-0.8, -0.6, 0], k: -23.5 },
];

export function hemophilicKnee(side: Side, stage: HilgartnerStage): FractureSpec[] {
  const frame = `tibia_${side}`;
  // 骨端は太くなる (成長期に血の流れが増えるため)
  const grown = (u: number) => ({ waist: { at: [0, u, 0] as Local, half: 42, amount: stage >= 2 ? -0.13 : 0 } });
  // すき間は IV 期で狭くなり、V 期ではなくなって、傾いて横へもずれる
  const moved: FragmentSpec = { planes: [], pivot: [-24, 0, 0], shift: stage >= 5 ? [4, 5.5, 0] : stage >= 4 ? [0, 2.6, 0] : [0, 0, 0], rotate: [0, 0, stage >= 5 ? -3 : 0] };
  const cysts = (b: "femur" | "tibia") => (stage >= 3 ? SUBCHONDRAL_CYSTS[b].map((c) => cyst(c, b === "tibia" ? moved : {})) : []);
  return [
    { bone: `femur_${side}`, frame, osteotomy: true, ...grown(12), fragments: [...(stage >= 3 ? [{ planes: NOTCH, removed: true }] : []), ...cysts("femur"), { planes: [] }] },
    { bone: frame, osteotomy: true, ...grown(-6), fragments: [...cysts("tibia"), moved] },
    ...["fibula", ...FOOT_BONES].map((b): FractureSpec => ({ bone: `${b}_${side}`, frame, osteotomy: true, fragments: [moved] })),
  ];
}
