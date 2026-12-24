import { describe, expect, it } from "vitest";
import { toLocal } from "../src/anatomy";
import { fractureAxes, fracturedPoint, fragmentAt, lesserTrochanterAvulsion } from "../src/fracture";
import type { Side } from "../src/types";
import { atlas } from "./helpers";

describe.each(["L", "R"] as Side[])("小転子の裂離骨折 (%s)", (side) => {
  const bone = `femur_${side}`;
  const spec = lesserTrochanterAvulsion(side);
  const f = fractureAxes(atlas, spec)!;
  const p = (id: string) => atlas.landmarks.get(`${id}_${side}`)!.position;
  it("小転子と腸腰筋の付着部だけがはがれる", () => {
    expect(fragmentAt(spec, f, p("lesser_trochanter"))).toBe(0);
    expect(fragmentAt(spec, f, p("iliopsoas9"))).toBe(0);
    for (const id of ["greater_trochanter", "femoral_head_center"]) expect(fragmentAt(spec, f, p(id))).toBe(1);
  });
  it("骨片は上・内側へずれる", () => {
    const [a, b] = [p("lesser_trochanter"), fracturedPoint([spec], atlas, bone, p("lesser_trochanter"))].map((x) => toLocal(f, x));
    expect(b[1] - a[1]).toBeGreaterThan(10);
    expect(b[0] - a[0]).toBeLessThan(-5);
  });
});
