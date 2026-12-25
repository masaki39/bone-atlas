import type { Landmark, Vec3 } from "./types";

/*
 * 上位頸椎 (C1・C2) の派生ランドマーク。
 * pipeline は C1 の前弓・外側塊や歯突起の点を出さないので、骨のメッシュから引いた点をここに持つ
 * (test/upperCervical.test.ts が、骨の表面・内側にあることを確かめる)。
 * manifest.json か landmarks.manual.json に同じ ID があれば、そちらを使う。
 */

const p = (id: string, bone: string, name_en: string, name_ja: string, position: Vec3): Landmark => ({ id, bone, name_en, name_ja, position, method: "auto" });

/** 正中 (x = −1) と、スクリュー・関節面の左右の点。mm、atlas 座標。 */
export const UPPER_CERVICAL_LANDMARKS: Landmark[] = [
  // 正中矢状面と骨の表面の交点。歯突起と前弓は同じ高さ (y = 659) で測る
  p("C1_arch_post", "C1", "C1 anterior arch, posterior surface", "C1前弓後面", [-1, 659, 3.5]),
  p("C2_dens_ant", "C2", "Dens, anterior surface", "歯突起前面", [-1, 659, 2.6]),
  // C1 高位の脊柱管の前壁は歯突起の後面 (骨は C2)
  p("C1_canal_ant", "C2", "Dens, posterior surface (anterior canal wall at C1)", "歯突起後面 (C1高位の脊柱管前壁)", [-1, 659, -8.5]),
  p("C1_canal_post", "C1", "C1 posterior arch, anterior surface", "C1後弓前面", [-1, 658, -30]),
  // 歯突起基部の骨折線の上と下 (後面)
  p("C2_dens_base_post", "C2", "Dens base, posterior surface", "歯突起基部後面", [-1, 657, -7.6]),
  p("C2_neck_post", "C2", "C2 body below the dens, posterior surface", "C2椎体上部後面", [-1, 650, -7.5]),
  // 環軸関節の外側縁 (C1 下関節面 / C2 上関節面)
  p("C1_facet_lat_L", "C1", "C1 lateral mass, lateral edge, left", "C1外側塊外側縁(左)", [22.5, 652.8, -6]),
  p("C1_facet_lat_R", "C1", "C1 lateral mass, lateral edge, right", "C1外側塊外側縁(右)", [-24, 652.8, -6]),
  p("C2_facet_lat_L", "C2", "C2 superior facet, lateral edge, left", "C2上関節面外側縁(左)", [20.7, 648, -4]),
  p("C2_facet_lat_R", "C2", "C2 superior facet, lateral edge, right", "C2上関節面外側縁(右)", [-22.3, 648, -4]),
  p("C2_dens_tip", "C2", "Tip of the dens", "歯突起の先端", [-1, 667, -3.5]),
  // 大後頭孔の前と後ろの縁。後頭骨 (soft.structures の occiput) は環椎と一緒に動くので、C1 の点として持つ
  p("basion", "C1", "Basion (front edge of the foramen magnum)", "大後頭孔の前縁 (basion)", [-1, 677.1, 0]),
  p("opisthion", "C1", "Opisthion (back edge of the foramen magnum)", "大後頭孔の後縁 (opisthion)", [-1, 671.6, -40]),
  // 頭蓋骨 (soft.structures の skull) の頭頂と、乳様突起の先。頭蓋骨も環椎と一緒に動く
  p("skull_vertex", "C1", "Vertex of the skull", "頭頂", [2.1, 825, 1.8]),
  p("mastoid_L", "C1", "Tip of the mastoid process, left", "乳様突起の先(左)", [43.4, 675, -14.4]),
  p("mastoid_R", "C1", "Tip of the mastoid process, right", "乳様突起の先(右)", [-44.8, 674.5, -14.5]),
  // C1 外側塊スクリュー: 後弓の付け根の下から入り、内側 20°・頭側 30°、骨内 18 mm (向きと長さは、このモデルの骨に収まるように決めた推定)
  p("C1_lateral_mass_L", "C1", "C1 lateral mass screw entry, left", "C1外側塊スクリュー刺入点(左)", [18.96, 655.62, -14.67]),
  p("C1_lms_tip_L", "C1", "C1 lateral mass screw tip, left", "C1外側塊スクリュー先端(左)", [13.06, 663.19, 1.56]),
  p("C1_lateral_mass_R", "C1", "C1 lateral mass screw entry, right", "C1外側塊スクリュー刺入点(右)", [-20.28, 655.6, -14.72]),
  p("C1_lms_tip_R", "C1", "C1 lateral mass screw tip, right", "C1外側塊スクリュー先端(右)", [-14.3, 663.26, 1.71]),
  // 歯突起スクリュー: C2 椎体の前下縁から歯突起の先端へ (位置は、このモデルの骨に収まるように決めた推定)
  p("odontoid_screw_entry", "C2", "Odontoid screw entry", "歯突起スクリュー刺入点", [-1, 635.2, 6]),
  p("odontoid_screw_tip", "C2", "Odontoid screw tip", "歯突起スクリュー先端", [-1, 665, -5]),
];

/** 後頭骨のプレート (正中)。骨の面の上の点と、外への向き。2〜4 にスクリューを入れる。位置は推定 */
export const OCCIPITAL_PLATE: { at: Vec3; out: Vec3; screw?: boolean }[] = [
  { at: [-1, 701, -87], out: [0, -0.68, -0.733] },
  { at: [-1, 697, -83.1], out: [0, -0.659, -0.752], screw: true },
  { at: [-1, 692.5, -79.7], out: [0, -0.65, -0.76], screw: true },
  { at: [-1, 688, -73.8], out: [0, -0.878, -0.479], screw: true },
  { at: [-1, 684, -66.4], out: [0, -0.86, -0.51] },
];
/** スクリューが骨に入る長さ (mm)。このモデルの正中の厚さ (7.7〜10.8 mm) に収まる値 (推定) */
export const OCCIPITAL_SCREW = 7.5;
/** ロッドの受けの、正中からの距離と、骨の面の上の点の高さ・前後 (mm)。推定 */
export const OCCIPITAL_ARM = { l: 14, u: 688, a: -72, out: [0, -0.77, -0.638] as Vec3 };

/**
 * 左の翼状靱帯の通り道 (歯突起の先の横 → 後頭顆の内側) と太さの半径、
 * 裂離する後頭顆の内側の範囲 (箱と斜めの面 n·p > k) とずれ。位置・大きさ・ずれは、このモデルの骨に合わせた推定
 */
export const ALAR = { from: [2, 663.5, -6.4] as Vec3, to: [14, 672.8, -6.8] as Vec3, radius: 2 };
export const CONDYLE_CHIP = { n: [-0.865, -0.5, 0] as Vec3, k: -348.8, x: 6, y: 677.5, back: -16, front: -2.5, shift: [-3, -1.6, 0] as Vec3 };
/** 左の点を、歯突起の中心 (x = −0.75) で右へ映す */
export const mirrorAtDens = ([x, y, z]: Vec3): Vec3 => [-1.5 - x, y, z];
