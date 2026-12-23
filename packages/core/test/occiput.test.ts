import { describe, expect, it } from "vitest";
import { measureById, SCENARIO_BY_ID } from "../src/scenarios";
import { posedLookup } from "../src/three/rig";
import type { Vec3 } from "../src/types";
import { OCCIPITAL_ARM, OCCIPITAL_PLATE, OCCIPITAL_SCREW } from "../src/upperCervical";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";

const occiput = geometry("occiput");
const mcrae = (id: string, when: "before" | "after") => measureById("McRae").compute(posedLookup(atlas, SCENARIO_BY_ID[id][when].pose ?? {}));

describe("occiput", () => {
  it("sits on the atlas, and the foramen magnum points lie on its edge", () => {
    for (const id of ["basion", "opisthion"]) expect(distanceToSurface(occiput, atlas.point(id)), id).toBeLessThan(0.8);
    expect(distanceToSurface(geometry("C2"), atlas.point("C2_dens_tip"))).toBeLessThan(0.6);
  });

  it("the dens tip is below the McRae line at rest, above it when settled, and below it again after fusion", () => {
    expect(mcrae("basilar-invagination", "before")).toBeLessThan(-5);
    expect(mcrae("basilar-invagination", "after")).toBeGreaterThan(1);
    expect(mcrae("occipitocervical-fusion", "before")).toBeCloseTo(mcrae("basilar-invagination", "after"), 5);
    expect(mcrae("occipitocervical-fusion", "after")).toBeLessThan(-4);
  });

  it("the plate lies on the bone, and its screws stay inside without reaching the inner table", () => {
    OCCIPITAL_PLATE.forEach(({ at, out, screw }, i) => {
      expect(Math.hypot(...out), `${i}`).toBeCloseTo(1, 1);
      expect(distanceToSurface(occiput, at), `${i}`).toBeLessThan(1);
      if (!screw) return;
      const p = (d: number) => at.map((v, k) => v - out[k] * d) as Vec3;
      for (const d of [1, 3, 5, OCCIPITAL_SCREW - 0.2]) expect(insideMesh(occiput, p(d)), `screw ${i} at ${d}`).toBe(true);
    });
    for (const s of [1, -1]) expect(distanceToSurface(occiput, [-1 + s * OCCIPITAL_ARM.l, OCCIPITAL_ARM.u, OCCIPITAL_ARM.a])).toBeLessThan(1.5);
  });
});
