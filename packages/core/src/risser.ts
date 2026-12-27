import type { Local } from "./anatomy";
import type { CutPlane } from "./deform";
import type { FractureSpec, FragmentSpec } from "./scene";
import type { Side } from "./types";

/**
 * 腸骨稜の骨端 (apophysis) の骨化でみる Risser サイン。寛骨の座標系 (原点は大腿骨頭の中心。l: 外側, u: 上, a: 前。mm) で書く。
 * 腸骨稜は、横から見ると (a, u) の面でほぼ円弧になる。その縁に沿った帯を骨端に見立てる。
 * 帯の幅と、骨との間の線の幅は推定。モデルは大人の骨盤なので、もとの形は骨化が終わったもの
 */
export type RisserStage = 0 | 1 | 2 | 3 | 4 | 5;
/** 前 (上前腸骨棘) から後ろ (上後腸骨棘) へ骨化した割合。アメリカの方式 (4 等分) の各段階の例 */
export const RISSER_EXTENT: Record<RisserStage, number> = { 0: 0, 1: 0.2, 2: 0.45, 3: 0.7, 4: 1, 5: 1 };

/** 腸骨稜の縁の点 (a, u)。前から後ろへ。モデルから測った値 */
const CREST: [number, number][] = [[60, 88], [52, 101], [41, 114], [28, 126], [11, 138], [-8, 146], [-22, 146.5], [-38, 142], [-52, 130], [-66, 118], [-77, 104], [-83, 92]];
const CENTER: [number, number] = [-10, 70];
const [FROM, TO] = [14, 162];
const [WIDTH, LINE] = [6, 1.4];
/** 縁から depth だけ内側 */
const inside = (depth: number): CutPlane[] => CREST.slice(1).map(([a, u], i) => {
  const [a0, u0] = CREST[i];
  const len = Math.hypot(a - a0, u - u0);
  const n: Local = [0, (a - a0) / len, -(u - u0) / len];
  return { n, k: n[1] * u + n[2] * a + depth };
});

export function risserPelvis(side: Side, stage: RisserStage): FractureSpec {
  const bone = `hip_${side}`;
  if (stage === 5) return { bone, osteotomy: true, fragments: [{ planes: [] }] };
  const end = ((FROM + (TO - FROM) * RISSER_EXTENT[stage]) * Math.PI) / 180;
  const [c, s] = [Math.cos(end), Math.sin(end)];
  const ossified: FragmentSpec[] = stage === 0 ? [] : [{ planes: stage === 4 ? [] : [{ n: [0, -c, s], k: s * CENTER[0] - c * CENTER[1] }], tint: "#e9b949" }];
  return {
    bone,
    osteotomy: "shape",
    fragments: [
      { planes: [{ n: [0, -1, 0], k: -86 }] },
      { planes: inside(WIDTH + LINE) },
      { planes: inside(WIDTH), removed: true },
      ...ossified,
      ...(stage === 4 ? [] : [{ planes: [], tint: "#9cc9e6" }]),
    ],
  };
}
