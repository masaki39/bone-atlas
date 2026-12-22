import { describe, expect, it } from "vitest";
import { fromLocal, toLocal, type Local } from "../src/anatomy";
import { fragmentAt, limbAxes, tillauxFracture, triplaneFracture } from "../src/fracture";
import { posedLookup } from "../src/three/rig";
import { distance } from "../src/vec";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const PHYSIS = -347;

describe("transitional ankle fractures", () => {
  it("Tillaux: only the anterolateral epiphysis comes away", () => {
    for (const s of SIDES) {
      const f = limbAxes(atlas, `tibia_${s}`)!;
      const part = (p: Local) => fragmentAt(tillauxFracture(s), f, fromLocal(f, p));
      expect(part([12, -352, 15])).toBe(0);
      for (const p of [[12, -342, 15], [-10, -352, 15], [12, -352, -10]] as Local[]) expect(part(p), p.join()).toBe(1);
    }
  });

  it("Tillaux: the ligament stays attached to the fibula while its tibial end opens by a few millimetres", () => {
    for (const s of SIDES) {
      const [a, b] = [0, 15].map((angle) => posedLookup(atlas, {}, [], [tillauxFracture(s, angle)]));
      const moved = distance(a(`aitfl_upper1_${s}`), b(`aitfl_upper1_${s}`));
      expect(moved).toBeGreaterThan(2);
      expect(moved).toBeLessThan(7);
      for (const e of ["upper", "lower"]) {
        expect(distanceToSurface(geometry(`tibia_${s}`), atlas.landmark(`aitfl_${e}1_${s}`).position)).toBeLessThan(1);
        const end = [...atlas.landmarks.keys()].filter((id) => id.startsWith(`aitfl_${e}`) && id.endsWith(`_${s}`)).length;
        expect(distanceToSurface(geometry(`fibula_${s}`), atlas.landmark(`aitfl_${e}${end}_${s}`).position)).toBeLessThan(1);
      }
    }
  });

  it("the screw crosses the fragment, stays inside the epiphysis and misses the growth plate and the joint", () => {
    for (const s of SIDES) {
      const f = limbAxes(atlas, `tibia_${s}`)!;
      const [entry, tip] = ["", "_tip"].map((x) => atlas.landmark(`epiphyseal_screw${x}_${s}`));
      const [a, b] = [entry, tip].map((x) => toLocal(f, x.position));
      for (const p of [a, b]) expect(p[1]).toBeLessThan(PHYSIS - 1.6 - 2);
      const spec = tillauxFracture(s);
      expect(fragmentAt(spec, f, entry.position)).toBe(0);
      expect(fragmentAt(spec, f, tip.position)).toBe(1);
      expect(insideMesh(geometry(`tibia_${s}`), tip.position)).toBe(true);
      expect(entry.meta!.clearance as number).toBeGreaterThan(2);
    }
  });

  it("triplane: the lateral epiphysis and the posterior metaphyseal spike move together with the foot", () => {
    for (const s of SIDES) {
      const f = limbAxes(atlas, `tibia_${s}`)!;
      const specs = triplaneFracture(s, 1);
      const part = (p: Local) => fragmentAt(specs[0], f, fromLocal(f, p));
      expect(part([12, -352, 10])).toBe(0);
      expect(part([5, -342, -10])).toBe(1);
      expect(part([5, -342, 12])).toBe(2);
      expect(part([-12, -352, 5])).toBe(2);
      const [epiphysis, spike] = specs[0].fragments;
      expect([spike.rotate, spike.shift, spike.pivot]).toEqual([epiphysis.rotate, epiphysis.shift, epiphysis.pivot]);
      expect(specs.map((x) => x.bone)).toContain(`talus_${s}`);
    }
  });
});
