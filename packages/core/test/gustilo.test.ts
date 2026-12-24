import { describe, expect, it } from "vitest";
import { GUSTILO_WOUNDS, type GustiloType, legSection, openWoundSurfaces, type P2 } from "../src/compartments";
import { openTibialFracture } from "../src/fracture";
import { atlas } from "./helpers";

const TYPES: GustiloType[] = ["I", "II", "IIIA", "IIIB", "IIIC"];
const at = (key: string, i: number): P2 => ((p) => [p[0], p[2]] as P2)(atlas.landmark(`leg_${key}${i + 1}_L`).position);
const sections = Array.from({ length: 9 }, (_, i) => ({
  y: atlas.landmark(`leg_crest${i + 1}_L`).position[1],
  outline: legSection({ crest: at("crest", i), medial: at("medial", i), lateral: at("lateral", i), fibulaFront: at("fibula_front", i), fibulaInner: at("fibula_inner", i), fibulaBack: at("fibula_back", i) }, i / 8).outline,
}));
const center = sections[5].y - 18;
const surfaces = (type: GustiloType) => openWoundSurfaces(sections, center, type);

describe("Gustilo–Anderson classification", () => {
  it("the wound is under 1 cm only in type I", () => {
    for (const type of TYPES) {
      const y = surfaces(type).rim.map((p) => p[1]);
      const length = Math.max(...y) - Math.min(...y);
      if (type === "I") expect(length).toBeLessThan(10);
      else expect(length).toBeGreaterThan(10);
    }
  });

  it("the bone is exposed in IIIB and IIIC, and only IIIC has a cut artery", () => {
    expect(TYPES.filter((t) => !GUSTILO_WOUNDS[t].covered)).toEqual(["IIIB", "IIIC"]);
    expect(TYPES.filter((t) => GUSTILO_WOUNDS[t].artery > 0)).toEqual(["IIIC"]);
  });

  it("the skin closes round the calf and spans the whole tube", () => {
    for (const type of TYPES) {
      const end = surfaces(type).outer.at(-1)!;
      const y = end.map((p) => p[1]);
      expect(Math.max(...y)).toBeCloseTo(sections[0].y, 3);
      expect(Math.min(...y)).toBeCloseTo(sections[8].y, 3);
      // 継ぎ目 (いちばん遠い左右の縁) で、同じ高さの点が重なる
      const n = end.length;
      for (const i of [0, 5, n - 6, n - 1]) {
        const p = end[i];
        const q = end[(n / 2 - 1 - i + n) % n];
        expect(Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])).toBeLessThan(1);
      }
    }
  });

  it("the wound lies over the subcutaneous face of the tibia", () => {
    const rim = surfaces("II").rim;
    const [x, z] = [0, 2].map((k) => rim.reduce((s, p) => s + p[k], 0) / rim.length);
    const [crest, medial] = [at("crest", 5), at("medial", 5)];
    expect(x).toBeLessThan(crest[0]);
    expect(z).toBeGreaterThan(medial[1]);
  });

  it("type III fractures are comminuted, types I and II are simple", () => {
    expect(TYPES.map((t) => openTibialFracture("L", t)[0].fragments.length)).toEqual([2, 2, 3, 3, 3]);
  });
});
