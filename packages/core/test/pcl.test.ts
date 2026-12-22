import { describe, expect, it } from "vitest";
import { toLocal } from "../src/anatomy";
import { limbAxes } from "../src/fracture";
import type { Vec3 } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const at = (id: string) => atlas.landmark(id).position;

describe("posterior cruciate ligament", () => {
  it("runs from the medial condyle backwards to the posterior edge of the tibia, crossing the ACL", () => {
    for (const s of SIDES) {
      const f = limbAxes(atlas, `tibia_${s}`)!;
      const [femur, tibia, aclFemur, aclTibia] = ["pcl_femur", "pcl_tibia", "acl_femur", "acl_tibia"].map((x) => toLocal(f, at(`${x}_${s}`)));
      expect(femur[0]).toBeLessThan(-4);
      expect(aclFemur[0]).toBeGreaterThan(4);
      expect(femur[2]).toBeGreaterThan(aclFemur[2]);
      expect(tibia[2]).toBeLessThan(aclTibia[2] - 15);
      expect(tibia[2]).toBeLessThan(femur[2] - 5);
      expect(tibia[1]).toBeLessThan(aclTibia[1] - 3);
    }
  });

  it("both tunnels stay inside the bone, wider than the 8 mm drill", () => {
    for (const s of SIDES) {
      for (const [bone, a, b] of [["femur", "pcl_femur", "pcl_femur_exit"], ["tibia", "pcl_tibia", "pcl_tibia_entry"]]) {
        const [p, q] = [at(`${a}_${s}`), at(`${b}_${s}`)];
        expect(atlas.landmark(`${b}_${s}`).meta!.clearance).toBeGreaterThan(4);
        for (let t = 0.1; t < 0.95; t += 0.1) expect(insideMesh(geometry(`${bone}_${s}`), p.map((x, i) => x + (q[i] - x) * t) as Vec3), `${bone} ${s} ${t}`).toBe(true);
      }
    }
  });
});
