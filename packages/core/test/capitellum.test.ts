import { describe, expect, it } from "vitest";
import { fromLocal } from "../src/anatomy";
import { CAPITELLAR_SCREWS, capitellarFracture, fragmentAt, limbAxes } from "../src/fracture";
import type { Vec3 } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

describe.each(["L", "R"] as const)("capitellar fracture (%s)", (side) => {
  const f = limbAxes(atlas, `humerus_${side}`)!;
  const spec = capitellarFracture(side, { up: 13, front: 3, turn: 30 });
  const bone = geometry(`humerus_${side}`);
  const pos = (id: string) => atlas.landmarks.get(`${id}_${side}`)!.position;

  it("takes the front of the capitellum and leaves the trochlea and epicondyles", () => {
    expect(fragmentAt(spec, f, pos("elbow_wear_capitellum"))).toBe(0);
    for (const id of ["elbow_wear_trochlea", "humeral_epicondyle_medial", "humeral_epicondyle_lateral"]) expect(fragmentAt(spec, f, pos(id))).toBe(1);
  });

  it("does nothing when reduced", () => {
    const { rotate, shift, pivot } = capitellarFracture(side).fragments[0];
    for (const v of [...rotate!, ...shift!, ...pivot!]) expect(Math.abs(v)).toBeLessThan(1e-6);
  });

  it.each([1, 2] as const)("screw %i crosses the fracture inside the bone", (index) => {
    const [entry, tip] = CAPITELLAR_SCREWS[index];
    const at = (t: number) => fromLocal(f, entry.map((v, i) => v + (tip[i] - v) * t) as Vec3) as Vec3;
    for (let t = 0; t <= 1; t += 0.05) expect(insideMesh(bone, at(t))).toBe(true);
    expect(fragmentAt(spec, f, at(0))).toBe(0);
    expect(fragmentAt(spec, f, at(1))).toBe(1);
  });
});
