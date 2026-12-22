import { changeLordosis, mergePoses, type Pose } from "../pose";
import { L, m, type ScenarioDef } from "../scenarioKit";
import { bilateralRods, bilateralScrews, type SceneSpec } from "../scene";

/*
 * 上位頸椎と頸椎外傷のシナリオ。C1・歯突起の点は ../upperCervical.ts の派生ランドマークを使う。
 * 転位・角度は、分類や閾値の範囲に入るように選んだ図示用の値 (推定)。各シナリオの assumptions に書く。
 */

const UPPER = ["C1", "C2", "C3", "C4"];

/** 歯突起骨折 (II 型): 高齢者の転倒に多い後方転位・伸展型。 */
const DENS_FRACTURE: SceneSpec = {
  cuts: [{ bone: "C2", kind: "dens", displacement: -5, angle: -8 }],
  ghost: ["C1"],
};

/** 環軸椎亜脱臼: C1 が前へずれ、少し前へ傾く。 */
const AAS: SceneSpec = {
  pose: { joints: { C1: { anteriorShift: 8, flexion: 5 } } },
  soft: { cordCompression: { C1: 0.75 } },
  ghost: ["C1"],
  overlays: ["atlantoaxial"],
};

const HANGMAN: Pose = { joints: { C2: { slip: 0.28, flexion: 11 } } };

/** 両側脱臼: 下関節突起が下位の上関節突起を乗り越えて前へ落ちる。後弯のぶん、下位頸椎を少し伸展して視線を保つ。 */
const LOCKED: Pose = mergePoses({ joints: { C5: { slip: 0.6, flexion: 22, discHeight: -0.2 } } }, changeLordosis(6, "C2", "C5", "uniform"));

export const UPPER_CERVICAL: ScenarioDef[] = [
  {
    id: "odontoid-fracture",
    category: "disease",
    region: "cervical",
    name_ja: "歯突起骨折 (Anderson–D'Alonzo II 型)",
    name_en: "Odontoid fracture (Anderson–D'Alonzo type II)",
    summary: "歯突起の基部で折れ、歯突起の骨片は環椎と一緒に動く。図は後方へ転位した型。環椎は半透明で示す。",
    points: [
      "I 型は先端、II 型は基部、III 型は軸椎の椎体に及ぶ骨折",
      "II 型は偽関節になりやすい。高齢、大きな転位 (5 mm 超)、後方転位が危険因子",
      "高齢者では立った高さからの転倒でも起こる。頸部痛だけのこともあり、CT 矢状断で確かめる",
      "横靱帯が保たれていれば ADI は変わらない (環椎と歯突起が一緒にずれる)",
    ],
    groups: ["cervical"],
    focus: UPPER,
    view: "left",
    measures: m("DensDisp", "ADI"),
    before: { ghost: ["C1"] },
    after: DENS_FRACTURE,
    beforeLabel: "正常",
    afterLabel: "II 型骨折",
    assumptions: [
      "後方転位 5 mm・伸展 8° は、転位型を示すために選んだ推定値",
      "骨折線は歯突起の基部を通る幅 0.8 mm の平面で表した模式 (実際の骨折線は不整で傾きもさまざま)",
      "歯突起と環椎の計測点は、このモデルの骨の表面から引いた点",
    ],
    en: {
      name: "Odontoid fracture (Anderson–D'Alonzo type II)",
      summary: "The dens breaks at its base, and the fragment moves together with the atlas. A posteriorly displaced fracture is shown. The atlas is drawn translucent.",
      points: [
        "Type I is at the tip, type II at the base, and type III extends into the body of the axis",
        "Type II is prone to nonunion; older age, large displacement (over 5 mm) and posterior displacement are risk factors",
        "In older adults a fall from standing height is enough. Neck pain may be the only symptom: check sagittal CT",
        "If the transverse ligament is intact the ADI does not change (atlas and dens shift together)",
      ],
      beforeLabel: "Normal",
      afterLabel: "Type II fracture",
      assumptions: [
        "The 5 mm posterior displacement and 8° extension are estimates chosen to show a displaced fracture",
        "The fracture is a schematic flat plane 0.8 mm wide through the base of the dens (real fracture lines are irregular and vary in obliquity)",
        "The points on the dens and atlas used for measurement were taken from the bone surface of this model",
      ],
    },
  },
  {
    id: "hangman-fracture",
    category: "disease",
    region: "cervical",
    name_ja: "ハングマン骨折 (外傷性軸椎すべり症)",
    name_en: "Hangman's fracture (traumatic spondylolisthesis of the axis)",
    summary: "軸椎の両側の関節突起間部が折れ、椎体は歯突起・環椎ごと前へすべる。椎弓と下関節突起は C3 の上に残る。",
    points: [
      "図は Levine–Edwards II 型: 3 mm を超える転位と角状変形があり、C2/3 椎間板も損傷している",
      "前後の要素が離れて脊柱管は広がるので、神経症状は比較的少ない",
      "I 型 (転位 3 mm 以下・角状変形なし) は多くが外固定で治る。C2/3 の椎間関節脱臼を伴う III 型は手術になる",
      "交通事故や転落による過伸展と軸圧が典型的な受傷機転",
    ],
    groups: ["cervical"],
    focus: UPPER,
    view: "left",
    measures: [L.slip("C2"), L.segmentalLordosis("C2")],
    before: {},
    after: { pose: HANGMAN, cuts: [{ bone: "C2", kind: "hangman" }], soft: { degenerated: ["C2"] } },
    beforeLabel: "正常",
    afterLabel: "II 型骨折",
    assumptions: [
      "前方転位 約 4.5 mm と屈曲 11° は、II 型の範囲で選んだ推定値",
      "骨折線は両側の関節突起間部を通る対称な平面で表した模式",
      "色を変えた C2/3 椎間板は損傷を表す (変性の色を流用)",
    ],
    en: {
      name: "Hangman's fracture (traumatic spondylolisthesis of the axis)",
      summary: "Both pars interarticulares of the axis break. The body slips forward with the dens and atlas, while the lamina and inferior facets stay on C3.",
      points: [
        "Levine–Edwards type II is shown: more than 3 mm of translation with angulation, and an injured C2/3 disc",
        "The canal widens as the front and back of the axis separate, so neurological deficit is relatively uncommon",
        "Most type I fractures (3 mm or less, no angulation) heal in external immobilisation; type III, with C2/3 facet dislocation, needs surgery",
        "Hyperextension with axial load in a traffic accident or fall is the typical mechanism",
      ],
      beforeLabel: "Normal",
      afterLabel: "Type II fracture",
      assumptions: [
        "The forward shift of about 4.5 mm and 11° of flexion are estimates chosen within the type II range",
        "The fracture is schematic: one symmetric plane through both pars",
        "The recoloured C2/3 disc stands for disc injury (it reuses the degenerated-disc colour)",
      ],
    },
  },
  {
    id: "jefferson-fracture",
    category: "disease",
    region: "cervical",
    name_ja: "ジェファーソン骨折 (環椎破裂骨折)",
    name_en: "Jefferson fracture (burst fracture of the atlas)",
    summary: "頭からの軸圧で環椎の前弓と後弓が折れ、左右の外側塊が外へ開く。",
    points: [
      "頭から飛び込む、頭上に物が落ちるなど、軸圧による骨折",
      "環が広がるので、単独では脊髄症状は少ない",
      "外側塊のはみ出しが左右の合計で約 7 mm 以上なら横靱帯の断裂を疑う (Spence の基準)。ただし精度には疑問も出ていて、靱帯は MRI で直接評価する",
      "ほかの頸椎骨折、とくに軸椎骨折の合併を探す",
      "このモデルは骨折前でも合計 4 mm ほどはみ出しているので、値は前後の差で見る",
    ],
    groups: ["cervical"],
    focus: ["C1", "C2"],
    view: "superior",
    measures: m("LMO"),
    before: { soft: { cord: false } },
    after: { cuts: [{ bone: "C1", kind: "jefferson", displacement: 3 }], soft: { cord: false } },
    beforeLabel: "正常",
    afterLabel: "破裂骨折",
    assumptions: [
      "外側塊の転位は片側 3 mm (左右対称) とした推定値",
      "前弓 2 か所・後弓 2 か所の骨折線の位置は模式で、前弓と後弓の正中部は動かないものとした",
      "関節面の外側縁の点は、このモデルの骨の表面から引いた点",
    ],
    en: {
      name: "Jefferson fracture (burst fracture of the atlas)",
      summary: "Axial load through the head breaks the anterior and posterior arches of the atlas, and the two lateral masses spread outwards.",
      points: [
        "Caused by axial load, such as diving head-first or an object falling on the head",
        "The ring widens, so cord injury is uncommon when the fracture is isolated",
        "A combined overhang of about 7 mm or more suggests a torn transverse ligament (rule of Spence), but its accuracy has been questioned: assess the ligament directly on MRI",
        "Look for other cervical fractures, especially of the axis",
        "This model already overhangs by about 4 mm in total before the fracture, so read the change between before and after",
      ],
      beforeLabel: "Normal",
      afterLabel: "Burst fracture",
      assumptions: [
        "The 3 mm outward shift of each lateral mass (symmetric) is an estimate",
        "The two anterior and two posterior fracture sites are schematic, and the middle parts of the arches are assumed not to move",
        "The points on the lateral facet edges were taken from the bone surface of this model",
      ],
    },
  },
  {
    id: "atlantoaxial-subluxation",
    category: "disease",
    region: "cervical",
    name_ja: "環軸椎亜脱臼 (関節リウマチなど)",
    name_en: "Atlantoaxial subluxation (e.g. rheumatoid arthritis)",
    summary: "横靱帯がゆるんで環椎が前へずれ、歯突起と前弓の間 (ADI) が開く。脊髄は歯突起と後弓の間で挟まれる。環椎は半透明で示す。",
    points: [
      "成人では ADI 3 mm 超が異常",
      "PADI (歯突起の後ろの余地) が 14 mm 以下だと麻痺の危険が高い。ADI より麻痺とよく相関する",
      "前屈で開き後屈で戻ることが多いので、前後屈の側面像で見る",
      "関節リウマチのほか、ダウン症候群、外傷、歯突起骨などでも起こる",
    ],
    groups: ["cervical"],
    focus: UPPER,
    view: "left",
    measures: m("ADI", "PADI"),
    before: { ghost: ["C1"], overlays: ["atlantoaxial"] },
    after: AAS,
    beforeLabel: "正常",
    afterLabel: "前方亜脱臼",
    assumptions: [
      "環椎の前方移動 8 mm・屈曲 5° は、PADI が 14 mm を下回るように選んだ推定値",
      "脊髄の圧迫 (前後径 75%) は図示のための推定値",
      "ADI・PADI の計測点は、このモデルの骨の正中矢状断から引いた点。パンヌスや歯突起の侵食は描いていない",
    ],
    en: {
      name: "Atlantoaxial subluxation (e.g. rheumatoid arthritis)",
      summary: "The transverse ligament loosens and the atlas slides forward, opening the gap between the anterior arch and the dens (ADI). The cord is caught between the dens and the posterior arch. The atlas is drawn translucent.",
      points: [
        "In adults an ADI above 3 mm is abnormal",
        "A PADI (the space behind the dens) of 14 mm or less carries a high risk of paralysis, and predicts it better than the ADI",
        "The gap often opens in flexion and closes in extension: use flexion–extension lateral films",
        "Besides rheumatoid arthritis, it occurs in Down syndrome, trauma and os odontoideum",
      ],
      beforeLabel: "Normal",
      afterLabel: "Anterior subluxation",
      assumptions: [
        "The 8 mm forward shift and 5° flexion of the atlas are estimates chosen to bring the PADI below 14 mm",
        "The cord compression (75% of the AP diameter left) is an estimate for illustration",
        "The ADI and PADI points were taken from the midsagittal section of this model; pannus and dens erosion are not drawn",
      ],
    },
  },
  {
    id: "facet-dislocation",
    category: "disease",
    region: "cervical",
    name_ja: "頸椎両側椎間関節脱臼 C5/6",
    name_en: "Bilateral facet dislocation C5/6",
    summary: "過屈曲と牽引の力で C5 の下関節突起が C6 の上関節突起を乗り越え、その前に落ちて噛み合う。椎体は前後径の半分以上、前へすべる。",
    points: [
      "すべりは片側脱臼で約 25%、両側脱臼で約 50% 以上が目安",
      "後方の靱帯・関節包・椎間板が断裂した不安定な損傷で、脊髄損傷の合併が多い",
      "椎間板ヘルニアを伴うことがあり、整復前に MRI を撮るかは意識や神経症状と緊急度で決める",
      "整復 (牽引または手術) のあと、前方・後方または両方で固定する",
    ],
    groups: ["cervical"],
    focus: ["C1", "C2", "C3", "C4", "C5", "C6", "C7"],
    view: "left",
    // すべり率は出さない: C6 上終板の後縁の自動推定点が椎体の後壁より前にあり、正常でも −26% と読めるため
    measures: [L.segmentalLordosis("C5")],
    before: {},
    after: { pose: LOCKED, soft: { degenerated: ["C5"], cordCompression: { C5: 0.6, C6: 0.6 } } },
    beforeLabel: "正常",
    afterLabel: "両側脱臼",
    assumptions: [
      "約 60% (約 8 mm) のすべりは、このモデルの正常位置からの前方移動として与えた値。終板の計測点に偏りがあるので、すべり率の計測値は表示しない",
      "すべりの量・屈曲 22°・椎間板高 −20% は、このモデルの関節突起がほぼ重ならずに (食い込み 0.5 mm 未満) 噛み合う組み合わせとして選んだ推定値",
      "脊髄の圧迫 (前後径 60%) は図示のための推定値",
      "色を変えた C5/6 椎間板は断裂を表す (変性の色を流用)",
    ],
    en: {
      name: "Bilateral facet dislocation C5/6",
      summary: "Flexion and distraction carry the inferior facets of C5 over the superior facets of C6, where they lock in front. The body slips forward by at least half its depth.",
      points: [
        "As a guide, the slip is about 25% in unilateral and about 50% or more in bilateral dislocation",
        "The posterior ligaments, facet capsules and disc are torn: the injury is unstable and spinal cord injury is common",
        "A disc herniation may be present; whether to obtain MRI before reduction depends on alertness, neurological status and urgency",
        "After reduction (by traction or surgery) the level is fused from the front, the back or both",
      ],
      beforeLabel: "Normal",
      afterLabel: "Bilateral dislocation",
      assumptions: [
        "The slip of about 60% (about 8 mm) is applied as forward movement from the resting position of this model. No measured slip is displayed because the endplate points used for it are biased at this level",
        "The slip, the 22° flexion and the 20% loss of disc height are estimates, chosen so that the facets of this model lock with almost no overlap (under 0.5 mm)",
        "The cord compression (60% of the AP diameter left) is an estimate for illustration",
        "The recoloured C5/6 disc stands for a torn disc (it reuses the degenerated-disc colour)",
      ],
    },
  },
  {
    id: "c1-c2-fusion",
    category: "surgery",
    region: "cervical",
    name_ja: "環軸椎後方固定術 (Goel–Harms 法)",
    name_en: "Posterior C1–C2 fusion (Goel–Harms)",
    summary: "C1 外側塊スクリューと C2 椎弓根スクリューをロッドでつなぎ、前へずれた環椎を整復して固定する。",
    points: [
      "C1 の刺入点は後弓の下で外側塊の後面。C2 神経根と静脈叢を下へよけて出す",
      "C1 スクリューは骨の外の軸を長く出し、ヘッドを後弓の後ろに置いて C2 とつなぐ",
      "椎骨動脈の走行と C2 椎弓根の太さを術前 CT (血管造影) で確かめる",
      "頸椎の回旋の約半分は C1/2 で起こるので、固定すると回旋が大きく減る",
    ],
    groups: ["cervical"],
    focus: UPPER,
    view: "posterior",
    measures: m("ADI", "PADI"),
    before: { ...AAS, ghost: [], overlays: [] },
    after: { implants: [...bilateralScrews(["C1"], "lateralMass"), ...bilateralScrews(["C2"]), ...bilateralRods(3.5)] },
    beforeLabel: "環軸椎亜脱臼",
    afterLabel: "整復固定後",
    assumptions: [
      "C1 スクリューの向き (内側 20°・頭側 30°) と骨内の長さ 18 mm は、このモデルの骨に収まるように決めた推定値",
      "C1 スクリューの骨の外の軸 9 mm は、ヘッドが後弓に当たらないように決めた推定値",
      "C2 スクリュー (直径 3.5 mm) はこのモデルの細い椎弓根に収まりきらず、縁が最大 0.8 mm ほど骨の外に出ている。実際には細い径や別の刺入法を選ぶ",
      "完全に整復されたものとして描いた。移植骨は描いていない",
    ],
    en: {
      name: "Posterior C1–C2 fusion (Goel–Harms)",
      summary: "C1 lateral mass screws and C2 pedicle screws are joined by rods to reduce the atlas and hold it in place.",
      points: [
        "The C1 entry point is on the back of the lateral mass, below the posterior arch; the C2 nerve root and venous plexus are retracted downwards",
        "The C1 screw keeps a long shank outside the bone so that its head sits behind the arch and lines up with C2",
        "Check the course of the vertebral artery and the size of the C2 pedicle on preoperative CT (angiography)",
        "About half of neck rotation occurs at C1/2, so fusion markedly reduces it",
      ],
      beforeLabel: "Subluxation",
      afterLabel: "Reduced and fused",
      assumptions: [
        "The C1 screw direction (20° medial, 30° cranial) and 18 mm length in bone are estimates chosen to stay inside the bone of this model",
        "The 9 mm of C1 screw shank outside the bone is an estimate chosen so that the head clears the posterior arch",
        "The C2 screw (3.5 mm) does not fit fully inside the narrow pedicle of this model: its edge lies up to about 0.8 mm outside the bone. In practice a thinner screw or another technique would be chosen",
        "Complete reduction is assumed; the bone graft is not drawn",
      ],
    },
  },
  {
    id: "odontoid-screw",
    category: "surgery",
    region: "cervical",
    name_ja: "前方歯突起スクリュー固定術",
    name_en: "Anterior odontoid screw fixation",
    summary: "整復した II 型歯突起骨折を、C2 椎体の前下縁から歯突起の先端へ向けたスクリューで引き寄せて固定する。環椎と軸椎は半透明で示す。",
    points: [
      "C1/2 を固定しないので回旋が保たれる",
      "向いているのは、整復でき、横靱帯が保たれた新しい II 型骨折",
      "骨折線が前上方から後下方へ走る型に向く。前下方から後上方へ走る型は、締めると骨片が前へずれるので避ける",
      "骨粗鬆症、樽状胸郭、偽関節では後方の C1–C2 固定を考える",
    ],
    groups: ["cervical"],
    focus: UPPER,
    view: "left",
    measures: m("DensDisp"),
    before: { ...DENS_FRACTURE, ghost: ["C1", "C2"] },
    after: { cuts: [{ bone: "C2", kind: "dens", displacement: 0, angle: 0 }], implants: [{ kind: "odontoidScrew" }], ghost: ["C1", "C2"] },
    beforeLabel: "II 型骨折",
    afterLabel: "整復固定後",
    assumptions: [
      "術前の後方転位 5 mm・伸展 8° は推定値 (歯突起骨折のシナリオと同じ)",
      "スクリューの位置と長さ (約 32 mm) は、このモデルの骨に収まるように決めた推定値。1 本だけ描いた",
      "骨折線は水平な平面の模式で、骨折線の傾きによる適応の違いは描いていない",
    ],
    en: {
      name: "Anterior odontoid screw fixation",
      summary: "A reduced type II odontoid fracture is compressed with a screw from the anterior inferior edge of the C2 body to the tip of the dens. The atlas and axis are drawn translucent.",
      points: [
        "C1/2 is not fused, so rotation is preserved",
        "Best suited to recent, reducible type II fractures with an intact transverse ligament",
        "Suits a fracture line running from anterior-superior to posterior-inferior; avoid it when the line runs from anterior-inferior to posterior-superior, because compression slides the fragment forward",
        "Consider posterior C1–C2 fusion for osteoporosis, a barrel chest or nonunion",
      ],
      beforeLabel: "Type II fracture",
      afterLabel: "Reduced and fixed",
      assumptions: [
        "The preoperative 5 mm posterior displacement and 8° extension are estimates (same as the odontoid fracture scenario)",
        "The screw position and length (about 32 mm) are estimates chosen to stay inside the bone of this model; only one screw is drawn",
        "The fracture is a schematic horizontal plane, so the effect of fracture obliquity on the indication is not shown",
      ],
    },
  },
];
