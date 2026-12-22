import { describe, expect, it } from "vitest";
import { distance } from "../src/vec";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const at = (id: string) => atlas.landmark(id).position;

describe("long head of the biceps", () => {
  it("runs from above the glenoid over the head and along the groove, close to the bone but outside it", () => {
    for (const s of SIDES) {
      const g = geometry(`humerus_${s}`);
      expect(distance(at(`biceps_long1_${s}`), at(`glenoid_superior_${s}`))).toBeLessThan(5);
      for (let i = 2; i <= 11; i++) {
        const p = at(`biceps_long${i}_${s}`);
        expect(insideMesh(g, p), `${i} ${s}`).toBe(false);
        expect(distanceToSurface(g, p), `${i} ${s}`).toBeLessThan(2.5);
        expect(insideMesh(geometry(`scapula_${s}`), p), `scapula ${i} ${s}`).toBe(false);
      }
    }
  });

  it("the bellies clear the bones, and the short head starts at the coracoid, medial to the long head", () => {
    for (const s of SIDES) {
      const k = s === "L" ? 1 : -1;
      expect(distanceToSurface(geometry(`scapula_${s}`), at(`biceps_short1_${s}`))).toBeLessThan(4);
      for (let i = 0; i < 4; i++) {
        const [long, short] = [at(`biceps_long${12 + i}_${s}`), at(`biceps_short${3 + i}_${s}`)];
        expect((long[0] - short[0]) * k).toBeGreaterThan(5);
        for (const p of [long, short]) expect(insideMesh(geometry(`humerus_${s}`), p)).toBe(false);
      }
    }
  });

  it("the tenodesis anchor lies in the shaft below the groove", () => {
    for (const s of SIDES) {
      const g = geometry(`humerus_${s}`);
      const [p, tip] = [at(`biceps_tenodesis_${s}`), at(`biceps_tenodesis_tip_${s}`)];
      expect(distanceToSurface(g, p)).toBeLessThan(0.5);
      expect(insideMesh(g, tip)).toBe(true);
      expect(distanceToSurface(g, tip)).toBeGreaterThan(3);
      expect(p[1]).toBeLessThan(at(`biceps_long11_${s}`)[1]);
    }
  });
});
