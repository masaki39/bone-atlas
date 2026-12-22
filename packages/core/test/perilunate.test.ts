import { describe, expect, it } from "vitest";
import { fracturedPoint, limbAxes, perilunateDislocation } from "../src/fracture";
import type { Vec3 } from "../src/types";
import { dot, sub } from "../src/vec";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const at = (id: string) => atlas.landmark(id).position;
const MOVE = { back: 13, up: 3, tilt: 12 };

describe("perilunate dislocation", () => {
  it("leaves the lunate under the radius and carries the capitate behind it, without driving bones into each other", () => {
    for (const s of SIDES) {
      const specs = perilunateDislocation(s, MOVE);
      const dorsal = (from: Vec3, to: Vec3) => -dot(sub(to, from), limbAxes(atlas, `radius_${s}`)!.ant);
      const head = at(`sl_wire2_tip_${s}`);
      expect(dorsal(head, fracturedPoint(specs, atlas, `capitate_${s}`, head))).toBeCloseTo(13, 1);
      const moved = (bone: string) => {
        const pos = geometry(`${bone}_${s}`).positions;
        return Array.from({ length: pos.length / 3 }, (_, i) => fracturedPoint(specs, atlas, `${bone}_${s}`, [pos[3 * i], pos[3 * i + 1], pos[3 * i + 2]]));
      };
      for (const bone of ["scaphoid", "lunate", "capitate", "triquetrum", "hamate"]) for (const p of moved(bone)) for (const fixed of ["radius", "ulna"]) {
        if (insideMesh(geometry(`${fixed}_${s}`), p)) expect(distanceToSurface(geometry(`${fixed}_${s}`), p), `${bone} ${fixed} ${s}`).toBeLessThan(1);
      }
      // 手根骨の側から見た月状骨。ほかの手根骨は平行に動くので、逆に動かせば元の形と比べられる
      const f = limbAxes(atlas, `radius_${s}`)!;
      for (const p of moved("lunate")) {
        const q = p.map((x, k) => x + f.ant[k] * MOVE.back - f.up[k] * MOVE.up) as Vec3;
        for (const bone of ["scaphoid", "capitate", "triquetrum", "hamate"]) if (insideMesh(geometry(`${bone}_${s}`), q)) expect(distanceToSurface(geometry(`${bone}_${s}`), q), `lunate ${bone} ${s}`).toBeLessThan(1);
      }
    }
  });

  it("the lunotriquetral wire ends inside the lunate, clear of the ulna", () => {
    for (const s of SIDES) {
      const [a, b] = [at(`lt_wire1_${s}`), at(`lt_wire1_tip_${s}`)];
      expect(insideMesh(geometry(`lunate_${s}`), b)).toBe(true);
      expect(distanceToSurface(geometry(`lunate_${s}`), b)).toBeGreaterThan(1);
      const line = Array.from({ length: 31 }, (_, i) => a.map((x, k) => x + ((b[k] - x) * i) / 30) as Vec3);
      expect(line.some((p) => insideMesh(geometry(`triquetrum_${s}`), p))).toBe(true);
      for (const p of line) for (const bone of ["ulna", "pisiform"]) expect(insideMesh(geometry(`${bone}_${s}`), p), `${bone} ${s}`).toBe(false);
    }
  });
});
