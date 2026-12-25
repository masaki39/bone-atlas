import type { Local } from "./anatomy";
import { FOOT_BONES, HEAD_CENTER } from "./fracture";
import type { FractureSpec, FragmentSpec } from "./scene";
import type { Side } from "./types";

/**
 * 骨形成不全症で外側へ弓なりに曲がった大腿骨と、骨切りして伸びるロッドに通した形。
 * 大腿骨の座標系 (原点は骨幹の軸の上、小転子の少し上。l: 外側, u: 上, a: 前。mm)。角度・切る高さ・ロッドの太さは推定
 */
const BOW = { angle: 44, from: -50, to: -270, distal: { from: -215, to: -365 } };
/** 骨を切る高さと、短くするために取り除く厚さ */
export const OI_CUTS = { at: [-120, -195, -270], gap: 3 };

/** 伸びるロッド。sleeve: 大転子の先にねじ込む外筒、core: 遠位の骨端にねじ込む芯。2 本は overlap の範囲で重なり、成長とともに引き出される */
export const TELESCOPIC_ROD: { path: Local[]; sleeve: { to: number; radius: number }; core: { radius: number }; thread: number } = {
  path: [[7, 37, -8], [2, -40, -5], [0, -120, 0], [0, -195, 1], [0, -270, 0], [0, -330, -7], [-1, -388, -18]],
  sleeve: { to: -285, radius: 4.2 },
  core: { radius: 2.6 },
  thread: 14,
};

/** bow: 1 で曲がった形、0 でまっすぐ。cut: 骨切りの線を入れる */
export function bowedFemur(side: Side, { bow = 0, cut = false }: { bow?: number; cut?: boolean } = {}): FractureSpec[] {
  const frame = `femur_${side}`;
  const { angle, from, to, distal } = BOW;
  // 骨幹は外へ凸に曲がり、膝の上で戻る。股関節の側は、骨頭のまわりに回して内反にする
  const curve = { bend: { from, to, angle: -angle * bow, fine: true }, bow: { ...distal, angle: (angle / 2) * bow, at: 0 } };
  const whole: FragmentSpec = { planes: [], pivot: HEAD_CENTER, rotate: [0, 0, (angle / 2) * bow] };
  const slab = (u: number): FragmentSpec => ({ removed: true, planes: [{ n: [0, 1, 0], k: u - OI_CUTS.gap / 2 }, { n: [0, -1, 0], k: -u - OI_CUTS.gap / 2 }] });
  return [
    { bone: frame, osteotomy: true, ...curve, fragments: [...(cut ? OI_CUTS.at.map(slab) : []), whole] },
    ...["patella", "tibia", "fibula", ...FOOT_BONES].map((b): FractureSpec => ({ bone: `${b}_${side}`, frame, osteotomy: true, ...curve, fragments: [whole] })),
  ];
}
