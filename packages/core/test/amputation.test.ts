import { describe, expect, it } from "vitest";
import { ADDUCTOR_MAGNUS, POSTERIOR_FLAP, TRANSFEMORAL, TRANSTIBIAL, transfemoralAmputation, transtibialAmputation } from "../src/amputation";
import { fromLocal } from "../src/anatomy";
import { fragmentAt, limbAxes } from "../src/fracture";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";

for (const side of ["L", "R"] as const) {
  describe(`切断 ${side}`, () => {
    const tibia = limbAxes(atlas, `tibia_${side}`)!;
    const femur = limbAxes(atlas, `femur_${side}`)!;
    it("残す長さが文献の範囲にある (脛骨 100〜160 mm、大腿骨は大転子から 250〜300 mm)", () => {
      expect(-TRANSTIBIAL.tibia).toBeGreaterThanOrEqual(100);
      expect(-TRANSTIBIAL.tibia).toBeLessThanOrEqual(160);
      expect(TRANSTIBIAL.fibula).toBeGreaterThan(TRANSTIBIAL.tibia);
      const g = atlas.landmarks.get(`greater_trochanter_${side}`)!.position;
      const cut = fromLocal(femur, [0, TRANSFEMORAL, 0]);
      const length = femur.up.reduce((a, u, i) => a + u * (g[i] - cut[i]), 0);
      expect(length).toBeGreaterThan(250);
      expect(length).toBeLessThan(300);
    });
    it("切り口より遠位と、脛骨の前の角だけがなくなる", () => {
      const removed = (specs: ReturnType<typeof transtibialAmputation>, bone: string, p: [number, number, number], f = tibia) => {
        const spec = specs.find((s) => s.bone === `${bone}_${side}`)!;
        return !!spec.fragments[fragmentAt(spec, f, fromLocal(f, p))].removed;
      };
      const t = transtibialAmputation(side);
      expect(removed(t, "tibia", [0, -145, 10])).toBe(true);
      expect(removed(t, "tibia", [0, -136, 5])).toBe(false);
      expect(removed(t, "tibia", [0, -136, 20])).toBe(true);
      expect(removed(transtibialAmputation(side, false), "tibia", [0, -136, 20])).toBe(false);
      expect(removed(t, "tibia", [0, -100, 25])).toBe(false);
      expect(removed(t, "fibula", [28, -130, -15])).toBe(true);
      expect(removed(t, "talus", [0, -390, 0])).toBe(true);
      const f = transfemoralAmputation(side);
      expect(removed(f, "femur", [0, -240, 0], femur)).toBe(true);
      expect(removed(f, "femur", [0, -230, 0], femur)).toBe(false);
      for (const b of ["patella", "tibia", "fibula"]) expect(f.find((s) => s.bone === `${b}_${side}`)!.fragments[0].removed).toBe(true);
    });
    it("皮弁は残った骨にめり込まず、大内転筋は骨の表面を通る", () => {
      const bones = [geometry(`tibia_${side}`), geometry(`fibula_${side}`)];
      for (const [u, a] of POSTERIOR_FLAP.closed) if (u > TRANSTIBIAL.tibia && a < 0) for (const l of [0, 10, 28]) for (const g of bones) expect(insideMesh(g, fromLocal(tibia, [l, u, a]))).toBe(false);
      const g = geometry(`femur_${side}`);
      for (const p of [...ADDUCTOR_MAGNUS.whole, ...ADDUCTOR_MAGNUS.moved.filter((q) => q[1] > TRANSFEMORAL)]) expect(insideMesh(g, fromLocal(femur, p)), `${p}`).toBe(false);
      expect(distanceToSurface(g, fromLocal(femur, ADDUCTOR_MAGNUS.whole[4]))).toBeLessThan(4);
      expect(distanceToSurface(g, fromLocal(femur, ADDUCTOR_MAGNUS.moved[6]))).toBeLessThan(5);
    });
  });
}
