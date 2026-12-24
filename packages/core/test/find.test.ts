import { describe, expect, it } from "vitest";
import { groupByRegion, RELATED_BY_HAND, relatedScenarios, SEARCH_ALIASES, searchScenarios } from "../src/find";
import { REGION_NAME, SCENARIO_BY_ID, SCENARIOS } from "../src/scenarios";

const ids = (q: string) => searchScenarios(q).named.map((s) => s.id);

describe("groupByRegion", () => {
  it("shows every scenario once, under its own region", () => {
    const groups = groupByRegion();
    expect(groups.map((g) => g.region)).toEqual(Object.keys(REGION_NAME.en));
    const all = groups.flatMap((g) => g.groups.flatMap((x) => x.scenarios.map((s) => ({ id: s.id, ok: s.region === g.region }))));
    expect(all.every((x) => x.ok)).toBe(true);
    expect(all.map((x) => x.id).sort()).toEqual(SCENARIOS.map((s) => s.id).sort());
    for (const g of groups) expect(g.groups.reduce((n, x) => n + x.scenarios.length, 0)).toBe(g.count);
  });
});

describe("searchScenarios", () => {
  it("returns everything for an empty query", () => {
    expect(searchScenarios("  ").named).toHaveLength(SCENARIOS.length);
  });

  it("understands abbreviations and lay terms, in either script", () => {
    expect(ids("TKA")).toContain("total-knee-arthroplasty");
    expect(ids("ＴＫＡ")).toEqual(ids("tka"));
    expect(ids("五十肩")).toContain("frozen-shoulder");
    expect(ids("野球肘")).toContain("capitellar-ocd");
    expect(ids("坐骨神経痛")).toContain("lumbar-disc-herniation");
    expect(ids("slipped disc")).toEqual(ids("sciatica"));
    expect(ids("ばね指")).toEqual(ids("バネ指"));
  });

  it("every alias finds a case by name", () => {
    for (const [names] of SEARCH_ALIASES) for (const n of names) expect(ids(n).length, n).toBeGreaterThan(0);
  });

  it("needs every word, and keeps name matches apart from mentions", () => {
    expect(ids("膝 脱臼")).toContain("knee-dislocation");
    expect(ids("膝 脱臼")).not.toContain("elbow-dislocation");
    const { named, mentioned } = searchScenarios("schatzker");
    expect([...named, ...mentioned].map((s) => s.id)).toContain("tibial-plateau-fracture");
    // 短い英字の語は、説明文の中の別の語 (that など) に当たらない
    const all = searchScenarios("THA");
    expect(all.named.length + all.mentioned.length).toBeLessThan(40);
    expect(searchScenarios("(((").named).toEqual([]);
  });
});

describe("relatedScenarios", () => {
  it("links diseases and operations both ways", () => {
    const of = (id: string) => relatedScenarios(id).map((s) => s.id);
    expect(of("lunotriquetral-dissociation")).toEqual(["lunotriquetral-arthrodesis"]);
    expect(of("lunotriquetral-arthrodesis")).toEqual(["lunotriquetral-dissociation"]);
    expect(of("femoral-neck-fracture")).toContain("femoral-neck-screws");
    expect(of("scapholunate-repair")[0]).toBe("scapholunate-dissociation");
    expect(of("no-such-case")).toEqual([]);
  });

  it("the links added by hand go from an existing operation to an existing disease", () => {
    for (const [op, list] of Object.entries(RELATED_BY_HAND)) {
      expect(SCENARIO_BY_ID[op]?.category, op).toBe("surgery");
      for (const d of list) expect(["disease", "trauma"], `${op} ${d}`).toContain(SCENARIO_BY_ID[d]?.category);
    }
  });

  it("stays within the region, so no link comes from a coincidence", () => {
    // 部位をまたいでよいもの (股関節の後方脱臼を伴う寛骨臼の骨折など)
    const spine = ["cervical", "thoracic", "lumbar", "global", "pelvis"];
    const near = (a: string, b: string) => a === b || (spine.includes(a) && spine.includes(b)) || [a, b].sort().join() === "hip,pelvis";
    for (const s of SCENARIOS) for (const r of relatedScenarios(s.id)) expect(near(s.region, r.region), `${s.id} ${r.id}`).toBe(true);
    expect(SCENARIOS.filter((s) => relatedScenarios(s.id).length).length).toBeGreaterThan(560);
    expect(Math.max(...SCENARIOS.map((s) => relatedScenarios(s.id).length))).toBeLessThan(16);
  });
});
