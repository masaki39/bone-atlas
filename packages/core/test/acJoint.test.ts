import { describe, expect, it } from "vitest";
import { distalClavicleExcision, fragmentAt, fractureAxes } from "../src/fracture";
import type { Vec3 } from "../src/types";
import { atlas, geometry } from "./helpers";

describe("肩鎖関節症", () => {
  it.each(["L", "R"] as const)("鎖骨の外側端だけを約 8 mm 取り、烏口鎖骨靱帯の所は残す (%s)", (s) => {
    const spec = distalClavicleExcision(s);
    const f = fractureAxes(atlas, spec)!;
    const k = s === "L" ? 1 : -1;
    const { positions: p } = geometry(`clavicle_${s}`);
    const points: Vec3[] = [];
    for (let i = 0; i < p.length; i += 3) points.push([p[i], p[i + 1], p[i + 2]]);
    const outer = Math.max(...points.map((q) => q[0] * k));
    for (const q of points) {
      const depth = outer - q[0] * k; // 外側端からの距離
      if (depth < 6) expect(fragmentAt(spec, f, q)).toBe(0);
      if (depth > 10.5) expect(fragmentAt(spec, f, q)).toBe(1);
    }
    expect(fragmentAt(spec, f, atlas.landmark(`cc_clavicle_under_${s}`).position)).toBe(1);
  });

  it.each(["L", "R"] as const)("骨棘は鎖骨の外側端と肩峰の下の面に付く (%s)", (s) => {
    const joint = atlas.landmark(`ac_joint_${s}`).position;
    for (const at of ["clavicle", "acromion"]) {
      const l = atlas.landmark(`ac_spur_${at}_${s}`);
      expect(l.meta!.ny, at).toBeLessThan(-0.6);
      expect(l.position[1], at).toBeLessThan(joint[1]);
      expect(Math.abs(l.position[0] - joint[0]), at).toBeLessThan(12);
    }
  });
});
