import { describe, expect, it } from "vitest";
import { toLocal } from "../src/anatomy";
import { fragmentAt, limbAxes, partialKnee } from "../src/fracture";
import { MEASURE_BY_ID } from "../src/measures";
import { SCENARIO_BY_ID } from "../src/scenarios";
import { posedLookup } from "../src/three/rig";
import type { Vec3 } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const at = (id: string) => atlas.landmark(id).position;

describe("partial knee replacement", () => {
  it("keeps the ACL footprints and the lateral joint surface, and removes the medial one", () => {
    for (const s of SIDES) {
      const specs = partialKnee(s, { stage: "cut" });
      const [femur, tibia] = ["femur", "tibia"].map((b) => specs.find((x) => x.bone === `${b}_${s}`)!);
      const [ff, tf] = ["femur", "tibia"].map((b) => limbAxes(atlas, `${b}_${s}`)!);
      const kept = (p: Vec3, bone: typeof femur, f: typeof ff) => !bone.fragments[fragmentAt(bone, f, p)].removed;
      expect(kept(at(`acl_tibia_${s}`), tibia, tf)).toBe(true);
      expect(kept(at(`acl_femur_${s}`), femur, ff)).toBe(true);
      expect(kept(at(`pcl_femur_${s}`), femur, ff)).toBe(true);
      expect(kept(at(`tibial_plateau_lateral_${s}`), tibia, tf)).toBe(true);
      expect(kept(at(`tibial_plateau_medial_${s}`), tibia, tf)).toBe(false);
    }
  });

  it("the tray lies on the cut surface inside the tibia, medial to the ACL", () => {
    for (const s of SIDES) {
      const f = limbAxes(atlas, `tibia_${s}`)!;
      const acl = toLocal(f, at(`acl_tibia_${s}`))[0];
      const p = Array.from({ length: 24 }, (_, i) => at(`uka_tray${i + 1}_${s}`));
      for (const q of p) {
        expect(toLocal(f, q)[0]).toBeLessThan(acl - 8);
        expect(insideMesh(geometry(`tibia_${s}`), q.map((v, i) => v - f.up[i] * 0.5) as Vec3)).toBe(true);
      }
      const ap = p.map((q) => toLocal(f, q)[2]);
      expect(Math.max(...ap) - Math.min(...ap)).toBeGreaterThan(38);
    }
  });

  it("corrects the varus from joint space narrowing but does not overcorrect", () => {
    const s = SCENARIO_BY_ID["unicompartmental-knee-arthroplasty"];
    const hka = [s.before, s.after].map((x) => MEASURE_BY_ID["HKA-L"].compute(posedLookup(atlas, {}, [], x.fractures)));
    expect(hka[1] - hka[0]).toBeCloseTo(4, 0);
    expect(hka[1]).toBeLessThan(180);
    expect(hka[1]).toBeGreaterThan(177);
  });
});
