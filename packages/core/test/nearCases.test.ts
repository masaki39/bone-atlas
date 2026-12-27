import { describe, expect, it } from "vitest";
import { nearCases } from "../../../apps/demo/lib/nearCases";
import { SCENARIOS } from "../src";

const ids = (q: string) => nearCases(q).map((s) => s.id);

describe("nearCases", () => {
  it("余分な語や足りない語があっても、いちばん近い症例が先に出る", () => {
    expect(ids("plif-l45")[0]).toBe("plif");
    expect(ids("garden")[0]).toBe("garden-classification");
    expect(ids("Total-Knee-Arthroplasty-steps")[0]).toBe("total-knee-arthroplasty");
  });
  it("ID にない略語は、症例の検索で探す", () => {
    expect(ids("tka")).toContain("total-knee-arthroplasty");
  });
  it("正しい ID なら、その症例が先頭に出る", () => {
    for (const { id } of SCENARIOS.filter((_, i) => i % 40 === 0)) expect(ids(id)[0]).toBe(id);
  });
  it("手がかりがなければ何も出さない", () => {
    expect(ids("zzzz")).toEqual([]);
    expect(ids("")).toEqual([]);
  });
  it("数は 6 件まで", () => expect(ids("fracture").length).toBeLessThanOrEqual(6));
});
