import { describe, expect, it } from "vitest";
import { fromLocal, toLocal } from "../src/anatomy";
import { ANTEROLATERAL_LIGAMENT, fractureAxes, fragmentAt, segondFracture, SEGOND_SCREW } from "../src/fracture";
import type { Local } from "../src/anatomy";
import type { Side } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

describe.each(["L", "R"] as Side[])("Segond 骨折 (%s)", (side) => {
  const spec = segondFracture(side)[0];
  const f = fractureAxes(atlas, spec)!;
  const m = geometry(`tibia_${side}`);
  it("外側の縁だけが薄くはがれ、前外側靱帯の付着部を含む", () => {
    expect(fragmentAt(spec, f, fromLocal(f, ANTEROLATERAL_LIGAMENT[1]))).toBe(0);
    const { positions: p } = m;
    let n = 0;
    for (let i = 0; i < p.length; i += 3) {
      if (fragmentAt(spec, f, [p[i], p[i + 1], p[i + 2]]) !== 0) continue;
      n++;
      expect(toLocal(f, [p[i], p[i + 1], p[i + 2]])[0]).toBeGreaterThan(27);
    }
    expect(n).toBeGreaterThan(0);
  });
  it("前外側靱帯は大腿骨と脛骨の外を通り、スクリューは脛骨の中に収まる", () => {
    const along = ([a, b]: [Local, Local], t: number) => fromLocal(f, a.map((v, i) => v + (b[i] - v) * t) as Local);
    for (const t of [0.2, 0.4, 0.6, 0.8]) {
      const q = along(ANTEROLATERAL_LIGAMENT, t);
      expect(insideMesh(geometry(`femur_${side}`), q) || insideMesh(m, q), String(t)).toBe(false);
    }
    for (const t of [0.1, 0.4, 0.7, 1]) expect(insideMesh(m, along(SEGOND_SCREW, t)), String(t)).toBe(true);
  });
});
