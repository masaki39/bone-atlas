import type { FractureSpec } from "./scene";
import type { Side, Vec3 } from "./types";

/** 骨腫瘍・腫瘍に似た病変。位置と大きさは、好発部位に合わせて決めた推定値 (mm。骨の局所座標: l 外側、u 近位、a 前) */
export type BoneLesion = "aneurysmal" | "chondroblastoma" | "ewing";
type Lump = [center: Vec3, size: Vec3];
export const BONE_LESIONS: Record<BoneLesion, { bone: "tibia" | "humerus" | "femur"; lumps: Lump[]; specks?: Vec3[] }> = {
  // 脛骨近位の骨幹端の内側に片寄った、血のたまった部屋の集まり
  aneurysmal: {
    bone: "tibia",
    lumps: [
      [[-9, -30, 7], [11, 10, 11]],
      [[-19, -42, 4], [11, 11, 9]],
      [[-4, -45, 9], [10, 11, 9]],
      [[-1, -32, 13], [8, 8, 8]],
      [[-4, -58, 7], [8, 9, 8]],
      [[-18, -31, 0], [7, 8, 8]],
    ],
  },
  // 上腕骨近位の骨端。中に石灰化の粒
  chondroblastoma: {
    bone: "humerus",
    lumps: [[[10, 3, -1], [12, 10.5, 12]]],
    specks: [[4, 6, 8.5], [13, 8, 8.5], [16, 0, 7.5], [9, -3, 9.5], [3, 0, 7.5], [11, 3, 11], [18, 5, 5], [8, 10, 6]],
  },
  // 大腿骨の骨幹の髄腔から、外側の皮質を破って筋へ広がるかたまり
  ewing: {
    bone: "femur",
    lumps: [
      [[0, -190, 0], [9.5, 48, 9.5]],
      [[21, -188, 3], [17, 34, 19]],
    ],
  },
};
/** 玉ねぎの皮のような骨膜の新しい骨。各層の、骨幹の軸からの太さ (中央) 、上下の半分の長さ、覆う角度 (度。外の層ほど広く開けて、重なりを見せる) */
export const ONION = { center: [0.5, -190, 0] as Vec3, shaft: 13.2, layers: [[16.4, 56, 300], [18.8, 49, 235], [21.2, 42, 170]] as [radius: number, half: number, arc: number][] };
/** 動脈瘤様骨嚢腫で内側へ膨らんだ脛骨 */
export const expandedTibia = (side: Side): FractureSpec => ({ bone: `tibia_${side}`, bump: { center: [-19, -42, 9], dir: [-1, 0, 0.2], half: 0, radius: 30, rise: 11, swell: true, fine: true, amount: 1 }, fragments: [{ planes: [] }] });

/** 長い骨の 3 つの部分 (大腿骨遠位)。境目の高さは推定。shown の部分に色を付ける */
export const LONG_BONE_ZONES = { epiphysis: "#5fa8d3", metaphysis: "#e9b949", diaphysis: "#7fb77e" } as const;
export type LongBoneZone = keyof typeof LONG_BONE_ZONES;
export function longBoneZones(side: Side, shown: readonly LongBoneZone[]): FractureSpec {
  const above = (k: number) => [{ n: [0, 1, 0] as Vec3, k }];
  const part = (zone: LongBoneZone, planes: ReturnType<typeof above>) => ({ planes, ...(shown.includes(zone) && { tint: LONG_BONE_ZONES[zone] }) });
  return { bone: `femur_${side}`, fragments: [part("diaphysis", above(-335)), part("metaphysis", above(-383)), part("epiphysis", [])] };
}
