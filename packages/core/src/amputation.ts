import type { Local } from "./anatomy";
import type { CutPlane } from "./deform";
import type { FragmentSpec, FractureSpec } from "./scene";
import { footMoved } from "./fracture";
import type { Side } from "./types";

/**
 * 下腿切断と大腿切断 (純関数)。座標は脛骨・大腿骨の局所座標 (limbAxes。l: 外側, u: 近位, a: 前。mm)。
 * 脛骨は関節面から 140 mm (文献の 100〜160 mm の中)、大腿骨は大転子の先から 270 mm (同 250〜300 mm) を残す。
 * 腓骨を短くする量・前の角を落とす大きさ・筋の形は推定。
 */
export const TRANSTIBIAL = { tibia: -140, fibula: -125, bevel: 14 };
export const TRANSFEMORAL = -235;

const below = (u: number): FragmentSpec => ({ planes: [{ n: [0, -1, 0], k: -u }], removed: true });
const R = Math.SQRT1_2;
/** 脛骨の前の角を 45° に落とす面。前縁 (a = 24) で、切り口から bevel mm 上を通る */
const BEVEL: CutPlane = { n: [0, -R, R], k: R * (24 - (TRANSTIBIAL.tibia + TRANSTIBIAL.bevel)) };
const gone = (bone: string, side: Side): FractureSpec => ({ bone: `${bone}_${side}`, fragments: [{ planes: [], removed: true }] });

/** 下腿切断。beveled: 脛骨の前の角を斜めに落とした状態 */
export function transtibialAmputation(side: Side, beveled = true): FractureSpec[] {
  const { tibia, fibula } = TRANSTIBIAL;
  return [
    { bone: `tibia_${side}`, osteotomy: true, fragments: [below(tibia), ...(beveled ? [{ planes: [BEVEL], removed: true }] : []), { planes: [] }] },
    { bone: `fibula_${side}`, frame: `tibia_${side}`, osteotomy: true, fragments: [below(fibula), { planes: [] }] },
    ...footMoved(side, { planes: [], removed: true }),
  ];
}

/** 大腿切断 (膝より上) */
export function transfemoralAmputation(side: Side): FractureSpec[] {
  return [
    { bone: `femur_${side}`, osteotomy: true, fragments: [below(TRANSFEMORAL), { planes: [] }] },
    ...["patella", "tibia", "fibula"].map((b) => gone(b, side)),
  ];
}

/** ふくらはぎの筋の皮弁の中心線 ([上, 前]) と厚さ。open: 垂れた状態、closed: 骨の端をくるんで前へ折り返した状態 */
export const POSTERIOR_FLAP: Record<"open" | "closed", [number, number, number][]> = {
  open: [[-22, -38, 9], [-60, -43, 17], [-100, -43, 17], [-140, -40, 14], [-175, -37, 11], [-205, -35, 8], [-232, -33, 4]],
  closed: [[-22, -38, 9], [-60, -43, 17], [-100, -43, 17], [-134, -37, 14], [-151, -16, 11], [-149, 12, 8], [-131, 27, 4]],
};
/** 大内転筋のうち、坐骨結節から内転筋結節へ向かう部分の通り道 (大腿骨の局所座標)。whole: 坐骨から内転筋結節まで、moved: 切った端の下をまわして外側の皮質に縫い付けた状態 */
export const ADDUCTOR_MAGNUS: Record<"whole" | "moved", Local[]> = {
  whole: [[-78, -28, -18], [-56, -110, -14], [-39, -200, -14], [-33, -290, -20], [-34, -364, -24]],
  moved: [[-78, -28, -18], [-50, -110, -10], [-32, -185, -3], [-19, -229, 1], [1, -243, 2], [18.5, -232, 2], [17.5, -217, 2]],
};

/** 中足骨を切る面 (踵の座標系)。内側ほど長く残す弧に沿い、足の裏側をすこし手前まで落とす。推定 */
const TRANSMETATARSAL: CutPlane = { n: [0.2, -0.2, 0.96], k: 87 };
/** 中足骨の高さでの切断。removed を false にすると、切る範囲を分けるだけで残す */
export function transmetatarsalAmputation(side: Side): FractureSpec[] {
  const frame = `heel_${side}`;
  return [1, 2, 3, 4, 5].flatMap((i): FractureSpec[] => [
    { bone: `metatarsal${i}_${side}`, frame, osteotomy: true, fragments: [{ planes: [TRANSMETATARSAL], removed: true }, { planes: [] }] },
    { bone: `toe${i}_${side}`, frame, osteotomy: true, fragments: [{ planes: [], removed: true }] },
  ]);
}

/** 足の切断の高さ。toes: 趾の付け根、transmetatarsal: 中足骨、lisfranc: 足根中足関節、chopart: 距舟・踵立方関節、syme: 足首 (くるぶしの出っ張りも落とし、踵の皮膚で覆う) */
export type FootAmputationLevel = "toes" | "transmetatarsal" | "lisfranc" | "chopart" | "syme";
/** サイム切断で脛骨と腓骨を切る面 (脛骨の座標系)。関節面のすぐ上 (推定) */
const SYME: CutPlane = { n: [0, -1, 0], k: 356 };
export function footAmputation(side: Side, level: FootAmputationLevel): FractureSpec[] {
  if (level === "transmetatarsal") return transmetatarsalAmputation(side);
  const rays = (part: string) => [1, 2, 3, 4, 5].map((i) => `${part}${i}`);
  const midfoot = ["navicular", "cuboid", "cuneiform1", "cuneiform2", "cuneiform3"];
  const gone = [...rays("toe"), ...(level === "toes" ? [] : rays("metatarsal")), ...(level === "chopart" || level === "syme" ? midfoot : []), ...(level === "syme" ? ["talus", "calcaneus"] : [])];
  return [
    ...gone.map((b): FractureSpec => ({ bone: `${b}_${side}`, osteotomy: true, fragments: [{ planes: [], removed: true }] })),
    ...(level === "syme" ? ["tibia", "fibula"].map((b): FractureSpec => ({ bone: `${b}_${side}`, frame: `tibia_${side}`, osteotomy: true, fragments: [{ planes: [SYME], removed: true }, { planes: [] }] })) : []),
  ];
}

/** 下肢の切断の高さ。knee・hip は関節で外す (離断) */
export type LegAmputationLevel = "transtibial" | "knee" | "transfemoral" | "hip";
export function legAmputation(side: Side, level: LegAmputationLevel): FractureSpec[] {
  if (level === "transtibial") return transtibialAmputation(side, false);
  const foot = footMoved(side, { planes: [], removed: true });
  if (level === "transfemoral") return [...transfemoralAmputation(side), ...foot];
  return [...["tibia", "fibula", ...(level === "hip" ? ["patella", "femur"] : [])].map((b) => gone(b, side)), ...foot];
}

/** 回転形成術で、大腿骨と脛骨を切る高さ (脛骨の座標系) と、脛骨の切り口を大腿骨の切り口に合わせるずれ。回したあとの足首が反対の膝の高さに来るように決めた (推定) */
const ROTATION = { femur: 230.6, tibia: -140, pivot: [5, -140, 11] as Local, shift: [22.8, 370.6, -4.9] as Local };
/** 回転形成術。cut: 膝のまわりを骨ごと取り除く範囲、turned: 残した下腿と足を 180° 回して大腿骨につなぐ */
export function rotationplasty(side: Side, stage: "cut" | "turned"): FractureSpec[] {
  const frame = `tibia_${side}`;
  const rest: FragmentSpec = { planes: [], ...(stage === "turned" && { pivot: ROTATION.pivot, rotate: [0, 180, 0] as Local, shift: ROTATION.shift }) };
  const above: FragmentSpec = { planes: [{ n: [0, 1, 0], k: ROTATION.tibia }], removed: true };
  return [
    { bone: `femur_${side}`, frame, osteotomy: true, fragments: [{ planes: [{ n: [0, -1, 0], k: -ROTATION.femur }], removed: true }, { planes: [] }] },
    gone("patella", side),
    ...["tibia", "fibula"].map((b): FractureSpec => ({ bone: `${b}_${side}`, frame, osteotomy: true, fragments: [above, rest] })),
    ...footMoved(side, rest).map((x) => ({ ...x, frame })),
  ];
}
