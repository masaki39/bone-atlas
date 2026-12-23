import { describe, expect, it } from "vitest";
import { toLocal } from "../src/anatomy";
import { limbAxes } from "../src/fracture";
import { SCENARIOS } from "../src/scenarios";
import type { Vec3 } from "../src/types";
import { distance } from "../src/vec";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
type Meta = { w: number; h: number; ax: number; ay: number; az: number };
const rows = (key: string, s: string) =>
  Array.from({ length: 9 }, (_, i) => {
    const lm = atlas.landmark(`${key}${i + 1}_${s}`);
    const m = lm.meta as unknown as Meta;
    const edge = (t: number) => lm.position.map((v, k) => v + [m.ax, m.ay, m.az][k] * m.w * t) as Vec3;
    return { p: lm.position, m, edge };
  });

describe("lower trapezius transfer", () => {
  it("the muscle spans T4 to T12 and narrows to the back edge of the scapular spine", () => {
    for (const s of SIDES) {
      const q = rows("lower_trapezius", s);
      expect(Math.abs(q[0].edge(1)[1] - atlas.landmark("T4_spinous").position[1])).toBeLessThan(2);
      expect(Math.abs(q[0].edge(-1)[1] - atlas.landmark("T12_spinous").position[1])).toBeLessThan(2);
      q.slice(0, 8).forEach((x, i) => i && expect(x.m.w).toBeLessThan(q[i - 1].m.w));
      expect(q[8].m.w).toBeLessThan(18);
      for (const t of [-0.8, 0, 0.8]) expect(distanceToSurface(geometry(`scapula_${s}`), q[8].edge(t)), `${s} ${t}`).toBeLessThan(10); // 棘下筋の上を越えて付くので、骨からすこし浮く
    }
  });

  it("the muscle and the transferred tendon stay behind the scapula and the infraspinatus", () => {
    for (const s of SIDES)
      for (const key of ["lower_trapezius", "trapezius_moved"])
        rows(key, s).forEach((x, i) => {
          for (const t of [-0.8, -0.4, 0, 0.4, 0.8]) expect(insideMesh(geometry(`scapula_${s}`), x.edge(t)), `${key}${i + 1} ${s} ${t}`).toBe(false);
        });
  });

  it("the graft overlaps the moved tendon, passes below the scapular spine and acromion, and lies on the greater tuberosity", () => {
    for (const s of SIDES) {
      const f = limbAxes(atlas, `glenoid_${s}`)!;
      const graft = rows("trapezius_graft", s);
      const moved = rows("trapezius_moved", s);
      expect(Math.abs(graft[0].p[0])).toBeLessThan(Math.abs(moved[8].p[0]) - 15);
      for (const [i, x] of graft.entries())
        for (const bone of ["scapula", "humerus"])
          for (const t of [-0.8, 0, 0.8]) expect(insideMesh(geometry(`${bone}_${s}`), x.edge(t)), `${bone} ${i + 1} ${s} ${t}`).toBe(false);
      const roof = toLocal(f, atlas.landmark(`acromion_inferior_${s}`).position)[1];
      for (const x of graft) expect(toLocal(f, x.p)[1] + x.m.h).toBeLessThan(roof);
      expect(distanceToSurface(geometry(`humerus_${s}`), graft[8].p)).toBeLessThan(3);
      expect(distance(graft[8].p, atlas.landmark(`cuff_edge1_${s}`).position)).toBeLessThan(9);
    }
  });

  it("the stages release the tendon, fix the graft with the head brought down, then join them", () => {
    const s = SCENARIOS.find((x) => x.id === "lower-trapezius-transfer")!;
    const [released, fixed] = s.steps!;
    const muscle = (x: typeof released) => x.jointLigaments!.find((l) => l.kind === "lowerTrapezius")!;
    expect(muscle(s.before).released || muscle(s.before).moved).toBeFalsy();
    expect(muscle(released).released).toBe(true);
    expect(fixed.fractures).toBeUndefined();
    expect(fixed.implants!.map((i) => i.kind)).not.toContain("trapeziusWeave");
    expect(muscle(s.after!).moved).toBe(true);
  });
});
