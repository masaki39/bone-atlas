/**
 * 作図の線の色の意味 (`three/overlays.ts` が引く線)。種類を足したら、ここにも色と名前を書く
 * (`test/legend.test.ts` が、描いている色と合っているかを確かめる)。
 */
import { KYPHOSIS_RANGES, type OverlayKind } from "./scene";

/** 色 (`rrggbb`)・英語・日本語 */
type Line = readonly [color: string, en: string, ja: string];

const pauwels: readonly Line[] = [
  ["40c4ff", "Horizontal", "水平線"],
  ["ffa940", "Slope of the fracture line", "骨折線の傾き"],
  ["ffffff", "Load (body weight, straight down)", "荷重 (体重。真下)"],
  ["ff4d4f", "Shear force along the fracture", "骨折線に沿ってずらす力"],
  ["73d13d", "Compressive force across the fracture", "骨折面を押し付ける力"],
];
const lateralWall: readonly Line[] = [
  ["40c4ff", "Thickness of the lateral wall", "外側壁の厚さ"],
  ["ffffff", "3 cm below the ridge of the greater trochanter", "大転子の隆起から 3 cm 下"],
];
const ddh = (point: Line): readonly Line[] => [["7fb4ff", "Reference lines on the pelvis", "骨盤の基準線"], point];
const capitellum: Line = ["ffd666", "Center of the capitellum", "上腕骨小頭の中心"];

export const LINE_LEGEND: Record<OverlayKind, readonly Line[]> = {
  ...(Object.fromEntries(KYPHOSIS_RANGES.map((r) => [`LK-${r}`, [["73d13d", "Local kyphosis: endplates above and below", "局所後弯: 上下の終板"]]])) as unknown as Record<`LK-${(typeof KYPHOSIS_RANGES)[number]}`, readonly Line[]>),
  pelvic: [
    ["ffa940", "Pelvic incidence (PI)", "骨盤形態角 (PI)"],
    ["40c4ff", "S1 endplate and sacral slope (SS)", "S1 の上面と仙骨傾斜角 (SS)"],
    ["73d13d", "Vertical for pelvic tilt (PT)", "骨盤傾斜角 (PT) を測る垂線"],
    ["8c8c8c", "Axis through both femoral heads", "左右の骨頭を結ぶ軸"],
  ],
  lordosis: [["f759ab", "Lumbar lordosis (LL): top of L1 and top of S1", "腰椎前弯 (LL): L1 と S1 の上面"]],
  kyphosis: [["73d13d", "Thoracic kyphosis (TK): top of T4 and bottom of T12", "胸椎後弯 (TK): T4 の上面と T12 の下面"]],
  sva: [["ffd666", "Plumb line from C7 and its distance from S1 (SVA)", "C7 からの垂線と、S1 からの距離 (SVA)"]],
  cobbT12L2: [["36cfc9", "Cobb angle: top of T12 and bottom of L2", "Cobb 角: T12 の上面と L2 の下面"]],
  coronal: [["36cfc9", "Cobb angle: the two most tilted endplates", "Cobb 角: 最も傾いた 2 つの終板"]],
  cervical: [
    ["9254de", "Cervical lordosis: bottom of C2 and bottom of C7", "頸椎前弯: C2 と C7 の下面"],
    ["ffd666", "Plumb line from C2 (cSVA)", "C2 からの垂線 (cSVA)"],
  ],
  atlantoaxial: [
    ["ff7875", "Gap in front of the dens (ADI)", "歯突起の前のすき間 (ADI)"],
    ["40c4ff", "Space behind the dens (PADI)", "歯突起の後ろの広さ (PADI)"],
  ],
  mcrae: [["40c4ff", "McRae line across the foramen magnum", "McRae 線 (大後頭孔の前後の縁)"]],
  legLength: [["ffa940", "Leg length: femoral head to ankle", "脚の長さ: 骨頭から足関節"]],
  legAxisL: [
    ["ffa940", "Weight-bearing line: femoral head to ankle", "荷重線: 骨頭から足関節"],
    ["40c4ff", "Tibial joint surface", "脛骨の関節面"],
  ],
  symphysis: [["ffa940", "Width of the pubic symphysis", "恥骨結合の幅"]],
  ulnarVarianceL: [
    ["ffa940", "Level of the radius at its ulnar corner", "橈骨の尺側の角の高さ"],
    ["40c4ff", "Level of the ulnar head", "尺骨頭の高さ"],
  ],
  femoralVersionL: [
    ["ffa940", "Axis of the femoral neck", "大腿骨頸部の軸"],
    ["40c4ff", "Transverse axis of the knee (through the epicondyles)", "膝の横軸 (内外の上顆を結ぶ線)"],
  ],
  neckShaftL: [
    ["ffa940", "Axis of the neck", "頸部の軸"],
    ["40c4ff", "Axis of the shaft", "骨幹の軸"],
  ],
  tipApexL: [["ff7875", "Screw tip to the apex of the head (TAD)", "スクリューの先端から骨頭の頂点 (TAD)"]],
  pauwels1L: pauwels,
  pauwels2L: pauwels,
  pauwels3L: pauwels,
  lateralWallA1L: lateralWall,
  lateralWallA2L: lateralWall,
  centerEdgeL: [
    ["40c4ff", "Vertical through the center of the head", "骨頭の中心を通る垂線"],
    ["ffa940", "Center of the head to the edge of the socket", "骨頭の中心から臼蓋の縁"],
  ],
  ilioischialL: [["40c4ff", "Ilioischial line", "腸骨坐骨線"]],
  ilioischialBrokenL: [["40c4ff", "Ilioischial line", "腸骨坐骨線"]],
  kleinL: [["40c4ff", "Klein line along the top of the neck", "Klein 線 (頸部の上の縁)"]],
  alphaL: [
    ["ffd666", "Circle fitted to the head", "骨頭に合わせた円"],
    ["40c4ff", "Axis of the neck", "頸部の軸"],
    ["ffa940", "To the point where the bone leaves the circle", "骨が円から外れ始める点へ"],
  ],
  croweL: [
    ["40c4ff", "Height of the normal side, and 50, 75 and 100% of the head above it", "正常側の高さと、骨頭の 50・75・100% 上の線"],
    ["ffd666", "Height of the displaced side", "ずれた側の高さ"],
  ],
  ihdiL: ddh(["ffd666", "H-point whose position is read", "位置を読む H 点"]),
  tonnisDdhL: ddh(["ffd666", "Ossific nucleus whose position is read", "位置を読む骨端核"]),
  meyerding: [
    ["40c4ff", "Top of S1 divided into quarters", "S1 の上面を 4 等分した線"],
    ["ffd666", "Back edge of L5 dropped onto S1", "L5 の後ろの縁から S1 へ下ろした線"],
  ],
  radiocapitellarL: [["40c4ff", "Axis of the radial neck", "橈骨頸部の軸"], capitellum],
  humeralLineL: [["40c4ff", "Anterior humeral line", "上腕骨の前縁の線"], capitellum],
  humeralNeckL: [
    ["40c4ff", "Axis of the shaft", "骨幹の軸"],
    ["ffa940", "Axis of the head", "骨頭の軸"],
  ],
  carryingL: [
    ["40c4ff", "Axis of the upper arm", "上腕の軸"],
    ["ffa940", "Axis of the forearm", "前腕の軸"],
  ],
  wristL: [
    ["ffa940", "Volar tilt; dashed: square to the shaft", "掌側傾斜。破線は骨幹に直角の線"],
    ["40c4ff", "Radial inclination; dashed: square to the shaft", "尺側傾斜。破線は骨幹に直角の線"],
  ],
  acromiohumeralL: [["ffa940", "Acromion to humeral head (AHD)", "肩峰から骨頭 (AHD)"]],
  coracoclavicularL: [["ffa940", "Coracoid to clavicle (CC distance)", "烏口突起から鎖骨 (烏口鎖骨間距離)"]],
  shoulderCenterL: [["40c4ff", "Shift of the center of rotation", "回転中心の移動"]],
  patellaHeightL: [
    ["40c4ff", "Insall–Salvati: length of the patella", "Insall–Salvati 比: 膝蓋骨の長さ"],
    ["ffa940", "Insall–Salvati: length of the patellar tendon", "Insall–Salvati 比: 膝蓋腱の長さ"],
    ["73d13d", "Caton–Deschamps: length of the articular surface", "Caton–Deschamps 比: 関節面の長さ"],
    ["f759ab", "Caton–Deschamps: articular surface to the tibia", "Caton–Deschamps 比: 関節面から脛骨"],
  ],
  boehlerL: [
    ["ffa940", "Anterior process to the posterior facet", "前方突起から後距骨関節面"],
    ["40c4ff", "Tuberosity to the posterior facet", "踵骨隆起から後距骨関節面"],
  ],
  halluxL: [
    ["ffa940", "Axis of the first metatarsal; dashed: axis of the toe", "第 1 中足骨の軸。破線は母趾の軸"],
    ["40c4ff", "Axis of the second metatarsal", "第 2 中足骨の軸"],
  ],
};
