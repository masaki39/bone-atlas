import { REGION_NAME, SCENARIOS, type Scenario } from "bone-atlas";

export type Region = Scenario["region"];
type Category = Scenario["category"];

/** 全角・半角、大文字・小文字、ひらがな・カタカナの違いを無視する。 */
const normalize = (s: string) =>
  s.normalize("NFKC").toLowerCase().replace(/[\u3041-\u3096]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60));

const INDEX = SCENARIOS.map((s) => ({
  s,
  text: normalize([s.id, s.text.en.name, s.text.en.summary, s.text.ja.name, s.text.ja.summary].join("\n")),
}));

/** シナリオにある部位だけを、頭側から順に。 */
export const REGIONS = (Object.keys(REGION_NAME.en) as Region[]).filter((r) => SCENARIOS.some((s) => s.region === r));

/** 分類ごとにまとめた一覧。空白で区切った語をすべて含むものに絞る。 */
export function searchCases(query: string, region: Region | null): [Category, Scenario[]][] {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  const out = new Map<Category, Scenario[]>();
  for (const { s, text } of INDEX) {
    if (region && s.region !== region) continue;
    if (!words.every((w) => text.includes(w))) continue;
    const list = out.get(s.category);
    if (list) list.push(s);
    else out.set(s.category, [s]);
  }
  return [...out];
}

/** 一覧に並ぶ順の ID。 */
export const orderOf = (groups: [Category, Scenario[]][]): string[] => groups.flatMap(([, list]) => list.map((s) => s.id));
export const ALL_CASE_IDS = orderOf(searchCases("", null));
