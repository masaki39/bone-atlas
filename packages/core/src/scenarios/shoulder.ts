import { proximalHumerusFracture } from "../fracture";
import { m, STEP_ASSUMPTION, STEP_ASSUMPTION_EN, type ScenarioDef } from "../scenarioKit";
import type { SceneSpec } from "../scene";

/** 肩・上腕 (左)。 */

const GROUPS = ["shoulder"];
const FOCUS = ["greater_tuberosity_L", "humeral_head_apex_L", "humeral_plate6_L"];
const none: SceneSpec["soft"] = { discs: false, cord: false };
const OVERLAYS: SceneSpec["overlays"] = ["humeralNeckL"];
const broken: SceneSpec = { fractures: [proximalHumerusFracture("L", { varus: 25, tuberosity: 10, medial: 11, shortening: 5 })], soft: none, overlays: OVERLAYS };

export const SHOULDER_SCENARIOS: ScenarioDef[] = [
  {
    id: "proximal-humerus-fracture",
    category: "trauma",
    topic: "injury",
    region: "shoulder",
    name_ja: "上腕骨近位端骨折 (左、3 つの骨片)",
    name_en: "Proximal humerus fracture (left, three-part)",
    summary: "外科頸と大結節で折れ、骨頭・大結節・骨幹の 3 つに分かれている。骨頭は内反し、大結節は後上方へ、骨幹は前内側へずれる。",
    points: ["骨折全体の 5〜6% を占め、高齢者では 3 番目に多い骨折。多くは転倒で起こる", "大結節は腱板に後上方へ、骨幹は大胸筋に前内側へ引かれる", "ずれが小さければ手術をしないのが基本。ずれのある骨折でも、大規模な試験 (ProFHER) では多くの患者で手術の成績が上回らなかった"],
    groups: GROUPS,
    focus: FOCUS,
    view: "anterior",
    measures: m("HNSA-L"),
    before: { soft: none, overlays: OVERLAYS },
    after: broken,
    beforeLabel: "骨折前",
    afterLabel: "骨折後",
    assumptions: ["骨折線の位置と、骨片のずれ (骨頭の内反 25°、大結節 10 mm、骨幹の前内側へのずれ 11 mm、短縮 5 mm) は図示のために決めた値", "腱板などの軟部組織は描いていない"],
    en: {
      name: "Proximal humerus fracture (left, three-part)",
      summary: "The bone is broken through the surgical neck and the greater tuberosity into three parts: head, greater tuberosity and shaft. The head tilts into varus, the tuberosity moves up and back, and the shaft moves forward and medially.",
      points: ["It makes up 5–6% of all fractures and is the third most common fracture in older adults, usually after a fall", "The rotator cuff pulls the greater tuberosity up and back, and the pectoralis major pulls the shaft forward and medially", "Fractures with little displacement are usually treated without surgery. Even for displaced fractures, a large trial (ProFHER) found no better outcome with surgery for most patients"],
      beforeLabel: "Before the fracture",
      afterLabel: "Fractured",
      assumptions: ["The fracture lines and the displacement (25° varus of the head, 10 mm for the tuberosity, 11 mm anteromedial shift and 5 mm shortening of the shaft) are chosen for illustration", "The rotator cuff and other soft tissues are not drawn"],
    },
  },
  {
    id: "proximal-humerus-plating",
    category: "surgery",
    topic: "fixation",
    region: "shoulder",
    name_ja: "上腕骨近位端骨折のプレート固定 (左)",
    name_en: "Plating of a proximal humerus fracture (left)",
    summary: "骨頭の内反を戻し、大結節と骨幹をもとの位置に合わせて、外側のロッキングプレートで固定する。",
    points: ["プレートは結節間溝の 5〜10 mm 外側、大結節の先端の 15〜20 mm 下に置く。高すぎると肩を上げたときに肩峰に当たる", "いちばん下の骨頭スクリュー (calcar スクリュー) は内側の頸部に沿わせる。骨頭が再び内反するのを防ぐ", "骨頭を貫くスクリューの関節内への突出 (5〜20%) と骨頭壊死 (4〜33%) がおもな合併症"],
    groups: GROUPS,
    focus: FOCUS,
    view: "anterior",
    measures: m("HNSA-L"),
    before: broken,
    after: { fractures: [proximalHumerusFracture("L")], soft: none, overlays: OVERLAYS, ghost: ["humerus_L"], implants: [{ kind: "humeralPlate", side: "L" }, { kind: "humeralHeadScrews", side: "L" }] },
    steps: (_, after) => [{ ...after, ghost: [], implants: [] }, { ...after, implants: [{ kind: "humeralPlate", side: "L" }] }],
    stepLabels: ["骨頭の内反を戻し、大結節と骨幹を合わせる", "プレートを外側に当て、骨幹にスクリューで留める", "骨頭へロッキングスクリューを入れる"],
    beforeLabel: "手術前",
    afterLabel: "固定後",
    assumptions: [STEP_ASSUMPTION, "骨折線の位置と骨片のずれ", "プレートの形と、スクリューの本数・向き・長さ・太さは、このモデルの骨に合わせて決めた値", "腱板に掛けてプレートに結ぶ糸は描いていない"],
    en: {
      name: "Plating of a proximal humerus fracture (left)",
      summary: "The varus tilt of the head is corrected, the greater tuberosity and shaft are brought back into place, and a lateral locking plate holds them.",
      points: ["The plate sits 5–10 mm lateral to the bicipital groove and 15–20 mm below the tip of the greater tuberosity. If it is too high, it strikes the acromion when the arm is raised", "The lowest head screws (calcar screws) run along the medial neck and help keep the head from tilting back into varus", "The main complications include screws penetrating into the joint (5–20%) and osteonecrosis of the head (4–33%)"],
      steps: ["Correct the varus tilt of the head and align the tuberosity and shaft", "Place the plate on the lateral surface and fix it to the shaft", "Insert the locking screws into the head"],
      beforeLabel: "Before surgery",
      afterLabel: "Fixed",
      assumptions: [STEP_ASSUMPTION_EN, "The position of the fracture lines and the displacement", "The shape of the plate and the number, direction, length and diameter of the screws are chosen to fit this model", "The sutures tying the rotator cuff to the plate are not drawn"],
    },
  },
];
