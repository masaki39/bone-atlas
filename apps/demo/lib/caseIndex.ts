import { type Scenario, scenarioRecord, SCENARIOS, searchScenarios } from "bone-atlas";
import { casePath, dataPath } from "@/lib/caseUrl";
import { nearCases } from "@/lib/nearCases";
import { REPO_URL, SITE, SITE_NAME } from "@/lib/site";

// 他のプログラムや AI が引けるデータ (/data/cases.json・/data/cases/<id>.json・/data/search)。
// 一度公開した項目の名前と意味は変えない。変えるときは SCHEMA_VERSION を上げる (項目を足すだけなら上げない)。

const SCHEMA_VERSION = 1;

export const about = {
  schemaVersion: SCHEMA_VERSION,
  license: {
    name: "CC BY 4.0",
    url: "https://creativecommons.org/licenses/by/4.0/",
    credit: [`${SITE_NAME} (${SITE}), CC BY 4.0`, "BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International"],
  },
  notice: "Developed by AI and may contain errors. Schematic for teaching: not for diagnosis or surgical planning. Values listed in `estimates` have no source. `references` (Japanese, with English in `en`) records how each fact was checked: `status` is full-text, partly, excerpt (abstract or search excerpt only), unverified or estimate.",
  repository: REPO_URL,
};

/** 選ぶのに要る項目だけ。詳しくは各症例の data を引く */
function entry(s: Scenario) {
  const { id, category, topic, region, classification, name, summary } = scenarioRecord(s);
  return { id, category: category.id, topic: topic?.id ?? null, region: region.id, classification, name, summary, url: SITE + casePath(id), data: SITE + dataPath(id) };
}

export const caseIndex = () => ({ ...about, count: SCENARIOS.length, cases: SCENARIOS.map(entry) });

/** 検索 (サイトの一覧の検索と同じ)。名前に語があるもの、説明にあるものの順。名前に合うものがなければ、近い症例 (名前の似たもの、その部位のもの) を near に入れる */
export function caseSearch(query: string, limit: number) {
  const { named, mentioned, close } = searchScenarios(query);
  const near = named.length ? [] : [...new Set([...close, ...nearCases(query).slice(0, 5)])].slice(0, limit);
  const found = [...named.map((s) => ({ match: "name", ...entry(s) })), ...mentioned.map((s) => ({ match: "text", ...entry(s) }))];
  return { ...about, query, count: found.length, ...(near.length && { near: near.map(entry) }), cases: found.slice(0, limit) };
}

/** どのサイトのプログラムからも読めるようにする */
export const json = (data: unknown, { status, headers }: { status?: number; headers?: Record<string, string> } = {}) =>
  Response.json(data, { status, headers: { "access-control-allow-origin": "*", ...headers } });
