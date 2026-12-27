import { axialFocus, CERVICAL, L, LUMBAR, m, type ScenarioDef } from "../scenarioKit";
import type { RootSpec, SceneSpec } from "../scene";
import { discHeight } from "../pose";
import type { Side } from "../types";

/** 神経根を描くシナリオに共通の但し書き */
/** 裂け目は細いので、L5 の椎弓のまわりだけに寄る */
const PARS_FOCUS = ["L5_pedicle_L", "L5_pedicle_R", "L5_spinous", "L5_inf_post"];

export const ROOT_ASSUMPTION = "神経根と神経節の太さ、硬膜管から分かれる高さ・角度、圧迫された根のつぶれ方は図示のために決めた推定値。走行は骨に当たらないように求めたもの";
export const ROOT_ASSUMPTION_EN =
  "The thickness of the roots and ganglia, the level and angle at which they leave the dural sac, and how far a compressed root flattens are estimates chosen for illustration; the course is computed so that it clears the bone";

/** 両側の根。pressed に挙げた根は、その側だけ (side 省略なら両側) を圧迫された姿にする。 */
export function nerveRoots(roots: string[], pressed: { root: string; by: NonNullable<RootSpec["compressed"]>; side?: Side }[] = []): RootSpec[] {
  return roots.flatMap((root): RootSpec[] => {
    const p = pressed.find((x) => x.root === root);
    if (!p) return [{ root, label: true }];
    if (!p.side) return [{ root, compressed: p.by, label: true }];
    return [
      { root, side: p.side, compressed: p.by, label: true },
      { root, side: p.side === "L" ? "R" : "L" },
    ];
  });
}

/** 軟部組織に神経根を足す */
export const withRoots = (scene: SceneSpec, ...args: Parameters<typeof nerveRoots>): SceneSpec => ({ ...scene, soft: { ...scene.soft, roots: nerveRoots(...args) } });

const lateralHernia = (location: "foraminal" | "extraforaminal", size: number): SceneSpec => ({
  pose: discHeight("L4", -0.2),
  soft: {
    degenerated: ["L4"],
    // 椎間孔内では頭側へ移動して根に当たる
    hernias: [{ joint: "L4", location, side: "L", size, ...(location === "foraminal" && { migration: 3 }) }],
    roots: nerveRoots(["L4", "L5"], [{ root: "L4", by: "hernia", side: "L" }]),
  },
});

/** 輪切りの図では、出ていく L4 の根だけに、ヘルニアと重ならない位置で名前を付ける */
const axialNames = (scene: SceneSpec): SceneSpec => ({ ...scene, soft: { ...scene.soft, roots: scene.soft!.roots!.map((r) => (!r.label ? r : r.root === "L4" ? { ...r, labelCenter: [0.1, -1] } : { ...r, label: false })) } });

export const ROOT_SCENARIOS: ScenarioDef[] = [
  {
    id: "nerve-roots-lumbar",
    category: "normal",
    topic: "basics",
    region: "lumbar",
    name_ja: "腰椎の神経根と椎弓根",
    name_en: "Lumbar nerve roots and pedicles",
    summary: "腰椎の神経根は約 1 椎間上で硬膜管を離れ、外側陥凹を斜めに下り、同じ番号の椎弓根のすぐ下から椎間孔を出る。",
    points: [
      "L4 の根は L4 の椎弓根の下、L4/5 の椎間孔の上半分を出る (exiting root)",
      "L4/5 の椎間板の後ろでは、L5 の根が次の椎間孔へ下っていく (traversing root)",
      "S1 の根は L5/S1 の椎間板の後ろを通り、仙骨管に入る (仙骨の中の走行は描いていない)",
    ],
    groups: LUMBAR,
    focus: ["L3_pedicle_L", "L3_pedicle_R", "L5_pedicle_L", "L5_pedicle_R", "S1_sup_post"],
    view: "posterior",
    measures: [L.discHeight("L4"), L.discHeight("L5")],
    before: withRoots({}, ["L3", "L4", "L5", "S1"]),
    after: withRoots({ ghost: ["L3", "L4", "L5", "sacrum"] }, ["L3", "L4", "L5", "S1"]),
    beforeLabel: "椎間孔",
    afterLabel: "骨を透かす",
    assumptions: [ROOT_ASSUMPTION],
    en: {
      name: "Lumbar nerve roots and pedicles",
      summary: "A lumbar root leaves the dural sac about one level higher, descends obliquely through the lateral recess and exits the foramen just below the pedicle of the same number.",
      points: [
        "The L4 root passes under the L4 pedicle and leaves through the upper half of the L4/5 foramen (exiting root)",
        "Behind the L4/5 disc, the L5 root is on its way down to the next foramen (traversing root)",
        "The S1 root passes behind the L5/S1 disc and enters the sacral canal (its course inside the sacrum is not drawn)",
      ],
      beforeLabel: "Foramina",
      afterLabel: "See-through bone",
      assumptions: [ROOT_ASSUMPTION_EN],
    },
  },
  {
    id: "nerve-roots-cervical",
    category: "normal",
    topic: "basics",
    region: "cervical",
    name_ja: "頸椎の神経根と椎弓根",
    name_en: "Cervical nerve roots and pedicles",
    summary: "頸椎の神経根はほぼ水平に前外側へ向かい、同じ番号の椎骨の椎弓根の上から椎間孔を出る。C8 だけは C7 と T1 のあいだを出る。",
    points: [
      "C6 の根は C5/6 の椎間孔を、C7 の根は C6/7 の椎間孔を出る",
      "椎骨は 7 つ、頸神経は 8 本なので、C8 は T1 の椎弓根の上を出て、T1 から下は同じ番号の椎弓根の下を出る",
      "根は横突起の溝に乗って外へ出る (C1・C2 の根は走行が違うので描いていない)",
    ],
    groups: CERVICAL,
    focus: ["C4", "C5", "C6", "C7", "T1"],
    view: "left",
    measures: [L.discHeight("C5"), ...m("CL")],
    before: withRoots({}, ["C4", "C5", "C6", "C7", "C8", "T1"]),
    after: withRoots({ ghost: ["C4", "C5", "C6", "C7", "T1"] }, ["C4", "C5", "C6", "C7", "C8", "T1"]),
    beforeLabel: "椎間孔",
    afterLabel: "骨を透かす",
    assumptions: [ROOT_ASSUMPTION],
    en: {
      name: "Cervical nerve roots and pedicles",
      summary: "Cervical roots run almost horizontally, forward and outwards, and exit above the pedicle of the vertebra with the same number. Only C8 exits between C7 and T1.",
      points: [
        "The C6 root exits through the C5/6 foramen, and the C7 root through C6/7",
        "There are seven cervical vertebrae but eight cervical nerves: C8 exits above the T1 pedicle, and from T1 down each root exits below its own pedicle",
        "The root leaves along the groove of the transverse process (the C1 and C2 roots take a different course and are not drawn)",
      ],
      beforeLabel: "Foramina",
      afterLabel: "See-through bone",
      assumptions: [ROOT_ASSUMPTION_EN],
    },
  },
  {
    id: "foraminal-disc-herniation",
    category: "disease",
    topic: "degenerative",
    region: "lumbar",
    name_ja: "椎間孔内ヘルニア (L4/5 左)",
    name_en: "Foraminal disc herniation L4/5",
    summary: "L4/5 の椎間板が椎間孔の中へ突出し、椎弓根の下を出る同じ高位の L4 神経根を下から押し上げる。",
    points: ["同じ L4/5 でも、傍正中型は L5 の根、椎間孔内型は L4 の根", "根は上の椎弓根とヘルニアのあいだで逃げ場がない", "後根神経節が圧迫されやすく、痛みが強い"],
    groups: LUMBAR,
    focus: ["L4", "L5"],
    view: "left",
    measures: [L.discHeight("L4")],
    before: withRoots({}, ["L4", "L5"]),
    after: lateralHernia("foraminal", 10),
    beforeLabel: "正常",
    afterLabel: "椎間孔内ヘルニア",
    assumptions: [ROOT_ASSUMPTION, "ヘルニアの大きさ 10 mm・頭側への移動 3 mm と椎間板高の 20% 減少は図示のために決めた値"],
    en: {
      name: "Foraminal disc herniation (L4/5, left)",
      summary: "The L4/5 disc protrudes into the foramen and pushes up the L4 root, which exits at the same level under its pedicle.",
      points: [
        "At the same L4/5 disc, a paracentral herniation hits the L5 root and a foraminal one the L4 root",
        "The root is trapped between the pedicle above and the herniation below",
        "The dorsal root ganglion is easily compressed, so the pain is often severe",
      ],
      beforeLabel: "Normal",
      afterLabel: "Foraminal herniation",
      assumptions: [ROOT_ASSUMPTION_EN, "The 10 mm herniation, its 3 mm upward migration and the 20% loss of disc height are chosen for illustration"],
    },
  },
  {
    id: "extraforaminal-disc-herniation",
    category: "disease",
    topic: "degenerative",
    region: "lumbar",
    name_ja: "椎間孔外 (外側) ヘルニア (L4/5 左)",
    name_en: "Extraforaminal disc herniation L4/5",
    summary: "L4/5 の椎間板が椎間孔の外へ突出し、椎間孔を出たあとの L4 神経根を圧迫する。脊柱管の中は狭くならない。L4/5 で輪切りにして、上から見た図 (下が前)。",
    points: ["圧迫されるのは L4 の根 (大腿前面〜下腿内側の痛み、膝蓋腱反射の低下)", "脊柱管の中だけを見ると見落とす", "正中から椎弓を開けても届きにくく、傍脊柱筋のあいだから外側に入る"],
    groups: LUMBAR,
    hidden: ["hip_L", "hip_R", "sacrum"],
    focus: axialFocus("L4"),
    view: "superior",
    section: { landmark: "L4_inf_post", offset: 1, fill: true },
    measures: [L.discHeight("L4")],
    before: axialNames(withRoots({}, ["L4", "L5"])),
    after: axialNames(lateralHernia("extraforaminal", 11)),
    beforeLabel: "正常",
    afterLabel: "椎間孔外ヘルニア",
    assumptions: [ROOT_ASSUMPTION, "ヘルニアの大きさ 11 mm と椎間板高の 20% 減少は図示のために決めた値"],
    en: {
      name: "Extraforaminal (far lateral) disc herniation (L4/5, left)",
      summary: "The L4/5 disc protrudes outside the foramen and compresses the L4 root after it has exited. The spinal canal itself is not narrowed. Axial section at L4/5 seen from above (the front is at the bottom).",
      points: [
        "The L4 root is affected (pain in the front of the thigh and inner leg, weaker knee jerk)",
        "Easily missed when only the canal is examined",
        "Hard to reach through a midline laminotomy; approached from lateral, between the paraspinal muscles",
      ],
      beforeLabel: "Normal",
      afterLabel: "Extraforaminal herniation",
      assumptions: [ROOT_ASSUMPTION_EN, "The 11 mm herniation and the 20% loss of disc height are chosen for illustration"],
    },
  },
  {
    id: "cauda-equina-syndrome",
    category: "disease",
    topic: "degenerative",
    region: "lumbar",
    name_ja: "馬尾症候群 (L4/5 正中の巨大ヘルニア)",
    name_en: "Cauda equina syndrome (large central L4/5 herniation)",
    summary: "正中の大きなヘルニアが脊柱管の大部分を占め、硬膜管の中を下りる馬尾 (L5 以下の神経根) をまとめて圧迫する。",
    points: [
      "会陰部のしびれ、尿閉などの膀胱直腸障害、両下肢の症状を見たら疑う",
      "緊急手術の対象。膀胱の症状が出てから 48 時間以内の除圧で、排尿機能の回復がよいとする報告がある",
      "L4 の根は椎間板より上で硬膜管を離れているので、この高さのヘルニアでは圧迫されにくい",
    ],
    groups: LUMBAR,
    hidden: ["hip_L", "hip_R", "sacrum"],
    focus: axialFocus("L4"),
    view: "superior",
    // L4/5 の椎間板のすぐ上で切って、脊柱管の中を見る
    section: { landmark: "L4_inf_post", offset: 2, fill: true },
    measures: [L.discHeight("L4")],
    before: withRoots({}, ["L4", "L5"]),
    after: {
      pose: discHeight("L4", -0.3),
      soft: {
        degenerated: ["L4"],
        hernias: [{ joint: "L4", location: "central", size: 14 }],
        cordCompression: { L4: 0.35 },
        roots: nerveRoots(["L4", "L5"], [{ root: "L5", by: "hernia" }]),
      },
    },
    beforeLabel: "正常",
    afterLabel: "巨大ヘルニア",
    assumptions: [ROOT_ASSUMPTION, "ヘルニアの大きさ 14 mm、硬膜管の残存径 35%、椎間板高の 30% 減少は図示のために決めた値"],
    en: {
      name: "Cauda equina syndrome (large central L4/5 herniation)",
      summary: "A large midline herniation fills most of the canal and compresses the cauda equina, the roots from L5 down that run inside the dural sac, all together.",
      points: [
        "Suspect it with saddle numbness, urinary retention or bowel symptoms, and symptoms in both legs",
        "A surgical emergency: decompression within 48 hours of bladder symptoms has been reported to give better recovery of urination",
        "The L4 roots have already left the dural sac above the disc, so a herniation at this level tends to spare them",
      ],
      beforeLabel: "Normal",
      afterLabel: "Large herniation",
      assumptions: [ROOT_ASSUMPTION_EN, "The 14 mm herniation, 35% remaining dural diameter and 30% loss of disc height are chosen for illustration"],
    },
  },
  {
    id: "lumbar-spondylolysis",
    category: "disease",
    topic: "degenerative",
    region: "lumbar",
    name_ja: "腰椎分離症 (L5)",
    name_en: "Lumbar spondylolysis L5",
    summary: "成長期に伸展と回旋の負荷が繰り返しかかり、L5 の関節突起間部 (pars) が疲労骨折で分離する。この段階では椎体はすべっていない。",
    points: ["L5 に多く、スポーツをする成長期の腰痛で疑う", "骨折線が CT に出る前に見つけて運動の休止と装具で治療すると、95% が癒合したと報告されている (片側はすべて、両側は 86%)", "古い裂け目は癒合しにくい。平均 9 年の CT で、癒合したのは 22%", "早期は X 線で写りにくい。MRI の骨髄浮腫と CT の骨折線で見る", "両側が分離すると、椎体だけが前へすべることがある (分離すべり症)"],
    groups: LUMBAR,
    focus: PARS_FOCUS,
    view: "posterior",
    measures: [L.slip("L5")],
    before: {},
    after: { cuts: [{ bone: "L5", kind: "parsDefect" }] },
    beforeLabel: "正常",
    afterLabel: "両側の分離",
    assumptions: ["裂け目の幅と向きは図示のために決めた値"],
    en: {
      name: "Lumbar spondylolysis (L5)",
      summary: "Repeated extension and rotation during growth cause a stress fracture through the pars interarticularis of L5. At this stage the body has not slipped.",
      points: ["Most common at L5; suspect it in growing athletes with back pain", "Found before a fracture line shows on CT and treated with rest from sport and a brace, 95% healed in one report (all one-sided lesions and 86% of two-sided ones)", "An old defect seldom unites: 22% had fused on CT after 9 years on average", "Early lesions are hard to see on radiographs: look for marrow edema on MRI and the fracture line on CT", "When both sides are broken the body may slip forward on its own (isthmic spondylolisthesis)"],
      beforeLabel: "Normal",
      afterLabel: "Defects on both sides",
      assumptions: ["The width and direction of the cleft are chosen for illustration"],
    },
  },
  {
    id: "pars-repair",
    category: "surgery",
    topic: "fixation",
    region: "lumbar",
    name_ja: "分離部修復術 (Buck 法, L5)",
    name_en: "Direct pars repair with screws L5 (Buck)",
    summary: "分離部の線維組織を取り除いて骨を移植し、椎弓の下縁から分離部を貫くスクリューで固定する。椎間を固定しないので、L5/S1 の動きが残る。",
    points: [
      "保存療法で治らない分離症で、椎間板の変性やすべりがほとんどない若い人がよい適応",
      "硬くなった骨の断端を、出血する面が出るまで削ってから移植する",
      "棘突起の基部から 10 mm ほど外側の椎弓下縁に切り込みを作り、30° ほど外側の椎弓根へ向けて入れる",
      "スクリューのほかに、椎弓根スクリューとフックやロッドで椎弓を引き寄せる方法もある",
    ],
    groups: LUMBAR,
    focus: PARS_FOCUS,
    view: "posterior",
    measures: [L.slip("L5")],
    before: { cuts: [{ bone: "L5", kind: "parsDefect" }] },
    after: {
      cuts: [{ bone: "L5", kind: "parsDefect", graft: true }],
      implants: (["L", "R"] as const).map((side) => ({ kind: "parsScrew", bone: "L5", side })),
      ghost: ["L5"],
    },
    steps: (before, after) => [{ ...before, cuts: after.cuts }],
    stepLabels: ["分離部を新鮮化して骨を移植", "椎弓の下縁からスクリューを入れて引き寄せる"],
    beforeLabel: "両側の分離",
    afterLabel: "修復後",
    assumptions: ["裂け目の幅と、スクリューの向き (頭側 45°・外側 20°) は、このモデルの骨に収まるように決めた値", "移植骨は橙色で示した"],
    en: {
      name: "Direct pars repair with screws, L5 (Buck)",
      summary: "The fibrous tissue in the defect is removed, bone is grafted, and a screw from the lower edge of the lamina crosses the defect on each side. No disc level is fused, so L5/S1 keeps moving.",
      points: [
        "Best for young patients whose spondylolysis has not settled without surgery and who have little disc degeneration or slip",
        "Burr the sclerotic edges down to bleeding bone before grafting",
        "Notch the lower edge of the lamina about 10 mm lateral to the base of the spinous process and aim about 30° laterally, toward the pedicle",
        "Alternatives pull the lamina forward with pedicle screws and hooks or a rod",
      ],
      beforeLabel: "Defects on both sides",
      afterLabel: "Repaired",
      steps: ["Freshen the defects and graft bone", "Insert screws from the lower edge of the lamina and compress"],
      assumptions: ["The width of the cleft and the direction of the screws (45° cranial, 20° lateral) are chosen to fit the bone of this model", "Grafted bone is shown in orange"],
    },
  },
];
