import { distalRadiusFracture } from "../fracture";
import { m, STEP_ASSUMPTION, STEP_ASSUMPTION_EN, type ScenarioDef } from "../scenarioKit";
import type { SceneSpec } from "../scene";

/** 前腕・手関節 (左)。 */

const GROUPS = ["forearm", "hand"];
const FOCUS = ["volar_plate1_L", "ulnar_styloid_L", "metacarpal3_head_L"];
const none: SceneSpec["soft"] = { discs: false, cord: false };
const OVERLAYS: SceneSpec["overlays"] = ["wristL"];
const broken: SceneSpec = { fractures: distalRadiusFracture("L", { dorsal: 32, radial: 8, shift: 3, shortening: 2 }), soft: none, overlays: OVERLAYS };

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
];
