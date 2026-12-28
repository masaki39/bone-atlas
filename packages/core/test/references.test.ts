import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import citations from "../../../apps/demo/lib/citations.json";
import english from "../../../docs/sources.en.json";
import { type Citation, citationOf, parseReferences, type ReferenceText, referenceKey, referenceStatus } from "../../../apps/demo/lib/references";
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

  it("どの行にも英訳があり、数が合っている (足したら node tools/sources-en.mjs)", () => {
    const list: Record<string, ReferenceText> = english;
    const rows = new Map([...all.values()].flat().map((r) => [referenceKey(r), r]));
    expect([...rows.keys()].filter((k) => !list[k])).toEqual([]);
    expect(Object.keys(list).filter((k) => !rows.has(k))).toEqual([]);
    for (const [k, en] of Object.entries(list)) {
      expect(`${en.item}${en.value}${en.note}`, k).not.toMatch(/[\u3000-\u30ff\u4e00-\u9fff\uff00-\uffef]/);
      expect(!en.value, k).toBe(!rows.get(k)!.value);
    }
    expect([...parseReferences(markdown, {}, list).values()].flat().every((r) => r.en)).toBe(true);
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
const NO_CITATION = "PMC3048241 PMC3048639 PMC4363805 PMC4709312 PMC5014816 PMC6919349".split(" ");

/** 行のない症例はない。足した症例には必ず行を書く */
const MISSING: string[] = [];
