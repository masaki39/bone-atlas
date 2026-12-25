import { describe, expect, it } from "vitest";
import { ABSENT_RAY, fibularHemimelia, MISSING, REMNANT_TOP } from "../src/fibularHemimelia";

const of = (type: "Ia" | "Ib" | "II", bone: string) => fibularHemimelia("L", type).find((f) => f.bone === `${bone}_L`)!;

describe("腓骨列欠損", () => {
  it("Ib で欠けるのは上の 30〜50%、II では腓骨が全部ない", () => {
    expect(MISSING).toBeGreaterThanOrEqual(0.3);
    expect(MISSING).toBeLessThanOrEqual(0.5);
    expect(of("Ib", "fibula").fragments[0]).toMatchObject({ removed: true, planes: [{ k: REMNANT_TOP }] });
    expect(of("II", "fibula").fragments).toEqual([{ planes: [], removed: true }]);
    expect(of("Ia", "fibula").fragments.some((f) => f.removed)).toBe(false);
  });
  it("足は脛骨と同じ曲がりと短さで動き、外側の列は II だけで欠ける", () => {
    for (const type of ["Ia", "Ib", "II"] as const) {
      const [tibia, talus] = [of(type, "tibia"), of(type, "talus")];
      expect(talus.bend).toEqual(tibia.bend);
      expect(talus.stretch).toEqual(tibia.stretch);
      for (const b of ABSENT_RAY) expect(!!of(type, b).fragments[0].removed).toBe(type === "II");
    }
  });
});
