import { describe, expect, it } from "vitest";
import { fractureAxes, fragmentAt, moveFragment, pilonFracture } from "../src/fracture";
import type { Vec3 } from "../src/types";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const at = (id: string) => atlas.landmark(id).position;
const along = (a: Vec3, b: Vec3, t: number) => a.map((v, i) => v + (b[i] - v) * t) as Vec3;

describe("pilon fracture", () => {
  it("the malleolus, the front and the back are separate fragments, and the foot rises", () => {
    for (const s of SIDES) {
      const [tibia, fibula, talus] = pilonFracture(s, { impaction: 8, gap: 5 });
      const f = fractureAxes(atlas, tibia)!;
      const local = (l: number, u: number, a: number) => f.origin.map((v, i) => v + f.left[i] * l + f.up[i] * u + f.ant[i] * a) as Vec3;
      expect(fragmentAt(tibia, f, at(`medial_malleolus_${s}`))).toBe(0);
      expect(fragmentAt(tibia, f, local(12, -350, 18))).toBe(1);
      expect(fragmentAt(tibia, f, local(8, -350, -12))).toBe(2);
      expect(fragmentAt(tibia, f, local(3, -270, 10))).toBe(3);
      expect(fragmentAt(fibula, f, at(`lateral_malleolus_${s}`))).toBe(1);
      const ankle = at(`ankle_center_${s}`);
      expect(moveFragment(talus.fragments[0], f, ankle)[1] - ankle[1]).toBeGreaterThan(6);
    }
  });

  it("the subchondral screws stay in the bone and hold more than one fragment", () => {
    for (const s of SIDES) {
      const spec = pilonFracture(s)[0];
      const f = fractureAxes(atlas, spec)!;
      const tibia = geometry(`tibia_${s}`);
      const held = new Set<number>();
      for (const i of [1, 2, 3]) {
        const [a, b] = [at(`pilon_raft${i}_entry_${s}`), at(`pilon_raft${i}_tip_${s}`)];
        for (const t of [0.1, 0.3, 0.5, 0.7, 0.9]) {
          expect(insideMesh(tibia, along(a, b, t))).toBe(true);
          expect(distanceToSurface(tibia, along(a, b, t))).toBeGreaterThan(1.75);
          held.add(fragmentAt(spec, f, along(a, b, t)));
        }
      }
      expect([...held].sort()).toEqual([0, 1, 2]);
    }
  });

  it("the shaft screws and the fixator pins grip the bone away from the fracture", () => {
    for (const s of SIDES) {
      const spec = pilonFracture(s)[0];
      const f = fractureAxes(atlas, spec)!;
      for (const face of ["anterolateral", "medial"]) for (const i of [5, 6, 7]) expect(fragmentAt(spec, f, at(`pilon_${face}${i}_${s}`))).toBe(3);
      const heel = along(at(`ankle_fixator_heel_lateral_${s}`), at(`ankle_fixator_heel_medial_${s}`), 92 / 168);
      expect(insideMesh(geometry(`calcaneus_${s}`), heel)).toBe(true);
      expect(distanceToSurface(geometry(`calcaneus_${s}`), heel)).toBeGreaterThan(6);
      for (const i of [1, 2]) expect(at(`ankle_fixator_pin${i}_${s}`)[1] - at(`ankle_center_${s}`)[1]).toBeGreaterThan(100);
    }
  });
});
