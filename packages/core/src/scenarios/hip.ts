import { acetabularDysplasia, femoralNeckFracture, femoralShaftFracture, hipResection, intertrochantericFracture, shiftedFemur } from "../fracture";
import { HIP_MIGRATION } from "../hip";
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

/** 大腿骨の全長を写す */
const SHAFT_FOCUS = ["femoral_nail_top_L", "greater_trochanter_L", "lateral_epicondyle_L", "medial_epicondyle_L"];
const shaftBroken: SceneSpec = { fractures: [femoralShaftFracture("L", { flexion: 14, abduction: 8, external: 12, shortening: 25, posterior: 6, wedge: 8 })], soft: none };

/** 股関節を大きく写す */
const JOINT_FOCUS = ["AIIS_L", "femoral_head_apex_L", "greater_trochanter_L", "lesser_trochanter_L"];
const arthritis: SceneSpec = {
  fractures: [shiftedFemur("L", HIP_MIGRATION)],
  soft: { ...none, hips: [{ side: "L", wear: 1, femurSpurs: 1, rimSpurs: 1 }] },
  ghost: ["hip_L"],
};
/** 寛骨臼形成不全: 被覆が減る角度と、骨切りで戻す角度 (度) */
const DYSPLASIA = 20;
const PAO_FOCUS = ["ASIS_L", "iliac_crest_top_L", "greater_trochanter_L", "ischial_tuberosity_L"];
const dysplastic: SceneSpec = { fractures: [acetabularDysplasia("L", { dysplasia: DYSPLASIA })], soft: none, overlays: ["centerEdgeL"] };
/** カップを入れる間、大腿骨をよける量 (外側, 上, 前) */
const RETRACTED: [number, number, number] = [16, -14, 6];

export const HIP_SCENARIOS: ScenarioDef[] = [
  {
    id: "intertrochanteric-fracture",
    category: "trauma",
    topic: "injury",
    region: "hip",
    name_ja: "大腿骨転子部骨折 (左、3 つの骨片)",
    name_en: "Intertrochanteric fracture of the femur (left, three-part)",
    summary: "骨折線は大転子から小転子へ向かう。骨頭側は内反し、骨幹は外旋して上へずれるので、脚は短く外を向く。小転子は別の骨片になっている。",
    points: ["内反すると頸体角が小さくなる", "小転子を含む後内側の骨片があると、内側の支えが失われて不安定になりやすい", "骨折線が近位内側から遠位外側へ向かう逆斜骨折も不安定", "大転子の下の外側の壁が薄いと、固定したあとにずれやすい", "小転子の骨片は腸腰筋に引かれて内側・上方へずれる"],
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
      points: ["Varus tilt reduces the neck–shaft angle", "A posteromedial fragment with the lesser trochanter takes away the medial support and tends to make the fracture unstable", "Reverse obliquity fractures, which run from proximal medial to distal lateral, are also unstable", "A thin lateral wall below the greater trochanter makes displacement after fixation more likely", "The iliopsoas pulls the lesser trochanter medially and upwards"],
      beforeLabel: "Before the fracture",
      afterLabel: "Fractured",
      assumptions: ["The position of the fracture lines and the displacement (20° varus, 30° external rotation of the shaft, 12 mm shortening) are chosen for illustration"],
    },
  },
  {
    id: "intertrochanteric-nailing",
    category: "surgery",
    topic: "fixation",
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
    category: "trauma",
    topic: "injury",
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
    topic: "fixation",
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
    topic: "arthroplasty",
    region: "hip",
    name_ja: "人工骨頭置換術 (左、転位型の頸部骨折)",
    name_en: "Hip hemiarthroplasty for a displaced femoral neck fracture (left)",
    summary: "骨頭を取り出して頸部を切り、髄腔にステムを入れて人工骨頭をつけ、臼蓋に整復する。臼蓋の軟骨は残す。",
    points: ["頸部は小転子の少し上で切り、大転子は残す", "ステムの前捻と人工骨頭の高さで、脚長と安定性が決まる", "ステムをセメントで固定すると、手術中も手術後も、ステム周囲の骨折が少ない", "臼蓋も置き換えるものが人工股関節全置換術。75 歳を超える人では、脱臼は全置換術の 5.3% に対し人工骨頭は 0.64% と少ない。再手術の割合に差はない", "残した臼蓋の軟骨と骨は、あとからすり減ることがある"],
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
      points: ["The neck is cut a little above the lesser trochanter, and the greater trochanter is kept", "The anteversion of the stem and the height of the head set the leg length and the stability", "Cementing the stem lowers the risk of fracture around it, both during and after surgery", "Replacing the acetabulum as well makes it a total hip arthroplasty. Over the age of 75, dislocation is rarer with a hemiarthroplasty (0.64% against 5.3%), and reoperation is no different", "The acetabulum that is left in place can wear over time"],
      steps: ["Remove the head and cut the neck", "Insert the stem into the canal", "Fit the prosthetic head", "Reduce the hip and match the leg length"],
      beforeLabel: "Before surgery",
      afterLabel: "Replaced",
      assumptions: [STEP_ASSUMPTION_EN, "Position of the fracture, displacement, and the height and angle of the neck cut", "The shape and size of the stem are chosen to fit the canal of this model; the centre and size of the head match the original"],
    },
  },
  {
    id: "femoral-shaft-fracture",
    category: "trauma",
    topic: "injury",
    region: "hip",
    name_ja: "大腿骨骨幹部骨折 (左、楔状の骨片あり)",
    name_en: "Femoral shaft fracture with a wedge fragment (left)",
    summary: "骨幹の中ほどが折れ、内側に楔状の第 3 骨片がある。近位の骨片は筋に引かれて屈曲・外転・外旋し、遠位は上へ引き上げられて脚が短くなる。",
    points: ["若い人では交通事故や転落などの高エネルギー外傷で起こることが多い", "同じ側の頸部骨折を 2〜6% に合併し、見逃されやすい。股関節の画像も必ず確かめる", "出血が多くなりやすいので、全身の状態と、ほかの外傷の評価を先に行う"],
    groups: GROUPS,
    focus: SHAFT_FOCUS,
    view: "anterior",
    measures: m("LLD"),
    before: { soft: none },
    after: shaftBroken,
    beforeLabel: "骨折前",
    afterLabel: "骨折後",
    assumptions: ["骨折の高さ、楔状の骨片の大きさ、骨片のずれ (近位の屈曲 14°・外転 8°・外旋 12°、短縮 25 mm) は図示のために決めた値"],
    en: {
      name: "Femoral shaft fracture with a wedge fragment (left)",
      summary: "The middle of the shaft is broken, with a third, wedge-shaped fragment on the medial side. Muscles pull the proximal fragment into flexion, abduction and external rotation, while the distal fragment is drawn upwards and the leg shortens.",
      points: ["In younger people it usually follows high-energy trauma such as a traffic accident or a fall from a height", "A femoral neck fracture on the same side accompanies 2–6% and is easily missed, so always check images of the hip", "Blood loss can be large: assess the general condition and other injuries first"],
      beforeLabel: "Before the fracture",
      afterLabel: "Fractured",
      assumptions: ["The level of the fracture, the size of the wedge and the displacement (proximal fragment 14° flexion, 8° abduction and 12° external rotation; 25 mm shortening) are chosen for illustration"],
    },
  },
  {
    id: "femoral-shaft-nailing",
    category: "surgery",
    topic: "fixation",
    region: "hip",
    name_ja: "大腿骨骨幹部骨折の順行性髄内釘固定 (左)",
    name_en: "Antegrade nailing of a femoral shaft fracture (left)",
    summary: "牽引して長さと回旋を合わせ、大転子の頂部から髄腔に長い釘を通す。近位と遠位を横止めして、短縮と回旋を防ぐ。",
    points: ["成人の骨幹部骨折の標準的な治療。骨折部を大きく開かずに固定できる", "回旋のずれが残りやすい。健側と 15° を超える差は回旋変形とされることが多いので、横止めの前後に確かめる", "大腿骨は前へ弯曲している。釘の弯曲が合わないと、先端が遠位の前方の皮質に当たる"],
    groups: GROUPS,
    focus: SHAFT_FOCUS,
    view: "anterior",
    measures: m("LLD"),
    before: shaftBroken,
    after: {
      fractures: [femoralShaftFracture("L", { wedge: 2 })],
      soft: none,
      ghost: ["femur_L", "hip_L"],
      implants: [{ kind: "femoralShaftNail", side: "L" }, ...([1, 2, 3] as const).map((index) => ({ kind: "femoralShaftLock" as const, side: "L" as const, index }))],
    },
    steps: (_, after) => [0, 1, 2].map((n) => ({ ...after, implants: after.implants!.slice(0, n) })),
    stepLabels: ["牽引して長さと回旋を合わせる", "大転子の頂部から髄内釘を通す", "近位を横止めする", "遠位を 2 本で横止めする"],
    beforeLabel: "手術前",
    afterLabel: "固定後",
    assumptions: [STEP_ASSUMPTION, "骨折の高さと骨片のずれ、整復後に残した楔状の骨片のずれ (2 mm)", "髄内釘の長さ・太さ (骨幹部で 10 mm) と横止めの位置は、このモデルの骨に合わせて決めた値。釘は骨の外形の中心に沿わせたので、実物の弯曲とは異なる"],
    en: {
      name: "Antegrade nailing of a femoral shaft fracture (left)",
      summary: "Traction restores the length and rotation, and a long nail is passed down the canal from the tip of the greater trochanter. Locking screws at both ends prevent shortening and rotation.",
      points: ["The standard treatment for shaft fractures in adults; it fixes the bone without opening the fracture widely", "Malrotation is easily left behind. A difference of more than 15° from the other side is often regarded as a torsional deformity, so check it before and after locking", "The femur is bowed forwards: if the curve of the nail does not match, its tip hits the anterior cortex distally"],
      steps: ["Restore length and rotation with traction", "Pass the nail from the tip of the greater trochanter", "Lock the nail proximally", "Lock the nail distally with two screws"],
      beforeLabel: "Before surgery",
      afterLabel: "Fixed",
      assumptions: [STEP_ASSUMPTION_EN, "The level and displacement of the fracture, and the 2 mm left at the wedge", "The length and diameter (10 mm in the shaft) of the nail and the position of the screws are chosen to fit this model. The nail follows the centre of the outer contour, so its curve differs from real nails"],
    },
  },
  {
    id: "hip-osteoarthritis",
    category: "disease",
    topic: "degenerative",
    region: "hip",
    name_ja: "変形性股関節症 (左)",
    name_en: "Hip osteoarthritis (left)",
    summary: "骨頭の中心を通る前額断。荷重のかかる外上方の軟骨がすり減って関節裂隙が狭くなり、骨頭が外上方へ寄る。骨頭と臼蓋の縁には骨棘ができる。",
    points: ["X 線像では、関節裂隙の狭小化・骨棘・骨硬化・骨嚢胞を見る", "裂隙がいちばん狭い所で 2 mm 以下になると、股関節の痛みと関連するという報告が多い", "日本では、寛骨臼形成不全に続いて起こるものが多い"],
    groups: GROUPS,
    focus: JOINT_FOCUS,
    section: { landmark: "femoral_head_center_L", plane: "coronal", fill: true },
    view: "anterior",
    measures: [],
    before: { soft: { ...none, hips: [{ side: "L" }] } },
    after: { ...arthritis, ghost: [] },
    beforeLabel: "正常",
    afterLabel: "変形性股関節症",
    assumptions: ["軟骨の形と厚さ、すり減る範囲、骨頭の移動 (約 2.4 mm)、骨棘の形と大きさは図示のために決めた値", "骨頭の扁平化、骨硬化、骨嚢胞は描いていない"],
    en: {
      name: "Hip osteoarthritis (left)",
      summary: "Coronal section through the centre of the head. Cartilage wears away in the superolateral, weight-bearing part of the joint. The joint space narrows, the head drifts up and outwards, and osteophytes form along the margins of the head and the acetabulum.",
      points: ["Radiographs show joint space narrowing, osteophytes, sclerosis and cysts", "A minimum joint space of 2 mm or less is associated with hip pain in many reports", "In Japan it often follows acetabular dysplasia"],
      beforeLabel: "Normal",
      afterLabel: "Osteoarthritis",
      assumptions: ["The shape and thickness of the cartilage, the area of wear, the migration of the head (about 2.4 mm) and the osteophytes are chosen for illustration", "Flattening of the head, sclerosis and cysts are not drawn"],
    },
  },
  {
    id: "total-hip-arthroplasty",
    category: "surgery",
    topic: "arthroplasty",
    region: "hip",
    name_ja: "人工股関節全置換術 (左)",
    name_en: "Total hip arthroplasty (left)",
    summary: "骨頭と頸部を切除し、臼蓋を削ってカップとライナーを、大腿骨の髄腔にステムを入れる。骨頭をつけて整復する。",
    points: ["カップの角度は外転角 40 ± 10°・前捻角 15 ± 10° (Lewinnek の範囲) が目安によく使われる", "ただし、この範囲に入っていても脱臼は起こる。脊椎と骨盤の動きや、ステムの前捻も合わせて考える", "ステムの深さと骨頭の長さで、脚長とオフセットを整える"],
    groups: GROUPS,
    focus: FOCUS,
    view: "anterior",
    measures: [],
    before: arthritis,
    after: {
      fractures: [hipResection("L")],
      showResected: false,
      soft: none,
      ghost: ["hip_L", "femur_L"],
      implants: [{ kind: "acetabularCup", side: "L", head: 32, label: true }, { kind: "hipStem", side: "L" }, { kind: "hipHead", side: "L", diameter: 32 }],
    },
    steps: (before, after) => {
      const cut: SceneSpec = { ...before, ghost: after.ghost, fractures: [hipResection("L", { head: HIP_MIGRATION, shaft: HIP_MIGRATION })], soft: { ...none, hips: [{ side: "L", wear: 1, rimSpurs: 1 }] } };
      const open: SceneSpec = { ...after, fractures: [hipResection("L", { head: HIP_MIGRATION, shaft: RETRACTED })], implants: [] };
      return [cut, open, ...[1, 2, 3].map((n) => ({ ...open, implants: after.implants!.slice(0, n) }))];
    },
    stepLabels: ["頸部を切り、骨頭を取り出す", "大腿骨をよけ、臼蓋の軟骨と骨棘を削る", "臼蓋にカップとライナーを入れる", "髄腔にステムを入れる", "ステムに骨頭をつける", "整復して脚長を確かめる"],
    beforeLabel: "手術前",
    afterLabel: "置換後",
    assumptions: [STEP_ASSUMPTION, "頸部を切る高さと角度、手術中に大腿骨をよける量", "カップ (外径約 52 mm)・ステム・骨頭 (32 mm) の形と寸法は、このモデルの骨に合わせて決めた値。関節の中心はもとの骨頭の中心と同じにした", "カップの角度は、このモデルの骨盤の向きを基準にした値"],
    en: {
      name: "Total hip arthroplasty (left)",
      summary: "The head and neck are removed. The acetabulum is reamed for a cup and liner, a stem goes into the femoral canal, and the hip is reduced with a new head.",
      points: ["An inclination of 40 ± 10° and an anteversion of 15 ± 10° (the Lewinnek zone) are commonly used targets for the cup", "Dislocation still happens inside this zone, so spinopelvic motion and the anteversion of the stem are considered as well", "The depth of the stem and the length of the head set the leg length and the offset"],
      steps: ["Cut the neck and remove the head", "Retract the femur and ream away the acetabular cartilage and osteophytes", "Insert the cup and liner", "Insert the stem into the canal", "Fit the head on the stem", "Reduce the hip and check the leg length"],
      beforeLabel: "Before surgery",
      afterLabel: "Replaced",
      assumptions: [STEP_ASSUMPTION_EN, "The height and angle of the neck cut, and how far the femur is retracted during surgery", "The shape and size of the cup (outer diameter about 52 mm), stem and head (32 mm) are chosen to fit this model; the centre of the joint matches the original head", "The cup angles refer to the pelvic position of this model"],
    },
  },
  {
    id: "acetabular-dysplasia",
    category: "disease",
    topic: "deformity",
    region: "hip",
    name_ja: "寛骨臼形成不全 (左)",
    name_en: "Acetabular dysplasia (left)",
    summary: "寛骨臼が浅く外側を向き、骨頭の外側が十分に覆われていない。体重が狭い範囲にかかり、軟骨が傷みやすい。",
    points: ["LCE 角は、骨頭の中心から上げた垂線と、寛骨臼の外側縁へ引いた線の角度。25〜40° が正常の目安", "20° 未満を形成不全、20〜25° を境界域とすることが多い", "被覆が足りないまま負担が続くと、若いうちから変形性股関節症に進むことがある"],
    groups: GROUPS,
    focus: PAO_FOCUS,
    view: "anterior",
    measures: m("LCE-L"),
    before: { soft: none, overlays: ["centerEdgeL"] },
    after: dysplastic,
    beforeLabel: "もとの形",
    afterLabel: "寛骨臼形成不全",
    assumptions: ["寛骨臼を骨頭の中心のまわりに 20° 回して、外側の被覆を減らしたもの。実際には、寛骨臼が浅い、骨頭が外側へずれる、前方の被覆も足りないなどの変化が加わる"],
    en: {
      name: "Acetabular dysplasia (left)",
      summary: "The acetabulum is shallow and faces laterally, leaving the lateral part of the femoral head uncovered. Load concentrates on a small area and the cartilage is prone to damage.",
      points: ["The LCE angle lies between a vertical line from the centre of the femoral head and a line to the lateral edge of the acetabulum; about 25–40° is normal", "Less than 20° is usually called dysplasia, and 20–25° borderline", "With continued overload, osteoarthritis may develop at a young age"],
      beforeLabel: "Original shape",
      afterLabel: "Acetabular dysplasia",
      assumptions: ["The acetabulum is rotated by 20° about the centre of the femoral head to reduce the lateral coverage. In patients, a shallow socket, lateral migration of the head and poor anterior coverage are often added"],
    },
  },
  {
    id: "periacetabular-osteotomy",
    category: "surgery",
    topic: "correction",
    region: "hip",
    name_ja: "寛骨臼周囲骨切り術 (左、PAO)",
    name_en: "Periacetabular osteotomy (left, PAO)",
    summary: "寛骨臼のまわりの坐骨・恥骨・腸骨・後柱を切り、寛骨臼を含む骨片を外側へ倒して骨頭を覆う。腸骨稜からのスクリューで固定する。",
    points: ["後柱の後ろ半分を残すので骨盤の輪が保たれ、固定が安定しやすい", "後柱を切る線が Y 軟骨を通るので、Y 軟骨が閉じてから行う", "軟骨がまだ保たれている 40 歳未満の股関節では、人工関節にならずに済む割合が 10 年で約 91%、20 年で約 68% と報告されている"],
    groups: GROUPS,
    focus: PAO_FOCUS,
    view: "anterior",
    measures: m("LCE-L"),
    before: dysplastic,
    after: {
      ...dysplastic,
      fractures: [acetabularDysplasia("L", { dysplasia: DYSPLASIA, correction: 18 })],
      ghost: ["hip_L"],
      implants: ([1, 2, 3] as const).map((index) => ({ kind: "paoScrew", side: "L", index })),
    },
    steps: (before, after) => [{ ...before, fractures: [acetabularDysplasia("L", { dysplasia: DYSPLASIA, correction: 3 })] }, { ...after, ghost: [], implants: [] }],
    stepLabels: ["坐骨・恥骨・腸骨・後柱を順に切り、骨片を動くようにする", "骨片を外側へ倒して骨頭を覆う", "腸骨稜から 3 本のスクリューで固定する"],
    beforeLabel: "手術前",
    afterLabel: "手術後",
    assumptions: [STEP_ASSUMPTION, "骨切りの線は平面で近似したもの。回す角度 18° は、LCE 角が正常の範囲に入るように決めた値", "骨片は骨頭の中心のまわりに外側へだけ回している。実際には前方の被覆も合わせて調整する", "スクリューの本数・位置・太さ"],
    en: {
      name: "Periacetabular osteotomy (left, PAO)",
      summary: "The ischium, pubis, ilium and posterior column are cut around the acetabulum. The fragment is tilted laterally to cover the femoral head and fixed with screws from the iliac crest.",
      points: ["The back half of the posterior column is left intact, which preserves the pelvic ring and makes the fixation more stable", "The posterior cut crosses the triradiate cartilage, so the operation waits until this cartilage has closed", "In patients under 40 with little cartilage damage, about 91% of hips avoid replacement for 10 years and about 68% for 20 years"],
      steps: ["Cut the ischium, pubis, ilium and posterior column in turn to free the fragment", "Tilt the fragment laterally to cover the femoral head", "Fix it with three screws from the iliac crest"],
      beforeLabel: "Before surgery",
      afterLabel: "After surgery",
      assumptions: [STEP_ASSUMPTION_EN, "The cuts are approximated by flat planes. The 18° rotation is chosen to bring the LCE angle into the normal range", "The fragment is only rotated laterally about the centre of the femoral head. In practice the anterior coverage is adjusted as well", "The number, position and diameter of the screws"],
    },
  },
];
