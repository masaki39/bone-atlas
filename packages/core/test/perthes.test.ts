import { describe, expect, it } from "vitest";
import { toLocal } from "../src/anatomy";
import { bendPoint, fragmentAt, fracturedPoint, lerpFractures, limbAxes, perthesFemur } from "../src/fracture";
import { MEASURE_BY_ID } from "../src/measures";
import { SCENARIO_BY_ID } from "../src/scenarios";
import { posedLookup } from "../src/three/rig";
import { add, scale } from "../src/vec";
import type { Vec3 } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const at = (id: string) => atlas.landmark(id).position;

describe("Perthes disease", () => {
  it("flattens and widens the head, and leaves the trochanter and the shaft where they were", () => {
    for (const s of SIDES) {
      const f = limbAxes(atlas, `femur_${s}`)!;
      const healed = perthesFemur(s, { stage: "healed" });
      const c = at(`femoral_head_center_${s}`);
      const moved = (d: Vec3) => toLocal(f, bendPoint(healed, f, add(c, add(add(scale(f.left, d[0]), scale(f.up, d[1])), scale(f.ant, d[2])))));
      const o = toLocal(f, c);
      expect(moved([0, 22, 0])[1] - o[1]).toBeLessThan(17);
      expect(moved([22, 0, 0])[0] - o[0]).toBeGreaterThan(25);
      for (const id of ["greater_trochanter", "lesser_trochanter", "femoral_shaft_prox"]) {
        const p = at(`${id}_${s}`);
        bendPoint(healed, f, p).forEach((v, i) => expect(v).toBeCloseTo(p[i], 5));
      }
    }
  });

  it("the lateral pillar of the epiphysis loses more height than the center (Herring B: less than half)", () => {
    for (const s of SIDES) {
      const f = limbAxes(atlas, `femur_${s}`)!;
      const spec = perthesFemur(s, { stage: "fragmentation" });
      const necrotic = (q: Vec3) => spec.fragments[fragmentAt(spec, f, q)].material === "necrotic";
      const c = at(`femoral_head_center_${s}`);
      /** 骨端の柱の高さ: 壊死した骨の、いちばん上と、成長軟骨の面の間 */
      const height = (l: number, flat: boolean) => {
        const r = 22.6;
        const top = add(add(c, scale(f.left, l)), scale(f.up, Math.sqrt(r * r - l * l)));
        let [p, h] = [flat ? bendPoint(spec, f, top) : top, 0];
        while (necrotic(p) && h < 50) [p, h] = [add(p, scale(f.up, -0.1)), h + 0.1];
        return h;
      };
      const kept = (l: number) => height(l, true) / height(l, false);
      expect(kept(15)).toBeLessThan(kept(3) - 0.15);
      expect(kept(15)).toBeGreaterThan(0.5);
      expect(kept(15)).toBeLessThan(0.75);
    }
  });

  it("the change of shape is continuous between two states", () => {
    const f = limbAxes(atlas, "femur_L")!;
    const [a, b] = [perthesFemur("L", { stage: "necrosis" }), perthesFemur("L", { stage: "fragmentation" })];
    const p = add(at("femoral_head_center_L"), scale(f.up, 20));
    const u = [0, 0.5, 1].map((t) => toLocal(f, bendPoint(lerpFractures([a], [b], t)[0], f, p))[1]);
    expect(u[0]).toBeCloseTo(toLocal(f, p)[1], 5);
    expect(u[1]).toBeCloseTo((u[0] + u[2]) / 2, 1);
    // 正常からも、もとの形から始まる
    expect(toLocal(f, bendPoint(lerpFractures([], [b], 0)[0], f, p))[1]).toBeCloseTo(u[0], 5);
  });

  it("the osteotomy lowers the neck-shaft angle by its angle and hinges on the medial cortex", () => {
    const x = SCENARIO_BY_ID["perthes-varus-osteotomy"];
    const nsa = (s: typeof x.before) => MEASURE_BY_ID["NSA-L"].compute(posedLookup(atlas, s.pose ?? {}, s.cuts, s.fractures));
    expect(nsa(x.before) - nsa(x.after)).toBeGreaterThan(13);
    expect(nsa(x.before) - nsa(x.after)).toBeLessThan(17);
    const spec = [perthesFemur("L", { stage: "necrosis", varus: 15 })];
    const f = limbAxes(atlas, "femur_L")!;
    const point = (l: number, u: number): Vec3 => add(add(add(f.origin, scale(f.left, l)), scale(f.up, u)), scale(f.ant, -6));
    const gap = (l: number) => {
      const [p, q] = [-49.99, -50.01].map((u) => toLocal(f, fracturedPoint(spec, atlas, "femur_L", point(l, u))));
      return Math.hypot(p[0] - q[0], p[1] - q[1]);
    };
    expect(gap(-15.6)).toBeLessThan(0.1);
    expect(gap(17)).toBeGreaterThan(7);
  });

  it("three screws hold each side of the cut, and pass through bone", () => {
    for (const s of SIDES) {
      const f = limbAxes(atlas, `femur_${s}`)!;
      for (const i of [1, 2, 3, 5, 6, 7]) {
        const [p, q] = [at(`varus_plate${i}_${s}`), at(`varus_plate${i}_tip_${s}`)];
        for (const x of [p, q]) expect((toLocal(f, x)[1] + 50) * (i < 4 ? 1 : -1)).toBeGreaterThan(4);
        expect(insideMesh(geometry(`femur_${s}`), p.map((v, k) => v + (q[k] - v) * 0.06) as Vec3)).toBe(true);
      }
    }
  });
});
