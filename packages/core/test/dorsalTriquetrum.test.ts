import { describe, expect, it } from "vitest";
import { toLocal } from "../src/anatomy";
import { dorsalTriquetrumFracture, fractureAxes, fragmentAt } from "../src/fracture";
import type { Side, Vec3 } from "../src/types";
import { atlas, geometry } from "./helpers";

describe.each(["L", "R"] as Side[])("三角骨の背側の骨折 (%s)", (side) => {
  it("骨片は背側の一部だけで、手の甲の側へ離れる", () => {
    const spec = dorsalTriquetrumFracture(side);
    const f = fractureAxes(atlas, spec)!;
    const { positions } = geometry(`triquetrum_${side}`);
    let chip = 0;
    for (let i = 0; i < positions.length; i += 3) {
      const p: Vec3 = [positions[i], positions[i + 1], positions[i + 2]];
      if (fragmentAt(spec, f, p) !== 0) continue;
      chip++;
      expect(toLocal(f, p)[2]).toBeLessThan(4.7);
    }
    expect(chip).toBeGreaterThan(5);
    expect(chip / (positions.length / 3)).toBeLessThan(0.45);
    expect(spec.fragments[0].shift![2]).toBeLessThan(0);
  });
});
