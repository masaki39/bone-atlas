import { proximalTibia, tibialShaftFracture } from "../fracture";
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

/** 下腿の全長を写す */
const SHANK = ["lateral_epicondyle_L", "medial_epicondyle_L", "lateral_malleolus_L", "medial_malleolus_L"];
const broken: SceneSpec = { fractures: tibialShaftFracture("L", { valgus: 8, external: 10, shortening: 12, lateral: 9, posterior: 5 }), soft: none };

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
  {
    id: "tibial-shaft-fracture",
    category: "trauma",
    topic: "injury",
    region: "knee",
    name_ja: "脛骨骨幹部骨折 (左、腓骨骨折を伴う)",
    name_en: "Tibial shaft fracture with a fibular fracture (left)",
    summary: "脛骨が遠位 1/3 の近くで斜めに折れ、腓骨も折れている。遠位の骨片は足といっしょに外へ傾いて外旋し、上へずれる。",
    points: ["脛骨の前内側は皮膚のすぐ下にあるので、開放骨折になりやすい (脛骨骨幹部骨折の 15% 以上)", "コンパートメント症候群に注意する。骨幹部骨折での頻度は 3〜11.5% と報告され、若い人に多い", "強い痛みが続く、足趾を他動的に伸ばすと痛むときは、早く疑って調べる"],
    groups: GROUPS,
    focus: SHANK,
    view: "anterior",
    measures: [],
    before: { soft: none },
    after: broken,
    beforeLabel: "骨折前",
    afterLabel: "骨折後",
    assumptions: ["骨折線の位置と向き、骨片のずれ (外反 8°、外旋 10°、短縮 12 mm、外側 9 mm、後方 5 mm) は図示のために決めた値", "足の骨は描いていない"],
    en: {
      name: "Tibial shaft fracture with a fibular fracture (left)",
      summary: "The tibia is broken obliquely near its distal third, and the fibula is broken as well. The distal fragments move with the foot: they tilt outwards, rotate externally and ride up.",
      points: ["The anteromedial tibia lies just under the skin, so open fractures are common (more than 15% of tibial shaft fractures)", "Watch for compartment syndrome: reported in 3–11.5% of shaft fractures, more often in younger people", "Suspect it early when severe pain persists or passive stretching of the toes hurts"],
      beforeLabel: "Before the fracture",
      afterLabel: "Fractured",
      assumptions: ["The position and direction of the fracture lines and the displacement (8° valgus, 10° external rotation, 12 mm shortening, 9 mm lateral, 5 mm posterior) are chosen for illustration", "The bones of the foot are not drawn"],
    },
  },
  {
    id: "tibial-shaft-nailing",
    category: "surgery",
    topic: "fixation",
    region: "knee",
    name_ja: "脛骨骨幹部骨折の髄内釘固定 (左)",
    name_en: "Intramedullary nailing of a tibial shaft fracture (left)",
    summary: "長さと回旋を合わせ、脛骨の関節面の前縁から髄腔に釘を通す。近位と遠位を横止めする。脛骨が整復されると、腓骨もほぼもとの位置に戻る。",
    points: ["転位のある骨幹部骨折の標準的な治療", "刺入点の目安は、正面では外側顆間結節のすぐ内側、側面では関節面の前縁。ずれると近位の骨片が傾く", "術後に膝の前の痛みが残ることが多い"],
    groups: GROUPS,
    focus: SHANK,
    view: "anterior",
    measures: [],
    before: broken,
    after: {
      fractures: tibialShaftFracture("L"),
      soft: none,
      ghost: ["tibia_L"],
      implants: [{ kind: "tibialNail", side: "L" }, ...([1, 2, 3, 4] as const).map((index) => ({ kind: "tibialLock" as const, side: "L" as const, index }))],
    },
    steps: (_, after) => [0, 1, 3].map((n) => ({ ...after, implants: after.implants!.slice(0, n) })),
    stepLabels: ["牽引して長さと回旋を合わせる", "関節面の前縁から髄内釘を通す", "近位を 2 本で横止めする", "遠位を 2 本で横止めする"],
    beforeLabel: "手術前",
    afterLabel: "固定後",
    assumptions: [STEP_ASSUMPTION, "骨折線の位置と骨片のずれ", "髄内釘の長さ・太さ (骨幹部で 10 mm)・近位の曲がりと横止めの位置は、このモデルの骨に合わせて決めた値"],
    en: {
      name: "Intramedullary nailing of a tibial shaft fracture (left)",
      summary: "Length and rotation are restored, and a nail is passed down the canal from the anterior edge of the tibial plateau. Screws lock it at both ends. Once the tibia is reduced, the fibula comes back close to its original position.",
      points: ["The standard treatment for displaced shaft fractures", "The entry point is just medial to the lateral tibial spine on the AP view and at the anterior edge of the plateau on the lateral view; a wrong entry tilts the proximal fragment", "Pain at the front of the knee often remains after surgery"],
      steps: ["Restore length and rotation with traction", "Pass the nail from the anterior edge of the plateau", "Lock the nail proximally with two screws", "Lock the nail distally with two screws"],
      beforeLabel: "Before surgery",
      afterLabel: "Fixed",
      assumptions: [STEP_ASSUMPTION_EN, "The position of the fracture lines and the displacement", "The length, diameter (10 mm in the shaft) and proximal bend of the nail and the position of the screws are chosen to fit this model"],
    },
  },
];
