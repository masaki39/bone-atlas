import { describe, expect, it } from "vitest";
import { fromLocal, type Local } from "../src/anatomy";
import { gardenFracture, limbAxes, trabecula, TRABECULAE, type GardenType } from "../src/fracture";
import { SCENARIO_BY_ID, scenarioStages, SCENARIOS } from "../src/scenarios";
import { atlas, geometry, insideMesh } from "./helpers";

const f = limbAxes(atlas, "femur_L")!;

describe("Garden classification", () => {
  it("the trabecular lines run inside the bone they belong to, at 160° to the shaft", () => {
    const [femur, hip] = [geometry("femur_L"), geometry("hip_L")];
    for (const line of TRABECULAE.lines) {
      for (const part of ["pelvis", "head", "neck"] as const) for (const u of line[part]) expect(insideMesh(part === "pelvis" ? hip : femur, fromLocal(f, trabecula(line, u))), `${part} ${line.at} ${u}`).toBe(true);
      const [a, b] = [trabecula(line, 0), trabecula(line, 40)];
      expect(180 - (Math.atan2(a[0] - b[0], b[1] - a[1]) * 180) / Math.PI).toBeCloseTo(160, 5);
    }
  });

  it("head lines lie in the head fragment and neck lines in the shaft fragment", () => {
    for (const type of [1, 2, 3, 4] as GardenType[]) {
      const at = (p: Local) => gardenFracture("L", type).fragments.findIndex((x) => x.planes.every(({ n, k }) => n[0] * p[0] + n[1] * p[1] + n[2] * p[2] > k));
      for (const line of TRABECULAE.lines) {
        for (const u of line.head) expect(at(trabecula(line, u)), `head ${type}`).toBe(0);
        for (const u of line.neck) expect(at(trabecula(line, u)), `neck ${type}`).toBe(2);
      }
    }
  });

  it("type I hinges on the medial cortex, II is undisplaced, III tilts into varus, IV brings the head back", () => {
    const [i, ii, iii, iv] = ([1, 2, 3, 4] as GardenType[]).map((t) => gardenFracture("L", t).fragments);
    expect(i[0].rotate![2]).toBeLessThan(0);
    // 内側の皮質の点は、骨頭側でも骨幹側でも同じ所へ動く
    const [c, p] = [i[0].pivot!, [-32, 3, 0]];
    const t = (i[0].rotate![2] * Math.PI) / 180;
    const moved = [c[0] + (p[0] - c[0]) * Math.cos(t) - (p[1] - c[1]) * Math.sin(t), c[1] + (p[0] - c[0]) * Math.sin(t) + (p[1] - c[1]) * Math.cos(t)];
    expect(Math.hypot(moved[0] - p[0] - i[2].shift![0], moved[1] - p[1] - i[2].shift![1])).toBeLessThan(0.5);
    expect([ii[0].rotate, ii[2].shift]).toEqual([[0, 0, 0], [0, 0, 0]]);
    expect(iii[0].rotate![2]).toBe(25);
    expect(iv[0].rotate![2]).toBe(0);
    expect(iv[2].shift![1]).toBeGreaterThan(iii[2].shift![1]);
  });
});

it("a classification shows one type per stage", () => {
  const list = SCENARIOS.filter((s) => s.classification);
  expect(list).toContain(SCENARIO_BY_ID["garden-classification"]);
  for (const s of list) expect(s.text.en.steps, s.id).toHaveLength(scenarioStages(s).length - 1);
});
