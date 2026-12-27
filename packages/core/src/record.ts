import type { Localized } from "./i18n";
import { classificationLinks, relatedScenarios } from "./find";
import { caseLegend, type LegendItem } from "./legend";
import { CATEGORY_NAME, REGION_NAME, TOPIC_NAME, type Scenario } from "./scenarios";

/** A named value: a stable `id` for programs and its name in English and Japanese. */
export interface RecordTerm {
  id: string;
  name: Localized<string>;
}

/** One state of a case that can be opened or embedded. */
export interface RecordStage {
  /** value for `phase` in the page URL and in `<bone-atlas phase="…">` */
  phase: string;
  label: Localized<string>;
  /** what is done to reach this state from the one before, for a case shown step by step */
  step?: Localized<string>;
}

/** A case as plain data (JSON), without the 3D state: what it is, what it teaches, which numbers are estimates and which states it has. */
export interface ScenarioRecord {
  id: string;
  category: RecordTerm;
  topic: RecordTerm | null;
  region: RecordTerm;
  /** true when the stages are the types of a classification, not a course over time */
  classification: boolean;
  name: Localized<string>;
  summary: Localized<string>;
  points: Localized<string[]>;
  /** numbers that were estimated or chosen for illustration, not taken from a source */
  estimates: Localized<string[]>;
  /** what the colors in the pictures stand for: soft tissue, implants that are not metal, colored bone and (`line: true`) the lines drawn for measuring. Empty when only bone and metal are drawn */
  legend: LegendItem[];
  stages: RecordStage[];
  /** the view the case opens in */
  view: string;
  measures: (RecordTerm & { abbreviation: string; unit: string })[];
  /** ids: for a disease or injury its operations, for an operation the diseases it treats */
  related: string[];
  /** ids: the classifications used for this case. For a classification: the others used for the same cases */
  classifications: string[];
  /** ids: for a classification, the cases it is used for. Empty otherwise */
  classifies: string[];
}

const both = <T>(en: T, ja: T): Localized<T> => ({ en, ja });

/** The plain data of a case. Everything in it survives `JSON.stringify`. */
export function scenarioRecord(s: Scenario): ScenarioRecord {
  const { en, ja } = s.text;
  const links = classificationLinks(s.id);
  const term = <K extends string>(id: K, names: Localized<Record<K, string>>): RecordTerm => ({ id, name: both(names.en[id], names.ja[id]) });
  const last = (s.steps?.length ?? 0) + 1;
  const step = (i: number) => (en.steps?.[i - 1] && ja.steps?.[i - 1] ? both(en.steps[i - 1], ja.steps[i - 1]) : undefined);
  const stages = Array.from({ length: last + 1 }, (_, i): RecordStage => {
    const done = i ? step(i) : undefined;
    if (i === 0) return { phase: "before", label: both(en.beforeLabel, ja.beforeLabel) };
    if (i === last) return { phase: "after", label: (s.classification && done) || both(en.afterLabel, ja.afterLabel), ...(done && { step: done }) };
    return { phase: String(Math.round((i / last) * 1000) / 10), label: done ?? both(`Step ${i}`, `手順 ${i}`), ...(done && { step: done }) };
  });
  return {
    id: s.id,
    category: term(s.category, CATEGORY_NAME),
    topic: s.topic ? term(s.topic, TOPIC_NAME) : null,
    region: term(s.region, REGION_NAME),
    classification: !!s.classification,
    name: both(en.name, ja.name),
    summary: both(en.summary, ja.summary),
    points: both(en.points, ja.points),
    estimates: both(en.assumptions ?? [], ja.assumptions ?? []),
    legend: caseLegend(s),
    stages,
    view: s.view,
    measures: s.measures.map((x) => ({ id: x.id, name: both(x.name_en, x.name_ja), abbreviation: x.abbr, unit: x.unit })),
    related: relatedScenarios(s.id).map((x) => x.id),
    classifications: links.classifications.map((x) => x.id),
    classifies: links.classifies.map((x) => x.id),
  };
}
