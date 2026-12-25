import { type Scenario, scenarioRecord, SCENARIOS } from "bone-atlas";
import { casePath } from "@/lib/caseUrl";
import { embedCode, ogImage } from "@/lib/cases";
import { REPO_URL, SITE } from "@/lib/site";

// 他のプログラムや AI が引けるデータ (/data/cases.json と /data/cases/<id>.json)。
// 一度公開した項目の名前と意味は変えない。変えるときは SCHEMA_VERSION を上げる (項目を足すだけなら上げない)。

const SCHEMA_VERSION = 1;

export const DATA_INDEX = "/data/cases.json";
export const dataPath = (id: string) => `/data/cases/${id}.json`;

const about = {
  schemaVersion: SCHEMA_VERSION,
  license: {
    name: "CC BY 4.0",
    url: "https://creativecommons.org/licenses/by/4.0/",
    credit: [`bone-atlas (${SITE}), CC BY 4.0`, "BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International"],
  },
  notice: "Developed by AI and may contain errors. Schematic for teaching: not for diagnosis or surgical planning. Values listed in `estimates` have no source.",
  repository: REPO_URL,
};

/** 一覧: 選ぶのに要る項目だけ。詳しくは各症例の data を引く */
export function caseIndex() {
  const cases = SCENARIOS.map((s) => {
    const { id, category, topic, region, classification, name, summary } = scenarioRecord(s);
    return { id, category: category.id, topic: topic?.id ?? null, region: region.id, classification, name, summary, url: SITE + casePath(id), data: SITE + dataPath(id) };
  });
  return { ...about, count: cases.length, cases };
}

export function caseData(s: Scenario) {
  const { stages, related, ...rest } = scenarioRecord(s);
  const url = SITE + casePath(s.id);
  return {
    ...about,
    ...rest,
    url,
    image: SITE + ogImage(s.id).url,
    embed: embedCode(s.id),
    stages: stages.map((x) => ({ ...x, url: `${url}?phase=${x.phase}` })),
    related: related.map((id) => ({ id, url: SITE + casePath(id), data: SITE + dataPath(id) })),
  };
}

/** どのサイトのプログラムからも読めるようにする */
export const json = (data: unknown) => Response.json(data, { headers: { "access-control-allow-origin": "*" } });
