import { readFileSync } from "node:fs";
import path from "node:path";
import { Atlas, type Scenario, scenarioRecord } from "bone-atlas";
import { stageMeasures } from "bone-atlas/three";
import { about } from "@/lib/caseIndex";
import { casePath, dataPath } from "@/lib/caseUrl";
import { embedCode, ogImage } from "@/lib/cases";
import { caseSheet, caseVideo, stageImages } from "@/lib/media";
import { type Reference, parseReferences } from "@/lib/references";
import { SITE } from "@/lib/site";
import citations from "@/lib/citations.json";

let references: Map<string, Reference[]> | undefined;
/** 文献と照らした記録。ビルドのときに docs/sources.md と英訳を読む (ページは静的なので、公開後には読まない) */
const referencesOf = (id: string) => (references ??= parseReferences(doc("sources.md"), citations, JSON.parse(doc("sources.en.json")))).get(id) ?? [];
const doc = (name: string) => readFileSync(path.join(process.cwd(), "../../docs", name), "utf8");

let atlas: Atlas | undefined;
const asset = (name: string) => JSON.parse(readFileSync(path.join(process.cwd(), "../../assets", name), "utf8"));
/** 計測値。画面と同じ点 (自動推定に手動修正を重ねたもの) から、ビルドのときに出す */
const measured = (s: Scenario) => stageMeasures((atlas ??= new Atlas(asset("manifest.json"), "/atlas", asset("landmarks.manual.json"))), s);

/** 1 症例のデータ (/data/cases/<id>.json)。ビルドのときに assets/ と docs/ を読むので、公開後に動く処理からは読み込まない */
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
