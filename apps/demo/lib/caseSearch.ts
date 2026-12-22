import { CATEGORY_NAME, groupScenarios, REGION_NAME, SCENARIOS, type Scenario, type ScenarioGroup } from "bone-atlas";

export type Region = Scenario["region"];
export type Category = Scenario["category"];

/** 全角・半角、大文字・小文字、ひらがな・カタカナの違いを無視する。 */
const normalize = (s: string) =>
  s.normalize("NFKC").toLowerCase().replace(/[\u3041-\u3096]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60));

const INDEX = SCENARIOS.map((s) => ({
  s,
  text: normalize([s.id, s.text.en.name, s.text.en.summary, s.text.ja.name, s.text.ja.summary].join("\n")),
}));

/** シナリオにある部位・種類だけを、決まった順に。 */
export const REGIONS = (Object.keys(REGION_NAME.en) as Region[]).filter((r) => SCENARIOS.some((s) => s.region === r));
export const CATEGORIES = (Object.keys(CATEGORY_NAME.en) as Category[]).filter((c) => SCENARIOS.some((s) => s.category === c));

/** 空白で区切った語をすべて含む症例。 */
export function searchCases(query: string): Scenario[] {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  return INDEX.filter(({ text }) => words.every((w) => text.includes(w))).map(({ s }) => s);
}

/** 一覧に並ぶ順の ID。 */
export const orderOf = (groups: ScenarioGroup[]): string[] => groups.flatMap((g) => g.scenarios.map((s) => s.id));
export const ALL_CASE_IDS = orderOf(groupScenarios());
