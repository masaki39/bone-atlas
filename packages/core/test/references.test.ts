import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import citations from "../../../apps/demo/lib/citations.json";
import { type Citation, citationOf, parseReferences, referenceStatus } from "../../../apps/demo/lib/references";
import { SCENARIO_BY_ID, SCENARIOS } from "../src/scenarios";

const markdown = readFileSync(new URL("../../../docs/sources.md", import.meta.url), "utf8");
const all = parseReferences(markdown);

describe("文献と照らした記録 (docs/sources.md) と症例のひも付け", () => {
  it("どの行にも、ある症例の ID が書いてある", () => {
    const rows = markdown.split("\n").filter((l) => l.startsWith("| ") && !l.startsWith("| 項目 |"));
    for (const l of rows) expect(l, l.slice(0, 80)).toMatch(/\| `[\w-]+`( `[\w-]+`)* \|$/);
    for (const id of all.keys()) expect(SCENARIO_BY_ID[id], id).toBeDefined();
  });

  it("記録のない症例を増やさない (足した症例には行を書く)", () => {
    const missing = SCENARIOS.filter((s) => !all.has(s.id)).map((s) => s.id);
    expect(missing.sort()).toEqual(MISSING);
  });

  it("リンクが消えていない", () => {
    const links = [...markdown.split("\n## ")[0].matchAll(/^\| .*$/gm)].reduce((n, [l]) => n + (l.split(" | ")[3].match(/\]\(http/g)?.length ?? 0), 0);
    const rows = new Map([...all.values()].flat().map((r) => [`${r.item}|${r.value}|${r.note}`, r]));
    expect([...rows.values()].reduce((n, r) => n + r.sources.length, 0)).toBeGreaterThanOrEqual(links);
    for (const r of rows.values()) if (r.status === "full-text") expect(r.sources.length, r.item).toBeGreaterThan(0);
  });

  it("PMC の出典には書誌情報があり、撤回された論文がない (足したら node tools/citations.mjs)", () => {
    const list: Record<string, Citation> = citations;
    const ids = new Set([...markdown.matchAll(/\]\([^)\s]*\/(PMC\d+)/g)].map((m) => m[1]));
    expect([...ids].filter((id) => !list[id]).sort()).toEqual(NO_CITATION);
    expect(Object.keys(list).filter((id) => !ids.has(id) || list[id].retracted)).toEqual([]);
    expect(citationOf("https://pmc.ncbi.nlm.nih.gov/articles/PMC2248169", list)).toEqual({
      citation: "Robinson Y, Tschöke SK, Stahel PF, et al. Complications and safety aspects of kyphoplasty for osteoporotic vertebral fractures: a prospective follow-up study in 102 consecutive patients. Patient Saf Surg. 2008 Jan 15;2:2. doi:10.1186/1754-9493-2-2",
      doi: "10.1186/1754-9493-2-2",
    });
    expect(citationOf("https://www.srs.org/Patients", list)).toEqual({});
  });

  it("判定の書き方から状態を決める", () => {
    expect(referenceStatus("一致 (全文)")).toBe("full-text");
    expect(referenceStatus("一致")).toBe("excerpt");
    expect(referenceStatus("一致 (全文)。原文は未照合")).toBe("partly");
    expect(referenceStatus("未照合 (教科書的な説明)")).toBe("unverified");
    expect(referenceStatus("推定")).toBe("estimate");
  });
});

/** PMC の公開データに書誌情報がないもの */
const NO_CITATION = "PMC2724614 PMC2899364 PMC2899841 PMC3048241 PMC3048639 PMC3364343 PMC3508210 PMC3591834 PMC4115818 PMC4363805 PMC4709312 PMC4958379 PMC6126677 PMC6919349 PMC7371079 PMC8046678".split(" ");

/** 行のない症例はない。足した症例には必ず行を書く */
const MISSING: string[] = [];
