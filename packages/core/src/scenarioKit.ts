import { vertebraRange } from "./anatomy";
import { replacedDiscs } from "./discfit";
import { SMALL_FRAGMENT } from "./fracture";
import { levelMeasures, MEASURE_BY_ID, type MeasureDef } from "./measures";
import { bilateralRods, bilateralScrews, type CutSpec, type FractureSpec, type ImplantSpec, type SceneSpec, type SectionSpec, type StructureId } from "./scene";
import type { ScenarioText } from "./scenarios.en";

/*
 * シナリオを書くための型と部品 (パッケージの外には出さない)。
 * シナリオの本体は scenarios.ts と scenarios/*.ts にある。
 */

/** 種類 */
export type ScenarioCategory = "normal" | "disease" | "trauma" | "surgery";
/** 種類の中の小分類。どの種類に入るかは scenarios.ts の TOPICS */
export type ScenarioTopic = "basics" | "degenerative" | "ossification" | "deformity" | "lesion" | "injury" | "decompression" | "fusion" | "arthroplasty" | "correction" | "fixation" | "trajectory";
export type ScenarioRegion = "cervical" | "thoracic" | "lumbar" | "global" | "pelvis" | "hip" | "knee" | "ankle" | "shoulder" | "elbow" | "wrist";
export type ScenarioView = "anterior" | "posterior" | "right" | "left" | "superior" | "inferior";

/** 組み込みシナリオの定義 (日本語の文はここ、英語は scenarios.en.ts)。 */
export interface ScenarioDef {
  id: string;
  category: ScenarioCategory;
  topic: ScenarioTopic;
  region: ScenarioRegion;
  /** 骨折・疾患の分類の図。型を段階 (steps) で切り替えて見せる */
  classification?: true;
  name_ja: string;
  name_en: string;
  summary: string;
  points: string[];
  groups: string[];
  focus?: string[];
  /** focus で決まる枠を、この倍率だけ寄せる (その向きでは余りが大きいとき。中央の正方形からはみ出さない範囲で) */
  zoom?: number;
  /** すべての段階に描く作図。段階ごとに変えるものは SceneSpec.overlays に書く */
  overlays?: SceneSpec["overlays"];
  hidden?: string[];
  section?: SectionSpec;
  view: ScenarioView;
  measures: MeasureDef[];
  before: SceneSpec;
  after: SceneSpec;
  /** 手順を追って見せる途中の状態 (before → steps → after の順に動く)。before と after から作る */
  steps?: (before: SceneSpec, after: SceneSpec) => SceneSpec[];
  /** 各段階で何をするか。段階の数は steps + 1 (最後が after へ)。英語も同じ数だけ書く */
  stepLabels?: string[];
  beforeLabel: string;
  afterLabel: string;
  /** 英語の文。省略時は scenarios.en.ts から引く */
  en?: ScenarioText;
  /** 出典がなく、推定・図示のために決めた数値 (画面に「推定」として出す)。英語は scenarios.en.ts に同じ数だけ書く */
  assumptions?: string[];
}

// ------------------------------------------------------------ 部品

export const ALL = ["pelvis", "femur", "lumbar", "thoracic", "cervical"];
export const LUMBAR = ["pelvis", "lumbar"];
export const TL = ["thoracic", "lumbar", "pelvis"];
export const CERVICAL = ["cervical", "thoracic"];

/** 正中矢状断 (MRI の正中の像と同じ見え方)。骨を切って見せるので、骨を半透明にする必要はない */
export const MIDSAGITTAL: SectionSpec = { landmark: "S1_sup_ant", plane: "sagittal", offset: 0.5, fill: true };

export const m = (...ids: string[]) => ids.map((id) => MEASURE_BY_ID[id]);
export const L = levelMeasures;

/** 両側スクリュー + 両側ロッド */
export function fusion(bones: string[], opts: { pelvis?: "iliac" | "S2AI"; rod?: number } = {}): ImplantSpec[] {
  const screws = bilateralScrews(bones);
  if (opts.pelvis) screws.push(...bilateralScrews(["sacrum"]), ...bilateralScrews(["sacrum"], opts.pelvis));
  return [...screws, ...bilateralRods(opts.rod)];
}

/** 大腰筋・大血管を描き足す (前後と途中のすべての状態に入れる) */
export const withStructures = (spec: SceneSpec, structures: StructureId[]): SceneSpec => ({ ...spec, soft: { ...spec.soft, structures } });

/** 頸椎後方固定: C2 椎弓根、C3–C6 外側塊、C7 椎弓根 */
export function cervicalFusion(from: string, to: string): ImplantSpec[] {
  const bones = vertebraRange(from, to);
  return [
    ...bones.flatMap((b) =>
      (["L", "R"] as const).map((side): ImplantSpec => ({ kind: "screw", bone: b, side, technique: ["C3", "C4", "C5", "C6"].includes(b) ? "lateralMass" : "pedicle" })),
    ),
    ...bilateralRods(3.5),
  ];
}

/** 骨の色に紛れる骨片に色を付ける (bone の index 番目の骨片) */
export const tintFragment = (specs: FractureSpec[], bone: string, index = 0): FractureSpec[] => specs.map((f) => (f.bone === bone ? { ...f, fragments: f.fragments.map((x, i) => (i === index ? { ...x, tint: SMALL_FRAGMENT } : x)) } : f));

/** 色を付けた骨片も透かして、中を通るスクリューを見せる */
export const seeThroughFragments = (s: SceneSpec): SceneSpec => ({ ...s, fractures: s.fractures?.map((f) => ({ ...f, fragments: f.fragments.map((x) => (x.tint ? { ...x, clear: true } : x)) })) });

/** 輪切りを上から見る図の枠: 棘突起の先から椎体の前の縁まで。椎骨全体で合わせると、横突起の分だけ引いて小さくなる */
export const axialFocus = (v: string): string[] => [`${v}_spinous`, `${v}_sup_ant`, `${v}_inf_ant`];

/**
 * 椎間固定の途中の状態: (骨の切除) → 椎間板切除 → 椎間を広げる → インプラント (after.implants を並びの順に入れる)。
 * placed は、途中の各状態で入っているインプラントの数。全部入った状態が after なので、それより少ない数だけを渡す。
 * 骨を切除せずに外側陥凹の圧迫を取るもの (LLIF・OLIF) は間接除圧なので、椎間を広げるまで硬膜管と根は圧迫されたまま。
 */
export function interbodySteps(before: SceneSpec, after: SceneSpec, joints: string[], placed: number[] = []): SceneSpec[] {
  const opened: SceneSpec = { ...after, soft: { ...after.soft, removed: joints }, implants: [] };
  const indirect = !after.cuts?.length && before.soft?.roots?.some((r) => r.compressed === "recess");
  const excised: SceneSpec = {
    ...opened,
    pose: before.pose,
    ...(indirect && { soft: { ...opened.soft, roots: before.soft!.roots, cordCompression: before.soft!.cordCompression } }),
  };
  const steps = [excised, opened, ...placed.map((n): SceneSpec => ({ ...opened, implants: after.implants!.slice(0, n) }))];
  if (!after.cuts?.length) return steps;
  // 片側だけ骨を切る手術 (TLIF) では、反対側の根は椎間が広がるまで圧迫されたまま
  const sides = new Set(after.cuts.map((c) => ("side" in c ? c.side : undefined)));
  const [side] = sides;
  const roots =
    sides.size === 1 && side
      ? after.soft?.roots?.flatMap((r) => {
          const was = before.soft?.roots?.find((b) => b.root === r.root && b.compressed && !b.side);
          return was && !r.side ? [{ ...r, side, label: side === "L" }, { ...was, side: side === "L" ? ("R" as const) : ("L" as const), label: side === "R" }] : [r];
        })
      : after.soft?.roots;
  excised.soft = { ...excised.soft, roots };
  // 骨を切除した時点では椎間板はまだある
  return [{ ...excised, soft: { ...after.soft, roots, degenerated: before.soft?.degenerated } }, ...steps];
}

/**
 * 切った骨 (赤) を、切った段階 (index) だけに出す。あとの段階では、奥に入れたケージなどに重なって見えなくなるため。
 * after には showResected: false を書いておく。
 */
export const resectedAt = (index: number, steps: SceneSpec[]): SceneSpec[] => steps.map((s, i) => (i === index ? { ...s, showResected: true } : s));

/**
 * 骨切り・後方除圧固定の途中の状態: スクリュー → 骨を切除 (形はまだ動かない) → 矯正 → (ケージ) 。最後の動き (after) でロッドが入る。
 * temporaryRod: 切除の前に片側 (左) の仮ロッドを入れ、そのまま残す (前後の柱が離れる VCR 用)。
 */
export function osteotomySteps(before: SceneSpec, after: SceneSpec, opts: { temporaryRod?: boolean } = {}): SceneSpec[] {
  const all = after.implants ?? [];
  const kind = (k: ImplantSpec["kind"]) => all.filter((i) => i.kind === k);
  const rod = opts.temporaryRod ? kind("rod").slice(0, 1) : [];
  const cages = [...kind("corpectomyCage"), ...kind("cage")];
  const held = [...kind("screw"), ...rod];
  // 椎骨をまるごと切除すると、上下の椎間板も一緒になくなる
  const removed = replacedDiscs(after);
  const soft = removed.length ? { ...after.soft, removed } : after.soft;
  const screwed: SceneSpec = { ...before, ghost: after.ghost, implants: held };
  const resected: SceneSpec = { ...after, soft, pose: before.pose, morphs: before.morphs, cuts: after.cuts?.map((c) => (c.kind === "pso" ? { ...c, angle: 0 } : c)), implants: held };
  const corrected: SceneSpec = { ...after, soft, implants: held };
  // 形を変えない手術 (除圧固定) に矯正の段階はない
  const moves = JSON.stringify([after.pose ?? {}, after.morphs ?? [], after.cuts]) !== JSON.stringify([resected.pose ?? {}, resected.morphs ?? [], resected.cuts]);
  return [screwed, resected, ...(moves ? [corrected] : []), ...(cages.length ? [{ ...corrected, implants: [...cages, ...held] }] : [])];
}

/**
 * 骨を切らずに整復・矯正する固定の途中の状態。ロッドの入る時期を選ぶ。
 * after: スクリュー → 整復 → (最後の動きで) ロッド
 * before: スクリュー → ロッド → (最後の動きで) 整復
 * left: スクリュー → 左のロッド → 矯正 → (最後の動きで) 右のロッド
 */
export function fixationSteps(before: SceneSpec, after: SceneSpec, rods: "after" | "before" | "left"): SceneSpec[] {
  const all = after.implants ?? [];
  const screws = all.filter((i) => i.kind !== "rod");
  const left = [...screws, ...all.filter((i) => i.kind === "rod" && i.side === "L")];
  const at = (scene: SceneSpec, implants: ImplantSpec[]): SceneSpec => ({ ...scene, ghost: after.ghost, overlays: after.overlays, implants });
  if (rods === "before") return [at(before, screws), at(before, all)];
  if (rods === "after") return [at(before, screws), at(after, screws)];
  return [at(before, screws), at(before, left), at(after, left)];
}

/** 手順のあるシナリオに共通の但し書き */
export const STEP_ASSUMPTION = "手順の順番は代表的な一例で、術者や症例によって変わる";
export const STEP_ASSUMPTION_EN = "The order of the steps is one common example; it varies with the surgeon and the case";

export const both = (bone: string, kind: CutSpec["kind"], part?: CutSpec["part"]): CutSpec[] => [
  { bone, kind, side: "L", part },
  { bone, kind, side: "R", part },
];

/** 椎弓形成の途中の状態: 切り離して溝を掘る (圧迫はまだ取れない) → 開く。スペーサーは最後に入る。 */
export function laminoplastySteps(before: SceneSpec, after: SceneSpec): SceneSpec[] {
  const cuts = (open: boolean) => after.cuts?.map((c) => ({ ...c, spacer: false, ...(!open && { angle: 0 }) }));
  return [{ ...after, soft: before.soft, cuts: cuts(false) }, { ...after, cuts: cuts(true) }];
}
