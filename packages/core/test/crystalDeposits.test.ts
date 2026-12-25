import { describe, expect, it } from "vitest";
import { CROWN, MENISCAL_SPECKS, TRANSVERSE_LIGAMENT } from "../src/crystalDeposits";
import { distanceToSurface, geometry, signedDepth } from "./helpers";

describe("偽痛風の石灰化", () => {
  it("環椎横靱帯は歯突起のうしろを通り、両端が環椎に届く", () => {
    const [c1, c2] = [geometry("C1"), geometry("C2")];
    for (const p of TRANSVERSE_LIGAMENT) expect(signedDepth(c2, p), `${p}`).toBeLessThan(0);
    for (const p of [TRANSVERSE_LIGAMENT[0], TRANSVERSE_LIGAMENT.at(-1)!]) expect(distanceToSurface(c1, p), `${p}`).toBeLessThan(3);
  });
  it("石灰化の粒は歯突起のすぐそばにあり、脊柱管には張り出さない", () => {
    const c2 = geometry("C2");
    for (const { at } of CROWN) {
      expect(distanceToSurface(c2, at), `${at}`).toBeLessThan(5);
      expect(at[2]).toBeGreaterThan(-10.6);
    }
  });
  it("半月板の粒は、縁からはみ出さない", () => {
    for (const { t, f } of MENISCAL_SPECKS) {
      expect(t).toBeGreaterThan(0);
      expect(t).toBeLessThan(1);
      expect(f).toBeGreaterThan(0.1);
      expect(f).toBeLessThan(0.8);
    }
  });
});
