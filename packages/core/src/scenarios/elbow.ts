import { distalHumerusFracture, olecranonFracture } from "../fracture";
import { STEP_ASSUMPTION, STEP_ASSUMPTION_EN, type ScenarioDef } from "../scenarioKit";
import type { SceneSpec } from "../scene";

/** 肘 (左)。肘を伸ばした姿勢。 */

const GROUPS = ["shoulder", "forearm"];
const HIDDEN = ["scapula_L", "clavicle_L"];
const FOCUS = ["olecranon_tip_L", "olecranon_band10_L", "humeral_epicondyle_medial_L", "humeral_epicondyle_lateral_L"];
const none: SceneSpec["soft"] = { discs: false, cord: false };
const broken: SceneSpec = { fractures: [olecranonFracture("L", { gap: 10, back: 4, tilt: -12 })], soft: none };

const DISTAL_FOCUS = ["dh_lateral_plate7_L", "olecranon_tip_L", "humeral_epicondyle_medial_L", "humeral_epicondyle_lateral_L", "olecranon_band10_L"];
const distalBroken: SceneSpec = { fractures: [distalHumerusFracture("L", { spread: 5, up: 5, turn: 14 })], soft: none };
/** 肘頭を切って上へよけ、関節面を見せる */
const LIFTED = olecranonFracture("L", { gap: 42, back: 16, tilt: -35 });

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
  {
    id: "distal-humerus-fracture",
    category: "trauma",
    topic: "injury",
    region: "elbow",
    name_ja: "上腕骨遠位部骨折 (左、関節内)",
    name_en: "Distal humerus fracture (left, intra-articular)",
    summary: "骨幹の下の端がくさびのように入り、内側と外側の柱が滑車の溝で分かれる。前腕の筋に引かれて、それぞれの骨片が外へ回る。",
    points: ["若い人の高エネルギー外傷と、高齢の女性の低エネルギーの転倒に多い", "2 つの柱が滑車と小頭を支えている。両方の柱と関節面を戻すことが治療の目標になる", "尺骨神経が内側上顆のすぐ後ろを通る。手術の前にしびれと指の力を確かめる", "ギプスだけの治療では、肘の硬さや変形が残りやすい"],
    groups: GROUPS,
    hidden: HIDDEN,
    focus: DISTAL_FOCUS,
    view: "anterior",
    measures: [],
    before: { soft: none },
    after: distalBroken,
    beforeLabel: "骨折前",
    afterLabel: "骨折後",
    assumptions: ["骨折線の位置と、骨片の動き (内外へ 5 mm ずつ、上へ 5 mm、14° 回転) は図示のために決めた値", "関節面の粉砕、尺骨神経、筋と靱帯は描いていない"],
    en: {
      name: "Distal humerus fracture (left, intra-articular)",
      summary: "The end of the shaft acts as a wedge, and the medial and lateral columns split apart at the groove of the trochlea. The forearm muscles turn each fragment outwards.",
      points: ["Typical patients are younger people after high-energy trauma and older women after a low-energy fall", "Two columns support the trochlea and the capitellum. Treatment aims to restore both columns and the joint surface", "The ulnar nerve runs just behind the medial epicondyle. Check sensation and finger strength before surgery", "Treatment in a cast alone often leaves a stiff or deformed elbow"],
      beforeLabel: "Before the fracture",
      afterLabel: "Fractured",
      assumptions: ["The fracture lines and the displacement (5 mm to each side, 5 mm up, 14° of rotation) are chosen for illustration", "Comminution of the joint surface, the ulnar nerve, the muscles and the ligaments are not drawn"],
    },
  },
  {
    id: "distal-humerus-plating",
    category: "surgery",
    topic: "fixation",
    region: "elbow",
    name_ja: "上腕骨遠位部骨折の 2 枚のプレート固定 (左)",
    name_en: "Double plating of a distal humerus fracture (left)",
    summary: "後ろから入り、肘頭を切って関節面を出す。滑車を合わせてから、内側と外側の柱をそれぞれプレートで骨幹につなぎ、肘頭を引き寄せ締結法で戻す。",
    points: ["先に関節面を 1 つに合わせ、次にそれを骨幹へつなぐ", "プレートは、直角 (内側と後外側) か平行 (内側と外側) に置く。図は直角の置き方", "肘頭の骨切りは、V 字に切るほうが、まっすぐ切るより癒合の遅れや偽関節が少ない", "手術のあとの尺骨神経の障害は多く、35% とする報告もある。神経を見つけて守る", "しっかり固定して、早くから肘を動かす"],
    groups: GROUPS,
    hidden: HIDDEN,
    focus: DISTAL_FOCUS,
    view: "posterior",
    measures: [],
    before: distalBroken,
    after: {
      fractures: [distalHumerusFracture("L"), olecranonFracture("L")],
      soft: none,
      ghost: ["humerus_L"],
      implants: [{ kind: "distalHumeralScrews", side: "L" }, { kind: "distalHumeralPlate", side: "L", face: "medial" }, { kind: "distalHumeralPlate", side: "L", face: "lateral" }, { kind: "tensionBand", bone: "olecranon", side: "L" }],
    },
    steps: (before, after) => [
      { ...before, fractures: [...before.fractures!, LIFTED] },
      { ...after, fractures: [distalHumerusFracture("L"), LIFTED], ghost: [], implants: [] },
      { ...after, fractures: [distalHumerusFracture("L"), LIFTED], ghost: [], implants: after.implants!.slice(0, 3) },
    ],
    stepLabels: ["肘頭を切って上へよけ、関節面を出す", "内側と外側の骨片を合わせ、骨幹へ戻す", "滑車を貫くスクリューと、2 枚のプレートで固定する", "肘頭を戻し、引き寄せ締結法で固定する"],
    beforeLabel: "手術前",
    afterLabel: "固定後",
    assumptions: [STEP_ASSUMPTION, "肘頭は平らな面で切った形に描いた (実際は V 字に切ることが多い)。上腕三頭筋と尺骨神経は描いていない", "プレートの形・長さと、スクリュー (太さ 3.5 mm) の本数・位置は、このモデルの骨に合わせて決めた値"],
    en: {
      name: "Double plating of a distal humerus fracture (left)",
      summary: "The elbow is opened from behind and the olecranon is cut to show the joint. The trochlea is put together first, each column is then joined to the shaft with a plate, and the olecranon is fixed back with a tension band.",
      points: ["Rebuild the joint surface as one piece first, then join it to the shaft", "The plates are placed at right angles (medial and posterolateral) or parallel (medial and lateral). The drawing shows the right-angle arrangement", "A V-shaped (chevron) olecranon cut has less delayed union and nonunion than a straight one", "Ulnar nerve problems after surgery are common, 35% in one report. The nerve is found and protected", "Fix it firmly so that the elbow can move early"],
      steps: ["Cut the olecranon and lift it away to show the joint", "Bring the medial and lateral fragments together and back to the shaft", "Fix with a screw through the trochlea and two plates", "Put the olecranon back and fix it with a tension band"],
      beforeLabel: "Before surgery",
      afterLabel: "Fixed",
      assumptions: [STEP_ASSUMPTION_EN, "The olecranon is drawn with a flat cut (a V-shaped cut is common in practice). The triceps and the ulnar nerve are not drawn", "The shape and length of the plates, and the number and position of the screws (3.5 mm), are chosen to fit this model"],
    },
  },
];
