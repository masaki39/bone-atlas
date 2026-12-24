import { describe, expect, it } from "vitest";
import { fromLocal, toLocal } from "../src/anatomy";
import type { Local } from "../src/anatomy";
import { fractureAxes, fragmentAt, MALLEOLAR_STRESS_SCREWS, malleolarStressFracture } from "../src/fracture";
import type { Side } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

describe.each(["L", "R"] as Side[])("内果の疲労骨折 (%s)", (side) => {
  const spec = malleolarStressFracture(side);
  const f = fractureAxes(atlas, spec)!;
  const tibia = geometry(`tibia_${side}`);
  const at = (p: Local) => fragmentAt(spec, f, fromLocal(f, p));
  it("線は天蓋と内果の角から上がり、関節面の中央と内果の先は通らない", () => {
    expect(at([-14.5, -355, 12])).toBe(0);
    expect(at([0, -350, 5])).toBe(-1);
    expect(at(toLocal(f, atlas.landmarks.get(`medial_malleolus_${side}`)!.position))).toBe(-1);
  });
  it("スクリューは骨の中に収まり、線をまたぐ", () => {
    for (const [entry, tip] of Object.values(MALLEOLAR_STRESS_SCREWS)) {
      const on = (t: number, d = 0) => entry.map((v, i) => v + (tip[i] - v) * t + (i === 1 ? d : 0)) as Local;
      for (const t of [0.1, 0.3, 0.5, 0.75, 1]) for (const d of [-2, 0, 2]) expect(insideMesh(tibia, fromLocal(f, on(t, d))), `${t} ${d}`).toBe(true);
      expect(Array.from({ length: 101 }, (_, i) => at(on(i / 100))).some((x) => x === 0)).toBe(true);
      expect(at(entry)).toBe(-1);
      expect(at(tip)).toBe(-1);
    }
  });
});
