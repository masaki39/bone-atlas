import { distalRadiusFracture, scaphoidWaistFracture } from "../fracture";
import { m, STEP_ASSUMPTION, STEP_ASSUMPTION_EN, type ScenarioDef } from "../scenarioKit";
import type { SceneSpec } from "../scene";

/** 前腕・手関節 (左)。 */

const GROUPS = ["forearm", "hand"];
const FOCUS = ["volar_plate1_L", "ulnar_styloid_L", "metacarpal3_head_L"];
const none: SceneSpec["soft"] = { discs: false, cord: false };
const OVERLAYS: SceneSpec["overlays"] = ["wristL"];
const broken: SceneSpec = { fractures: distalRadiusFracture("L", { dorsal: 32, radial: 8, shift: 3, shortening: 2 }), soft: none, overlays: OVERLAYS };

const SCAPHOID_FOCUS = ["volar_plate4_L", "radial_styloid_L", "ulnar_styloid_L", "scaphoid_screw_entry_L"];
/** 舟状骨の遠位を隠すので透かす */
const TRAPEZIUM = ["trapezium_L"];
const scaphoidBroken: SceneSpec = { fractures: [scaphoidWaistFracture("L", { flexion: 25, gap: 1.5 })], soft: none, ghost: TRAPEZIUM };

export const WRIST_SCENARIOS: ScenarioDef[] = [
  {
    id: "distal-radius-fracture",
    category: "trauma",
    topic: "injury",
    region: "wrist",
    name_ja: "橈骨遠位端骨折 (左、背側転位)",
    name_en: "Distal radius fracture (left, dorsally displaced)",
    summary: "橈骨の遠位端が折れ、手の付いた骨片が背側へ傾いて短縮する (Colles 骨折)。横から見るとフォークを伏せたような形になる。掌側へ向いていた関節面が背側を向く。",
    points: ["高齢者の骨折の最大 18%、小児の骨折の約 25% を占める。高齢者では、立った高さからの転倒で手をついて起こることが多い", "関節面は、正常では掌側へ約 11°、尺側へ約 22° 傾く", "橈骨が短くなると尺骨が相対的に長くなり、手関節の尺側に負担がかかる"],
    groups: GROUPS,
    focus: FOCUS,
    view: "left",
    measures: m("VT-L", "RI-L", "UV-L"),
    before: { soft: none, overlays: OVERLAYS },
    after: broken,
    beforeLabel: "骨折前",
    afterLabel: "骨折後",
    assumptions: ["骨折線の位置と、骨片の動き (背側へ 32° 回転、橈側へ 8° 回転、背側へ 3 mm、短縮 2 mm) は図示のために決めた値", "背側の皮質の粉砕は、骨片の重なりで表している。尺骨茎状突起の骨折と、関節内へ及ぶ骨折線は描いていない"],
    en: {
      name: "Distal radius fracture (left, dorsally displaced)",
      summary: "The distal radius is broken, and the fragment carrying the hand tilts dorsally and shortens (Colles fracture), giving the wrist a dinner-fork outline from the side. The joint surface, which normally faces slightly volar, now faces dorsally.",
      points: ["It makes up as many as 18% of fractures in older adults and about 25% in children. In older adults it is usually caused by a fall from standing height onto an outstretched hand", "The joint surface normally tilts about 11° volar and about 22° toward the ulna", "Shortening of the radius leaves the ulna relatively long and overloads the ulnar side of the wrist"],
      beforeLabel: "Before the fracture",
      afterLabel: "Fractured",
      assumptions: ["The fracture line and the displacement (32° dorsal rotation, 8° radial rotation, 3 mm dorsal shift, 2 mm shortening) are chosen for illustration", "Dorsal comminution is shown as overlap of the fragments. An ulnar styloid fracture and extension into the joint are not drawn"],
    },
  },
  {
    id: "volar-plating",
    category: "surgery",
    topic: "fixation",
    region: "wrist",
    name_ja: "橈骨遠位端骨折の掌側プレート固定 (左)",
    name_en: "Volar plating of a distal radius fracture (left)",
    summary: "骨片を引き出して掌側への傾きを戻し、掌側に当てたロッキングプレートで固定する。遠位のスクリューが関節面を下から支える。",
    points: ["プレートは、掌側の骨の縁 (watershed line) より近位に置く。遠位に出ると屈筋腱、とくに長母指屈筋腱がこすれて切れることがある", "遠位のスクリューは背側の皮質を貫かないようにする。先が出ると伸筋腱を傷める", "65〜70 歳を超えると、X 線の値と手の働きは必ずしも相関しない。手術をするかは活動性も合わせて決める"],
    groups: GROUPS,
    focus: FOCUS,
    view: "left",
    measures: m("VT-L", "RI-L", "UV-L"),
    before: broken,
    after: { fractures: distalRadiusFracture("L"), soft: none, overlays: OVERLAYS, ghost: ["radius_L"], implants: [{ kind: "volarPlate", side: "L" }, { kind: "volarPegs", side: "L" }] },
    steps: (_, after) => [{ ...after, ghost: [], implants: [] }, { ...after, implants: [{ kind: "volarPlate", side: "L" }] }],
    stepLabels: ["骨片を引き出し、関節面の傾きと長さを戻す", "プレートを掌側に当て、骨幹にスクリューで留める", "遠位のロッキングスクリューで関節面を支える"],
    beforeLabel: "手術前",
    afterLabel: "固定後",
    assumptions: [STEP_ASSUMPTION, "骨折線の位置と骨片のずれ", "プレートの形と、スクリューの本数・位置・太さは、このモデルの骨に合わせて決めた値"],
    en: {
      name: "Volar plating of a distal radius fracture (left)",
      summary: "The fragment is pulled out to length and its volar tilt restored, then held by a locking plate on the volar surface. The distal screws support the joint surface from below.",
      points: ["The plate stays proximal to the volar bony ridge (watershed line). A plate that sits too far distally can wear through the flexor tendons, especially the flexor pollicis longus", "The distal screws must not pass through the dorsal cortex: protruding tips damage the extensor tendons", "Above the age of 65–70, radiographic values do not necessarily correlate with hand function, so activity level also guides the decision to operate"],
      steps: ["Pull the fragment out to length and restore the tilt of the joint surface", "Place the plate on the volar surface and fix it to the shaft", "Support the joint surface with the distal locking screws"],
      beforeLabel: "Before surgery",
      afterLabel: "Fixed",
      assumptions: [STEP_ASSUMPTION_EN, "The position of the fracture line and the displacement", "The shape of the plate and the number, position and diameter of the screws are chosen to fit this model"],
    },
  },
  {
    id: "scaphoid-fracture",
    category: "trauma",
    topic: "injury",
    region: "wrist",
    name_ja: "舟状骨骨折 (左、腰部)",
    name_en: "Scaphoid fracture (left, waist)",
    summary: "舟状骨の中央 (腰部) で折れ、遠位の骨片が掌側へ倒れて、背側に角ができる (humpback 変形)。掌側から見た図。後ろへ回すと、背側の開きが見える。",
    points: ["舟状骨は手根骨の中で最もよく折れ、手根骨骨折の約 60% を占める。その 70〜80% は腰部で起こる", "血流は主に遠位側から入るため、近位の骨片は血流が乏しく、癒合の遅れや壊死が起こりやすい", "はじめの X 線像では写らないことがある。気付かれずに治療されないと、最大 12% が癒合しない"],
    groups: GROUPS,
    focus: SCAPHOID_FOCUS,
    view: "anterior",
    measures: [],
    before: { soft: none, ghost: TRAPEZIUM },
    after: scaphoidBroken,
    beforeLabel: "骨折前",
    afterLabel: "骨折後",
    assumptions: ["骨折線の位置と向き、遠位の骨片の傾き (25°) と開き (1.5 mm) は図示のために決めた値", "遠位の骨片は大菱形骨と少し重なる (大菱形骨は透かしている)。ほかの手根骨の並びの変化 (月状骨が背側を向く DISI 変形など) は描いていない"],
    en: {
      name: "Scaphoid fracture (left, waist)",
      summary: "The scaphoid is broken through its narrow middle part (the waist). The distal fragment flexes volarly, leaving a dorsal angle (humpback deformity). Seen from the palm; turn to the posterior view to see the dorsal gap.",
      points: ["The scaphoid is the most commonly fractured carpal bone, making up about 60% of carpal fractures, and 70–80% of its fractures are at the waist", "Most of its blood supply enters distally, so the proximal fragment is poorly perfused and prone to delayed union and necrosis", "The first radiographs may look normal. If the fracture is missed and left untreated, up to 12% do not unite"],
      beforeLabel: "Before the fracture",
      afterLabel: "Fractured",
      assumptions: ["The fracture line, the tilt of the distal fragment (25°) and the gap (1.5 mm) are chosen for illustration", "The distal fragment overlaps the trapezium slightly (drawn transparent). Changes in the alignment of the other carpal bones, such as the lunate tilting dorsally (DISI), are not drawn"],
    },
  },
  {
    id: "scaphoid-screw",
    category: "surgery",
    topic: "fixation",
    region: "wrist",
    name_ja: "舟状骨骨折のスクリュー固定 (左)",
    name_en: "Screw fixation of a scaphoid fracture (left)",
    summary: "倒れた遠位の骨片を起こし、頭のないスクリューを舟状骨の長軸に沿って入れて、骨折部を圧迫する。スクリューの両端は骨の中に埋める。",
    points: ["屍体を使った実験では、スクリューを骨の中央に通すと、端に寄せたときより固定が 43% 硬くなった", "両端のねじの間隔が違うので、締めると骨折部が圧迫される", "ずれが 2 mm 以下の腰部骨折では、まずギプスで治療してよい。手術と比べた大規模な試験 (SWIFFT) では、1 年後の成績に差がなかった"],
    groups: GROUPS,
    focus: SCAPHOID_FOCUS,
    view: "anterior",
    measures: [],
    before: scaphoidBroken,
    after: { fractures: [scaphoidWaistFracture("L")], soft: none, implants: [{ kind: "scaphoidScrew", side: "L" }], ghost: ["scaphoid_L", ...TRAPEZIUM] },
    steps: (_, after) => [{ ...after, implants: [], ghost: TRAPEZIUM }],
    stepLabels: ["倒れた遠位の骨片を起こす", "長軸に沿ってスクリューを入れ、圧迫する"],
    beforeLabel: "手術前",
    afterLabel: "固定後",
    assumptions: [STEP_ASSUMPTION, "骨折線の位置と骨片のずれ", "スクリューの位置・長さ・太さは、このモデルの骨に合わせて決めた値"],
    en: {
      name: "Screw fixation of a scaphoid fracture (left)",
      summary: "The flexed distal fragment is lifted back, and a headless screw along the long axis of the scaphoid compresses the fracture. Both ends of the screw are buried in the bone.",
      points: ["In a cadaver study, a screw placed centrally gave 43% greater stiffness than an eccentric one", "The threads at the two ends have different pitches, so tightening the screw compresses the fracture", "Waist fractures displaced by 2 mm or less can be treated in a cast first. A large trial (SWIFFT) found no difference from surgery at one year"],
      steps: ["Lift the flexed distal fragment back into place", "Insert a screw along the long axis and compress"],
      beforeLabel: "Before surgery",
      afterLabel: "Fixed",
      assumptions: [STEP_ASSUMPTION_EN, "The fracture line and the displacement", "The position, length and diameter of the screw are chosen to fit this model"],
    },
  },
];
