import { describe, expect, it } from "vitest";
import { SCENARIOS } from "../src/scenarios";
import { distance } from "../src/vec";
import { atlas } from "./helpers";

describe("calcific tendinitis", () => {
  const find = (id: string) => SCENARIOS.find((s) => s.id === id)!;

  it.each(["L", "R"])("石灰の中心は付着部から 1.5〜2 cm 手前にある (%s)", (s) => {
    const p = (i: number) => atlas.landmark(`supraspinatus${i}_${s}`).position;
    const site = distance(p(8), p(9)) / 2 + distance(p(9), p(10));
    expect(site).toBeGreaterThan(14);
    expect(site).toBeLessThan(20);
  });

  it("治療は沈着した状態から始まり、針を刺してから石灰が小さくなる", () => {
    const cure = find("calcific-tendinitis-lavage");
    expect(cure.before.jointLigaments).toEqual(find("calcific-tendinitis").after.jointLigaments);
    expect(cure.before.implants ?? []).toEqual([]);
    expect(cure.steps![0].jointLigaments![0].released).toBeFalsy();
    expect(cure.steps![0].implants).toEqual(cure.after.implants);
    expect(cure.after.jointLigaments![0]).toMatchObject({ swollen: true, released: true });
  });
});
