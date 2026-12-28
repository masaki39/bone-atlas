import { vertebraRange } from "./anatomy";
import { levelMeasures, MEASURE_BY_ID, type MeasureDef } from "./measures";
import { changeKyphosis, changeLordosis, discHeight, mergePoses, scoliosis, spondylolisthesis, tiltPelvis, type Pose } from "./pose";
import { FOOT_BONES, HAND_BONES } from "./fracture";
import { DEFAULT_LOCALE, type Locale, type Localized } from "./i18n";
import { tintFragments } from "./fragments";
import { axialFocus, resectedAt, ALL, both, CERVICAL, cervicalFusion, fusion, fixationSteps, interbodySteps, L, laminoplastySteps, LUMBAR, m, MIDSAGITTAL, osteotomySteps, STEP_ASSUMPTION, STEP_ASSUMPTION_EN, TL, type ScenarioCategory, type ScenarioDef, type ScenarioRegion, type ScenarioTopic, type ScenarioView, withStructures } from "./scenarioKit";
import { bilateralRods, bilateralScrews, type CutSpec, type ImplantSpec, type SceneSpec, type SectionSpec } from "./scene";
import { THORACOLUMBAR } from "./scenarios/thoracolumbar";
import { drawnEstimate, restingSlipNote } from "./estimates";
import { EPIDURAL_SCENARIOS } from "./scenarios/epidural";
import { HIP_SCENARIOS } from "./scenarios/hip";
import { ANKLE_SCENARIOS } from "./scenarios/ankle";
import { SHOULDER_SCENARIOS } from "./scenarios/shoulder";
import { WRIST_SCENARIOS } from "./scenarios/wrist";
import { ELBOW_SCENARIOS } from "./scenarios/elbow";
import { KNEE_SCENARIOS } from "./scenarios/knee";
import { PELVIS_SCENARIOS } from "./scenarios/pelvis";
import { PEDICLE_SCREW_SCENARIOS } from "./scenarios/pedicleScrew";
import { nerveRoots, ROOT_ASSUMPTION, ROOT_SCENARIOS, withRoots } from "./scenarios/roots";
import { UPPER_CERVICAL } from "./scenarios/upperCervical";
import { SCENARIO_TEXT_EN, type ScenarioText } from "./scenarios.en";

/*
 * 教材用の疾患・術式シナリオ集。各シナリオは「前 (before)」と「後 (after)」の 2 つの状態を持ち、
 * AtlasViewer.animateScene(before, after) で間を動かして見せる。
 * 疾患は 正常 → 病態、術式は 術前 → 術後。
 *
 * 形は教育用の模式であり、実際の症例の計測・診断・手術計画には使えない。
 */

export type { ScenarioCategory, ScenarioRegion, ScenarioTopic, ScenarioView };

/** A teaching scenario: two scenes (before / after) with text in every language. */
export interface Scenario {
  id: string;
  category: ScenarioCategory;
  /** subdivision of the category (the built-in scenarios always have one) */
  topic?: ScenarioTopic;
  region: ScenarioRegion;
  /** a classification: the stages (`steps`, `after`) are its types, not a course over time */
  classification?: true;
  /** name, summary, teaching points and before / after labels */
  text: Localized<ScenarioText>;
  /** bone groups to show */
  groups: string[];
  /** bones to frame (default: every visible bone but the femurs) */
  focus?: string[];
  /** bring the camera this many times closer than `focus` would (when the view leaves much room around the picture) */
  zoom?: number;
  /** bones of `groups` to hide */
  hidden?: string[];
  /** axial section, for `viewer.setSection` */
  section?: SectionSpec;
  view: ScenarioView;
  /** measurements for the table */
  measures: MeasureDef[];
  before: SceneSpec;
  after: SceneSpec;
  /** intermediate states for an operation shown step by step; play `before`, then these, then `after` */
  steps?: SceneSpec[];
}

/** The scenario as it is drawn: seen from the side, the iliac wings cover the lumbar spine, so they are made translucent. */
export function displayScenario(s: Scenario): Scenario {
  if ((s.view !== "left" && s.view !== "right") || !s.groups.includes("pelvis") || !s.groups.includes("lumbar")) return s;
  const see = (x: SceneSpec): SceneSpec => ({ ...x, ghost: [...(x.ghost ?? []), "hip_R", "hip_L"] });
  return { ...s, before: see(s.before), after: see(s.after), steps: s.steps?.map(see) };
}

/** The margin to pass to `viewer.frameScenes` for a scenario. */
export const frameMargin = (s: Pick<Scenario, "focus" | "zoom">): number => (s.focus ? 1.25 : 1.05) / (s.zoom ?? 1);
/** 真上・真下から見たときに、手前の立体を描かないようにする症例か (`AtlasViewer.setClearSight`)。はじめから上か下を向いている症例は、隠すものを選んであるので使わない */
export const clearsSight = (s: Pick<Scenario, "view">): boolean => s.view !== "superior" && s.view !== "inferior";

/** Every state of a scenario in order: before, the steps (if any), after. `text.steps[i]` names the move from stage i to i + 1. */
export const scenarioStages = (s: Pick<Scenario, "before" | "steps" | "after">): SceneSpec[] => [s.before, ...(s.steps ?? []), s.after];

/**
 * Where a position 0–1 of a scenario falls: between stage `index` and `index + 1`, at the fraction `t` (0–1).
 * Every stage takes the same share. Positions within 0.5% of a stage count as that stage, so a rounded percentage finds it.
 */
export function stageAt(stages: number, position: number): { index: number; t: number } {
  const moves = stages - 1;
  const x = Math.min(1, Math.max(0, position)) * moves;
  const near = Math.round(x);
  if (Math.abs(x - near) <= 0.005 * (moves > 1 ? 1 : 0)) return near === 0 ? { index: 0, t: 0 } : { index: near - 1, t: 1 };
  const index = Math.min(moves - 1, Math.floor(x));
  return { index, t: x - index };
}

export type { ScenarioText };

// ------------------------------------------------------------ 病態 (術式の「前」にも使う)

const DEGEN_SPONDY: SceneSpec = {
  pose: mergePoses(spondylolisthesis("L4", 20), discHeight("L4", -0.45)),
  soft: { degenerated: ["L4"], flavum: [{ joint: "L4", thickness: 5 }], cordCompression: { L4: 0.55 } },
};

/** L4/5 の外側陥凹で、下へ向かう L5 の根が圧迫される */
const DEGEN_SPONDY_ROOTS = withRoots(DEGEN_SPONDY, ["L4", "L5"], [{ root: "L5", by: "recess" }]);
/** OLIF: 左の斜め前から見る角度 (度)。真正面では大血管の分かれ目が L4/5 に重なって、椎間板もケージも見えない */
const OLIF_TURN = 32;

const ISTHMIC: SceneSpec = {
  pose: mergePoses(spondylolisthesis("L5", 35), discHeight("L5", -0.55), { joints: { L5: { flexion: 6 } } }),
  cuts: [{ bone: "L5", kind: "parsDefect" }],
  // 椎弓が後ろに残るので脊柱管は広がる: 硬膜管は細くしない (圧迫されるのは椎間孔の神経根)
  soft: { degenerated: ["L5"] },
};

const LDH_L45: SceneSpec = {
  soft: { degenerated: ["L4"], hernias: [{ joint: "L4", location: "paracentral", side: "L", size: 9 }], roots: nerveRoots(["L4", "L5"], [{ root: "L5", by: "hernia", side: "L" }]) },
  pose: discHeight("L4", -0.2),
};

/** 正常の黄色靱帯 (厚さ 2–3 mm)。狭窄の「前」に出して肥厚と比べる */
const LSS_NORMAL_FLAVUM = [
  { joint: "L3", thickness: 2.5 },
  { joint: "L4", thickness: 2.5 },
];

const LSS: SceneSpec = {
  pose: discHeight(["L3", "L4"], -0.35),
  soft: {
    degenerated: ["L3", "L4"],
    flavum: [
      { joint: "L3", thickness: 4.5 },
      { joint: "L4", thickness: 5.5 },
    ],
    cordCompression: { L3: 0.7, L4: 0.5 },
  },
};

/** 縦割した棘突起を、片側 mm ずつ外へよけて angle 度倒す */
const splitSpinous = (bone: string, mm: number, angle = 0): CutSpec[] => [{ bone, kind: "spinousSplit", displacement: mm, angle }];
const midlineLaminotomy = (bone: string, part: CutSpec["part"]): CutSpec[] => [{ bone, kind: "laminotomy", part, midline: true }];

/** 片側進入両側除圧の切除。contralateral = false なら進入側 (左) の窓だけ */
const overTheTop = (upper: string, lower: string, contralateral: boolean): CutSpec[] =>
  ([[upper, "inferior"], [lower, "superior"]] as const).map(([bone, part]) => ({ bone, kind: "laminotomy", side: "L", part, ...(contralateral && { overTheTop: true }) }));

const LSS_ROOTS = withRoots(LSS, ["L4", "L5"], [{ root: "L4", by: "recess" }, { root: "L5", by: "recess" }]);

/** 椎間関節嚢腫 (L4/5 左)。硬膜管がつぶれる割合は推定 */
const FACET_CYST = withRoots({
  pose: discHeight("L4", -0.25),
  soft: { degenerated: ["L4"], flavum: LSS_NORMAL_FLAVUM, masses: [{ bone: "L4", tissue: "cyst", site: "facet", side: "L" }], cordCompression: { L4: 0.75 } },
}, ["L4", "L5"], [{ root: "L5", by: "recess", side: "L" }]);

const CDH_C56: SceneSpec = {
  pose: discHeight("C5", -0.35),
  soft: { degenerated: ["C5"], hernias: [{ joint: "C5", location: "paracentral", side: "L", size: 8, migration: -1.5 }], roots: nerveRoots(["C5", "C6", "C7"], [{ root: "C6", by: "hernia", side: "L" }]), cordCompression: { C5: 0.7, C6: 0.85 } },
};

const CSM: SceneSpec = {
  pose: mergePoses(discHeight(["C4", "C5", "C6"], -0.35), changeLordosis(-6, "C2", "C7")),
  soft: {
    degenerated: ["C4", "C5", "C6"],
    hernias: [
      { joint: "C4", location: "central", size: 5 },
      { joint: "C5", location: "central", size: 6 },
    ],
    flavum: [
      { joint: "C4", thickness: 3 },
      { joint: "C5", thickness: 3 },
    ],
    cordCompression: { C4: 0.75, C5: 0.6, C6: 0.75 },
  },
};

const opll = (type: "continuous" | "segmental" | "mixed" | "circumscribed", from = "C2", to = "C6"): SceneSpec => ({
  soft: {
    opll: { from, to, type, thickness: type === "circumscribed" ? 5 : 6 },
    cordCompression: type === "circumscribed" ? { C4: 0.6 } : type === "segmental" ? { C3: 0.8, C4: 0.75, C5: 0.75 } : { C3: 0.7, C4: 0.55, C5: 0.6 },
  },
  ghost: vertebraRange("C2", "C7"),
});

/** 椎骨動脈を描く (切除幅との関係を見せる) */
const ARTERIES: NonNullable<SceneSpec["soft"]> = { structures: ["vertebral_artery_L", "vertebral_artery_R"] };
const withArteries = (s: SceneSpec): SceneSpec => ({ ...s, soft: { ...s.soft, ...ARTERIES } });

const FLATBACK_POSE: Pose = mergePoses(changeLordosis(-28), discHeight(["L2", "L3", "L4", "L5"], -0.4), { pelvicTilt: -14 });
const FLATBACK: SceneSpec = {
  pose: FLATBACK_POSE,
  soft: { degenerated: ["L2", "L3", "L4", "L5"] },
  overlays: ["sva", "pelvic"],
};

const SCHEUERMANN: SceneSpec = {
  pose: changeKyphosis(14, "T5", "T12"),
  morphs: ["T7", "T8", "T9"].map((bone) => ({ bone, kind: "wedge" as const, amount: 0.25 })),
  overlays: ["kyphosis"],
};

// 側屈と回旋の組み合わせだけで矢状面の TK が約 11° 増えるので、その分も差し引いて TK を約 18° (正常 30°) にする
const AIS_LENKE1: Pose = scoliosis([{ upper: "T5", lower: "T12", cobb: 50, convex: "R" }], { thoracicHypokyphosis: 24 });
/** 椎体テザリング (T5–T12) で戻したカーブ。固定ではないので、胸椎の後弯の減りはほぼ残る */
const tethered = (cobb: number): Pose => scoliosis([{ upper: "T5", lower: "T12", cobb, convex: "R" }], { thoracicHypokyphosis: 22 });
const TETHER: ImplantSpec[] = [...vertebraRange("T5", "T12").map((bone): ImplantSpec => ({ kind: "tetherScrew", bone, side: "R" })), { kind: "tether", side: "R" }];

/** 早期発症側弯症と、上下の端だけを留める成長ロッド */
const early = (cobb: number): Pose => scoliosis([{ upper: "T5", lower: "T12", cobb, convex: "R" }], { thoracicHypokyphosis: 12 });
const GROWING_ANCHORS = bilateralScrews(["T3", "T4", "L2", "L3"]).filter((x) => x.kind === "screw" && x.side === "L");
const GROWING_RODS: ImplantSpec[] = [{ kind: "rod", side: "L", diameter: 4.5, growing: true }];

/** Genant 分類の図の、前の高さが減る割合 (L1) */
const GENANT = { 1: 0.225, 2: 0.33, 3: 0.52 } as const;
const genant = (grade: 1 | 2 | 3): SceneSpec => ({ morphs: [{ bone: "L1", kind: "wedge", amount: GENANT[grade] }], tint: { L1: "#f2b8a0" } });
const OVF_L1: SceneSpec = { morphs: [{ bone: "L1", kind: "wedge", amount: 0.45 }], tint: { L1: "#f2b8a0" } };
/** L4/5 の椎弓の間に寄る枠 (うしろから、ヘルニアと L5 の根が見える大きさ) */
const L45_CLOSE = ["L4_pedicle_L", "L4_pedicle_R", "L5_pedicle_L", "L5_pedicle_R", "L3_inf_post", "S1_sup_post"];
const BURST_L1: SceneSpec = {
  morphs: [{ bone: "L1", kind: "burst", amount: 0.4, retropulsion: 6 }],
  soft: { cordCompression: { L1: 0.5 } },
  tint: { L1: "#f2b8a0" },
};

const OYL: SceneSpec = {
  soft: { flavum: [{ joint: "T10", thickness: 6, ossified: true }], cordCompression: { T10: 0.55, T11: 0.75 } },
  ghost: ["T10", "T11"],
};

const RIGID_KYPHOSIS: SceneSpec = {
  pose: { joints: { T11: { flexion: 14 }, T12: { flexion: 12 } } },
  morphs: [{ bone: "T12", kind: "wedge", amount: 0.6 }],
  overlays: ["sva"],
};

// ------------------------------------------------------------ シナリオ

const DEFS: ScenarioDef[] = [
  // ======================================================== 正常・バイオメカニクス
  {
    id: "pelvic-tilt",
    category: "normal",
    topic: "basics",
    region: "pelvis",
    name_ja: "骨盤の後傾と PI = PT + SS",
    name_en: "Pelvic retroversion",
    summary: "骨盤が股関節軸まわりに後傾すると PT が増え SS が減る。仙骨が起きた分だけ腰椎も前弯を失い、後弯方向へ動く。PI は骨盤の形で決まるので変わらない。",
    points: ["PI = PT + SS は常に成り立つ", "SS が減ると腰椎の前弯 (LL) も減る。体幹を起こしたまま骨盤だけは後傾できない", "後傾は前弯の不足を補う代償 (PT > 20° が目安)", "PI は姿勢で変わらない形態の指標。成長期に増え、成人ではほぼ一定になる"],
    groups: ["pelvis", "femur", "lumbar"],
    focus: ["hip_R", "hip_L", "sacrum", "L1", "L5"],
    view: "left",
    measures: m("PI", "PT", "SS", "LL"),
    before: { overlays: ["pelvic", "lordosis"] },
    // 後傾と同じ角度だけ腰椎を後弯方向へ動かす (L1 より上の向きは変わらない)
    after: { pose: tiltPelvis(-20), overlays: ["pelvic", "lordosis"] },
    assumptions: ["骨盤の後傾と腰椎の前弯の減少を 1:1 とした (L1 より上の傾きを保つため)"],
    beforeLabel: "中間位",
    afterLabel: "後傾 20°",
  },
  {
    id: "lumbopelvic-rhythm",
    category: "normal",
    topic: "basics",
    region: "global",
    name_ja: "前屈と腰椎骨盤リズム",
    name_en: "Lumbopelvic rhythm in forward bending",
    summary: "前屈では腰椎の前弯が減り、骨盤が股関節で前傾する。両者の配分が腰椎骨盤リズム。",
    points: ["前かがみのはじめは腰椎が曲がり、深くなるほど骨盤が股関節で前へ倒れる", "腰椎を固定したあとは、股関節が動きを補う。股関節が硬いと、前かがみや靴下をはく動作が難しくなる", "太ももの裏の筋肉が硬いと骨盤が倒れにくいといわれるが、前かがみの骨盤の動きに差がなかったという研究もある"],
    groups: ALL,
    view: "left",
    measures: m("LL", "PT", "SS", "SVA"),
    before: { overlays: ["lordosis", "sva"] },
    after: { pose: mergePoses(changeLordosis(-45), changeKyphosis(8), { pelvicTilt: 28 }), overlays: ["lordosis", "sva"] },
    beforeLabel: "立位",
    afterLabel: "前屈",
  },
  {
    id: "global-alignment",
    category: "normal",
    topic: "basics",
    region: "global",
    name_ja: "全脊柱の矢状面アライメント",
    name_en: "Global sagittal alignment",
    summary: "頸椎前弯・胸椎後弯・腰椎前弯がつり合い、C7 の垂線が仙骨の上に来る。加齢で前弯が減ると SVA が前へ出る。",
    points: ["PI−LL < 10°、SVA < 40 mm、PT < 20° (SRS-Schwab)", "SVA は骨盤の後傾や膝の屈曲で小さく見えることがある。TPA は体幹の傾きと骨盤の後傾を合わせた値なので、代償で隠れた変形も拾える"],
    groups: ALL,
    view: "left",
    measures: m("PI", "PT", "SS", "LL", "PI-LL", "TK", "CL", "SVA", "TPA", "T1S"),
    before: { overlays: ["lordosis", "kyphosis", "cervical", "sva"] },
    after: { pose: mergePoses(changeLordosis(-20), changeKyphosis(10), { pelvicTilt: -10 }), overlays: ["lordosis", "kyphosis", "cervical", "sva"] },
    beforeLabel: "若年",
    afterLabel: "加齢変化",
  },

  // ======================================================== 腰椎の疾患
  {
    id: "degenerative-spondylolisthesis",
    category: "disease",
    topic: "degenerative",
    region: "lumbar",
    name_ja: "変性すべり症 (L4)",
    name_en: "Degenerative spondylolisthesis L4",
    summary: "椎間板と椎間関節の変性で L4 が前方へすべる。椎弓は椎体と一緒に動くので脊柱管が狭くなる。",
    points: ["L4/5 に多い。50 歳を過ぎると増え、女性に多い", "椎弓がつながったまま前へずれるので、脊柱管が狭くなる。黄色靱帯の肥厚と合わさって馬尾を圧迫する", "ずれは軽いもの (Meyerding I–II 度) がほとんどで、進むのは約 3 割", "歩くと足が痛み、前かがみで休むと楽になる (間欠跛行)"],
    groups: LUMBAR,
    focus: ["L3", "L4", "L5", "sacrum"],
    view: "left",
    measures: [L.slip("L4"), L.segmentalLordosis("L4"), L.discHeight("L4")],
    before: withRoots({}, ["L4", "L5"]),
    after: DEGEN_SPONDY_ROOTS,
    beforeLabel: "正常",
    afterLabel: "すべり 20%",
    assumptions: [ROOT_ASSUMPTION],
  },
  {
    id: "isthmic-spondylolisthesis",
    category: "disease",
    topic: "degenerative",
    region: "lumbar",
    name_ja: "分離すべり症 (L5)",
    name_en: "Isthmic spondylolisthesis L5",
    summary: "関節突起間部 (pars) が分離し、L5 の椎体だけが前方へすべる。椎弓 (Gill 骨片) は後ろに残る。",
    points: ["分離部は骨欠損ではなく細い裂け目 (赤)。椎弓は外れるだけで形は残る", "椎弓が残るので脊柱管は広くなり、神経根は椎間孔で圧迫される", "分離は L5 に最も多い (71〜95%)", "PI が大きい人に多く、PI が大きいほどすべりも大きい傾向がある"],
    groups: LUMBAR,
    focus: ["L4", "L5", "sacrum"],
    overlays: ["meyerding"],
    view: "left",
    measures: [L.slip("L5"), ...m("PI", "SS")],
    before: withRoots({ cuts: [{ bone: "L5", kind: "parsDefect" }] }, ["L4", "L5"]),
    after: withRoots(ISTHMIC, ["L4", "L5"], [{ root: "L5", by: "foramen" }]),
    beforeLabel: "分離のみ",
    afterLabel: "すべり",
    assumptions: [ROOT_ASSUMPTION],
  },
  {
    id: "lumbar-disc-herniation",
    category: "disease",
    topic: "degenerative",
    region: "lumbar",
    name_ja: "腰椎椎間板ヘルニア (L4/5 左傍正中)",
    name_en: "Lumbar disc herniation L4/5",
    summary: "傍正中型は 1 つ下の神経根 (L5) を、椎間孔外側型は同じ高位の神経根 (L4) を圧迫する。",
    points: ["L4/5 と L5/S1 で 9 割ほどを占める", "正中のすぐ横に出ると 1 つ下の根 (L4/5 なら L5)、椎間孔の外側に出ると同じ高位の根 (L4) が圧迫される", "保存療法で 6 割ほどが自然に縮む (脱出・遊離型ほど縮みやすい)"],
    groups: LUMBAR,
    focus: L45_CLOSE,
    view: "posterior",
    measures: [L.discHeight("L4")],
    before: withRoots({ ghost: ["L4", "L5"] }, ["L4", "L5"]),
    after: { ...LDH_L45, ghost: ["L4", "L5"] },
    beforeLabel: "正常",
    afterLabel: "ヘルニア",
    assumptions: [ROOT_ASSUMPTION],
  },
  {
    id: "lumbar-canal-stenosis",
    category: "disease",
    topic: "degenerative",
    region: "lumbar",
    name_ja: "腰部脊柱管狭窄症 (L3/4・L4/5)",
    name_en: "Lumbar spinal canal stenosis",
    summary: "椎間板の膨隆・黄色靱帯の肥厚・椎間関節の肥大で硬膜管が三方から狭くなる。",
    points: ["歩くと脚が痛み、しびれる。前かがみで休むと楽になり、また歩ける (間欠跛行)", "黄色靱帯は上位椎弓の前面下半から下位椎弓の上縁に張る。椎間関節寄りほど厚く、椎間板高が減ると脊柱管へたわむ", "前から椎間板、後ろから黄色靱帯に挟まれ、硬膜管が砂時計のようにくびれる"],
    groups: LUMBAR,
    focus: ["L2", "L3", "L4", "L5"],
    view: "left",
    section: MIDSAGITTAL,
    measures: [L.discHeight("L3"), L.discHeight("L4")],
    before: withRoots({ soft: { flavum: LSS_NORMAL_FLAVUM } }, ["L4", "L5"]),
    after: LSS_ROOTS,
    beforeLabel: "正常",
    afterLabel: "狭窄",
    assumptions: [ROOT_ASSUMPTION],
  },
  {
    id: "lumbar-canal-stenosis-axial",
    category: "disease",
    topic: "degenerative",
    region: "lumbar",
    name_ja: "腰部脊柱管狭窄症 (L4/5 水平断)",
    name_en: "Lumbar spinal canal stenosis (axial, L4/5)",
    summary: "L4/5 の水平断。厚くなった黄色靱帯が後ろと左右から張り出し、硬膜管がつぶれ、外側陥凹で L5 の根が圧迫される。",
    points: ["黄色靱帯は椎間関節の前面にも張るので、厚くなると外側陥凹が狭くなる", "中心管の狭窄は馬尾を圧迫して間欠跛行を、外側陥凹の狭窄は片側の神経根症状を起こしやすい", "水平断の画像では、硬膜管の形と、馬尾のまわりに髄液が残っているかを見る"],
    groups: LUMBAR,
    hidden: ["hip_L", "hip_R", "sacrum"],
    focus: axialFocus("L4"),
    view: "superior",
    section: { landmark: "L4_inf_post", offset: 1, fill: true },
    measures: [L.discHeight("L4")],
    before: withRoots({ soft: { flavum: LSS_NORMAL_FLAVUM } }, ["L4", "L5"]),
    after: withRoots(LSS, ["L4", "L5"], [{ root: "L5", by: "recess" }]),
    beforeLabel: "正常",
    afterLabel: "狭窄",
    assumptions: [ROOT_ASSUMPTION],
  },
  {
    id: "lumbar-facet-cyst",
    category: "disease",
    topic: "degenerative",
    region: "lumbar",
    name_ja: "腰椎の椎間関節嚢腫 (L4/5 左)",
    name_en: "Lumbar facet (synovial) cyst, L4/5 left",
    summary: "L4/5 の水平断。傷んだ椎間関節の内側から袋 (青緑) がふくらみ、外側陥凹で L5 の根を、後ろの外側から硬膜管を圧迫する。",
    points: [
      "約 3 分の 2 が L4/5 にできる。腰椎でもっともよく動き、負担のかかる高さ",
      "椎間関節の変形性関節症に伴う。変性すべり症を 30〜40% に合併する",
      "症状の多くは片側の神経根症 (92%)。ヘルニアとよく似るが、袋は神経の後ろにある",
      "袋が破れて自然に消えることがある",
      "MRI で椎間関節につながる袋を確かめ、すべりの動きを立位の側面像や前後屈の像で調べる",
    ],
    groups: LUMBAR,
    hidden: ["hip_L", "hip_R", "sacrum"],
    focus: axialFocus("L4"),
    view: "superior",
    section: { landmark: "L4_inf_post", offset: 4, fill: true },
    measures: [L.discHeight("L4"), L.slip("L4")],
    before: withRoots({ soft: { flavum: LSS_NORMAL_FLAVUM } }, ["L4", "L5"]),
    after: FACET_CYST,
    beforeLabel: "正常",
    afterLabel: "嚢腫",
    assumptions: [ROOT_ASSUMPTION, "嚢腫の位置と大きさ (左右 10 mm・上下 16 mm・前後 11 mm)"],
  },
  {
    id: "facet-cyst-decompression",
    category: "surgery",
    topic: "decompression",
    region: "lumbar",
    name_ja: "椎間関節嚢腫の摘出術 (L4/5 左)",
    name_en: "Excision of a lumbar facet cyst, L4/5 left",
    summary: "左の椎弓の縁と関節の内側を削って入り、硬膜からていねいに剥がして嚢腫を取る。L5 の根と硬膜管の圧迫がなくなる。",
    points: [
      "神経の症状が続くときに行う。背部痛と下肢痛は、固定の有無によらず約 9 割で良くなったと報告されている",
      "嚢腫は硬膜に癒着していることがあり、剥がすときの硬膜の損傷に注意する",
      "関節を削りすぎると不安定になるので、外側の半分以上を残す",
      "固定を加えると嚢腫の再発が減るという報告と、変わらないという報告がある。すべりの動きが大きいときに固定を考える",
      "針で吸い出す方法は、うまくいかない割合が 50〜100% と高い",
    ],
    groups: LUMBAR,
    hidden: ["hip_L", "hip_R", "sacrum"],
    focus: axialFocus("L4"),
    view: "superior",
    section: { landmark: "L4_inf_post", offset: 4, fill: true },
    measures: [L.slip("L4")],
    before: FACET_CYST,
    after: { ...withRoots({ pose: FACET_CYST.pose, soft: { degenerated: ["L4"], flavum: [{ joint: "L3", thickness: 2.5 }] } }, ["L4", "L5"]), cuts: overTheTop("L4", "L5", false) },
    steps: (before, after) => [{ ...before, cuts: after.cuts }],
    stepLabels: ["左の椎弓の縁と関節の内側を削る", "嚢腫と黄色靱帯を取り、神経の圧迫をなくす"],
    beforeLabel: "嚢腫",
    afterLabel: "摘出後",
    assumptions: [STEP_ASSUMPTION, ROOT_ASSUMPTION, "嚢腫の位置と大きさ、骨を削る範囲"],
  },

  // ======================================================== 頸椎の疾患
  {
    id: "cervical-disc-herniation",
    category: "disease",
    topic: "degenerative",
    region: "cervical",
    name_ja: "頸椎椎間板ヘルニア (C5/6)",
    name_en: "Cervical disc herniation C5/6",
    summary: "C5/6 の椎間板が後方へ突出し、脊髄や C6 神経根を圧迫する。",
    points: ["C5/6 と C6/7 に多い", "頸椎の神経根は同じ番号の椎骨の上を出るので、C5/6 では C6 の根が圧迫される", "横へ出ると腕の痛みとしびれ (神経根症)、真ん中へ出ると手足の動かしにくさ (脊髄症) が出る", "神経根症の多くは手術をしなくても軽くなる。麻痺が進むときや脊髄症では手術を考える"],
    groups: CERVICAL,
    focus: ["C3", "C4", "C5", "C6", "C7"],
    view: "left",
    measures: [L.discHeight("C5"), ...m("CL")],
    before: withRoots({ ghost: ["C5", "C6"] }, ["C5", "C6", "C7"]),
    after: { ...CDH_C56, ghost: ["C5", "C6"] },
    beforeLabel: "正常",
    afterLabel: "ヘルニア",
    assumptions: [ROOT_ASSUMPTION, "ヘルニアの大きさ 8 mm と尾側への移動 1.5 mm は、C6 の根に当たるように決めた値"],
  },
  {
    id: "cervical-myelopathy",
    category: "disease",
    topic: "degenerative",
    region: "cervical",
    name_ja: "頸椎症性脊髄症 (多椎間)",
    name_en: "Cervical spondylotic myelopathy",
    summary: "椎間板の膨隆・骨棘・黄色靱帯のたわみで、複数の椎間で脊髄が前後から圧迫される。",
    points: ["手の使いにくさ (ボタン・箸・字) と歩きにくさで気づくことが多い。首の痛みがないこともある", "もともと脊柱管が狭い人 (前後径 13 mm 未満) に起こりやすい", "症状のある人の 20–62% は、手術をしないと 3–6 年で悪化すると報告されている", "前弯が保たれていれば、後ろから広げると脊髄が後ろへ逃げて圧迫が取れる"],
    groups: CERVICAL,
    focus: ["C2", "C3", "C4", "C5", "C6", "C7"],
    view: "left",
    section: MIDSAGITTAL,
    measures: [...m("CL", "cSVA"), L.canal("C5")],
    before: {},
    after: CSM,
    beforeLabel: "正常",
    afterLabel: "脊髄症",
  },
  ...(["continuous", "segmental", "mixed", "circumscribed"] as const).map(
    (type): ScenarioDef => ({
      id: `opll-${type}`,
      category: "disease",
      topic: "ossification",
      region: "cervical",
      name_ja: `頸椎後縦靱帯骨化症 (${{ continuous: "連続型", segmental: "分節型", mixed: "混合型", circumscribed: "限局型" }[type]})`,
      name_en: `Cervical OPLL (${type})`,
      summary: {
        continuous: "椎体と椎間にまたがって連続して骨化する。椎間の可動性が失われる。",
        segmental: "椎体の後面ごとに骨化し、椎間は骨化しない。動的な圧迫が残る。",
        mixed: "連続型と分節型が混ざる。",
        circumscribed: "椎間板の高さに限局して骨化する。",
      }[type],
      points: [
        ...{
          continuous: ["骨化が何椎体もつながるので椎間は動かなくなる。動きによる圧迫は少ないが、厚くなると脊髄を強く押す", "手術のあとも骨化が伸びやすい型 (混合型も同じ)。若い人ほど進みやすい"],
          segmental: ["椎間が動くので、骨化が薄くても、首を動かしたときに脊髄が傷みやすい", "手術のあとの骨化の進みは、連続型・混合型より遅い"],
          mixed: ["骨化のつながった所のすぐ隣の、まだ動く椎間に負担が集まる。そこで脊髄が傷みやすい", "手術のあとも骨化が伸びやすい型 (連続型も同じ)。若い人ほど進みやすい"],
          circumscribed: ["1 つか 2 つの椎間に限られるので、前から骨化ごと取り除く手術も選びやすい", "椎間板ヘルニアや骨棘と紛らわしい。CT で骨化を確かめる"],
        }[type],
        "日本では人口の約 2–6% に見られ、多くは症状がない",
        "骨化が脊柱管の 60% 以上を占めるときや、K-line (−) (骨化が C2 と C7 の脊柱管の中央を結ぶ線を越える) のときは、前からの手術を考える",
      ],
      groups: CERVICAL,
      focus: ["C2", "C3", "C4", "C5", "C6", "C7"],
      zoom: 1.25,
      view: "left",
      section: MIDSAGITTAL,
      measures: m("CL"),
      before: {},
      after: { ...opll(type), ghost: [] },
      beforeLabel: "正常",
      afterLabel: "OPLL",
      assumptions: ["骨化巣の厚み (最大 5–6 mm)・幅 (約 12 mm)・高位ごとの厚みの配分は図示のために決めた値"],
    }),
  ),
  {
    id: "cervical-kyphosis",
    category: "disease",
    topic: "deformity",
    region: "cervical",
    name_ja: "頸椎後弯",
    name_en: "Cervical kyphosis",
    summary: "変性や椎弓切除後に頸椎の前弯が失われ、後弯になる。頭部が前に出て cSVA が増える。",
    points: ["椎弓切除で後ろの支えと筋肉の付着を失うと、後弯が進むことがある。椎弓形成術のあとでも約 1 割に後弯が起こる", "後弯では脊髄が前の骨に押しつけられる。後ろを広げても脊髄が後ろへ逃げないので、除圧の効果が乏しい", "手術は前方からの除圧と矯正か、後方なら固定を組み合わせることを考える"],
    groups: CERVICAL,
    focus: ["C2", "C3", "C4", "C5", "C6", "C7", "T1"],
    view: "left",
    measures: m("CL", "cSVA", "T1S"),
    before: { overlays: ["cervical"] },
    after: { pose: changeLordosis(-28, "C2", "C7", "sine"), overlays: ["cervical"] },
    beforeLabel: "正常",
    afterLabel: "後弯",
  },

  // ======================================================== 胸椎・胸腰椎の疾患
  {
    id: "thoracic-oyl",
    category: "disease",
    topic: "ossification",
    region: "thoracic",
    name_ja: "胸椎黄色靱帯骨化症 (T10/11)",
    name_en: "Thoracic OYL T10/11",
    summary: "下位胸椎の黄色靱帯が骨化し、後方から脊髄を圧迫する。",
    points: ["下位胸椎 (T9〜T12) に多い", "頸椎の OPLL がある人では、30〜65% に胸椎の黄色靱帯骨化も見つかったと報告されている。頸椎だけでなく背骨全体を調べる", "椎弓切除で後ろから除圧する。骨化が硬膜に及んでいると、硬膜を傷つけやすい", "骨性の脊柱管前後径は変わらない。骨化巣が管の中を後ろから占め、脊髄の通り道 (黄色の管) が細くなる"],
    groups: TL,
    focus: ["T10", "T11"],
    view: "left",
    measures: [L.canal("T10"), L.canal("T11")],
    before: { ghost: ["T10", "T11"] },
    after: OYL,
    beforeLabel: "正常",
    afterLabel: "OYL",
  },
  {
    id: "dish",
    category: "disease",
    topic: "ossification",
    region: "thoracic",
    name_ja: "びまん性特発性骨増殖症 (DISH)",
    name_en: "Diffuse idiopathic skeletal hyperostosis",
    summary: "前縦靱帯が 4 椎体以上にわたって連続して骨化する。大動脈のある左側を避け、右前方に強い。",
    points: ["4 椎体以上が骨でつながるが、椎間板の高さは保たれる (強直性脊椎炎との違い)", "つながった背骨は長い 1 本の棒のように働き、立った高さからの転倒でも折れて大きくずれる", "骨折は見逃されやすく、遅れて麻痺が出ることがある。転んだあとの痛みでは CT や MRI で確かめる"],
    groups: TL,
    focus: vertebraRange("T5", "L2"),
    view: "anterior",
    measures: m("TK"),
    before: {},
    after: { soft: { dish: { from: "T6", to: "L1" } } },
    assumptions: ["骨化の厚み (椎間で 5 mm、椎体中央で 3 mm) と左右の広がりは図示のための値"],
    beforeLabel: "正常",
    afterLabel: "DISH",
  },
  {
    id: "ankylosing-spondylitis",
    category: "disease",
    topic: "ossification",
    region: "global",
    name_ja: "強直性脊椎炎",
    name_en: "Ankylosing spondylitis",
    summary: "椎間が骨性に癒合 (竹様脊柱) して後弯が進む。骨盤を後傾させて代償するが、やがて前方注視ができなくなる。",
    points: ["仙腸関節の炎症から始まり、上へ進む", "椎間板まで骨になり、背骨が 1 本につながる (図では椎間板を骨と同じ色にした)", "軽い転倒でも折れる。骨折は頸椎、とくに C5–C7 に多く、診断が遅れると麻痺が進むことがある", "前を見られないほどの後弯は、PSO などの骨切りで矯正する"],
    groups: ALL,
    view: "left",
    measures: m("LL", "TK", "PT", "SVA", "TPA"),
    before: { overlays: ["sva"] },
    after: {
      pose: mergePoses(changeLordosis(-35), changeKyphosis(25), { pelvicTilt: -20 }),
      soft: { ankylosed: [...vertebraRange("C2", "L5")] },
      overlays: ["sva"],
    },
    beforeLabel: "正常",
    afterLabel: "強直・後弯",
  },
  {
    id: "scheuermann",
    category: "disease",
    topic: "deformity",
    region: "thoracic",
    name_ja: "Scheuermann 病",
    name_en: "Scheuermann kyphosis",
    summary: "連続する 3 椎体以上が 5° 以上楔状化し、胸椎後弯が強くなる (Sorensen の基準)。",
    points: ["12–16 歳ごろに始まる。男女差は報告によって違う", "姿勢による猫背と違い、反らしても伸びない", "TK の正常は 20–45° ほど。成長が残っていれば装具で進行を抑える", "70–75° を超えるとき、痛みが続くとき、神経の症状があるときに手術を考える"],
    groups: TL,
    focus: vertebraRange("T3", "L1"),
    view: "left",
    measures: [...m("TK"), L.anteriorHeight("T8")],
    before: { overlays: ["kyphosis"] },
    after: SCHEUERMANN,
    beforeLabel: "正常",
    afterLabel: "Scheuermann",
  },
  {
    id: "ovf-wedge",
    category: "trauma",
    topic: "injury",
    region: "thoracic",
    name_ja: "骨粗鬆症性椎体骨折 (L1 楔状)",
    name_en: "Osteoporotic vertebral fracture (wedge)",
    summary: "前壁が潰れて楔状になる。後壁が保たれていれば脊柱管は狭くならない。",
    points: ["胸椎と腰椎の境目 (T11–L2) に多い。約 3 分の 2 は症状がなく、気づかれないまま治る", "つぶれ方は、前壁の高さ ÷ 後壁の高さと、局所の後弯で見る", "折れた椎体が続くと背中全体が丸くなり、バランスが前へ崩れる", "約 15–35% は骨がつかず、痛みが続く (偽関節)", "1 つ折れると次も折れやすい。骨粗鬆症の治療を始める"],
    groups: TL,
    focus: ["T11", "T12", "L1", "L2", "L3"],
    overlays: ["LK-T12-L2"],
    view: "left",
    measures: [L.anteriorHeight("L1"), L.localKyphosis("T12", "L2")],
    before: {},
    after: OVF_L1,
    beforeLabel: "正常",
    afterLabel: "楔状骨折",
  },
  {
    id: "genant-classification",
    category: "trauma",
    topic: "injury",
    region: "thoracic",
    classification: true,
    name_ja: "Genant 分類 (椎体骨折の程度、L1)",
    name_en: "Genant grading of vertebral fractures (L1)",
    summary: "椎体骨折の程度を、側面像で椎体の高さがどれだけ減ったかで 3 つに分ける。L1 の楔状骨折で示した図。",
    points: ["グレード 1 (軽度): 高さが 20〜25% 減る", "グレード 2 (中等度): 25〜40% 減る", "グレード 3 (高度): 40% を超えて減る", "前・中央・後ろのうち、いちばん減った所で決める。形 (楔状・両凹・扁平) は別に書く", "目で見て決める半定量法。胸部 CT での研究では、いちばん重い骨折のグレードは人の間でもよく一致した (κ 0.84〜0.94)", "グレード 1 は、生まれつきの形や加齢による変形と見分けにくい。終板の変化も合わせて見る"],
    groups: TL,
    focus: ["T11", "T12", "L1", "L2", "L3"],
    overlays: ["LK-T12-L2"],
    view: "left",
    measures: [L.anteriorHeight("L1"), L.localKyphosis("T12", "L2")],
    before: {},
    steps: () => ([1, 2] as const).map(genant),
    after: genant(3),
    stepLabels: ["グレード 1: 20〜25%", "グレード 2: 25〜40%", "グレード 3: 40% 超"],
    beforeLabel: "正常",
    afterLabel: "グレード 3",
    assumptions: ["つぶれた量は、それぞれのグレードの範囲の中から選んだ (22.5%・33%・52%)", "椎体の高さが減った分だけ上の背骨が前へ傾く形にした。ほかの椎間での代償は入れていない"],
    en: {
      name: "Genant grading of vertebral fractures (L1)",
      summary: "Vertebral fractures are graded by how much height the body has lost on a lateral view. A wedge fracture of L1 is shown.",
      points: ["Grade 1 (mild): 20–25% loss of height", "Grade 2 (moderate): 25–40% loss", "Grade 3 (severe): more than 40% loss", "The grade follows whichever part (front, middle or back) has lost most. The shape (wedge, biconcave or crush) is noted separately", "It is judged by eye. In a study of chest CT, readers agreed well on the grade of the worst fracture (kappa 0.84–0.94)", "Grade 1 is hard to tell from normal variation or age-related change in shape, so changes in the endplate are checked too"],
      steps: ["Grade 1: 20–25%", "Grade 2: 25–40%", "Grade 3: over 40%"],
      beforeLabel: "Normal",
      afterLabel: "Grade 3",
      assumptions: ["The loss of height was chosen within the range of each grade (22.5%, 33% and 52%)", "The spine above tips forward by the angle of the collapse. Compensation at other levels is not included"],
    },
  },
  {
    id: "ovf-types",
    category: "trauma",
    topic: "injury",
    region: "thoracic",
    name_ja: "椎体骨折の形態 (楔状・魚椎・扁平)",
    name_en: "Vertebral fracture morphology",
    summary: "T12 楔状椎、L1 魚椎 (両終板の陥凹)、L2 扁平椎。真ん中で縦に切り、左から見た図。",
    points: ["楔状は前だけ、魚椎 (両凹) は真ん中、扁平は全体がつぶれた形", "つぶれた程度は低くなった割合で分ける (Genant): 20–25% 軽度、25–40% 中等度、40% 超 高度", "魚椎は前後の壁の高さが保たれるので、中央の高さで評価する", "扁平椎は後ろの壁も低くなる。骨片が脊柱管へ出ていないかを確かめる"],
    groups: TL,
    focus: ["T11", "T12", "L1", "L2", "L3"],
    view: "left",
    section: MIDSAGITTAL,
    // 扁平椎 (L2) は前壁も後壁も同じだけ潰れるので前壁高比では見えない。椎体高で見る
    measures: [L.anteriorHeight("T12"), L.anteriorHeight("L1"), L.bodyHeight("L2")],
    before: {},
    after: {
      morphs: [
        { bone: "T12", kind: "wedge", amount: 0.35 },
        { bone: "L1", kind: "biconcave", amount: 0.4 },
        { bone: "L2", kind: "crush", amount: 0.35 },
      ],
      tint: { T12: "#f2b8a0", L1: "#f2b8a0", L2: "#f2b8a0" },
    },
    beforeLabel: "正常",
    afterLabel: "骨折",
  },
  {
    id: "burst-fracture",
    category: "trauma",
    topic: "injury",
    region: "thoracic",
    name_ja: "破裂骨折 (L1)",
    name_en: "Burst fracture L1",
    summary: "軸圧で椎体全体が潰れ、後壁の骨片が脊柱管へ突出する。",
    points: ["椎体の後壁まで折れ、骨片が脊柱管へ押し出される (AO 分類の A3・A4)。前だけがつぶれる圧迫骨折との違い", "手術するかどうかは、骨折の形・神経症状・後方の靱帯の損傷を合わせて決める (TLICS)。脊柱管の狭さだけでは決めない", "神経症状がない人では、手術をしてもしなくても機能の回復は同じくらいで、手術のほうが合併症が多かったとされる"],
    groups: TL,
    focus: ["T11", "T12", "L1", "L2", "L3"],
    overlays: ["LK-T12-L2"],
    view: "left",
    section: MIDSAGITTAL,
    measures: [L.bodyHeight("L1"), L.anteriorHeight("L1"), L.localKyphosis("T12", "L2"), L.canal("L1")],
    before: {},
    after: BURST_L1,
    beforeLabel: "正常",
    afterLabel: "破裂骨折",
  },
  {
    id: "burst-fracture-axial",
    category: "trauma",
    topic: "injury",
    region: "thoracic",
    name_ja: "破裂骨折 (L1 水平断)",
    name_en: "Burst fracture L1 (axial)",
    summary: "L1 の水平断。椎体の後壁の骨片が脊柱管へ突出し、硬膜管を前から圧迫する。椎体は横にも広がる。",
    points: ["後壁が保たれる圧迫骨折との違いは、水平断の CT で見る", "この高さの硬膜管の中には脊髄円錐と馬尾がある", "腰椎では、脊柱管の狭さと神経障害の程度は必ずしも一致しない"],
    groups: TL,
    hidden: ["hip_L", "hip_R", "sacrum"],
    focus: axialFocus("L1"),
    zoom: 1.2,
    view: "superior",
    section: { landmark: "L1_canal_ant", offset: -5, fill: true },
    measures: [L.canal("L1"), L.bodyHeight("L1")],
    before: {},
    after: BURST_L1,
    beforeLabel: "正常",
    afterLabel: "破裂骨折",
    assumptions: ["骨片の幅と高さ、椎体の横への広がりは図示のために決めた値"],
  },
  {
    id: "chance-fracture",
    category: "trauma",
    topic: "injury",
    region: "thoracic",
    name_ja: "Chance 骨折 (L2)",
    name_en: "Chance fracture L2",
    summary: "前方を支点にした屈曲伸延力で、椎骨が後方から水平に割れて開く (シートベルト損傷)。",
    points: ["シートベルトなどを支点に体が前へ折れ、椎骨が後ろから前へ引き裂かれる", "腹部の臓器損傷を伴いやすい (成人の約 2 割、小児の約 6 割)。腸管の損傷は遅れて分かることがある", "後ろの支え (後方張力帯) が切れているので AO 分類の B 型", "骨だけで裂けたものは装具で治ることもある。靱帯や椎間板で裂けたものは固定する"],
    groups: TL,
    focus: ["T12", "L1", "L2", "L3", "L4"],
    overlays: ["LK-L1-L3"],
    view: "left",
    measures: [L.localKyphosis("L1", "L3")],
    before: { cuts: [{ bone: "L2", kind: "chance", angle: 0 }] },
    after: { cuts: [{ bone: "L2", kind: "chance", angle: 18 }] },
    beforeLabel: "受傷前",
    afterLabel: "屈曲伸延",
  },

  // ======================================================== 変形
  {
    id: "ais-lenke1",
    category: "disease",
    topic: "deformity",
    region: "thoracic",
    name_ja: "思春期特発性側弯症 (Lenke 1)",
    name_en: "AIS Lenke type 1",
    summary: "右凸の主胸椎カーブ。頂椎は凸側へ回旋し、胸椎は後弯が減る。",
    points: ["手術になる特発性側弯症でもっとも多い型。胸椎のカーブが右へ凸に曲がる", "硬いカーブは胸椎だけで、腰椎のカーブは横へ曲げると戻る。胸椎だけの固定で済むことが多い", "Cobb 角 25–45° で成長が残っていれば装具、45–50° 以上で手術を考える", "椎骨は横へ曲がりながらねじれる。肋骨も一緒に回り、前かがみで背中の片側が盛り上がる"],
    groups: ["thoracic", "lumbar", "pelvis", "cervical"],
    view: "posterior",
    measures: [...m("Cobb", "TK", "C7-CSVL")],
    before: { overlays: ["coronal"] },
    after: { pose: AIS_LENKE1, overlays: ["coronal"] },
    beforeLabel: "正常",
    afterLabel: "Lenke 1",
  },
  {
    id: "ais-lenke5",
    category: "disease",
    topic: "deformity",
    region: "lumbar",
    name_ja: "思春期特発性側弯症 (Lenke 5)",
    name_en: "AIS Lenke type 5",
    summary: "左凸の胸腰椎・腰椎カーブが主カーブ。",
    points: ["胸腰椎・腰椎カーブだけが構築性。胸椎カーブは側屈で 25° 未満まで戻る非構築性", "頂椎が T12/L1 以下", "選択的胸腰椎固定 (前方・後方) の対象。固定しない胸椎カーブも自然に小さくなる", "固定する高位の数は、前方で平均 4.8、後方で平均 6.1。固定範囲のほかには、X 線の結果にも患者の評価にも大きな差はない", "体幹 (C7) は凸側の左へ寄りやすい (C7–CSVL が正)"],
    groups: ["thoracic", "lumbar", "pelvis"],
    view: "posterior",
    measures: m("Cobb", "C7-CSVL"),
    before: { overlays: ["coronal"] },
    // 腰仙部の代償 (fractional curve) を大きめにして、体幹が凸側 (左) へ寄る典型的な形にする
    after: { pose: scoliosis([{ upper: "T11", lower: "L3", cobb: 45, convex: "L", lowerShare: 0.7 }]), overlays: ["coronal"] },
    beforeLabel: "正常",
    afterLabel: "Lenke 5",
  },
  {
    id: "ais-double-major",
    category: "disease",
    topic: "deformity",
    region: "thoracic",
    name_ja: "思春期特発性側弯症 (ダブルメジャー)",
    name_en: "AIS double major",
    summary: "右凸胸椎と左凸腰椎の 2 つの構築性カーブがつり合う。",
    points: ["2 つとも硬いカーブ (構築性) なので、片方を固定しても残りは自然には戻らない。両方を固定する", "胸椎のカーブが大きければ Lenke 3、胸腰椎・腰椎のカーブが大きければ Lenke 6", "2 つがつり合うと体の傾きが目立たず、見つかるのが遅れることがある", "固定が腰椎の下まで及ぶので、残る動きが少なくなる"],
    groups: ["thoracic", "lumbar", "pelvis"],
    view: "posterior",
    measures: [L.coronalCobb("T5", "T11"), L.coronalCobb("T11", "L4"), ...m("C7-CSVL")],
    before: { overlays: ["coronal"] },
    after: {
      pose: scoliosis([
        { upper: "T5", lower: "T11", cobb: 50, convex: "R" },
        { upper: "T11", lower: "L4", cobb: 45, convex: "L" },
      ]),
      overlays: ["coronal"],
    },
    beforeLabel: "正常",
    afterLabel: "ダブルメジャー",
  },
  {
    id: "degenerative-scoliosis",
    category: "disease",
    topic: "deformity",
    region: "lumbar",
    name_ja: "成人変性側弯症 (de novo)",
    name_en: "De novo degenerative scoliosis",
    summary: "非対称な椎間板変性で腰椎に側弯と側方すべりが生じ、前弯も失われる。",
    points: ["中年以降に、椎間板と椎間関節が左右で違う傷み方をして曲がる", "カーブの頂点の近くで椎骨が横へずれる (側方すべり)。L3/4 に多い", "へこんだ側 (凹側) は椎間孔がつぶれ、神経根が圧迫されて足が痛む", "腰の痛みや生活のしにくさには、Cobb 角よりも横から見たバランスがよく関わる"],
    groups: LUMBAR,
    zoom: 1.35,
    view: "posterior",
    measures: m("Cobb", "LL", "C7-CSVL"),
    before: { overlays: ["coronal"] },
    after: {
      pose: mergePoses(
        scoliosis([{ upper: "L1", lower: "L4", cobb: 28, convex: "L", apicalRotation: 8 }]),
        changeLordosis(-15),
        discHeight(["L2", "L3", "L4"], -0.4),
        { joints: { L3: { lateralShift: 5 } } },
      ),
      soft: { degenerated: ["L2", "L3", "L4"] },
      overlays: ["coronal"],
    },
    beforeLabel: "正常",
    afterLabel: "変性側弯",
  },
  {
    id: "flatback",
    category: "disease",
    topic: "deformity",
    region: "global",
    name_ja: "成人脊柱変形 (腰椎後弯・フラットバック)",
    name_en: "Adult spinal deformity (flatback)",
    summary: "腰椎の前弯が失われ体幹が前傾する。骨盤の後傾で代償するが、PI−LL のミスマッチは残る。",
    points: ["SRS-Schwab: PI−LL、SVA、PT の 3 つの修飾因子", "骨盤後傾は代償であり、矯正の目標は PI に合わせた LL", "膝屈曲も代償に使われる"],
    groups: ALL,
    view: "left",
    measures: m("PI", "PT", "LL", "PI-LL", "SVA", "TPA"),
    before: { overlays: ["sva", "pelvic"] },
    after: FLATBACK,
    beforeLabel: "正常",
    afterLabel: "フラットバック",
  },

  // ======================================================== 腰椎の手術
  {
    id: "laminotomy",
    category: "surgery",
    topic: "decompression",
    region: "lumbar",
    name_ja: "棘突起縦割式の開窓術 (L4/5 両側)",
    name_en: "Spinous process-splitting laminotomy L4/5",
    summary: "L4 の棘突起を正中で縦に割り、付け根で椎弓から離して左右へ開く。その間から椎弓の縁を削って黄色靱帯を切除し、硬膜管を除圧する。棘突起は最後に縫い合わせて戻す。",
    points: ["傍脊柱筋は割った棘突起に付けたままよけるので、筋肉を剥がさずにすむ", "頭側椎弓は外側を 5 mm ほど残し、奥 (脊柱管側) ほど広いトランペット形に削る", "椎間関節を半分以上残して不安定性を防ぐ", "切除部分は赤で表示", "除圧したのは L4/5 だけ。L3/4 の狭窄は残るので、そこを通る L4 の根は圧迫された色 (橙) のまま"],
    groups: LUMBAR,
    focus: L45_CLOSE,
    view: "posterior",
    measures: [L.slip("L4")],
    before: LSS_ROOTS,
    after: {
      pose: LSS.pose,
      // 除圧するのは L4/5 だけ: L3/4 の黄色靱帯肥厚と硬膜管の狭窄は残る
      // 根も L3/4 で圧迫される L4 はそのまま、L4/5 の L5 だけがゆるむ
      soft: { roots: nerveRoots(["L4", "L5"], [{ root: "L4", by: "recess" }]), degenerated: ["L3", "L4"], flavum: LSS.soft!.flavum!.filter((f) => f.joint === "L3"), cordCompression: { L3: LSS.soft!.cordCompression!.L3 } },
      cuts: [...splitSpinous("L4", 0.5), ...midlineLaminotomy("L4", "inferior"), ...midlineLaminotomy("L5", "superior")],
    },
    steps: (before, after) => {
      const open = splitSpinous("L4", 11, 12);
      return [{ ...before, cuts: open }, { ...after, cuts: [...open, ...after.cuts!.slice(1)] }];
    },
    stepLabels: ["棘突起を縦に割って左右へ開く", "椎弓の縁と黄色靱帯を切除して除圧", "棘突起を縫い合わせて戻す"],
    assumptions: [STEP_ASSUMPTION, ROOT_ASSUMPTION, "棘突起を開く距離 (片側 11 mm・12°) と切り離す深さ、窓の高さ・奥への広がり (1 mm につき 0.45 mm) は図示のための値"],
    beforeLabel: "狭窄",
    afterLabel: "開窓後",
  },
  {
    id: "ulbd",
    category: "surgery",
    topic: "decompression",
    region: "lumbar",
    name_ja: "片側進入両側除圧術 (ULBD, L4/5 左)",
    name_en: "Unilateral laminotomy for bilateral decompression L4/5",
    summary: "左だけから入って椎弓を削り、棘突起の付け根をくぐって反対側の椎弓の内側と黄色靱帯も切除する。顕微鏡・円筒レトラクター・内視鏡 (UBE など) で行う。",
    points: ["傍脊柱筋を剥がすのは片側だけで、棘突起と反対側の椎弓の後面が残る", "反対側は骨の内側だけを削り、外側陥凹まで届かせる", "進入側は椎間関節を削りすぎないように注意する", "除圧したのは L4/5 だけ。L3/4 の狭窄は残るので、そこを通る L4 の根は圧迫された色 (橙) のまま"],
    groups: LUMBAR,
    hidden: ["hip_L", "hip_R", "sacrum"],
    focus: axialFocus("L4"),
    view: "superior",
    // L4 椎弓の下部で切ると、両側の削り方の違いが見える
    section: { landmark: "L4_inf_post", offset: 5, fill: true },
    measures: [L.slip("L4")],
    before: LSS_ROOTS,
    after: {
      pose: LSS.pose,
      // 除圧するのは L4/5 だけ (棘突起縦割式の開窓術と同じ)
      soft: { roots: nerveRoots(["L4", "L5"], [{ root: "L4", by: "recess" }]), degenerated: ["L3", "L4"], flavum: LSS.soft!.flavum!.filter((f) => f.joint === "L3"), cordCompression: { L3: LSS.soft!.cordCompression!.L3 } },
      cuts: overTheTop("L4", "L5", true),
    },
    steps: (before, after) => [{ ...before, cuts: overTheTop("L4", "L5", false) }, { ...before, cuts: after.cuts }],
    stepLabels: ["左の椎弓の縁を削る", "棘突起の付け根をくぐり、反対側の椎弓の内側を削る", "両側の黄色靱帯を切除して除圧"],
    beforeLabel: "狭窄",
    afterLabel: "両側除圧後",
    assumptions: [STEP_ASSUMPTION, ROOT_ASSUMPTION, "反対側を削る深さ (正中で 5 mm) と幅 (正中から 13 mm)、進入側の窓の形"],
  },
  {
    id: "lumbar-laminectomy",
    category: "surgery",
    topic: "decompression",
    region: "lumbar",
    name_ja: "椎弓切除術 (L3–L4)",
    name_en: "Lumbar laminectomy",
    summary: "椎弓の中央と棘突起をまとめて切除し、硬膜管を除圧する。",
    points: ["切除は椎間関節の内側まで。関節突起間部の外側を 5 mm 以上残し、術後の骨折と不安定性を防ぐ", "すべりがあっても、程度が軽く不安定でなければ、除圧だけでも成績は固定の併用に劣らないとされる", "不安定なすべりや、椎間関節を大きく切除するときは、固定の併用を考える"],
    groups: LUMBAR,
    focus: ["L3_pedicle_L", "L3_pedicle_R", "L5_pedicle_L", "L5_pedicle_R", "S1_sup_post"],
    view: "posterior",
    // 椎弓切除後は脊柱管後壁 (L4_canal_post) が残らないので管径は測れない。固定の要否に関わるすべりを見る
    measures: [L.slip("L4")],
    before: LSS_ROOTS,
    after: { pose: LSS.pose, soft: { degenerated: ["L3", "L4"], roots: nerveRoots(["L4", "L5"]) }, cuts: [{ bone: "L3", kind: "laminectomy" }, { bone: "L4", kind: "laminectomy" }] },
    steps: (before, after) => [{ ...before, cuts: after.cuts }],
    stepLabels: ["椎弓の中央と棘突起を切除", "肥厚した黄色靱帯を切除して除圧"],
    beforeLabel: "狭窄",
    afterLabel: "椎弓切除後",
    assumptions: [STEP_ASSUMPTION, ROOT_ASSUMPTION, "切除の幅 (後面で正中から片側 9.5 mm、奥へ 1 mm につき 0.45 mm 広がる)"],
  },
  {
    id: "med",
    category: "surgery",
    topic: "decompression",
    region: "lumbar",
    name_ja: "内視鏡下ヘルニア摘出術 (MED)",
    name_en: "Microendoscopic discectomy",
    summary: "16–18 mm の円筒レトラクターを椎弓間に置き、部分椎弓切除の後にヘルニアを摘出する。",
    points: ["円筒の延長上にある L4 椎弓下縁 (と L5 椎弓上縁) だけを削る", "ヘルニアは 1 つ下の根 (L5) の肩か腋窩 (根の外側か内側) にあり、根をよけて取り出す", "筋肉をはがす範囲が小さい。ヘルニアが再発して再手術になる割合は、低侵襲の摘出術で 8.5%、通常の摘出術で 5.4% (差は有意でない)"],
    groups: LUMBAR,
    focus: L45_CLOSE,
    view: "posterior",
    measures: [L.discHeight("L4")],
    before: LDH_L45,
    after: {
      pose: LDH_L45.pose,
      soft: { degenerated: ["L4"], roots: nerveRoots(["L4", "L5"]) },
      cuts: [
        { bone: "L4", kind: "tubular", side: "L", part: "inferior" },
        { bone: "L5", kind: "tubular", side: "L", part: "superior" },
      ],
      implants: [{ kind: "tube", joint: "L4", approach: "interlaminar", side: "L", diameter: 16 }],
    },
    steps: (before, after) => [{ ...before, implants: after.implants }, { ...before, implants: after.implants, cuts: after.cuts }],
    stepLabels: ["円筒レトラクターを椎弓間に置く", "筒の中で椎弓の縁を削る", "ヘルニアを摘出"],
    beforeLabel: "ヘルニア",
    afterLabel: "摘出後",
    assumptions: [STEP_ASSUMPTION, ROOT_ASSUMPTION, "円筒の向き (正中から 8 mm 外側を狙い、外へ約 11°、頭側へ約 8° 傾ける)"],
  },
  {
    id: "fess",
    category: "surgery",
    topic: "decompression",
    region: "lumbar",
    name_ja: "全内視鏡下椎間板摘出術 (FESS 経椎間孔)",
    name_en: "Full-endoscopic transforaminal discectomy",
    summary: "後外側から Kambin の三角を通って椎間孔へ 8 mm の内視鏡を入れ、骨を削らずにヘルニアを摘出する。",
    points: ["1 cm ほどの切開で済み、局所麻酔でもできる", "骨を削らずに届く椎間孔内・外側のヘルニアによく合う", "L5/S1 では腸骨稜が通り道をふさぐことがあり、椎弓の間から入る方法 (interlaminar) を選ぶ", "顕微鏡の手術と比べて成績は同等だが、この経路は再発がやや多いとする報告がある"],
    groups: LUMBAR,
    focus: ["L3", "L4", "L5"],
    view: "left",
    measures: [L.discHeight("L4")],
    before: { soft: { degenerated: ["L4"], hernias: [{ joint: "L4", location: "foraminal", side: "L", size: 10, migration: 4 }], roots: nerveRoots(["L4", "L5"], [{ root: "L4", by: "hernia", side: "L" }]) } },
    after: {
      soft: { degenerated: ["L4"], roots: nerveRoots(["L4", "L5"]) },
      implants: [{ kind: "tube", joint: "L4", approach: "transforaminal", side: "L", diameter: 8 }],
      arrows: [{ joint: "L4", approach: "transforaminal", side: "L" }],
    },
    steps: (before, after) => [{ ...before, implants: after.implants, arrows: after.arrows }],
    stepLabels: ["後外側から椎間孔へ内視鏡を入れる", "ヘルニアを摘出"],
    beforeLabel: "外側ヘルニア",
    afterLabel: "摘出後",
    assumptions: [STEP_ASSUMPTION, ROOT_ASSUMPTION, "ヘルニアの大きさ 10 mm と頭側への移動 4 mm は図示のために決めた値"],
  },
  {
    id: "plif",
    category: "surgery",
    topic: "fusion",
    region: "lumbar",
    name_ja: "後方腰椎椎体間固定術 (PLIF)",
    name_en: "Posterior lumbar interbody fusion",
    summary: "椎弓の下部を切除し、硬膜管を左右によけて両側からケージを 2 個入れる。椎弓根スクリューで固定してすべりを整復する。",
    points: ["両側の椎間関節の内側を切除し、硬膜管の左右からケージを 1 つずつ入れる。頭側の椎弓はつなげたまま残す", "入れるときに硬膜管と神経根を内側へよける。引きすぎると硬膜の損傷や神経の障害が起こる (硬膜の損傷は約 5%)", "片側から入る TLIF のほうが神経をよける量は少ない。骨のつき方に明らかな差はない", "椎間板の高さと前弯を回復すると、椎間孔も広がる"],
    groups: LUMBAR,
    focus: L45_CLOSE,
    view: "posterior",
    measures: [L.slip("L4"), L.segmentalLordosis("L4"), L.discHeight("L4")],
    before: DEGEN_SPONDY_ROOTS,
    after: {
      ghost: ["L4", "L5"],
      showResected: false,
      pose: { joints: { L4: { flexion: -3, discHeight: 0.1 } } },
      soft: { roots: nerveRoots(["L4", "L5"]) },
      // 頭側の椎弓は左右をつないだまま残す
      cuts: [{ bone: "L4", kind: "laminectomy", part: "inferior" }, ...both("L4", "facetectomy", "inferior")],
      implants: [{ kind: "cage", joint: "L4", type: "PLIF" }, ...fusion(["L4", "L5"])],
      arrows: [{ joint: "L4", approach: "posteriorBilateral" }],
    },
    steps: (before, after) => resectedAt(0, interbodySteps(before, after, ["L4"], [1])),
    stepLabels: ["椎弓の下部と、両側の椎間関節の内側を切除", "椎間板を切除", "椎間を広げて、すべりを整復", "ケージを 2 個挿入", "スクリューとロッドで固定"],
    beforeLabel: "変性すべり",
    afterLabel: "PLIF 後",
    assumptions: [STEP_ASSUMPTION, ROOT_ASSUMPTION, "残す頭側の椎弓の高さ (下終板から椎体高の 28% より上)"],
  },
  {
    id: "cbt-plif",
    category: "surgery",
    topic: "fusion",
    region: "lumbar",
    name_ja: "CBT スクリューによる PLIF (L4/5)",
    name_en: "PLIF with cortical bone trajectory screws L4/5",
    summary: "スクリューを椎弓の内側寄りから、外側・頭側へ向けて入れる。通常の椎弓根スクリューより刺入点が内側なので、筋肉を外側まで剥がさずに済む。",
    points: ["刺入点は椎弓根の下内側 (後ろから見て左は 5 時、右は 7 時)。外側へ 8–9°、頭側へ 25–26°", "椎弓・椎弓根の硬い皮質骨をとらえるので、骨粗鬆症でも引き抜きに強いとされる", "関節突起間部の皮質骨に頼るので、除圧では刺入点のまわりの骨を残す。分離症の椎骨には向かない"],
    groups: LUMBAR,
    focus: L45_CLOSE,
    view: "posterior",
    measures: [L.slip("L4"), L.segmentalLordosis("L4"), L.discHeight("L4")],
    before: DEGEN_SPONDY_ROOTS,
    after: {
      ghost: ["L4", "L5"],
      showResected: false,
      pose: { joints: { L4: { flexion: -3, discHeight: 0.1 } } },
      soft: { roots: nerveRoots(["L4", "L5"]) },
      // スクリューの刺入点の骨を残すため、椎間関節の外側は切除しない
      cuts: [{ bone: "L4", kind: "laminectomy", part: "inferior" }],
      implants: [{ kind: "cage", joint: "L4", type: "PLIF" }, ...bilateralScrews(["L4", "L5"], "cbt"), ...bilateralRods()],
      arrows: [{ joint: "L4", approach: "posteriorBilateral" }],
    },
    steps: (before, after) => resectedAt(0, interbodySteps(before, after, ["L4"], [1])),
    stepLabels: ["椎弓の下部と椎間関節の内側を切除", "椎間板を切除", "椎間を広げて、すべりを整復", "ケージを 2 個挿入", "CBT スクリューとロッドで固定"],
    beforeLabel: "変性すべり",
    afterLabel: "固定後",
    assumptions: [STEP_ASSUMPTION, ROOT_ASSUMPTION, "スクリューの太さ (4.5 mm) と長さ (32 mm) は、このモデルの骨に収まるように決めた値", "切除の範囲は、刺入点の骨が残るように決めた"],
  },
  {
    id: "tlif",
    category: "surgery",
    topic: "fusion",
    region: "lumbar",
    name_ja: "経椎間孔腰椎椎体間固定術 (TLIF)",
    name_en: "Transforaminal lumbar interbody fusion",
    summary: "片側の椎間関節を切除して椎間孔から斜めにケージを 1 個入れる。硬膜管をよける量が少ない。",
    points: ["片側の下関節突起 (L4) と、上関節突起 (L5) の先を切除。横突起とスクリューの刺入部は残す", "ケージは斜めに置き、前方へ寄せて前弯をつくる", "黄色靱帯は進入側だけ切除し、反対側は残す (椎間板高の回復で間接的に除圧)"],
    groups: LUMBAR,
    focus: L45_CLOSE,
    view: "posterior",
    measures: [L.slip("L4"), L.segmentalLordosis("L4"), L.discHeight("L4")],
    before: DEGEN_SPONDY_ROOTS,
    after: {
      ghost: ["L4", "L5"],
      showResected: false,
      pose: { joints: { L4: { flexion: -4, discHeight: 0.1 } } },
      // 進入側 (左) の黄色靱帯だけを切除し、反対側は残す
      soft: { flavum: DEGEN_SPONDY.soft!.flavum!.map((f) => ({ ...f, side: "R" as const })), roots: nerveRoots(["L4", "L5"]) },
      cuts: [
        { bone: "L4", kind: "facetectomy", side: "L", part: "inferior" },
        { bone: "L5", kind: "facetectomy", side: "L", part: "superior" },
      ],
      implants: [{ kind: "cage", joint: "L4", type: "TLIF", side: "L" }, ...fusion(["L4", "L5"])],
      arrows: [{ joint: "L4", approach: "posterolateral", side: "L" }],
    },
    steps: (before, after) => resectedAt(0, interbodySteps(before, after, ["L4"], [1])),
    stepLabels: ["片側の椎間関節を切除", "椎間板を切除", "椎間を広げて、すべりを整復", "ケージを斜めに挿入", "スクリューとロッドで固定"],
    beforeLabel: "変性すべり",
    afterLabel: "TLIF 後",
    assumptions: [STEP_ASSUMPTION, ROOT_ASSUMPTION],
  },
  {
    id: "llif",
    category: "surgery",
    topic: "fusion",
    region: "lumbar",
    name_ja: "側方経路腰椎椎体間固定術 (XLIF / LLIF)",
    name_en: "Lateral lumbar interbody fusion",
    summary: "側臥位で大腰筋を貫いて側方から幅の広いケージを入れる。椎間板高の回復で間接的に除圧する。",
    points: ["幅の広いケージが、椎体の両側の硬い縁 (骨端輪) に乗るので沈みにくい", "大腰筋の中を腰神経叢が通るため、神経モニタリングをしながら進む。術後の太もものしびれは約 14%、一時的な筋力低下は約 13% で、多くは治る", "L5/S1 には腸骨が邪魔で届かない", "黄色靱帯は切除しない。椎間板高が戻ると引き伸ばされ、脊柱管へのたわみが減る"],
    groups: LUMBAR,
    focus: ["L2", "L3", "L4", "L5"],
    view: "anterior",
    measures: [L.discHeight("L4"), L.slip("L4"), L.segmentalLordosis("L4")],
    before: withStructures(DEGEN_SPONDY_ROOTS, ["psoas_L", "psoas_R"]),
    after: {
      pose: { joints: { L4: { slip: 0.05, discHeight: 0.15, flexion: -3 } } },
      // 間接除圧なので黄色靱帯は切除しない (椎間板高が戻って張られ、脊柱管へのたわみが減る)
      soft: { roots: nerveRoots(["L4", "L5"]), cordCompression: { L4: 0.8 }, flavum: DEGEN_SPONDY.soft!.flavum, structures: ["psoas_L", "psoas_R"] },
      implants: [{ kind: "cage", joint: "L4", type: "LLIF" }],
      arrows: [{ joint: "L4", approach: "lateral", side: "L" }],
    },
    steps: (before, after) => interbodySteps(before, after, ["L4"]),
    stepLabels: ["側方から椎間板を切除", "椎間を広げる", "ケージを側方から挿入"],
    beforeLabel: "変性すべり",
    afterLabel: "LLIF 後 (間接除圧)",
    assumptions: [STEP_ASSUMPTION, ROOT_ASSUMPTION],
  },
  {
    id: "olif",
    category: "surgery",
    topic: "fusion",
    region: "lumbar",
    name_ja: "斜側方腰椎椎体間固定術 (OLIF)",
    name_en: "Oblique lateral interbody fusion",
    summary: "左の腹膜外から大動脈と大腰筋の間を通り、斜めに入って椎間板を処置する。ケージは正面向きに回して置く。",
    points: ["大動脈と大腰筋の間から入る。筋肉を貫かないので、LLIF より大腰筋の力が落ちにくい", "そのかわり血管損傷 (1.7%)、終板の損傷 (5.2%)、ケージの沈み込み (5.1%) は LLIF より多い", "合併症の全体の割合は LLIF とほぼ同じ (約 27%。多くは一時的)", "尿管と交感神経幹にも注意する。後ろから経皮的にスクリューを足すことが多い"],
    groups: LUMBAR,
    focus: ["L2", "L3", "L4", "L5"],
    view: "anterior",
    measures: [L.discHeight("L4"), L.slip("L4")],
    before: { ...withStructures(DEGEN_SPONDY_ROOTS, ["psoas_L", "psoas_R", "arteries", "veins"]), heading: OLIF_TURN },
    after: {
      ghost: ["L4", "L5"],
      heading: OLIF_TURN,
      pose: { joints: { L4: { slip: 0.05, discHeight: 0.15, flexion: -3 } } },
      // 間接除圧なので黄色靱帯は切除しない (椎間板高が戻って張られ、脊柱管へのたわみが減る)
      soft: { roots: nerveRoots(["L4", "L5"]), cordCompression: { L4: 0.8 }, flavum: DEGEN_SPONDY.soft!.flavum, structures: ["psoas_L", "psoas_R", "arteries", "veins"] },
      implants: [{ kind: "cage", joint: "L4", type: "OLIF" }, ...fusion(["L4", "L5"])],
      arrows: [{ joint: "L4", approach: "oblique", side: "L" }],
    },
    steps: (before, after) => interbodySteps(before, after, ["L4"], [1]).map((s) => ({ ...s, ghost: [] })), // 後ろのスクリューを入れた段階だけ椎体を透かす
    stepLabels: ["斜め前から椎間板を切除", "椎間を広げる", "ケージを挿入", "後方からスクリューとロッドで固定"],
    beforeLabel: "変性すべり",
    afterLabel: "OLIF 後",
    assumptions: [STEP_ASSUMPTION, ROOT_ASSUMPTION],
  },
  {
    id: "alif",
    category: "surgery",
    topic: "fusion",
    region: "lumbar",
    name_ja: "前方腰椎椎体間固定術 (ALIF L5/S1)",
    name_en: "Anterior lumbar interbody fusion L5/S1",
    summary: "腹側から大血管の分岐の下で L5/S1 に入り、大きな前弯ケージを入れて前弯を大きく回復させる。",
    points: ["L5/S1 は大血管が左右に分かれた下にあり、血管を大きくよけずに椎間板へ届く", "血管の損傷は約 3%。前もって血管の分かれる高さを画像で確かめる", "椎間板の前を通る自律神経 (上下腹神経叢) を傷つけると、男性で逆行性射精が起こる。腹膜の外から入ると約 2%、腹膜を開いて入ると約 12%", "前弯のついたケージ (8–12°、大きいもので 20–30°) で前弯を戻す"],
    groups: LUMBAR,
    focus: ["L4", "L5", "sacrum"],
    view: "anterior",
    measures: [L.segmentalLordosis("L5"), L.discHeight("L5"), ...m("LL")],
    before: { pose: mergePoses(discHeight("L5", -0.6), { joints: { L5: { flexion: 5 } } }), soft: { degenerated: ["L5"], structures: ["arteries", "veins"] } },
    after: {
      soft: { structures: ["arteries", "veins"] },
      // 15° の前弯ケージに合わせて L5/S1 の椎間板角を約 15° にする (正常の約 6° から 9° 伸展)
      pose: { joints: { L5: { flexion: -9, discHeight: 0.3 } } },
      implants: [{ kind: "cage", joint: "L5", type: "ALIF", lordosis: 15 }],
      arrows: [{ joint: "L5", approach: "anterior" }],
    },
    steps: (before, after) => interbodySteps(before, after, ["L5"]),
    stepLabels: ["前方から椎間板を切除", "椎間を広げて前弯をつくる", "前弯ケージを挿入"],
    beforeLabel: "椎間板変性",
    afterLabel: "ALIF 後",
    assumptions: [STEP_ASSUMPTION],
  },

  // ======================================================== 変形・外傷の手術
  {
    id: "pso",
    category: "surgery",
    topic: "correction",
    region: "global",
    name_ja: "椎弓根骨切り術 (PSO, L3)",
    name_en: "Pedicle subtraction osteotomy L3",
    summary: "後方要素と椎弓根、椎体の楔状部分を切除して前方を支点に閉じ、1 椎で約 30° の前弯をつくる。",
    points: ["前縁を支点にした閉じ合わせ (前方は伸ばさない)", "T10–骨盤までの長範囲固定 (腸骨スクリューは、腸骨が最も後ろに出る高さで内側から刺入)", "出血と神経障害に注意"],
    groups: ALL,
    view: "left",
    measures: m("PI", "PT", "LL", "PI-LL", "SVA", "TPA"),
    before: FLATBACK,
    after: {
      pose: mergePoses(FLATBACK_POSE, { pelvicTilt: 12 }),
      soft: { degenerated: ["L2", "L3", "L4", "L5"] },
      cuts: [{ bone: "L3", kind: "pso", angle: 30 }],
      implants: fusion(["T10", "T11", "T12", "L1", "L2", "L4", "L5"], { pelvis: "iliac" }),
      overlays: ["sva", "pelvic"],
    },
    steps: (before, after) => osteotomySteps(before, after),
    stepLabels: ["椎弓根スクリューを挿入", "後方要素・椎弓根・椎体を楔状に切除", "前縁を支点に閉じる", "ロッドで固定"],
    beforeLabel: "フラットバック",
    afterLabel: "PSO 後",
    assumptions: [STEP_ASSUMPTION],
  },
  {
    id: "asd-long-fusion",
    category: "surgery",
    topic: "correction",
    region: "global",
    name_ja: "成人脊柱変形の矯正固定 (LLIF + 後方固定)",
    name_en: "ASD correction with LLIF and posterior fusion",
    summary: "まず側方から多椎間にケージを入れて椎間板高と前弯を回復させ、後方から胸椎–骨盤を固定して矯正する。",
    points: ["前方で前弯をつくる → 後方で固定 (二期的手術)", "上位固定端 (UIV) の近位隣接椎間後弯 (PJK) に注意", "骨盤固定には腸骨スクリューか S2AI スクリュー。腸骨スクリューは内側から入れ、ヘッドを仙骨に当たる深さまで沈めて出っ張らせない"],
    groups: ALL,
    view: "left",
    // フラットバックは矢状面の変形なので、側弯の Cobb 角ではなく矢状面の指標 (TPA) を見る
    measures: m("PT", "LL", "PI-LL", "SVA", "TPA"),
    before: FLATBACK,
    after: {
      pose: mergePoses(FLATBACK_POSE, changeLordosis(28), { pelvicTilt: 11, joints: { L2: { discHeight: 0.4 }, L3: { discHeight: 0.4 }, L4: { discHeight: 0.4 } } }),
      implants: [
        { kind: "cage", joint: "L2", type: "LLIF" },
        { kind: "cage", joint: "L3", type: "LLIF" },
        { kind: "cage", joint: "L4", type: "LLIF" },
        ...fusion(vertebraRange("T10", "L5"), { pelvis: "iliac" }),
      ],
      overlays: ["sva", "pelvic"],
    },
    steps: (before, after) => {
      const discs = ["L2", "L3", "L4"];
      const [cages, screws] = [after.implants!.slice(0, 3), after.implants!.filter((i) => i.kind !== "rod")];
      const lateral: SceneSpec = {
        ...before,
        overlays: after.overlays,
        soft: { ...before.soft, removed: discs },
        pose: mergePoses(before.pose!, { joints: Object.fromEntries(discs.map((j) => [j, { discHeight: 0.4 }])) }),
      };
      return [{ ...lateral, pose: before.pose }, lateral, { ...lateral, implants: cages }, { ...lateral, implants: screws }, { ...after, implants: screws }];
    },
    stepLabels: ["側方から椎間板を切除 (L2–L5)", "椎間を広げる", "LLIF ケージを挿入", "後方からスクリューを挿入", "前弯をつくって矯正", "ロッドを設置"],
    assumptions: [STEP_ASSUMPTION],
    beforeLabel: "フラットバック",
    afterLabel: "矯正固定後",
  },
  {
    id: "ponte-scheuermann",
    category: "surgery",
    topic: "correction",
    region: "thoracic",
    name_ja: "Ponte 骨切り術 (Scheuermann 病)",
    name_en: "Ponte osteotomies for Scheuermann kyphosis",
    summary: "頂椎周辺で椎間関節と椎弓の一部を多椎間で切除し、後方を短縮して後弯を矯正する。1 椎間でおよそ 10° まで。",
    points: ["骨切り面は正中が尾側の V 字で、両側の椎間孔へ抜ける", "後方の閉じ合わせ (前方は開く)", "矯正の目標は報告で違う (TK 40° 前後など)。戻しすぎは近位隣接椎間後弯 (PJK) の一因になりうる", "後弯の上下端を越えて固定"],
    groups: TL,
    focus: vertebraRange("T2", "L2"),
    view: "left",
    measures: m("TK"),
    before: SCHEUERMANN,
    after: {
      morphs: SCHEUERMANN.morphs,
      pose: mergePoses(SCHEUERMANN.pose, changeKyphosis(-28, "T5", "T11")),
      // 各椎間で、上位椎の椎弓の下縁・下関節突起と、下位椎の上関節突起を V 字に切除する
      cuts: [...vertebraRange("T6", "T10").map((bone): CutSpec => ({ bone, kind: "ponte", part: "inferior" })), ...vertebraRange("T7", "T11").map((bone): CutSpec => ({ bone, kind: "ponte", part: "superior" }))],
      implants: fusion(vertebraRange("T3", "L1")),
      overlays: ["kyphosis"],
    },
    steps: (before, after) => osteotomySteps(before, after),
    stepLabels: ["椎弓根スクリューを挿入", "椎間関節と椎弓の一部を多椎間で切除", "後方を縮めて矯正", "ロッドで固定"],
    beforeLabel: "後弯",
    afterLabel: "矯正後",
    assumptions: [STEP_ASSUMPTION, "V 字の骨切り面の高さと傾き (正中から外へ 1 mm につき 0.5 mm 上がる)"],
  },
  {
    id: "ais-psf",
    category: "surgery",
    topic: "correction",
    region: "thoracic",
    name_ja: "側弯症の後方矯正固定術 (Lenke 1)",
    name_en: "Posterior spinal fusion for AIS",
    summary: "椎弓根スクリューとロッドで、カーブを正面と横から同時に矯正する (ロッド回旋・椎体直接回旋)。",
    points: ["固定する範囲は、カーブの端の椎骨 (終椎) と、骨盤の真ん中に乗る椎骨 (安定椎) から決める。動く腰椎をなるべく残す", "側弯では胸椎の後弯も減っている。ロッドの曲げで後弯を取り戻す", "カーブの角度はおよそ 60–70% 矯正できる", "矯正中は脊髄の働きを監視する"],
    groups: ["thoracic", "lumbar", "pelvis", "cervical"],
    view: "posterior",
    measures: m("Cobb", "TK", "C7-CSVL"),
    before: { pose: AIS_LENKE1, overlays: ["coronal"] },
    after: {
      pose: scoliosis([{ upper: "T5", lower: "T12", cobb: 15, convex: "R" }]),
      implants: fusion(vertebraRange("T4", "L1")),
      overlays: ["coronal"],
    },
    // 右凸なので左が凹側
    steps: (before, after) => fixationSteps(before, after, "left"),
    stepLabels: ["スクリューを挿入", "凹側 (左) にロッドを設置", "ロッドを回旋して矯正", "凸側 (右) にロッドを設置"],
    assumptions: [STEP_ASSUMPTION],
    beforeLabel: "Cobb 50°",
    afterLabel: "矯正後",
  },
  {
    id: "growing-rods",
    category: "surgery",
    topic: "correction",
    region: "thoracic",
    name_ja: "早期発症側弯症の成長ロッド (磁石で伸ばす型)",
    name_en: "Growing rods for early-onset scoliosis (magnetically controlled)",
    summary: "10 歳より前に始まる側弯症で、背骨をつながずに成長を残して矯正する。カーブの上と下の端だけを留めたロッドを、途中の筒 (磁石で伸びる部分) で少しずつ伸ばす。うしろから見た図。",
    points: [
      "幼いうちに長く固定すると、胸と肺が育たず呼吸の障害につながる。そのため、成長が終わるころまで固定を待つ",
      "上下の端だけを骨に留め、途中の背骨には触れない。触れると骨がついて、伸びなくなりやすい",
      "手術で伸ばす型は約 6 か月ごとに手術が要る。磁石の型は、外来で約 2–3 か月ごとに体の外から伸ばす",
      "504 人をまとめた報告では、カーブは平均 68° から 37° になり、T1–S1 の長さは 27 mm 伸びた",
      "合併症は多く、磁石の型の集計で約 42%。留めた所のゆるみ、ロッドの破損、伸びなくなることがある。約 4 人に 1 人が予定外の再手術を受けた",
    ],
    groups: ["thoracic", "lumbar", "pelvis", "cervical"],
    focus: vertebraRange("T2", "L4"),
    view: "posterior",
    measures: m("Cobb", "TK", "C7-CSVL"),
    before: { pose: early(56), overlays: ["coronal"] },
    after: { pose: early(34), implants: [...GROWING_ANCHORS, ...GROWING_RODS], overlays: ["coronal"] },
    steps: (before, after) => [
      { ...before, implants: GROWING_ANCHORS },
      { ...after, pose: early(42) },
    ],
    stepLabels: ["カーブの上と下の椎骨だけにスクリューを入れる", "皮膚の下にロッドを通し、上下を引き離して矯正する", "体の外から磁石で、少しずつロッドを伸ばす"],
    beforeLabel: "手術前",
    afterLabel: "数年後",
    assumptions: [STEP_ASSUMPTION, "戻る角度 (図の計測で 53.5° → 40.1° → 32.6°)", "ロッドの通り道と、筒の太さ (9 mm)・長さ (70 mm)・位置", "大人の骨の形で描いている。椎骨の成長と、胸郭は描いていない", "凹側 (左) に 1 本だけ入れた形。左右に 2 本入れることも多い"],
    en: { name: "Growing rods for early-onset scoliosis (magnetically controlled)", summary: "Corrects scoliosis that begins before age 10 without fusing the spine, so that it can keep growing. A rod fixed only at the top and bottom of the curve is lengthened little by little through a housing (the part a magnet extends). Seen from behind.", points: [
        "A long fusion at a young age stunts the chest and lungs and can lead to respiratory failure, so fusion is delayed until growth is nearly over",
        "Only the two ends are fixed to bone and the spine between is left untouched. Exposing it tends to make it fuse and stop lengthening",
        "Traditional rods need an operation about every 6 months. Magnetic rods are lengthened from outside the body in clinic about every 2–3 months",
        "In a pooled report of 504 patients the mean curve went from 68° to 37°, and T1–S1 grew by 27 mm",
        "Complications are common: about 42% in a pooled analysis of magnetic rods. They include loosening at the anchors, rod breakage and failure to lengthen. About 1 in 4 needed an unplanned reoperation",
      ], steps: ["Insert screws only at the top and bottom of the curve", "Pass the rod under the skin and distract the ends to correct the curve", "Lengthen the rod little by little with a magnet outside the body"], beforeLabel: "Before surgery", afterLabel: "Years later", assumptions: [STEP_ASSUMPTION_EN, "The correction (53.5° → 40.1° → 32.6°, measured on the figure)", "The path of the rod and the diameter (9 mm), length (70 mm) and position of the housing", "Drawn with adult bones. Growth of the vertebrae and the rib cage are not drawn", "A single rod on the concave (left) side. Two rods are also commonly used"] },
  },
  {
    id: "vertebral-body-tethering",
    category: "surgery",
    topic: "correction",
    region: "thoracic",
    name_ja: "側弯症の椎体テザリング (成長を利用した矯正)",
    name_en: "Vertebral body tethering for scoliosis",
    summary: "背骨を固定せずに側弯を戻す手術。カーブの凸側 (ここでは右) の椎体に横からスクリューを入れ、ポリエチレンのひもでつないで張る。凸側の成長が抑えられ、凹側が伸びることで、成長とともにカーブがさらに小さくなる。",
    points: [
      "成長が残っている子どもが対象。アメリカでは、骨が未熟でカーブが 35–65° の側弯に承認されている",
      "骨をつながないので、背骨の動きと成長を残せる可能性がある。スクリューは胸腔鏡を使って横から入れることが多い",
      "57 人の報告では、カーブは平均 51° から手術直後に 25°、1 年で 16° になり、最後の観察では 23° だった",
      "ひもが切れること (約 22%)、戻りすぎること (約 11%) がある。再手術は後方固定より多い",
      "カーブが大きい・硬い人や、成長の終わりに近い人では、後方矯正固定術が標準",
    ],
    groups: ["thoracic", "lumbar", "pelvis", "cervical"],
    focus: vertebraRange("T3", "L3"),
    view: "anterior",
    measures: m("Cobb", "TK", "C7-CSVL"),
    before: { pose: AIS_LENKE1, overlays: ["coronal"] },
    after: { pose: tethered(16), implants: TETHER, overlays: ["coronal"] },
    steps: (before) => [
      { ...before, implants: TETHER.filter((x) => x.kind === "tetherScrew") },
      { pose: tethered(25), implants: TETHER, overlays: ["coronal"] },
    ],
    stepLabels: ["右胸から、凸側の椎体の横にスクリューを入れる", "ひもを張って、カーブを半分ほど戻す", "1 年ほどの成長で、カーブがさらに小さくなる"],
    beforeLabel: "Cobb 50°",
    afterLabel: "成長したあと",
    assumptions: [STEP_ASSUMPTION, "戻る角度 (50° → 25° → 16°。57 人の平均に近い値を選んだ)。効き方は、残っている成長によって大きく違う", "スクリューの位置・太さ (約 5 mm) と、ひもの太さ (4 mm)。肋骨と肺は描いていない", "成長による椎体の形と背丈の変化は描かず、椎間の角度だけを変えている"],
    en: { name: "Vertebral body tethering for scoliosis", summary: "Corrects scoliosis without fusing the spine. Screws are placed from the side into the vertebral bodies on the convex side of the curve (here the right) and joined by a polyethylene cord under tension. Growth is slowed on the convex side and continues on the concave side, so the curve shrinks further as the child grows.", points: [
        "For children with growth remaining. In the United States it is approved for skeletally immature patients with curves of 35–65°",
        "Because no bone is fused, motion and growth of the spine may be kept. The screws are usually placed from the side with a thoracoscope",
        "In a report of 57 patients the mean curve went from 51° to 25° just after surgery and 16° at one year, and was 23° at the last follow-up",
        "The cord may break (about 22%) or the curve may overcorrect (about 11%). Repeat surgery is more common than after posterior fusion",
        "Posterior fusion remains the standard for large or stiff curves and for patients near the end of growth",
      ], steps: ["Place screws into the sides of the bodies on the convex side, through the right chest", "Tension the cord to correct about half of the curve", "Over about a year of growth the curve shrinks further"], beforeLabel: "Cobb 50°", afterLabel: "After growth", assumptions: [STEP_ASSUMPTION_EN, "The correction (50° to 25° to 16°, chosen close to the means of 57 patients). The effect varies widely with the growth remaining", "The position and diameter of the screws (about 5 mm) and the cord (4 mm). The ribs and lungs are not drawn", "Changes in vertebral shape and height with growth are not drawn; only the angles between vertebrae change"] },
  },
  {
    id: "vcr",
    category: "surgery",
    topic: "correction",
    region: "thoracic",
    name_ja: "全脊椎骨切り術 (VCR, T12)",
    name_en: "Vertebral column resection T12",
    summary: "後方から椎骨を 1 つまるごと切除し、椎体置換ケージを入れて大きな角状後弯を矯正する。",
    points: ["もっとも矯正力の大きい骨切り (Schwab grade 5)。変形のおよそ 50–70% を矯正できる", "切除すると脊柱が前後に分かれて不安定になるので、先に片側を仮のロッドで支える", "短縮しすぎると脊髄と硬膜がたわむ。ケージで前の高さを保ち、脊髄の働きを監視しながら矯正する", "神経の障害は、一時的なものが 0–13.8%、残るものが 0–6.3% と報告されている", "陳旧性の骨折や先天性後弯など、角ばった硬い変形が対象"],
    groups: TL,
    focus: vertebraRange("T6", "L3"),
    view: "left",
    // TK は T12 下終板を使うので、T12 を切除したあとは測れない
    measures: [L.localKyphosis("T11", "L1"), ...m("TLK")],
    before: RIGID_KYPHOSIS,
    after: {
      ghost: ["T11", "L1"],
      showResected: false,
      morphs: RIGID_KYPHOSIS.morphs,
      pose: { joints: { T11: { flexion: -4 }, T12: { flexion: -4 } } },
      cuts: [{ bone: "T12", kind: "vcr" }],
      implants: [{ kind: "corpectomyCage", above: "T11", below: "L1", approach: "posterolateral" }, ...fusion(["T9", "T10", "T11", "L1", "L2", "L3"])],
      overlays: ["sva"],
    },
    steps: (before, after) => resectedAt(1, osteotomySteps(before, after, { temporaryRod: true })),
    stepLabels: ["スクリューと片側の仮ロッド", "椎骨を 1 つまるごと切除", "後弯を矯正", "椎体置換ケージを挿入", "反対側のロッドで固定"],
    beforeLabel: "角状後弯",
    afterLabel: "VCR 後",
    assumptions: [STEP_ASSUMPTION],
  },
  {
    id: "bkp",
    category: "surgery",
    topic: "fixation",
    region: "thoracic",
    name_ja: "経皮的椎体形成術 (BKP)",
    name_en: "Balloon kyphoplasty",
    summary: "椎弓根から入れたバルーンをふくらませて潰れた椎体を持ち上げ、できた空洞を骨セメントで満たす。",
    points: ["バルーンで先に空洞をつくり、固めのセメントを低い圧で入れる。セメントの漏れは治療した椎体の約 6–9%で、多くは無症状", "脊柱管の側の壁 (後壁) が壊れていると、セメントが脊柱管へ漏れやすい", "つぶれた高さの一部が戻り、痛みは手術の翌日から軽くなることが多い", "術後に隣の椎体が折れることがある (約 1 割)。骨粗鬆症の治療を続ける"],
    groups: TL,
    focus: ["T11", "T12", "L1", "L2", "L3"],
    overlays: ["LK-T12-L2"],
    view: "left",
    measures: [L.anteriorHeight("L1"), L.localKyphosis("T12", "L2")],
    before: { ...OVF_L1, ghost: ["L1"] },
    after: { morphs: [{ bone: "L1", kind: "wedge", amount: 0.2 }], implants: [{ kind: "cement", bone: "L1", fill: 0.95 }], ghost: ["L1"] },
    steps: (_, after) => [{ ...after, implants: [] }],
    stepLabels: ["バルーンで椎体を持ち上げ、空洞を作る", "空洞を骨セメントで満たす"],
    beforeLabel: "楔状骨折",
    afterLabel: "BKP 後",
    assumptions: ["針とバルーンは描いていない。ふくらませたあとの、持ち上がった椎体だけを示す"],
  },
  {
    id: "burst-fixation",
    category: "surgery",
    topic: "fixation",
    region: "thoracic",
    name_ja: "破裂骨折の後方固定術",
    name_en: "Posterior fixation of burst fracture",
    summary: "骨折椎の上下に椎弓根スクリューを入れ、伸延と前弯で椎体を整復する。後縦靱帯の緊張で骨片も戻る (ligamentotaxis)。",
    points: ["骨折した椎骨にもスクリューを入れると、上下だけの固定より矯正が保たれ、インプラントの破損も少ない (1.5% と 11.7%)", "骨片が戻るのは後縦靱帯がつながっているときだけ。切れていると、伸ばしても戻らない", "神経の圧迫がなければ、皮膚の小さな切開から固定することも多い", "椎体の砕け方が強いとき (load sharing 分類の高い点) は、前からの支えも考える"],
    groups: TL,
    focus: ["T12", "L1", "L2"],
    overlays: ["LK-T12-L2"],
    view: "left",
    measures: [L.bodyHeight("L1"), L.anteriorHeight("L1"), L.localKyphosis("T12", "L2"), L.canal("L1")],
    before: { ...BURST_L1, ghost: ["L1"] },
    after: {
      ghost: ["L1"],
      morphs: [{ bone: "L1", kind: "burst", amount: 0.15, retropulsion: 2 }],
      soft: { cordCompression: { L1: 0.85 } },
      implants: fusion(["T12", "L1", "L2"]),
      tint: { L1: "#f2b8a0" },
    },
    steps: (before, after) => fixationSteps(before, after, "before"),
    stepLabels: ["スクリューを挿入", "ロッドを設置", "伸延と前弯で整復"],
    assumptions: [STEP_ASSUMPTION],
    beforeLabel: "破裂骨折",
    afterLabel: "整復固定後",
  },
  {
    id: "thoracic-laminectomy",
    category: "surgery",
    topic: "decompression",
    region: "thoracic",
    name_ja: "胸椎椎弓切除術 (OYL)",
    name_en: "Thoracic laminectomy for OYL",
    summary: "骨化した黄色靱帯を椎弓ごと切除し、脊髄の後方を除圧する。",
    points: ["骨化巣が硬膜とくっついていたり、硬膜まで骨になっていたりする。硬膜の損傷は椎弓切除の約 18% と報告されている", "胸髄は余裕が少なく傷みやすい。骨化巣を前へ押さず、外側を薄く削ってから浮かせて取る", "何椎間も椎弓を切除すると後弯が進むことがあり、固定を組み合わせることもある"],
    groups: TL,
    focus: ["T9_pedicle_L", "T9_pedicle_R", "T12_pedicle_L", "T12_pedicle_R"],
    view: "posterior",
    // 椎弓切除後は脊柱管後壁 (T10_canal_post) が残らないので管径は測れない。術後後弯を見る
    measures: [L.localKyphosis("T9", "T12")],
    before: OYL,
    after: { cuts: [{ bone: "T10", kind: "laminectomy" }, { bone: "T11", kind: "laminectomy" }], ghost: ["T10", "T11"] },
    beforeLabel: "OYL",
    afterLabel: "除圧後",
  },

  // ======================================================== 頸椎の手術
  {
    id: "acdf",
    category: "surgery",
    topic: "fusion",
    region: "cervical",
    name_ja: "頸椎前方除圧固定術 (ACDF, C5/6)",
    name_en: "Anterior cervical discectomy and fusion C5/6",
    summary: "前頸部から椎間板とヘルニアを切除し、ケージを入れてプレートで固定する。",
    points: ["胸鎖乳突筋と気管・食道の間から椎体の前へ入る (Smith-Robinson 進入)", "術後の飲み込みにくさは 1 椎間で約 5%。反回神経の麻痺 (声のかすれ) は約 2%", "1 椎間でも約 1 割で骨がつかない (偽関節)。症状がなければ様子を見ることもある", "固定した上下の椎間が、あとから傷むことがある (隣接椎間障害)"],
    groups: CERVICAL,
    focus: ["C3", "C4", "C5", "C6", "C7"],
    view: "left",
    measures: [L.discHeight("C5"), L.segmentalLordosis("C5"), ...m("CL")],
    before: { ...CDH_C56, ghost: ["C5", "C6"] },
    after: {
      ghost: ["C5", "C6"],
      soft: { roots: nerveRoots(["C5", "C6", "C7"]) },
      // 椎間を開いて高さ 5–7 mm のケージを入れる (この骨格の C5/6 椎間板は 4.2 mm と薄い)
      pose: { joints: { C5: { discHeight: 0.65, flexion: -3 } } },
      implants: [{ kind: "cage", joint: "C5", type: "ACDF" }, { kind: "plate", from: "C5", to: "C6" }],
      arrows: [{ joint: "C5", approach: "anterior" }],
    },
    steps: (before, after) => interbodySteps(before, after, ["C5"], [1]),
    stepLabels: ["椎間板とヘルニアを切除", "椎間を広げる", "ケージを挿入", "プレートを設置"],
    beforeLabel: "ヘルニア",
    afterLabel: "ACDF 後",
    assumptions: [STEP_ASSUMPTION, ROOT_ASSUMPTION, "ヘルニアの大きさ 8 mm と尾側への移動 1.5 mm は、C6 の根に当たるように決めた値"],
  },
  {
    id: "acdf-2level",
    category: "surgery",
    topic: "fusion",
    region: "cervical",
    name_ja: "2 椎間 ACDF (C4–C6)",
    name_en: "Two-level ACDF C4–C6",
    summary: "C4/5 と C5/6 にケージを入れ、C4–C6 をプレートで固定する。",
    points: ["椎間が増えるほど骨がつきにくい。偽関節は 1 椎間で約 10%、2 椎間で約 13%、4 椎間では約 40%", "術後の飲み込みにくさも増える (1 椎間で約 5%、2 椎間で約 11%)", "2 椎間ぶんの前弯をケージの角度でつくり、頸椎が後弯にならないようにする"],
    groups: CERVICAL,
    focus: ["C3", "C4", "C5", "C6", "C7"],
    view: "left",
    measures: [L.discHeight("C4"), L.discHeight("C5"), ...m("CL")],
    before: CSM,
    after: {
      ghost: ["C4", "C5", "C6"],
      pose: { joints: { C4: { discHeight: 0.45, flexion: -2 }, C5: { discHeight: 0.75, flexion: -2 }, C6: { discHeight: -0.35 } } },
      soft: { degenerated: ["C6"], cordCompression: { C6: 0.85 } },
      implants: [{ kind: "cage", joint: "C4", type: "ACDF" }, { kind: "cage", joint: "C5", type: "ACDF" }, { kind: "plate", from: "C4", to: "C6" }],
      arrows: [{ joint: "C4", approach: "anterior" }],
    },
    steps: (before, after) => interbodySteps(before, after, ["C4", "C5"], [1, 2]),
    stepLabels: ["C4/5・C5/6 の椎間板を切除", "椎間を広げる", "C4/5 にケージを挿入", "C5/6 にケージを挿入", "プレートを設置"],
    beforeLabel: "脊髄症",
    afterLabel: "2 椎間 ACDF 後",
    assumptions: [STEP_ASSUMPTION],
  },
  {
    id: "cervical-tdr",
    category: "surgery",
    topic: "arthroplasty",
    region: "cervical",
    name_ja: "頸椎人工椎間板置換術 (C5/6)",
    name_en: "Cervical total disc replacement",
    summary: "固定のかわりに可動性の人工椎間板を入れ、椎間の動きを残す。",
    points: ["動きを残して、上下の椎間への負担を減らすのが狙い", "隣の椎間の再手術は固定術より少ないとする比較試験が多いが、10 年で差がなかったとする大規模なデータもある", "人工椎間板のまわりに骨ができて (異所性骨化) 動きが減ることがある。10 年で約 7 割に見られる", "椎間が動かないほどの変性・後弯・不安定性・椎間関節の強い変性には使わない"],
    groups: CERVICAL,
    focus: ["C3", "C4", "C5", "C6", "C7"],
    view: "left",
    measures: [L.discHeight("C5"), ...m("CL")],
    before: { ...CDH_C56, ghost: ["C5", "C6"] },
    after: {
      ghost: ["C5", "C6"],
      soft: { roots: nerveRoots(["C5", "C6", "C7"]) },
      pose: { joints: { C5: { discHeight: 0.75 } } },
      implants: [{ kind: "cage", joint: "C5", type: "TDR" }],
      arrows: [{ joint: "C5", approach: "anterior" }],
    },
    steps: (before, after) => interbodySteps(before, after, ["C5"]),
    stepLabels: ["椎間板とヘルニアを切除", "椎間を広げる", "人工椎間板を挿入"],
    beforeLabel: "ヘルニア",
    afterLabel: "人工椎間板",
    assumptions: [STEP_ASSUMPTION, ROOT_ASSUMPTION, "ヘルニアの大きさ 8 mm と尾側への移動 1.5 mm は、C6 の根に当たるように決めた値"],
  },
  {
    id: "accf",
    category: "surgery",
    topic: "fusion",
    region: "cervical",
    name_ja: "頸椎前方椎体亜全摘固定術 (ACCF, C5)",
    name_en: "Anterior cervical corpectomy and fusion C5",
    summary: "椎体を中央で縦に切除して後方の圧迫 (OPLL・骨棘) を取り除き、椎体置換ケージとプレートで再建する。",
    points: ["椎体の後ろにある OPLL や骨棘を、前から直接取り除くか、薄くして浮かせる", "切除幅は硬膜の幅くらい (16 mm 前後) で、椎体の側壁は残す。鉤状突起のすぐ外側 (2–3 mm) に椎骨動脈がある", "長い範囲を切除するほど、支えのケージや移植骨がずれたり沈んだりしやすい", "術後に肩が上がりにくくなる C5 麻痺は約 3%"],
    groups: CERVICAL,
    focus: ["C3", "C4", "C5", "C6", "C7"],
    view: "left",
    measures: m("CL"),
    before: withArteries(opll("circumscribed", "C4", "C6")),
    after: {
      soft: ARTERIES,
      // 硬膜の幅だけを切除し、側壁は残す
      cuts: [{ bone: "C5", kind: "corpectomy", halfWidth: 8 }],
      implants: [{ kind: "corpectomyCage", above: "C4", below: "C6" }, { kind: "plate", from: "C4", to: "C6" }],
      arrows: [{ joint: "C4", approach: "anterior" }],
      ghost: ["C4", "C5", "C6"],
    },
    steps: (before, after) => {
      const soft = { ...after.soft, removed: ["C4", "C5"] };
      const resected: SceneSpec = { ...after, soft, implants: [] };
      // OPLL は椎体を切除してから取れる
      return [{ ...resected, cuts: [], ghost: before.ghost, soft: { ...before.soft, removed: ["C4", "C5"] } }, resected, { ...resected, implants: after.implants!.slice(0, 1) }];
    },
    stepLabels: ["C4/5・C5/6 の椎間板を切除", "C5 の椎体を切除して広げる", "ケージで椎体を置き換える", "プレートを設置"],
    beforeLabel: "OPLL",
    afterLabel: "ACCF 後",
    assumptions: [STEP_ASSUMPTION, "椎骨動脈は BodyParts3D のモデルで、C6 の手前までしかない。走行には個人差がある"],
  },
  {
    id: "laminoplasty-open-door",
    category: "surgery",
    topic: "decompression",
    region: "cervical",
    name_ja: "片開き式椎弓形成術 (平林法)",
    name_en: "Open-door laminoplasty",
    summary: "片側の椎弓を全層で切り、反対側に溝を掘ってヒンジにし、ドアのように開いて脊柱管を広げる。",
    points: ["症状の強い側を開くのが慣例。ただし、反対側から開いた場合と成績に差はなかったとする研究のまとめがある", "開いた椎弓はスペーサーやプレート、糸で支え、閉じるのを防ぐ", "術後に、肩が上がりにくくなる C5 麻痺や、首から肩の痛み (軸性疼痛) が出ることがある", "前方の椎間板突出・骨棘は残り、脊髄が後方へ移動して間接的に除圧される"],
    groups: ["cervical"],
    hidden: ["C6", "C7"],
    focus: axialFocus("C4"),
    view: "superior",
    section: { landmark: "C4_canal_post", offset: 1, fill: true },
    measures: m("CL"),
    before: CSM,
    after: {
      pose: CSM.pose,
      // 後方の手術なので前方の椎間板突出は残る (脊髄が後方へ逃げて間接的に除圧される)
      soft: { degenerated: ["C4", "C5", "C6"], hernias: CSM.soft!.hernias },
      cuts: ["C3", "C4", "C5", "C6"].map((bone): CutSpec => ({ bone, kind: "laminoplastyOpen", side: "R", angle: 30 })),
    },
    steps: laminoplastySteps,
    stepLabels: ["開く側を全層で切り、反対側に溝を掘る", "椎弓を片側へ開く", "スペーサーで支える"],
    beforeLabel: "脊髄症",
    afterLabel: "椎弓形成後",
    assumptions: [STEP_ASSUMPTION, "溝の幅と深さ"],
  },
  {
    id: "laminoplasty-french-door",
    category: "surgery",
    topic: "decompression",
    region: "cervical",
    name_ja: "棘突起縦割式椎弓形成術 (黒川法)",
    name_en: "French-door laminoplasty",
    summary: "棘突起を正中で縦に割り、両側の椎弓と外側塊の境目に溝を掘る。溝の底に残した薄い骨をヒンジにして曲げ、観音開きにして間にスペーサーを挟む。",
    points: ["正中で割って両側へ開くので、脊柱管が左右対称に広がる", "片開き式と比べた研究では、出血量・C5 麻痺に差はなかった。術後の首の痛みは、少ないとする試験と、差がないとする研究がある", "間に挟むスペーサーは、自分の骨か人工骨 (ハイドロキシアパタイト)", "前方の椎間板突出・骨棘は残り、脊髄が後方へ移動して間接的に除圧される"],
    groups: ["cervical"],
    hidden: ["C6", "C7"],
    focus: axialFocus("C4"),
    view: "superior",
    section: { landmark: "C4_canal_post", offset: 1, fill: true },
    measures: m("CL"),
    // 上から見た断面では、椎体の縁からはみ出す椎間板が見にくいので出さない
    before: { ...CSM, soft: { ...CSM.soft, discs: false } },
    after: {
      pose: CSM.pose,
      // 後方の手術なので前方の椎間板突出は残る (脊髄が後方へ逃げて間接的に除圧される)
      soft: { discs: false, hernias: CSM.soft!.hernias },
      cuts: ["C3", "C4", "C5", "C6"].map((bone): CutSpec => ({ bone, kind: "laminoplastyFrench", angle: 25 })),
    },
    steps: laminoplastySteps,
    stepLabels: ["棘突起を縦に割り、両側に溝を掘る", "椎弓を左右へ開く", "スペーサーを挟む"],
    beforeLabel: "脊髄症",
    afterLabel: "椎弓形成後",
    assumptions: [STEP_ASSUMPTION, "溝の幅と深さ"],
  },
  {
    id: "cervical-posterior-fusion",
    category: "surgery",
    topic: "fusion",
    region: "cervical",
    name_ja: "頸椎後方除圧固定術 (外側塊スクリュー)",
    name_en: "Posterior cervical laminectomy and fusion",
    summary: "C3–C6 の椎弓を切除し、C2・C7 は椎弓根、C3–C6 は外側塊スクリュー (Magerl 法) で固定する。",
    points: ["外側塊スクリュー (Magerl 法): 外側へ約 25°、頭側へは椎間関節の面と平行に向ける", "多椎間の脊髄症で、後弯や不安定性があるときに椎弓形成術より優先する。硬くて強い後弯には前方の手術を考える", "C5 麻痺 (三角筋・上腕二頭筋の筋力低下) が 4〜30% に起こる。多くは回復する", "椎骨動脈の走行を CT で確認"],
    groups: CERVICAL,
    focus: ["C2", "C3", "C4", "C5", "C6", "C7"],
    view: "posterior",
    measures: m("CL", "cSVA"),
    before: CSM,
    after: {
      pose: CSM.pose,
      // 後方の手術なので前方の椎間板突出は残る (脊髄が後方へ逃げて間接的に除圧される)
      soft: { degenerated: ["C4", "C5", "C6"], hernias: CSM.soft!.hernias },
      cuts: ["C3", "C4", "C5", "C6"].map((bone): CutSpec => ({ bone, kind: "laminectomy" })),
      implants: cervicalFusion("C2", "C7"),
    },
    steps: (before, after) => osteotomySteps(before, after),
    stepLabels: ["スクリューを挿入", "椎弓を切除", "ロッドを設置"],
    beforeLabel: "脊髄症",
    afterLabel: "除圧固定後",
    assumptions: [STEP_ASSUMPTION, "図の外側塊スクリューの向き (外側 25°・頭側 40°) と長さ 14 mm は、このモデルのために決めた値"],
  },
  ...THORACOLUMBAR,
  ...ROOT_SCENARIOS,
  ...EPIDURAL_SCENARIOS,
  ...PEDICLE_SCREW_SCENARIOS,
  ...PELVIS_SCENARIOS, ...HIP_SCENARIOS,
  ...KNEE_SCENARIOS, ...ANKLE_SCENARIOS, ...SHOULDER_SCENARIOS, ...ELBOW_SCENARIOS, ...WRIST_SCENARIOS,
  ...UPPER_CERVICAL,
];

const OTHER_LIMB: Partial<Record<ScenarioRegion, string[]>> = (() => {
  const arm = ["humerus", "ulna", "radius", ...HAND_BONES].map((b) => `${b}_R`);
  const leg = ["femur", "patella", "tibia", "fibula", ...FOOT_BONES].map((b) => `${b}_R`);
  return { shoulder: arm, elbow: arm, wrist: arm, knee: leg, ankle: leg };
})();

/** 左から見る四肢の症例では、うしろに重なって左の骨と見分けにくい右の手足を隠す (右を使う症例は除く) */
function hiddenBones(d: ScenarioDef, steps?: SceneSpec[]): string[] | undefined {
  const other = d.view === "left" ? OTHER_LIMB[d.region] : undefined;
  if (!other || /_R"|"R"/.test(JSON.stringify([d.focus, d.before, steps, d.after]))) return d.hidden;
  return [...new Set([...(d.hidden ?? []), ...other])];
}

/** 椎骨を切る手術で、前の段階ですでに除いた骨は、次の段階からは赤く残さない (除いたあとの術野が見えるように) */
function withoutOldResection(before: SceneSpec, steps: SceneSpec[], after: SceneSpec, view?: ScenarioView): { steps: SceneSpec[]; after: SceneSpec } {
  const all = [before, ...steps, after];
  const clean = all.map((s, i) => {
    const old = all[i - 1]?.cuts ?? [];
    const cuts = s.cuts ?? [];
    return i && s.showResected === undefined && cuts.length && cuts.every((c) => old.some((o) => o.bone === c.bone && o.kind === c.kind && o.part === c.part && o.side === c.side)) ? { ...s, showResected: false } : s;
  });
  // うしろから見る図では、進入路の矢印の先がケージに重なるので、ケージを入れたあとは描かない
  const seen = clean.map((s) => (view === "posterior" && s.arrows && s.implants?.some((x) => x.kind === "cage") ? { ...s, arrows: undefined } : s));
  return { steps: seen.slice(1, -1), after: seen[seen.length - 1] };
}

function toScenario(d: ScenarioDef): Scenario {
  const { name_ja, name_en, summary, points, beforeLabel, afterLabel, assumptions, stepLabels, steps, en: enText, overlays, ...rest } = d;
  const ja: ScenarioText = { name: name_ja, summary, points, beforeLabel, afterLabel, ...(assumptions && { assumptions }), ...(stepLabels && { steps: stepLabels }) };
  const en = enText ?? SCENARIO_TEXT_EN[d.id] ?? { ...ja, name: name_en };
  // 個別に書いた推定値のあとに、状態の定義から拾った量を足す
  const withEstimates = (t: ScenarioText, locale: Locale): ScenarioText => {
    const added = [restingSlipNote(d.measures, locale), drawnEstimate(d.before, d.after, locale, d.category === "surgery")].filter((x) => x !== undefined);
    return added.length ? { ...t, assumptions: [...(t.assumptions ?? []), ...added] } : t;
  };
  let [between, after] = [steps?.(d.before, d.after), d.after];
  if (between && d.category === "surgery") ({ steps: between, after } = withoutOldResection(d.before, between, d.after, d.view));
  const hidden = hiddenBones(d, between);
  const colored = (s: SceneSpec) => tintFragments(d.id, overlays ? { ...s, overlays: [...(s.overlays ?? []), ...overlays] } : s);
  return { ...rest, before: colored(d.before), after: colored(after), ...(hidden && { hidden }), ...(between && { steps: between.map(colored) }), text: { en: withEstimates(en, "en"), ja: withEstimates(ja, "ja") } };
}

/** The built-in scenarios. */
export const SCENARIOS: Scenario[] = DEFS.map(toScenario);

export const SCENARIO_BY_ID: Record<string, Scenario> = Object.fromEntries(SCENARIOS.map((s) => [s.id, s]));

/** Scenario text in a language. */
export const scenarioText = (s: Scenario, locale: Locale = DEFAULT_LOCALE): ScenarioText => s.text[locale] ?? s.text.en;

export const CATEGORY_NAME: Localized<Record<ScenarioCategory, string>> = {
  en: { normal: "Normal and biomechanics", disease: "Diseases", trauma: "Trauma", surgery: "Operations" },
  ja: { normal: "正常・バイオメカニクス", disease: "疾患", trauma: "外傷", surgery: "術式" },
};
export const REGION_NAME: Localized<Record<ScenarioRegion, string>> = {
  en: { cervical: "Cervical", thoracic: "Thoracic / thoracolumbar", lumbar: "Lumbar", global: "Whole spine", pelvis: "Pelvis", hip: "Hip and femur", knee: "Knee and leg", ankle: "Ankle and foot", shoulder: "Shoulder and arm", elbow: "Elbow", wrist: "Forearm and hand" },
  ja: { cervical: "頸椎", thoracic: "胸椎・胸腰椎", lumbar: "腰椎", global: "全脊柱", pelvis: "骨盤", hip: "股関節・大腿骨", knee: "膝・下腿", ankle: "足関節・足", shoulder: "肩・上腕", elbow: "肘", wrist: "前腕・手" },
};

/** The topics of each category, in the order of lists. */
export const TOPICS: Record<ScenarioCategory, ScenarioTopic[]> = {
  normal: ["basics"],
  disease: ["degenerative", "ossification", "deformity", "lesion"],
  trauma: ["injury"],
  surgery: ["decompression", "fusion", "arthroplasty", "correction", "fixation", "trajectory"],
};
export const TOPIC_NAME: Localized<Record<ScenarioTopic, string>> = {
  en: {
    basics: "Anatomy and alignment",
    degenerative: "Degeneration, herniation and slip",
    ossification: "Ossification and inflammatory disease",
    deformity: "Deformity",
    lesion: "Infection, tumor and hematoma",
    injury: "Fractures and dislocations",
    decompression: "Decompression",
    fusion: "Fusion and reconstruction",
    arthroplasty: "Joint and disc replacement",
    correction: "Deformity correction and osteotomy",
    fixation: "Fracture and defect fixation",
    trajectory: "Screw trajectories",
  },
  ja: {
    basics: "解剖とアライメント",
    degenerative: "変性・ヘルニア・すべり",
    ossification: "靱帯骨化・炎症性疾患",
    deformity: "変形",
    lesion: "感染・腫瘍・血腫",
    injury: "骨折・脱臼",
    decompression: "除圧",
    fusion: "固定・再建",
    arthroplasty: "人工関節・人工椎間板",
    correction: "変形矯正・骨切り",
    fixation: "骨折・骨欠損の固定",
    trajectory: "スクリューの軌道",
  },
};

export interface ScenarioGroup {
  category: ScenarioCategory;
  topic?: ScenarioTopic;
  scenarios: Scenario[];
}

/** Scenarios grouped by category and topic, each group from the neck down. Empty groups are left out; scenarios without a topic come last in their category. */
export function groupScenarios(list: readonly Scenario[] = SCENARIOS): ScenarioGroup[] {
  const regions = Object.keys(REGION_NAME.en);
  return (Object.keys(TOPICS) as ScenarioCategory[])
    .flatMap((category) => [...TOPICS[category], undefined].map((topic) => ({ category, topic, scenarios: list.filter((s) => s.category === category && s.topic === topic) })))
    .filter((g) => g.scenarios.length)
    .map((g) => ({ ...g, scenarios: g.scenarios.sort((a, b) => regions.indexOf(a.region) - regions.indexOf(b.region)) }));
}

// ------------------------------------------------------------ JSON から作る

/** 計測を ID 文字列から作る: "PI" などの MEASURES の ID か、"SL-L4" / "slip-L4" / "DH-L4" / "AH-L1" / "BH-L1" / "canal-L1" / "LK-T12-L2" / "cobb-T5-T11"。 */
export function measureById(id: string): MeasureDef {
  if (MEASURE_BY_ID[id]) return MEASURE_BY_ID[id];
  const [kind, a, b] = id.split("-");
  const make: Record<string, (() => MeasureDef) | undefined> = {
    SL: () => L.segmentalLordosis(a),
    slip: () => L.slip(a),
    DH: () => L.discHeight(a),
    AH: () => L.anteriorHeight(a),
    BH: () => L.bodyHeight(a),
    canal: () => L.canal(a),
    LK: () => L.localKyphosis(a, b),
    cobb: () => L.coronalCobb(a, b),
  };
  const f = make[kind];
  if (!f || !a || ((kind === "LK" || kind === "cobb") && !b)) throw new Error(`unknown measure: ${id}`);
  return f();
}

/** JSON で書けるシナリオ (計測を ID 文字列で持つ)。 */
export type ScenarioJSON = Omit<Scenario, "measures"> & { measures: string[] };

/** JSON (自作の症例など) からシナリオを作る。 */
export function scenarioFromJSON(json: ScenarioJSON): Scenario {
  return { ...json, measures: json.measures.map(measureById) };
}

/** シナリオを JSON にする (計測は ID になる)。 */
export function scenarioToJSON(s: Scenario): ScenarioJSON {
  return { ...s, measures: s.measures.map((m) => m.id) };
}
