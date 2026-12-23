import { describe, expect, it } from "vitest";
import { fromLocal } from "../src/anatomy";
import { bendPoint, fragmentAt, insufficiencyFracture, limbAxes } from "../src/fracture";
import type { Vec3 } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

describe("subchondral insufficiency fracture", () => {
  const f = limbAxes(atlas, "hip_L")!;
  const at = (deg: number, r: number) => fromLocal(f, [Math.sin((deg * Math.PI) / 180) * r, Math.cos((deg * Math.PI) / 180) * r, 0] as Vec3);
  const stress = (deg: number, r: number) => {
    const spec = insufficiencyFracture("L");
    return spec.fragments[fragmentAt(spec, f, at(deg, r))].material === "stress";
  };

  it("the line runs parallel to the joint surface, inside the bone, and only under the loaded part", () => {
    for (const deg of [-8, 0, 10, 20, 30, 40]) {
      const hits = Array.from({ length: 60 }, (_, i) => 10 + i * 0.25).filter((r) => stress(deg, r));
      expect(hits.length, `${deg}`).toBeGreaterThan(3);
      for (const r of [hits[0], hits.at(-1)!]) {
        expect(r).toBeGreaterThan(16);
        expect(r).toBeLessThan(20.5);
        expect(insideMesh(geometry("femur_L"), at(deg, r)), `${deg} ${r}`).toBe(true);
      }
    }
    for (const deg of [-30, 60]) for (let r = 5; r < 25; r += 0.5) expect(stress(deg, r)).toBe(false);
  });

  it("the joint surface sinks over the line, while the rest of the head and the line stay", () => {
    const spec = insufficiencyFracture("L", { collapse: 3 });
    const sunk = (deg: number, r: number) => at(deg, r)[1] - bendPoint(spec, f, at(deg, r))[1];
    expect(sunk(16, 24)).toBeGreaterThan(2.8);
    expect(sunk(16, 24)).toBeLessThan(3.01);
    for (const deg of [-50, 75, 120, 180]) expect(Math.abs(sunk(deg, 24)), `${deg}`).toBeLessThan(0.1);
    expect(spec.fragments.every((x) => !x.shift && !x.removed)).toBe(true);
  });
});
