import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseReferences, referenceStatus } from "../../../apps/demo/lib/references";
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

  it("判定の書き方から状態を決める", () => {
    expect(referenceStatus("一致 (全文)")).toBe("full-text");
    expect(referenceStatus("一致")).toBe("excerpt");
    expect(referenceStatus("一致 (全文)。原文は未照合")).toBe("partly");
    expect(referenceStatus("未照合 (教科書的な説明)")).toBe("unverified");
    expect(referenceStatus("推定")).toBe("estimate");
  });
});

/** まだ行のない症例。行を足したらここから消す */
const MISSING = [
  "cervical-kyphosis",
  "external-tibial-torsion",
  "extraforaminal-disc-herniation",
  "femoral-neck-fracture",
  "foraminal-disc-herniation",
  "lumbopelvic-rhythm",
  "navicular-stress-fracture",
  "nerve-roots-cervical",
  "nerve-roots-lumbar",
  "tlif",
  "ulbd",
];
