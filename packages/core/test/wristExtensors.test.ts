import { describe, expect, it } from "vitest";
import { distance } from "../src/vec";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const at = (id: string) => atlas.landmark(id).position;

describe("wrist and finger extensors", () => {
  it("the ECRB and the finger extensor start on the lateral epicondyle, the ECRL on the ridge above", () => {
    for (const s of SIDES) {
      const epicondyle = at(`humeral_epicondyle_lateral_${s}`);
      for (const m of ["ecrb", "edc"]) expect(distance(at(`${m}1_${s}`), epicondyle), m + s).toBeLessThan(8);
      expect(at(`ecrl1_${s}`)[1]).toBeGreaterThan(epicondyle[1] + 15);
      for (const m of ["ecrb", "edc", "ecrl"]) expect(distanceToSurface(geometry(`humerus_${s}`), at(`${m}1_${s}`)), m + s).toBeLessThan(2);
    }
  });

  it("the muscles run outside the bones, in order from the radial side: ECRL, ECRB, finger extensor", () => {
    for (const s of SIDES) {
      for (const m of ["ecrl", "ecrb", "edc"]) for (let i = 2; i <= 9; i++) for (const b of ["humerus", "radius", "ulna"]) expect(insideMesh(geometry(`${b}_${s}`), at(`${m}${i}_${s}`)), `${m}${i}${s} in ${b}`).toBe(false);
      const k = s === "L" ? 1 : -1;
      const lateral = (m: string) => at(`${m}9_${s}`)[0] * k;
      expect(lateral("ecrl")).toBeGreaterThan(lateral("ecrb"));
      expect(lateral("ecrb")).toBeGreaterThan(lateral("edc"));
    }
  });
});
