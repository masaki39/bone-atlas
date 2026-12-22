import { pelvicRingInjury, posteriorWallFracture } from "../fracture";
import { STEP_ASSUMPTION, STEP_ASSUMPTION_EN, type ScenarioDef } from "../scenarioKit";
import type { SceneSpec } from "../scene";

/** 骨盤の外傷 (左)。 */

const GROUPS = ["pelvis"];
const FOCUS = ["iliac_crest_top_L", "iliac_crest_top_R", "ischial_tuberosity_L", "ischial_tuberosity_R"];
const none: SceneSpec["soft"] = { discs: false, cord: false };
const MOVE = { up: 15, back: 6, open: 9 };
const unstable: SceneSpec = { fractures: pelvicRingInjury("L", MOVE), soft: none };

/** 股関節を後ろ外側から見る */
const HIP_GROUPS = ["pelvis", "femur"];
const HIP_FOCUS = ["iliac_crest_top_L", "ischial_tuberosity_L", "greater_trochanter_L", "lesser_trochanter_L"];
const WALL: SceneSpec = { soft: none, heading: -45 };
const wallBroken: SceneSpec = { ...WALL, fractures: posteriorWallFracture("L", { displaced: 12, dislocated: 1 }) };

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
  {
    id: "acetabular-posterior-wall-fracture",
    category: "trauma",
    topic: "injury",
    region: "hip",
    name_ja: "寛骨臼後壁骨折と股関節後方脱臼 (左)",
    name_en: "Posterior wall fracture of the acetabulum with hip dislocation (left)",
    summary: "曲げた膝を前から強く打つと、大腿骨頭が後ろへ押し出され、寛骨臼の後ろの縁を割って後上方へ脱臼する。股関節は屈曲・内転・内旋した形になる。",
    points: [
      "後壁骨折は寛骨臼骨折で最も多く、全体のほぼ 3 分の 1 を占める",
      "骨頭のすぐ後ろを坐骨神経が通る。寛骨臼骨折での麻痺は約 16%、後方脱臼を伴うと約 40% に増えるとする報告がある",
      "脱臼はできるだけ早く整復し、整復後の CT で関節内の骨片と、関節面が骨にめり込んだ部分 (marginal impaction) を確かめる",
    ],
    groups: HIP_GROUPS,
    focus: HIP_FOCUS,
    view: "posterior",
    measures: [],
    before: WALL,
    after: wallBroken,
    beforeLabel: "受傷前",
    afterLabel: "骨折・脱臼",
    assumptions: ["後壁の骨片の大きさ (縁から約 14 mm の深さ) とずれ (約 16 mm)、骨頭の位置と下肢の角度 (屈曲 25°・内転 12°・内旋 30°) は図示のために決めた値", "坐骨神経・関節唇・関節包・軟骨は描いていない"],
    en: {
      name: "Posterior wall fracture of the acetabulum with hip dislocation (left)",
      summary: "A blow to the front of a bent knee drives the femoral head backwards. It breaks off the posterior rim of the acetabulum and dislocates up and back, leaving the hip flexed, adducted and internally rotated.",
      points: [
        "This is the most common acetabular fracture, close to a third of them all",
        "The sciatic nerve runs just behind the femoral head. Palsy is reported in about 16% of acetabular fractures, rising to about 40% with posterior dislocation",
        "Reduce the dislocation as early as possible, then use CT to look for fragments in the joint and for cartilage pressed into the bone (marginal impaction)",
      ],
      beforeLabel: "Before the injury",
      afterLabel: "Fractured and dislocated",
      assumptions: ["The size of the wall fragment (about 14 mm deep from the rim), its displacement (about 16 mm), the position of the head and the angles of the limb (25° flexion, 12° adduction, 30° internal rotation) are chosen for illustration", "The sciatic nerve, labrum, capsule and cartilage are not drawn"],
    },
  },
  {
    id: "acetabular-posterior-wall-plating",
    category: "surgery",
    topic: "fixation",
    region: "hip",
    name_ja: "寛骨臼後壁骨折のプレート固定 (左)",
    name_en: "Plating of a posterior wall fracture of the acetabulum (left)",
    summary: "骨頭を寛骨臼に戻し、後ろから入って (Kocher-Langenbeck 進入法) 後壁の骨片をもとの位置に合わせる。骨片をスクリューで留め、坐骨から腸骨へ渡したプレートで外から押さえる。",
    points: [
      "めり込んだ関節面は骨頭を型にして持ち上げ、裏に骨を詰める",
      "プレートはわずかに曲げ足りない形にし、締めたときに骨片を押さえるようにする。スクリューは関節の中へ出さない",
      "2 mm を超えるずれを残すと、関節症になりやすい。外傷後の関節症は 20〜50% と報告されている",
      "坐骨神経は手術でも傷つくことがある (2〜6%)",
    ],
    groups: HIP_GROUPS,
    focus: HIP_FOCUS,
    view: "posterior",
    measures: [],
    before: wallBroken,
    after: { ...WALL, ghost: ["femur_L"], fractures: posteriorWallFracture("L"), implants: [{ kind: "posteriorWallLag", side: "L" }, { kind: "posteriorWallPlate", side: "L" }] },
    steps: (_, after) => [
      { ...after, implants: [], fractures: posteriorWallFracture("L", { displaced: 12 }) },
      { ...after, implants: [] },
      { ...after, implants: [{ kind: "posteriorWallLag", side: "L" }] },
    ],
    stepLabels: ["脱臼した骨頭を寛骨臼に戻す", "後壁の骨片をもとの位置に合わせる", "骨片をスクリューで留める", "坐骨から腸骨へプレートを渡して押さえる"],
    beforeLabel: "手術前",
    afterLabel: "固定後",
    assumptions: [STEP_ASSUMPTION, "骨片の大きさとずれ、脱臼の位置", "プレートの形と、スクリューの本数・位置・向き・長さは、このモデルの骨に合わせ、関節から離れるように決めた値", "骨頭の整復は、ふつう手術より前に行う。続きの動きとして見せている"],
    en: {
      name: "Plating of a posterior wall fracture of the acetabulum (left)",
      summary: "The femoral head is returned to the socket. Through a posterior (Kocher-Langenbeck) approach the wall fragment is put back in place, held with screws, and pressed from outside by a plate running from the ischium to the ilium.",
      points: [
        "Joint surface pressed into the bone is lifted, using the femoral head as a mould, and supported with bone graft",
        "The plate is slightly undercontoured so that it presses on the fragment as it is tightened. Screws must stay out of the joint",
        "More than 2 mm of remaining displacement is linked to arthritis. Post-traumatic arthritis is reported in 20–50%",
        "The sciatic nerve can also be injured by the surgery (2–6%)",
      ],
      steps: ["Return the dislocated head to the socket", "Put the wall fragment back in place", "Hold the fragment with screws", "Buttress it with a plate from the ischium to the ilium"],
      beforeLabel: "Before surgery",
      afterLabel: "Fixed",
      assumptions: [STEP_ASSUMPTION_EN, "The size and displacement of the fragment and the position of the dislocated head", "The shape of the plate and the number, position, direction and length of the screws are fitted to this model so that they stay clear of the joint", "The head is normally reduced before the operation. It is shown here as one continuous sequence"],
    },
  },
];
