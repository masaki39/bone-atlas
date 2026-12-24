import { describe, expect, it } from "vitest";
import type { Local } from "../src/anatomy";
import { ODONTOID_TINT, odontoidFracture, type OdontoidType } from "../src/fracture";

const TYPES: OdontoidType[] = ["I", "IIA", "IIB", "IIC", "III"];
const broken = (type: OdontoidType, p: Local) => odontoidFracture(type)[0].fragments.find((x) => x.planes.every(({ n, k }) => n[0] * p[0] + n[1] * p[1] + n[2] * p[2] > k))!.tint === ODONTOID_TINT;
/** 骨折線の高さ (椎体の中心からの mm)。a は前後の位置 */
const height = (type: OdontoidType, a: number) => {
  let u = 23;
  while (broken(type, [0, u, a])) u -= 0.1;
  return u;
};

describe("odontoid fracture classification", () => {
  it("the level falls from the tip to the base to the body", () => {
    const [tip, base, , , body] = TYPES.map((type) => height(type, 0));
    expect(tip).toBeGreaterThan(18);
    expect(base).toBeGreaterThan(11);
    expect(base).toBeLessThan(13);
    expect(body).toBeLessThan(5);
  });

  it("the line of IIB falls backwards, that of IIC falls forwards, and IIA is level", () => {
    expect(height("IIB", 4)).toBeGreaterThan(height("IIB", -4) + 3);
    expect(height("IIC", 4)).toBeLessThan(height("IIC", -4) - 3);
    expect(height("IIA", 4)).toBeCloseTo(height("IIA", -4), 5);
  });

  it("IIA is displaced by less than 1 mm, IIB and IIC by more", () => {
    const size = (type: OdontoidType) => Math.hypot(...odontoidFracture(type)[0].fragments[0].shift!);
    expect(size("IIA")).toBeLessThan(1);
    for (const type of ["IIB", "IIC"] as const) expect(size(type)).toBeGreaterThan(1);
  });

  it("the arch and spinous process never break off, and the atlas follows the dens except in type I", () => {
    for (const type of TYPES) {
      expect(broken(type, [0, -5, -35])).toBe(false);
      expect(broken(type, [0, 8, -25])).toBe(false);
      const atlas = odontoidFracture(type).find((x) => x.bone === "C1");
      expect(atlas?.fragments[0].shift).toEqual(type === "I" ? undefined : odontoidFracture(type)[0].fragments[0].shift);
    }
  });
});
