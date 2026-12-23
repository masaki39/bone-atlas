import { describe, expect, it } from "vitest";
import { coalitionResection, fractureAxes, fragmentAt } from "../src/fracture";
import type { Vec3 } from "../src/types";
import { add, distance, normalize, scale, sub } from "../src/vec";
import { atlas } from "./helpers";

describe("calcaneonavicular coalition", () => {
  for (const s of ["L", "R"] as const) {
    const [a, b] = ["a", "b"].map((x) => atlas.landmark(`calcaneonavicular_${x}_${s}`).position);
    const dir = normalize(sub(b, a));
    const mid = scale(add(a, b), 0.5) as Vec3;

    it(`${s}: 踵骨と舟状骨は、橋の両端で 1 cm 以内に近づいている`, () => {
      expect(distance(a, b)).toBeLessThan(10);
    });

    it(`${s}: 切除は橋の両側の骨だけを落とし、踵骨と舟状骨の本体は残す`, () => {
      for (const spec of coalitionResection(s)) {
        const f = fractureAxes(atlas, spec)!;
        const out = spec.bone.startsWith("calcaneus") ? -1 : 1;
        const removed = (p: Vec3) => !!spec.fragments[fragmentAt(spec, f, p)].removed;
        expect(removed(mid)).toBe(true);
        expect(removed(add(mid, scale(dir, out * 12)))).toBe(false);
      }
      const heel = coalitionResection(s)[0];
      expect(heel.fragments[fragmentAt(heel, fractureAxes(atlas, heel)!, atlas.landmark(`calcaneal_ant_process_${s}`).position)].removed).toBeUndefined();
    });
  }
});
