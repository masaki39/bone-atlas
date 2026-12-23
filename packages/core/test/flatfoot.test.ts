import { describe, expect, it } from "vitest";
import { toLocal } from "../src/anatomy";
import { adultFlatfoot, fragmentAt, fracturedPoint, limbAxes } from "../src/fracture";
import type { Vec3 } from "../src/types";
import { distance } from "../src/vec";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const at = (id: string) => atlas.landmark(id).position;

describe("adult flatfoot", () => {
  it("lowers the arch, turns the forefoot outwards and tilts the heel into valgus, the same on both sides", () => {
    for (const s of SIDES) {
      const f = limbAxes(atlas, `heel_${s}`)!;
      const specs = adultFlatfoot(s, { collapse: 1 });
      const moved = (id: string) => {
        const spec = specs.find((x) => x.bone === atlas.landmark(id).bone)!;
        const [p, q] = [at(id), fracturedPoint([spec], atlas, spec.bone, at(id))].map((x) => toLocal(f, x));
        return q.map((v, i) => v - p[i]);
      };
      expect(moved(`tibialis_posterior8_${s}`)[1], s).toBeLessThan(-3);
      expect(moved(`metatarsal1_head_${s}`)[0], s).toBeGreaterThan(10);
      expect(moved(`heel_anchor3_${s}`)[0], s).toBeGreaterThan(5);
      // 床に当たるかかとと骨頭の高さは、ほぼ変わらない
      expect(Math.abs(moved(`metatarsal1_head_${s}`)[1]), s).toBeLessThan(8);
    }
  });

  it("the osteotomy lies between the subtalar joint and the Achilles insertion, and the slide moves only the back fragment", () => {
    for (const s of SIDES) {
      const f = limbAxes(atlas, `heel_${s}`)!;
      const spec = adultFlatfoot(s, { slide: 9 }).find((x) => x.bone === `calcaneus_${s}`)!;
      expect(fragmentAt(spec, f, at(`heel_anchor1_${s}`))).toBe(0);
      expect(fragmentAt(spec, f, at(`calcaneal_facet_${s}`))).toBe(1);
      expect(fragmentAt(spec, f, at(`calcaneal_ant_process_${s}`))).toBe(1);
      expect(toLocal(f, fracturedPoint([spec], atlas, spec.bone, at(`heel_anchor1_${s}`)))[0] - toLocal(f, at(`heel_anchor1_${s}`))[0]).toBeCloseTo(-9, 5);
    }
  });

  it("the screw stays inside both fragments after the slide and crosses the osteotomy", () => {
    for (const s of SIDES) {
      const f = limbAxes(atlas, `heel_${s}`)!;
      const spec = adultFlatfoot(s, { slide: 9 }).find((x) => x.bone === `calcaneus_${s}`)!;
      const g = geometry(`calcaneus_${s}`);
      const [a, b] = [at(`heel_slide_screw_entry_${s}`), at(`heel_slide_screw_tip_${s}`)];
      const len = distance(a, b);
      expect(len).toBeGreaterThan(35);
      expect(fragmentAt(spec, f, a)).toBe(0);
      for (let x = 6; x <= len; x += 4) {
        const p = a.map((v, i) => v + ((b[i] - v) * x) / len) as Vec3;
        // 前の骨片は、うしろの骨片から見ると外側へ 9 mm ずれている
        const q = fragmentAt(spec, f, p) === 0 ? p : (p.map((v, i) => v - f.left[i] * 9) as Vec3);
        expect(insideMesh(g, q), `${s} ${x}`).toBe(true);
        expect(distanceToSurface(g, q), `${s} ${x}`).toBeGreaterThan(3.3);
      }
      expect(fragmentAt(spec, f, b)).toBe(1);
    }
  });

  it("the tendons run behind the medial malleolus outside the bones, and the transfer passes through the navicular", () => {
    for (const s of SIDES) {
      const f = limbAxes(atlas, `heel_${s}`)!;
      const tip = toLocal(f, at(`medial_malleolus_${s}`));
      const ids = [...[1, 2, 3, 4, 5, 6, 7].map((i) => `tibialis_posterior${i}_${s}`), ...[1, 2, 3, 4, 5, 6].map((i) => `flexor_digitorum${i}_${s}`), ...[1, 2, 3, 4].map((i) => `flexor_digitorum_sole${i}_${s}`)];
      for (const id of ids) for (const b of ["tibia", "talus", "calcaneus", "navicular", "cuneiform1", "cuneiform2"]) expect(insideMesh(geometry(`${b}_${s}`), at(id)), `${id} ${b}`).toBe(false);
      expect(toLocal(f, at(`tibialis_posterior5_${s}`))[2]).toBeLessThan(tip[2]);
      expect(toLocal(f, at(`flexor_digitorum5_${s}`))[2]).toBeLessThan(toLocal(f, at(`tibialis_posterior5_${s}`))[2]);
      expect(insideMesh(geometry(`navicular_${s}`), at(`flexor_digitorum_navicular3_${s}`))).toBe(true);
      for (const i of [1, 4]) expect(insideMesh(geometry(`navicular_${s}`), at(`flexor_digitorum_navicular${i}_${s}`))).toBe(false);
    }
  });
});
