import { vertebraRange } from "./anatomy";
import { levelMeasures, MEASURE_BY_ID, type MeasureDef } from "./measures";
import { bilateralRods, bilateralScrews, type CutSpec, type ImplantSpec, type SceneSpec } from "./scene";
import type { ScenarioText } from "./scenarios.en";

/*
 * シナリオを書くための型と部品 (パッケージの外には出さない)。
 * シナリオの本体は scenarios.ts と scenarios/*.ts にある。
 */

export type ScenarioCategory = "normal" | "disease" | "surgery";
export type ScenarioRegion = "cervical" | "thoracic" | "lumbar" | "global" | "pelvis";
export type ScenarioView = "anterior" | "posterior" | "right" | "left" | "superior" | "inferior";

/** 組み込みシナリオの定義 (日本語の文はここ、英語は scenarios.en.ts)。 */
export interface ScenarioDef {
  id: string;
  category: ScenarioCategory;
  region: ScenarioRegion;
  name_ja: string;
  name_en: string;
  summary: string;
  points: string[];
  groups: string[];
  focus?: string[];
  hidden?: string[];
  section?: { landmark: string; offset?: number; fill?: boolean };
  view: ScenarioView;
  measures: MeasureDef[];
  before: SceneSpec;
  after: SceneSpec;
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

export const m = (...ids: string[]) => ids.map((id) => MEASURE_BY_ID[id]);
export const L = levelMeasures;

/** 両側スクリュー + 両側ロッド */
export function fusion(bones: string[], opts: { pelvis?: boolean; rod?: number } = {}): ImplantSpec[] {
  const screws = bilateralScrews(bones);
  if (opts.pelvis) screws.push(...bilateralScrews(["sacrum"]), ...bilateralScrews(["sacrum"], "S2AI"));
  return [...screws, ...bilateralRods(opts.rod)];
}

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

export const both = (bone: string, kind: CutSpec["kind"], part?: CutSpec["part"]): CutSpec[] => [
  { bone, kind, side: "L", part },
  { bone, kind, side: "R", part },
];
