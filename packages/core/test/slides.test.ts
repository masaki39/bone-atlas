import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import { caseSlides, fitSize, pointsSize } from "../../../apps/demo/lib/slides";
import { SCENARIO_BY_ID, scenarioRecord, SCENARIOS } from "../src";

const JSZip = createRequire(new URL("../../../apps/demo/package.json", import.meta.url))("jszip");
const PIXEL = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");

async function open(id: string, locale: "en" | "ja") {
  const record = scenarioRecord(SCENARIO_BY_ID[id]);
  const file = await caseSlides({ record, locale, url: "https://example.org/x", credit: "CREDIT", citations: ["Smith & Jones. <2020>"] }, { stages: record.stages.map(() => PIXEL), sheet: PIXEL });
  const zip = await JSZip.loadAsync(file);
  const slides = Object.keys(zip.files).filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n));
  const text = async (n: string): Promise<string> => zip.file(n).async("string");
  return { record, zip, slides, text };
}

describe("caseSlides", () => {
  it("表紙・段階ごと・並べた 1 枚・要点のスライドができ、文字が入る", async () => {
    const { record, slides, text } = await open("plif", "ja");
    expect(slides).toHaveLength(record.stages.length + 3);
    expect(await text("ppt/slides/slide1.xml")).toContain(record.name.ja);
    expect(await text(`ppt/slides/slide${record.stages.length + 1}.xml`)).toContain((record.stages.at(-1)!.step ?? record.stages.at(-1)!.label).ja);
    expect(await text(`ppt/slides/slide${slides.length}.xml`)).toContain(record.points.ja[0]);
  });
  it("ノートに文献とクレジットが入り、記号はそのままにしない", async () => {
    const { slides, text } = await open("plif", "en");
    const notes = await text(`ppt/notesSlides/notesSlide${slides.length}.xml`);
    expect(notes).toContain("Smith &amp; Jones. &lt;2020&gt;");
    expect(notes).toContain("CREDIT");
  });
  it("フォルダだけの項目を入れない (クラウドの保存先で開けないことがある)", async () => {
    const { zip } = await open("pso", "en");
    expect(Object.values(zip.files as Record<string, { dir: boolean }>).some((x) => x.dir)).toBe(false);
  });
});

describe("文字の大きさ", () => {
  it("どの症例も、下限まで小さくせずに要点が収まる", () => {
    const small = SCENARIOS.flatMap((s) => (["en", "ja"] as const).filter((l) => pointsSize(s.text[l].points, 12.33, 5.2) < 14).map((l) => `${s.id} ${l}`));
    expect(small).toEqual([]);
  });
  it("長い題名は小さくする", () => {
    expect(fitSize("PLIF", 12.33, 2, [36, 18])).toBe(36);
    expect(fitSize("長い題名".repeat(20), 12.33, 2, [36, 18])).toBeLessThan(28);
  });
});
