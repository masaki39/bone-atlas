import { describe, expect, it } from "vitest";
import { fromLocal, toLocal } from "../src/anatomy";
import { fragmentAt, lesserRayWires, limbAxes, rheumatoidLesserToes } from "../src/fracture";
import type { Vec3 } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

describe.each(["L", "R"] as const)("rheumatoid lesser toes (%s)", (side) => {
  const f = limbAxes(atlas, `heel_${side}`)!;
  const local = (bone: string): Vec3[] => {
    const { positions: p } = geometry(`${bone}_${side}`);
    return Array.from({ length: p.length / 3 }, (_, i) => toLocal(f, [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]]) as Vec3);
  };

  it("splits each toe into its three phalanges", () => {
    for (const spec of rheumatoidLesserToes(side, "dislocated")) {
      const n = [0, 0, 0];
      for (const p of local(spec.bone.slice(0, 4))) n[fragmentAt(spec, f, fromLocal(f, p) as Vec3)]++;
      expect(Math.min(...n), spec.bone).toBeGreaterThan(50);
    }
  });

  it("the heads are resected and the ends of the metatarsals follow a smooth curve", () => {
    const ends = rheumatoidLesserToes(side, "resected").filter((s) => s.bone.startsWith("metatarsal")).map((s) => {
      expect(s.fragments[0].removed).toBe(true);
      const cut = s.fragments[0].planes[0].k;
      const front = Math.max(...local(s.bone.slice(0, 11)).map((p) => p[2]));
      expect(front - cut, s.bone).toBeGreaterThan(11);
      expect(front - cut, s.bone).toBeLessThan(15.5);
      return cut;
    });
    expect(ends).toHaveLength(4);
    expect(ends[1]).toBeGreaterThan(ends[2]);
    expect(ends[2]).toBeGreaterThan(ends[3]);
  });

  it("the wires end inside the metatarsal shafts and come out at the tips of the toes", () => {
    const toes = rheumatoidLesserToes(side, "resected").filter((s) => s.bone.startsWith("toe"));
    lesserRayWires(side).forEach((path, i) => {
      expect(insideMesh(geometry(`metatarsal${i + 2}_${side}`), fromLocal(f, path[path.length - 1]) as Vec3), `metatarsal${i + 2}`).toBe(true);
      const back = toes[i].fragments[2].shift![2];
      const front = Math.max(...local(`toe${i + 2}`).map((p) => p[2])) + back;
      expect(path[0][2]).toBeGreaterThan(front + 3);
    });
  });
});
