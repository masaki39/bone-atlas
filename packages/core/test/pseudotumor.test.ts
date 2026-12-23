import { describe, expect, it } from "vitest";
import { vertebraFrame } from "../src/anatomy";
import { classifyPointAll } from "../src/deform";
import { SCENARIO_BY_ID } from "../src/scenarios";
import type { Vec3 } from "../src/types";
import { atlas, geometry } from "./helpers";

describe("retro-odontoid pseudotumor", () => {
  const s = SCENARIO_BY_ID["retro-odontoid-pseudotumor-fusion"];
  const frame = (b: string) => vertebraFrame(atlas, b);

  it("the C1 laminectomy removes the arch across the midline and keeps the lateral masses, the front arch and the artery grooves", () => {
    const at = (p: Vec3) => classifyPointAll(s.after.cuts!, frame, "C1", p);
    expect(at(atlas.point("C1_canal_post"))).not.toBe("keep");
    expect(at(atlas.point("C1_spinous"))).not.toBe("keep");
    for (const id of ["C1_arch_post", "C1_lateral_mass_L", "C1_lateral_mass_R", "C1_facet_lat_L", "C1_facet_lat_R"]) expect(at(atlas.point(id)), id).toBe("keep");
    const { positions: p } = geometry("C1");
    for (let i = 0; i < p.length; i += 3) {
      const v: Vec3 = [p[i], p[i + 1], p[i + 2]];
      if (at(v) !== "keep") expect(Math.abs(v[0] + 1)).toBeLessThan(14);
      else if (v[2] < -26) expect(Math.abs(v[0] + 1)).toBeGreaterThan(10);
    }
  });

  it("the mass shrinks only after the fusion", () => {
    const size = (x: typeof s.after) => x.soft!.masses![0].size!;
    expect((s.steps ?? []).map(size)).toEqual([size(s.before), size(s.before)]);
    expect(size(s.after) / size(s.before)).toBeCloseTo(0.46, 1);
  });
});
