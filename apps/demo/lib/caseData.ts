import { readFileSync } from "node:fs";
import path from "node:path";
import { Atlas, type Scenario, scenarioRecord, SCENARIOS } from "bone-atlas";
import { stageMeasures } from "bone-atlas/three";
import { casePath, dataPath } from "@/lib/caseUrl";
import { embedCode, ogImage } from "@/lib/cases";
import { caseSheet, caseVideo, stageImages } from "@/lib/media";
import { type Reference, parseReferences } from "@/lib/references";
import { REPO_URL, SITE } from "@/lib/site";

// 他のプログラムや AI が引けるデータ (/data/cases.json と /data/cases/<id>.json)。
// 一度公開した項目の名前と意味は変えない。変えるときは SCHEMA_VERSION を上げる (項目を足すだけなら上げない)。

const SCHEMA_VERSION = 1;

const about = {
  schemaVersion: SCHEMA_VERSION,
  license: {
    name: "CC BY 4.0",
    url: "https://creativecommons.org/licenses/by/4.0/",
    credit: [`bone-atlas (${SITE}), CC BY 4.0`, "BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International"],
  },
  notice: "Developed by AI and may contain errors. Schematic for teaching: not for diagnosis or surgical planning. Values listed in `estimates` have no source. `references` (in Japanese) records how each fact was checked: `status` is full-text, partly, excerpt (abstract or search excerpt only), unverified or estimate.",
  repository: REPO_URL,
};

let references: Map<string, Reference[]> | undefined;
/** 文献と照らした記録。ビルドのときに docs/sources.md を読む (ページは静的なので、公開後には読まない) */
const referencesOf = (id: string) => (references ??= parseReferences(readFileSync(path.join(process.cwd(), "../../docs/sources.md"), "utf8"))).get(id) ?? [];

let atlas: Atlas | undefined;
const asset = (name: string) => JSON.parse(readFileSync(path.join(process.cwd(), "../../assets", name), "utf8"));
/** 計測値。画面と同じ点 (自動推定に手動修正を重ねたもの) から、ビルドのときに出す */
const measured = (s: Scenario) => stageMeasures((atlas ??= new Atlas(asset("manifest.json"), "/atlas", asset("landmarks.manual.json"))), s);

/** 一覧: 選ぶのに要る項目だけ。詳しくは各症例の data を引く */
export function caseIndex() {
  const cases = SCENARIOS.map((s) => {
    const { id, category, topic, region, classification, name, summary } = scenarioRecord(s);
    return { id, category: category.id, topic: topic?.id ?? null, region: region.id, classification, name, summary, url: SITE + casePath(id), data: SITE + dataPath(id) };
  });
  return { ...about, count: cases.length, cases };
}

export function caseData(s: Scenario) {
  const { stages, measures, related, classifications, classifies, ...rest } = scenarioRecord(s);
  const url = SITE + casePath(s.id);
  const link = (id: string) => ({ id, url: SITE + casePath(id), data: SITE + dataPath(id) });
  const values = measured(s);
  return {
    ...about,
    ...rest,
    measures: measures.map((x) => ({ ...x, values: values[x.id] })),
    url,
    image: SITE + ogImage(s.id).url,
    embed: embedCode(s.id),
    stages: stages.map((x) => ({ ...x, url: `${url}?phase=${x.phase}`, ...stageImages(SITE, s.id, x.phase) })),
    allStagesImage: caseSheet(SITE, s.id),
    video: caseVideo(SITE, s.id, stages.map((x) => x.phase)),
    references: referencesOf(s.id),
    related: related.map(link),
    classifications: classifications.map(link),
    classifies: classifies.map(link),
  };
}

/** どのサイトのプログラムからも読めるようにする */
export const json = (data: unknown) => Response.json(data, { headers: { "access-control-allow-origin": "*" } });
