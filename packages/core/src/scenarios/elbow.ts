import { olecranonFracture } from "../fracture";
import { STEP_ASSUMPTION, STEP_ASSUMPTION_EN, type ScenarioDef } from "../scenarioKit";
import type { SceneSpec } from "../scene";

/** 肘 (左)。肘を伸ばした姿勢。 */

const GROUPS = ["shoulder", "forearm"];
const HIDDEN = ["scapula_L", "clavicle_L"];
const FOCUS = ["olecranon_tip_L", "olecranon_band10_L", "humeral_epicondyle_medial_L", "humeral_epicondyle_lateral_L"];
const none: SceneSpec["soft"] = { discs: false, cord: false };
const broken: SceneSpec = { fractures: [olecranonFracture("L", { gap: 10, back: 4, tilt: -12 })], soft: none };

export const ELBOW_SCENARIOS: ScenarioDef[] = [
  {
    id: "olecranon-fracture",
    category: "trauma",
    topic: "injury",
    region: "elbow",
    name_ja: "肘頭骨折 (左)",
    name_en: "Olecranon fracture (left)",
    summary: "尺骨の肘頭が滑車切痕の底で折れ、上腕三頭筋に引かれて上がる。肘を伸ばす力が前腕へ伝わらなくなる。",
    points: ["成人の上肢の骨折の約 10% を占める", "折れた面は肘の関節面に達する。骨片を戻すときは、滑車切痕の丸みを合わせる", "Mayo 分類は、ずれ、肘の安定性、粉砕の有無で分ける。ずれがあり、肘が安定していて、粉砕のないもの (2A) が引き寄せ締結法の対象になる", "ずれのない骨折は保存治療がよい。高齢者では、ずれがあっても保存治療を選ぶことがある"],
    groups: GROUPS,
    hidden: HIDDEN,
    focus: FOCUS,
    view: "left",
    measures: [],
    before: { soft: none },
    after: broken,
    beforeLabel: "骨折前",
    afterLabel: "骨折後",
    assumptions: ["骨折線は滑車切痕の底から後ろへ通した。骨片の動き (上へ 10 mm、後ろへ 4 mm、12° 回転) は図示のために決めた値", "上腕三頭筋と靱帯は描いていない"],
    en: {
      name: "Olecranon fracture (left)",
      summary: "The olecranon breaks at the bottom of the trochlear notch, and the triceps pulls it up. The force that straightens the elbow no longer reaches the forearm.",
      points: ["It makes up about 10% of upper-limb fractures in adults", "The break reaches the joint surface, so the curve of the trochlear notch must be matched when it is reduced", "The Mayo classification uses displacement, stability of the elbow and comminution. Displaced, stable, non-comminuted fractures (2A) suit tension band wiring", "Non-displaced fractures are treated without surgery. In older people this can also be chosen for displaced ones"],
      beforeLabel: "Before the fracture",
      afterLabel: "Fractured",
      assumptions: ["The fracture line runs back from the bottom of the trochlear notch. The movement of the fragment (10 mm up, 4 mm back, 12° of rotation) is chosen for illustration", "The triceps and the ligaments are not drawn"],
    },
  },
  {
    id: "olecranon-tension-band",
    category: "surgery",
    topic: "fixation",
    region: "elbow",
    name_ja: "肘頭骨折の引き寄せ締結法 (左)",
    name_en: "Tension band wiring of an olecranon fracture (left)",
    summary: "骨片を戻し、肘頭から尺骨の前の皮質まで 2 本のピンを通す。尺骨の後ろ寄りにあけた穴とピンの端に鋼線を掛け、後面で 8 の字に締める。",
    points: ["鋼線は、上腕三頭筋に引かれて開こうとする後面に置く", "骨片が 1 つの横骨折に向く。粉砕や斜めの骨折にはプレートを使う", "プレートと比べて肘の働きは同じくらいだが、金属を抜く手術が必要になる割合が高い"],
    groups: GROUPS,
    hidden: HIDDEN,
    focus: FOCUS,
    view: "posterior",
    measures: [],
    before: broken,
    after: { fractures: [olecranonFracture("L")], soft: none, ghost: ["ulna_L"], implants: [{ kind: "tensionBand", bone: "olecranon", side: "L" }] },
    steps: (_, after) => [{ ...after, ghost: [], implants: [] }],
    stepLabels: ["肘頭を引き下げて、滑車切痕の丸みを合わせる", "2 本のピンを通し、後面で 8 の字に鋼線を締める"],
    beforeLabel: "手術前",
    afterLabel: "固定後",
    assumptions: [STEP_ASSUMPTION, "ピン (太さ 1.6 mm) と鋼線 (太さ 1.2 mm) の位置は、このモデルの尺骨に合わせて計算で決めた。鋼線を通す穴は、滑車切痕の底から 36 mm 遠位に置いた。鋼線をねじって締めた所は描いていない"],
    en: {
      name: "Tension band wiring of an olecranon fracture (left)",
      summary: "The fragment is put back and two pins are passed from the olecranon to the front cortex of the ulna. A wire runs through a hole near the back of the ulna and around the pin ends, and is tightened in a figure of eight over the back.",
      points: ["The wire lies on the back, the side that the triceps tends to open", "It suits transverse fractures with a single fragment. Comminuted and oblique fractures are plated", "Elbow function is similar to that after plating, but the metal has to be removed more often"],
      steps: ["Pull the olecranon down and match the curve of the trochlear notch", "Pass two pins and tighten a figure-of-eight wire over the back"],
      beforeLabel: "Before surgery",
      afterLabel: "Fixed",
      assumptions: [STEP_ASSUMPTION_EN, "The pins (1.6 mm) and the wire (1.2 mm) are fitted to this model's ulna by calculation. The hole for the wire is 36 mm distal to the bottom of the trochlear notch. The twist that tightens the wire is not drawn"],
    },
  },
];
