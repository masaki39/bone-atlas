import { proximalTibia } from "../fracture";
import { m, STEP_ASSUMPTION, STEP_ASSUMPTION_EN, type ScenarioDef } from "../scenarioKit";
import type { SceneSpec } from "../scene";

/** 膝・下腿 (左)。 */

const GROUPS = ["pelvis", "femur", "leg"];
const WHOLE_LEG = ["ASIS_L", "greater_trochanter_L", "lateral_malleolus_L", "medial_malleolus_L"];
const KNEE = ["lateral_epicondyle_L", "medial_epicondyle_L", "tibial_plate4_L", "fibular_head_L"];
const none: SceneSpec["soft"] = { discs: false, cord: false };
const OVERLAYS: SceneSpec["overlays"] = ["legAxisL"];

/** 脛骨近位の内反と、荷重線を関節面の約 62% へ移す矯正 (度) */
const VARUS = 9;
const CORRECTION = 9;
const varus: SceneSpec = { fractures: proximalTibia("L", { varus: VARUS }), soft: none, overlays: OVERLAYS };

export const KNEE_SCENARIOS: ScenarioDef[] = [
  {
    id: "varus-knee",
    category: "disease",
    topic: "deformity",
    region: "knee",
    name_ja: "内反膝と荷重線 (左、O 脚)",
    name_en: "Varus knee and the weight-bearing line (left, bow leg)",
    summary: "骨頭の中心と足関節の中心を結ぶ荷重線が、膝のどこを通るかを見る。脛骨の近位が内反すると荷重線は内側へ移り、内側の関節面に荷重が集まる。",
    points: ["HKA (股関節・膝・足関節の中心のなす角) は 180° がまっすぐで、180° 未満が内反", "健常な成人の平均は 180° に近く、男性はやや内反寄り", "内反が強いほど内側の軟骨に負担がかかり、内側型の変形性膝関節症が進みやすい"],
    groups: GROUPS,
    focus: WHOLE_LEG,
    view: "anterior",
    measures: m("HKA-L", "WBL-L"),
    before: { soft: none, overlays: OVERLAYS },
    after: varus,
    beforeLabel: "もとの形",
    afterLabel: "内反膝",
    assumptions: ["脛骨近位の内反 9° は図示のために決めた値。実際には、大腿骨の形や関節裂隙の狭小化も内反に加わる", "もとの形は臥位の 1 体のもので、約 2° の外反。立って荷重したときの値とは異なる"],
    en: {
      name: "Varus knee and the weight-bearing line (left, bow leg)",
      summary: "The weight-bearing line joins the centre of the femoral head to the centre of the ankle. When the proximal tibia bends into varus, the line moves medially and the load concentrates on the medial side of the knee.",
      points: ["HKA is the angle between the centres of the hip, knee and ankle: 180° is straight and less than 180° is varus", "The average in healthy adults is close to 180°, with men slightly on the varus side", "The more varus the knee, the greater the load on the medial cartilage and the more likely medial osteoarthritis is to progress"],
      beforeLabel: "Original shape",
      afterLabel: "Varus knee",
      assumptions: ["The 9° varus of the proximal tibia is chosen for illustration. In patients, the shape of the femur and joint space narrowing also contribute", "The original shape comes from one person lying down and is about 2° valgus; values differ when standing"],
    },
  },
  {
    id: "high-tibial-osteotomy",
    category: "surgery",
    topic: "correction",
    region: "knee",
    name_ja: "高位脛骨骨切り術 (左、内側開大式)",
    name_en: "Medial opening-wedge high tibial osteotomy (left)",
    summary: "脛骨の内側から腓骨頭の先端の近くへ向けて骨を切り、外側の皮質を残して内側を開く。荷重線を外側へ移し、内側のプレートで固定する。",
    points: ["荷重線の目標には、関節面の内側縁から約 62% の点 (Fujisawa point) がよく使われる", "外側の皮質は 5〜10 mm 残して支点にする。ここが折れると固定が不安定になり、矯正が失われやすい", "関節を残せるので、内側だけが傷んだ、活動性の高い人に向く"],
    groups: GROUPS,
    focus: KNEE,
    view: "anterior",
    measures: m("HKA-L", "WBL-L"),
    before: varus,
    after: { fractures: proximalTibia("L", { varus: VARUS, opening: CORRECTION }), soft: none, overlays: OVERLAYS, implants: [{ kind: "tibialPlate", side: "L" }] },
    steps: (before, after) => [{ ...before, fractures: proximalTibia("L", { varus: VARUS, opening: 0 }) }, { ...after, implants: [] }],
    stepLabels: ["内側から外側の皮質の手前まで骨を切る", "内側を開いて荷重線を外側へ移す", "内側のプレートで固定する"],
    beforeLabel: "手術前",
    afterLabel: "矯正後",
    assumptions: [STEP_ASSUMPTION, "骨切りの線と支点の位置、開く角度 9° は、このモデルで荷重線が目標に近づくように決めた値", "プレートとスクリューの形と位置。脛骨粗面の後ろを通る前方の骨切り (二面骨切り) は描いていない。骨切りの線は、残す外側の皮質にも薄く見える"],
    en: {
      name: "Medial opening-wedge high tibial osteotomy (left)",
      summary: "The tibia is cut from the medial side towards the tip of the fibular head, leaving the lateral cortex intact, and opened medially. This moves the weight-bearing line laterally, and a medial plate holds the correction.",
      points: ["A common target for the weight-bearing line is about 62% of the plateau width from the medial edge (the Fujisawa point)", "The last 5–10 mm of the lateral cortex is kept as a hinge. If it breaks, the fixation becomes less stable and correction is easily lost", "It keeps the joint, so it suits active people with damage limited to the medial side"],
      steps: ["Cut from the medial side, stopping short of the lateral cortex", "Open the medial side to move the weight-bearing line laterally", "Fix with a medial plate"],
      beforeLabel: "Before surgery",
      afterLabel: "Corrected",
      assumptions: [STEP_ASSUMPTION_EN, "The cut, the position of the hinge and the 9° opening are chosen so that the weight-bearing line comes close to the target in this model", "The shape and position of the plate and screws. The second, anterior cut behind the tibial tuberosity (biplanar osteotomy) is not drawn, and a faint line of the cut is visible on the lateral cortex that is kept"],
    },
  },
];
