import { femoralNeckFracture, intertrochantericFracture } from "../fracture";
import { m, STEP_ASSUMPTION, STEP_ASSUMPTION_EN, type ScenarioDef } from "../scenarioKit";
import type { SceneSpec } from "../scene";

/** 大腿骨近位部の骨折と手術 (左)。 */

const GROUPS = ["pelvis", "femur"];
/** 大腿骨の近位半分を大きく写す */
const FOCUS = ["ASIS_L", "femoral_head_apex_L", "greater_trochanter_L", "femoral_nail_end_L"];
const OVERLAYS: SceneSpec["overlays"] = ["neckShaftL"];
const none: SceneSpec["soft"] = { discs: false, cord: false };

const DISPLACED = intertrochantericFracture("L", { varus: 20, external: 30, shortening: 12, lateral: 10, lesser: 9 });
/** 整復後。小転子の骨片は少しずれたまま残る */
const REDUCED = intertrochantericFracture("L", { lesser: 4 });

const fractured: SceneSpec = { fractures: [DISPLACED], soft: none, overlays: OVERLAYS };
const nailed: SceneSpec = {
  fractures: [REDUCED],
  soft: none,
  ghost: ["femur_L", "hip_L"],
  implants: [{ kind: "femoralNail", side: "L" }, { kind: "femoralLag", side: "L" }, { kind: "femoralLock", side: "L" }],
  overlays: ["neckShaftL", "tipApexL"],
};

const NECK_DISPLACED = { tilt: 12, external: 40, shortening: 18, lateral: 4 };
const neckDisplaced: SceneSpec = { fractures: [femoralNeckFracture("L", NECK_DISPLACED)], soft: none, ghost: ["hip_L"] };
/** 骨頭がわずかに外反してはまり込んだ骨折 */
const neckImpacted: SceneSpec = { fractures: [femoralNeckFracture("L", { tilt: -6 })], soft: none, ghost: ["hip_L"] };

export const HIP_SCENARIOS: ScenarioDef[] = [
  {
    id: "intertrochanteric-fracture",
    category: "disease",
    region: "hip",
    name_ja: "大腿骨転子部骨折 (左、3 つの骨片)",
    name_en: "Intertrochanteric fracture of the femur (left, three-part)",
    summary: "骨折線は大転子から小転子へ向かう。骨頭側は内反し、骨幹は外旋して上へずれるので、脚は短く外を向く。小転子は別の骨片になっている。",
    points: ["内反すると頸体角が小さくなる", "小転子を含む後内側の骨片があると、内側の支えが失われて不安定になりやすい", "小転子の骨片は腸腰筋に引かれて内側・上方へずれる"],
    groups: GROUPS,
    focus: FOCUS,
    view: "anterior",
    measures: m("NSA-L"),
    before: { soft: none, overlays: OVERLAYS },
    after: fractured,
    beforeLabel: "骨折前",
    afterLabel: "骨折後",
    assumptions: ["骨折線の位置と向き、骨片のずれ (内反 20°、骨幹の外旋 30°、短縮 12 mm) は図示のために決めた値"],
    en: {
      name: "Intertrochanteric fracture of the femur (left, three-part)",
      summary: "The fracture runs from the greater to the lesser trochanter. The head and neck tilt into varus while the shaft rotates outwards and rides up, so the leg is short and turned out. The lesser trochanter is a separate fragment.",
      points: ["Varus tilt reduces the neck–shaft angle", "A posteromedial fragment with the lesser trochanter takes away the medial support and tends to make the fracture unstable", "The iliopsoas pulls the lesser trochanter medially and upwards"],
      beforeLabel: "Before the fracture",
      afterLabel: "Fractured",
      assumptions: ["The position of the fracture lines and the displacement (20° varus, 30° external rotation of the shaft, 12 mm shortening) are chosen for illustration"],
    },
  },
  {
    id: "intertrochanteric-nailing",
    category: "surgery",
    region: "hip",
    name_ja: "大腿骨転子部骨折の髄内釘固定 (左)",
    name_en: "Cephalomedullary nailing of an intertrochanteric fracture (left)",
    summary: "骨折を整復してから大転子の頂部より髄内釘を入れ、釘を通してラグスクリューを骨頭の中心へ進める。最後に遠位を横止めする。",
    points: ["先に整復する。整復が不十分なまま固定すると失敗しやすい", "刺入点は大転子の頂部か、そのすこし内側。外側から入れると内反しやすい", "ラグスクリュー先端の位置は TAD (先端と骨頭の頂点の距離を正面像と側面像で足したもの) で評価し、25 mm 未満を目安にする"],
    groups: GROUPS,
    focus: FOCUS,
    view: "anterior",
    measures: m("NSA-L"),
    before: fractured,
    after: nailed,
    steps: (before, after) => {
      const reduced: SceneSpec = { ...before, fractures: after.fractures, ghost: after.ghost };
      return [reduced, { ...reduced, implants: after.implants!.slice(0, 1) }, { ...after, implants: after.implants!.slice(0, 2) }];
    },
    stepLabels: ["牽引と内旋で整復する", "大転子の頂部から髄内釘を入れる", "ラグスクリューを骨頭の中心へ進める", "遠位を横止めする"],
    beforeLabel: "手術前",
    afterLabel: "固定後",
    assumptions: [STEP_ASSUMPTION, "骨折線の位置と骨片のずれ、整復後に残した小転子のずれ (4 mm)", "髄内釘の長さ (約 18 cm)・太さ・曲がりと、ラグスクリュー先端の位置は、このモデルの骨に合わせて決めた値"],
    en: {
      name: "Cephalomedullary nailing of an intertrochanteric fracture (left)",
      summary: "The fracture is reduced first. The nail then goes in at the tip of the greater trochanter, and a lag screw passes through it to the centre of the femoral head. A distal screw locks the nail.",
      points: ["Reduce first: fixing a poorly reduced fracture often fails", "The entry point is the tip of the greater trochanter or slightly medial to it; a lateral entry tends to leave varus", "The position of the lag screw is judged by the tip–apex distance (TAD: the distance from the tip to the apex of the head, added over the AP and lateral views); aim for less than 25 mm"],
      steps: ["Reduce with traction and internal rotation", "Insert the nail at the tip of the greater trochanter", "Advance the lag screw to the centre of the head", "Lock the nail distally"],
      beforeLabel: "Before surgery",
      afterLabel: "Fixed",
      assumptions: [STEP_ASSUMPTION_EN, "Position of the fracture lines, displacement, and the 4 mm left at the lesser trochanter", "Length (about 18 cm), diameter and bend of the nail and the position of the screw tip are chosen to fit this model"],
    },
  },
  {
    id: "femoral-neck-fracture",
    category: "disease",
    region: "hip",
    name_ja: "大腿骨頸部骨折 (左、転位型)",
    name_en: "Displaced femoral neck fracture (left)",
    summary: "関節包の中で頸部が折れ、骨頭は臼蓋に残ったまま、骨幹が外旋して上へずれる。脚は短く外を向く。",
    points: ["Garden 分類: I・II は転位が少なく、III・IV は転位がある。この図は転位のある型", "骨頭への血流は頸部に沿って届くので、転位すると途絶えやすく、癒合不全や骨頭壊死の原因になる", "高齢者の転位型には、人工骨頭や人工股関節がよく選ばれる"],
    groups: GROUPS,
    focus: FOCUS,
    view: "anterior",
    measures: m("LLD"),
    before: { soft: none, ghost: ["hip_L"] },
    after: neckDisplaced,
    beforeLabel: "骨折前",
    afterLabel: "骨折後",
    assumptions: ["骨折線の位置と向き、骨片のずれ (骨頭の内反 12°、骨幹の外旋 40°、短縮 18 mm) は図示のために決めた値"],
    en: {
      name: "Displaced femoral neck fracture (left)",
      summary: "The neck breaks inside the joint capsule. The head stays in the acetabulum while the shaft rotates outwards and rides up, so the leg is short and turned out.",
      points: ["Garden classification: types I and II are minimally displaced, III and IV are displaced. This figure shows a displaced type", "The blood supply of the head runs along the neck, so displacement tends to interrupt it and can lead to nonunion or osteonecrosis", "In older people, displaced fractures are often treated by hemiarthroplasty or total hip arthroplasty"],
      beforeLabel: "Before the fracture",
      afterLabel: "Fractured",
      assumptions: ["The position of the fracture and the displacement (12° varus of the head, 40° external rotation of the shaft, 18 mm shortening) are chosen for illustration"],
    },
  },
  {
    id: "femoral-neck-screws",
    category: "surgery",
    region: "hip",
    name_ja: "大腿骨頸部骨折のスクリュー固定 (左、転位の少ない型)",
    name_en: "Screw fixation of a minimally displaced femoral neck fracture (left)",
    summary: "転位の少ない骨折を、頸部に平行な 3 本のスクリューで固定する。下に 1 本、上に 2 本の逆三角形に並べる。",
    points: ["骨頭を残せるのは、主に転位の少ない骨折や若い患者", "3 本を平行に入れると、骨折部が圧迫されながら癒合できる", "3 本の間隔を広くとるほど安定する。上後方の 1 本は、頸部の後ろの皮質を破りやすいので注意する"],
    groups: GROUPS,
    focus: FOCUS,
    view: "anterior",
    measures: [],
    before: neckImpacted,
    after: { ...neckImpacted, ghost: ["hip_L", "femur_L"], implants: ([1, 2, 3] as const).map((index) => ({ kind: "femoralNeckScrew", side: "L", index })) },
    steps: (_, after) => [1, 2].map((n) => ({ ...after, implants: after.implants!.slice(0, n) })),
    stepLabels: ["下の 1 本を内側皮質の近くに入れる", "上後方の 1 本を入れる", "上前方の 1 本を入れて逆三角形にする"],
    beforeLabel: "手術前",
    afterLabel: "固定後",
    assumptions: [STEP_ASSUMPTION, "骨折線の位置と骨頭の外反 (6°)", "スクリューの間隔と先端の位置 (骨頭の面から 7 mm) は、このモデルの骨に収まるように決めた値"],
    en: {
      name: "Screw fixation of a minimally displaced femoral neck fracture (left)",
      summary: "Three screws parallel to the neck hold a minimally displaced fracture, one below and two above in an inverted triangle.",
      points: ["Keeping the head is mainly an option for minimally displaced fractures and for younger patients", "Parallel screws let the fracture compress as it heals", "The wider the screws are spread, the more stable the fixation; the posterosuperior screw easily breaches the back of the neck"],
      steps: ["Place the lower screw close to the medial cortex", "Add the posterosuperior screw", "Add the anterosuperior screw to complete the inverted triangle"],
      beforeLabel: "Before surgery",
      afterLabel: "Fixed",
      assumptions: [STEP_ASSUMPTION_EN, "Position of the fracture and valgus tilt of the head (6°)", "The spread of the screws and the distance of the tips from the surface of the head (7 mm) are chosen to fit this model"],
    },
  },
  {
    id: "hip-hemiarthroplasty",
    category: "surgery",
    region: "hip",
    name_ja: "人工骨頭置換術 (左、転位型の頸部骨折)",
    name_en: "Hip hemiarthroplasty for a displaced femoral neck fracture (left)",
    summary: "骨頭を取り出して頸部を切り、髄腔にステムを入れて人工骨頭をつけ、臼蓋に整復する。臼蓋の軟骨は残す。",
    points: ["頸部は小転子の少し上で切り、大転子は残す", "ステムの前捻と人工骨頭の高さで、脚長と安定性が決まる", "臼蓋も置き換えるものが人工股関節全置換術"],
    groups: GROUPS,
    focus: FOCUS,
    view: "anterior",
    measures: m("LLD"),
    before: neckDisplaced,
    after: {
      fractures: [femoralNeckFracture("L", { resected: true })],
      showResected: false,
      soft: none,
      ghost: ["hip_L", "femur_L"],
      implants: [{ kind: "hipStem", side: "L" }, { kind: "hipHead", side: "L" }],
    },
    steps: (before, after) => {
      const cut: SceneSpec = { ...before, ghost: after.ghost, fractures: [femoralNeckFracture("L", { ...NECK_DISPLACED, resected: true })] };
      const open: SceneSpec = { ...cut, showResected: false };
      return [cut, { ...open, implants: after.implants!.slice(0, 1) }, { ...open, implants: after.implants }];
    },
    stepLabels: ["骨頭を取り出し、頸部を切る", "ステムを髄腔に入れる", "人工骨頭をつける", "臼蓋に整復し、脚長を合わせる"],
    beforeLabel: "手術前",
    afterLabel: "置換後",
    assumptions: [STEP_ASSUMPTION, "骨折線の位置と骨片のずれ、頸部を切る高さと角度", "ステムの形と寸法は、このモデルの髄腔に合わせて決めた値。骨頭の中心と大きさはもとの骨頭と同じにした"],
    en: {
      name: "Hip hemiarthroplasty for a displaced femoral neck fracture (left)",
      summary: "The head is taken out and the neck is cut. A stem goes into the canal, a prosthetic head is fitted, and the hip is reduced. The cartilage of the acetabulum is kept.",
      points: ["The neck is cut a little above the lesser trochanter, and the greater trochanter is kept", "The anteversion of the stem and the height of the head set the leg length and the stability", "Replacing the acetabulum as well makes it a total hip arthroplasty"],
      steps: ["Remove the head and cut the neck", "Insert the stem into the canal", "Fit the prosthetic head", "Reduce the hip and match the leg length"],
      beforeLabel: "Before surgery",
      afterLabel: "Replaced",
      assumptions: [STEP_ASSUMPTION_EN, "Position of the fracture, displacement, and the height and angle of the neck cut", "The shape and size of the stem are chosen to fit the canal of this model; the centre and size of the head match the original"],
    },
  },
];
