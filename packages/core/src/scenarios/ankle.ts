import { ankleFracture } from "../fracture";
import { STEP_ASSUMPTION, STEP_ASSUMPTION_EN, type ScenarioDef } from "../scenarioKit";
import type { ImplantSpec, SceneSpec } from "../scene";

/** 足関節・足 (左)。 */

const GROUPS = ["leg", "foot"];
const FOCUS = ["fibular_plate1_L", "lateral_malleolus_L", "medial_malleolus_L"];
const none: SceneSpec["soft"] = { discs: false, cord: false };
const broken: SceneSpec = { fractures: ankleFracture("L", { external: 10, valgus: 5, lateral: 6, posterior: 2, shortening: 2 }), soft: none };
const LATERAL: ImplantSpec[] = [{ kind: "fibularLag", side: "L" }, { kind: "fibularPlate", side: "L" }];
const MEDIAL: ImplantSpec[] = ([1, 2] as const).map((index) => ({ kind: "malleolarScrew", side: "L", index }));

export const ANKLE_SCENARIOS: ScenarioDef[] = [
  {
    id: "ankle-fracture",
    category: "trauma",
    topic: "injury",
    region: "ankle",
    name_ja: "足関節両果骨折 (左、Weber B)",
    name_en: "Bimalleolar ankle fracture (left, Weber B)",
    summary: "外果が脛腓靱帯結合の高さで斜めに、内果が横に折れている。距骨は両方の骨片といっしょに外側へずれ、外旋する。",
    points: ["足が回外した状態で外旋の力が加わる型 (Weber B) が最も多く、足関節骨折の最大 80% を占める", "距骨が外側へずれると脛骨と接する面積が減り、軟骨にかかる圧が高くなる", "外果だけの骨折に見えても、内側の関節裂隙が 4 mm を超えて広がっていれば三角靱帯の断裂を疑う。両果骨折と同じく不安定と考える"],
    groups: GROUPS,
    focus: FOCUS,
    view: "anterior",
    measures: [],
    before: { soft: none },
    after: broken,
    beforeLabel: "骨折前",
    afterLabel: "骨折後",
    assumptions: ["骨折線の位置と向き、ずれ (外旋 10°、外反 5°、外側 6 mm、後方 2 mm、外果の短縮 2 mm) は図示のために決めた値", "靱帯と、後果の骨折は描いていない"],
    en: {
      name: "Bimalleolar ankle fracture (left, Weber B)",
      summary: "The lateral malleolus is broken obliquely at the level of the syndesmosis and the medial malleolus transversely. The talus shifts laterally and rotates externally together with both fragments.",
      points: ["External rotation on a supinated foot (Weber B) is the most common pattern, making up as many as 80% of ankle fractures", "Lateral shift of the talus reduces its contact area with the tibia and raises the pressure on the cartilage", "Even if only the lateral malleolus looks broken, suspect a deltoid ligament rupture when the medial clear space is wider than 4 mm. It is as unstable as a bimalleolar fracture"],
      beforeLabel: "Before the fracture",
      afterLabel: "Fractured",
      assumptions: ["The fracture lines and the displacement (10° external rotation, 5° valgus, 6 mm lateral, 2 mm posterior, 2 mm shortening of the lateral malleolus) are chosen for illustration", "Ligaments and a posterior malleolar fracture are not drawn"],
    },
  },
  {
    id: "ankle-fixation",
    category: "surgery",
    topic: "fixation",
    region: "ankle",
    name_ja: "足関節両果骨折の骨接合術 (左)",
    name_en: "Fixation of a bimalleolar ankle fracture (left)",
    summary: "外果の長さと回旋を戻して距骨をもとの位置に収め、ラグスクリューとプレートで固定する。内果は 2 本のスクリューで締める。",
    points: ["外果は、骨折面を締めるラグスクリューと、それを守る中和プレートの組み合わせが最もよく行われる", "内果には、骨折面に直角に 2 本のスクリューを平行に入れる", "固定のあとに、外果をフックで引いて脛腓靱帯結合の安定性を確かめる (フックテスト)"],
    groups: GROUPS,
    focus: FOCUS,
    view: "anterior",
    measures: [],
    before: broken,
    after: { fractures: ankleFracture("L"), soft: none, ghost: ["tibia_L", "fibula_L"], implants: [...LATERAL, ...MEDIAL] },
    steps: (_, after) => [{ ...after, implants: [] }, { ...after, implants: LATERAL }],
    stepLabels: ["外果の長さと回旋を戻し、距骨をもとの位置に収める", "外果をラグスクリューとプレートで固定する", "内果を 2 本のスクリューで締める"],
    beforeLabel: "手術前",
    afterLabel: "固定後",
    assumptions: [STEP_ASSUMPTION, "骨折線の位置と骨片のずれ", "プレートとスクリューの位置・長さ・太さは、このモデルの骨に合わせて決めた値"],
    en: {
      name: "Fixation of a bimalleolar ankle fracture (left)",
      summary: "Restoring the length and rotation of the lateral malleolus brings the talus back into place. A lag screw and a plate hold the fibula, and two screws compress the medial malleolus.",
      points: ["For the lateral malleolus, a lag screw across the fracture protected by a neutralization plate is the most common technique", "Two parallel screws are placed perpendicular to the medial malleolar fracture", "After fixation, the fibula is pulled with a hook to check that the syndesmosis is stable (hook test)"],
      steps: ["Restore the length and rotation of the lateral malleolus and bring the talus back into place", "Fix the lateral malleolus with a lag screw and a plate", "Compress the medial malleolus with two screws"],
      beforeLabel: "Before surgery",
      afterLabel: "Fixed",
      assumptions: [STEP_ASSUMPTION_EN, "The position of the fracture lines and the displacement", "The position, length and diameter of the plate and screws are chosen to fit this model"],
    },
  },
];
