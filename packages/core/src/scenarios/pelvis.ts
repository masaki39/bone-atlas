import { pelvicRingInjury } from "../fracture";
import { STEP_ASSUMPTION, STEP_ASSUMPTION_EN, type ScenarioDef } from "../scenarioKit";
import type { SceneSpec } from "../scene";

/** 骨盤の外傷 (左)。 */

const GROUPS = ["pelvis"];
const FOCUS = ["iliac_crest_top_L", "iliac_crest_top_R", "ischial_tuberosity_L", "ischial_tuberosity_R"];
const none: SceneSpec["soft"] = { discs: false, cord: false };
const MOVE = { up: 15, back: 6, open: 9 };
const unstable: SceneSpec = { fractures: pelvicRingInjury("L", MOVE), soft: none };

export const PELVIS_SCENARIOS: ScenarioDef[] = [
  {
    id: "sacral-fracture",
    category: "trauma",
    topic: "injury",
    region: "pelvis",
    name_ja: "仙骨骨折を伴う不安定型骨盤輪損傷 (左)",
    name_en: "Unstable pelvic ring injury with a sacral fracture (left)",
    summary: "左の仙骨が仙骨孔を通って縦に折れ (Denis II)、前では恥骨結合が離れている。骨盤の輪が前後で切れたため、左の半骨盤が上へずれ、前が外へ開いている。",
    points: [
      "骨盤は輪なので、前と後ろの両方が壊れると、半骨盤が上下にも回旋にも動く",
      "Denis 分類: 仙骨翼 (I)、仙骨孔 (II)、仙骨管 (III)。内側ほど神経を損傷しやすく、総説では I が 6%、II が 28%、III が 56%。CT を使った後の研究では、もっと低い (2%・6%・9%)",
      "高エネルギー外傷では、骨盤の出血による循環の破綻に先に対応する",
    ],
    groups: GROUPS,
    focus: FOCUS,
    view: "anterior",
    measures: [],
    before: { soft: none },
    after: unstable,
    beforeLabel: "骨折前",
    afterLabel: "骨折後",
    assumptions: ["骨折線の位置と、半骨盤のずれ (上へ 15 mm、後ろへ 6 mm、外旋 9°) は図示のために決めた値", "靱帯・血管・仙骨神経と、よく伴う L5 横突起骨折は描いていない"],
    en: {
      name: "Unstable pelvic ring injury with a sacral fracture (left)",
      summary: "The left side of the sacrum is split vertically through the foramina (Denis zone II), and the pubic symphysis is torn apart in front. With the ring broken front and back, the left half of the pelvis moves up and opens outwards.",
      points: [
        "The pelvis is a ring: when it breaks both in front and behind, the hemipelvis can move vertically and in rotation",
        "Denis zones: ala (I), foramina (II), central canal (III). Nerve injury is more frequent the more medial the fracture: 6%, 28% and 56% in a review. A later study using CT found lower rates (2%, 6% and 9%)",
        "In high-energy trauma, shock from pelvic bleeding is dealt with first",
      ],
      beforeLabel: "Before the fracture",
      afterLabel: "Fractured",
      assumptions: ["The fracture line and the displacement of the hemipelvis (15 mm up, 6 mm back, 9° of external rotation) are chosen for illustration", "Ligaments, vessels, sacral nerves and the L5 transverse process fracture that often accompanies this injury are not drawn"],
    },
  },
  {
    id: "iliosacral-screw-fixation",
    category: "surgery",
    topic: "fixation",
    region: "pelvis",
    name_ja: "骨盤輪損傷の固定 (腸骨仙骨スクリューと恥骨結合プレート、左)",
    name_en: "Fixation of a pelvic ring injury (iliosacral screw and symphyseal plate, left)",
    summary: "ずれた半骨盤を引き下げて閉じ、前は恥骨結合の上面のプレート、後ろは腸骨の外側から S1 の椎体へ入れるスクリューで輪を留める。",
    points: [
      "スクリューは腸骨・仙腸関節・仙骨翼を貫いて S1 の椎体に入る。S1 の仙骨孔の上、仙骨翼の前上面の下、仙骨管の前を通す",
      "仙骨翼の前を L5 神経根が通る。スクリューが前上方へ出ると傷つける。位置の不良は最大 17% と報告されている",
      "上位仙骨の形の変異 (dysmorphism) は約 4 割にあり、S1 の安全な通り道が狭くなる。術前の CT で確かめる",
      "恥骨結合のプレートは、あとで緩みや折損が起こりやすい (127 例中 95 例とする報告がある)。ただし再手術になることは少ない",
    ],
    groups: GROUPS,
    focus: FOCUS,
    view: "anterior",
    measures: [],
    before: unstable,
    after: { fractures: pelvicRingInjury("L"), soft: none, ghost: ["hip_L", "sacrum"], implants: [{ kind: "symphysealPlate" }, { kind: "iliosacralScrew", side: "L" }] },
    steps: (_, after) => [{ ...after, ghost: [], implants: [] }, { ...after, ghost: [], implants: [{ kind: "symphysealPlate" }] }],
    stepLabels: ["半骨盤を引き下げ、前を閉じて整復する", "恥骨結合の上面をプレートで留める", "腸骨の外側から S1 の椎体へスクリューを入れる"],
    beforeLabel: "手術前",
    afterLabel: "固定後",
    assumptions: [STEP_ASSUMPTION, "骨折線の位置と半骨盤のずれ", "スクリューの位置 (太さ 7.3 mm、長さ約 76 mm) は、このモデルの骨の中で余裕がもっとも大きい通り道を計算で選んだ。プレートの形と、スクリューの本数・向き・長さもこのモデルに合わせた", "固定する順番と方法は症例による。上下の不安定性が強いときは、スクリューの追加や腰椎と骨盤の固定を組み合わせる"],
    en: {
      name: "Fixation of a pelvic ring injury (iliosacral screw and symphyseal plate, left)",
      summary: "The displaced hemipelvis is pulled down and closed. A plate on top of the pubic symphysis holds the front of the ring, and a screw from the outer ilium into the S1 body holds the back.",
      points: [
        "The screw crosses the ilium, the sacroiliac joint and the ala into the S1 body. It must pass above the S1 foramen, below the anterosuperior surface of the ala and in front of the sacral canal",
        "The L5 root lies on the front of the ala and is at risk if the screw exits anterosuperiorly. Malposition is reported in up to 17%",
        "About 4 in 10 people have a dysmorphic upper sacrum, which narrows the safe S1 corridor. Check it on CT before surgery",
        "Symphyseal plates often loosen or break later (95 of 127 patients in one series), but few need another operation",
      ],
      steps: ["Pull the hemipelvis down and close the front", "Plate the top of the pubic symphysis", "Insert a screw from the outer ilium into the S1 body"],
      beforeLabel: "Before surgery",
      afterLabel: "Fixed",
      assumptions: [STEP_ASSUMPTION_EN, "The fracture line and the displacement of the hemipelvis", "The screw (7.3 mm wide, about 76 mm long) follows the path with the most room inside this model's bone, found by calculation. The plate shape and the number, direction and length of its screws are also fitted to this model", "The order and method of fixation depend on the case. With marked vertical instability, more screws or lumbopelvic fixation are added"],
    },
  },
];
