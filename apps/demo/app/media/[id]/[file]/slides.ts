import { scenarioRecord, type Scenario } from "bone-atlas";
import { referencesOf } from "@/lib/caseReferences";
import { casePath } from "@/lib/caseUrl";
import { mediaSources, slidesFile } from "@/lib/media";
import { creditText, SITE } from "@/lib/site";
import { caseSlides } from "@/lib/slides";

/** ファイル名が PowerPoint のものなら、その言語 */
export const slidesLocale = (file: string) => (["en", "ja"] as const).find((l) => slidesFile(l) === file);

/** 置き場の画像。日本語のものがなければ英語のもの。まだ描かれていなければ null、混み合って取れないときは例外 */
async function picture(id: string, file: string): Promise<Uint8Array | null> {
  for (const url of mediaSources(id, file)!) {
    const res = await fetch(url, { cache: "no-store" });
    if (res.status === 404) continue;
    if (!res.ok) throw new Error(`${res.status} ${url}`);
    return new Uint8Array(await res.arrayBuffer());
  }
  return null;
}

/** 症例の PowerPoint ファイル。画像がまだないときは null */
export async function slides(s: Scenario, locale: "en" | "ja"): Promise<Uint8Array | null> {
  const record = scenarioRecord(s);
  const ext = locale === "ja" ? ".ja.png" : ".png";
  const [sheet, ...stages] = await Promise.all([`all${ext}`, ...record.stages.map((x) => `${x.phase}-clear${ext}`)].map((f) => picture(s.id, f)));
  if (!sheet || stages.some((x) => !x)) return null;
  const url = SITE + casePath(s.id);
  const citations = [...new Set(referencesOf(s.id).flatMap((r) => r.sources.map((x) => (x.citation ? `${x.citation} ${x.url}` : x.url))))];
  return caseSlides({ record, locale, url, credit: creditText(record.name[locale], url), citations }, { sheet, stages: stages as Uint8Array[] });
}
