import { ankleFracture, calcanealFracture, FOOT_BONES } from "../fracture";
import { m, STEP_ASSUMPTION, STEP_ASSUMPTION_EN, type ScenarioDef } from "../scenarioKit";
import type { ImplantSpec, SceneSpec } from "../scene";

/** 足関節・足 (左)。 */

const GROUPS = ["leg", "foot"];
const FOCUS = ["fibular_plate1_L", "lateral_malleolus_L", "medial_malleolus_L"];
const none: SceneSpec["soft"] = { discs: false, cord: false };
const broken: SceneSpec = { fractures: ankleFracture("L", { external: 10, valgus: 5, lateral: 6, posterior: 2, shortening: 2 }), soft: none };
const LATERAL: ImplantSpec[] = [{ kind: "fibularLag", side: "L" }, { kind: "fibularPlate", side: "L" }];
const MEDIAL: ImplantSpec[] = ([1, 2] as const).map((index) => ({ kind: "malleolarScrew", side: "L", index }));

/** 踵骨は足の真横から見る。外果が関節面に重なるので腓骨を透かす */
const HEEL: SceneSpec = { soft: none, heading: 32, ghost: ["fibula_L"], overlays: ["boehlerL"] };
const HEEL_FOCUS = ["calcaneal_ant_process_L", "calcaneal_tuberosity_L", "calcaneal_plate1_L", "ankle_center_L"];
/** 真横から見ると背後に重なる右足 */
const OTHER_FOOT = ["tibia", "fibula", ...FOOT_BONES].map((b) => `${b}_R`);
const heelBroken: SceneSpec = { ...HEEL, fractures: [calcanealFracture("L", { depression: 5, tilt: 12, lateral: 4, rise: 1, varus: 5 })] };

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
  {
    id: "calcaneal-fracture",
    category: "trauma",
    topic: "injury",
    region: "ankle",
    name_ja: "踵骨骨折 (左、関節内の陥没型)",
    name_en: "Calcaneal fracture (left, intra-articular joint depression)",
    summary: "足を外側の真横から見る。踵骨の後距踵関節面が下へ沈み、前が下がって傾く。踵骨隆起は外側へずれて内反する。関節面が沈むので Böhler 角が小さくなる。",
    points: ["足根骨で最も多い骨折で、骨折全体の 1〜2%。約 75% は後距踵関節面に及ぶ。高い所からの転落で起こることが多い", "Böhler 角は、前方突起・後距踵関節面・踵骨隆起の最高点を結ぶ 2 本の線の角度。正常は 25〜40° で、関節面が沈むと小さくなり、負になることもある", "踵は横に広く、低くなる"],
    groups: GROUPS,
    focus: HEEL_FOCUS,
    hidden: OTHER_FOOT,
    view: "left",
    measures: m("BA-L"),
    before: HEEL,
    after: heelBroken,
    beforeLabel: "骨折前",
    afterLabel: "骨折後",
    assumptions: ["骨折線の位置、関節面の沈み込み (5 mm) と傾き (12°)、踵骨隆起のずれ (外側へ 4 mm、内反 5°) は図示のために決めた値", "外側の壁の膨らみと細かい骨片は描いていない。沈んだ関節面は、下の骨と重なっている"],
    en: {
      name: "Calcaneal fracture (left, intra-articular joint depression)",
      summary: "The foot seen directly from its lateral side. The posterior facet of the calcaneus is driven down and tilts forwards, and the tuberosity shifts laterally into varus. As the facet sinks, the Böhler angle falls.",
      points: ["It is the most common fracture of the tarsal bones and makes up 1–2% of all fractures. About 75% involve the posterior facet. Most follow a fall from a height", "The Böhler angle lies between two lines joining the highest points of the anterior process, the posterior facet and the tuberosity. It is normally 25–40°, and falls, even below zero, as the facet collapses", "The heel becomes wider and lower"],
      beforeLabel: "Before the fracture",
      afterLabel: "Fractured",
      assumptions: ["The fracture lines, the depression (5 mm) and tilt (12°) of the facet and the displacement of the tuberosity (4 mm laterally, 5° of varus) are chosen for illustration", "The bulge of the lateral wall and small fragments are not drawn. The depressed facet overlaps the bone below it"],
    },
  },
  {
    id: "calcaneal-plating",
    category: "surgery",
    topic: "fixation",
    region: "ankle",
    name_ja: "踵骨骨折のプレート固定 (左)",
    name_en: "Plating of a calcaneal fracture (left)",
    summary: "踵骨隆起の向きを戻し、沈んだ関節面を持ち上げる。関節面のすぐ下を内側の載距突起へ向かうスクリューで留め、外側のプレートで前後をつなぐ。",
    points: ["載距突起の骨片は距骨に付いてずれにくいので、スクリューを効かせる足場になる", "外側の L 字形の大きな切開では、創の合併症が最大 37%、感染が最大 20% と報告されている。小さな切開で行う方法が増えている", "手術をするかどうかは意見が分かれる。英国の試験では手術の利点が示されず、合併症と再手術は手術をした群に多かった"],
    groups: GROUPS,
    focus: HEEL_FOCUS,
    hidden: OTHER_FOOT,
    view: "left",
    measures: m("BA-L"),
    before: heelBroken,
    after: { ...HEEL, fractures: [calcanealFracture("L")], implants: [{ kind: "calcanealFacetScrews", side: "L" }, { kind: "calcanealPlate", side: "L" }], ghost: ["fibula_L", "calcaneus_L"] },
    steps: (_, after) => [
      { ...HEEL, fractures: [calcanealFracture("L", { depression: 5, tilt: 12 })] },
      { ...after, ghost: HEEL.ghost, implants: [] },
      { ...after, implants: after.implants!.slice(0, 1) },
    ],
    stepLabels: ["踵骨隆起のずれと内反を戻す", "沈んだ関節面を持ち上げる", "関節面の下を、載距突起へ向かうスクリューで留める", "外側のプレートで前後をつなぐ"],
    beforeLabel: "手術前",
    afterLabel: "固定後",
    assumptions: [STEP_ASSUMPTION, "骨折線の位置と骨片のずれ", "プレートの形と、スクリューの本数・位置・太さは、このモデルの骨に合わせて決めた値"],
    en: {
      name: "Plating of a calcaneal fracture (left)",
      summary: "The tuberosity is realigned and the depressed facet is lifted. Screws just under the facet, aimed at the sustentaculum tali on the medial side, hold it, and a lateral plate joins the front and back of the bone.",
      points: ["The sustentacular fragment tends to stay with the talus, so it gives the screws a firm hold", "Wound complications of up to 37% and infection of up to 20% are reported after the L-shaped extensile lateral approach. Smaller incisions are increasingly used", "Whether to operate is debated. A UK trial showed no benefit from surgery, with more complications and reoperations in the operated group"],
      steps: ["Correct the shift and varus of the tuberosity", "Lift the depressed facet", "Hold the facet with screws aimed at the sustentaculum tali", "Join the front and back with a lateral plate"],
      beforeLabel: "Before surgery",
      afterLabel: "Fixed",
      assumptions: [STEP_ASSUMPTION_EN, "The fracture lines and the displacement", "The shape of the plate and the number, position and diameter of the screws are chosen to fit this model"],
    },
  },
];
