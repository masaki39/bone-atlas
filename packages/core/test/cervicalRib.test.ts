import { describe, expect, it } from "vitest";
import { SCENARIO_BY_ID } from "../src/scenarios";
import { brachialPlexus, cervicalRib, type GruberType } from "../src/thoracicOutlet";
import type { Vec3 } from "../src/types";
import { distanceToSurface, geometry } from "./helpers";

const TYPES: GruberType[] = [1, 2, 3, 4];
const ribs = geometry("first_ribs");
const gap = (a: Vec3, b: Vec3) => Math.hypot(...a.map((x, i) => x - b[i]));
const tip = (t: GruberType) => cervicalRib(t).bone.at(-1)!.p;

describe("頸肋の Gruber 分類", () => {
  it("どの型も C7 の横突起から始まる", () => {
    for (const t of TYPES) expect(distanceToSurface(geometry("C7"), cervicalRib(t).bone[0].p)).toBeLessThan(4);
  });

  it("I 型は短く、II 型は第1肋骨に届かず、IV 型は骨で届く", () => {
    expect(gap(tip(1), cervicalRib(1).bone[0].p)).toBeLessThan(15);
    expect(gap(tip(2), tip(1))).toBeGreaterThan(20);
    expect(distanceToSurface(ribs, tip(2))).toBeGreaterThan(5);
    expect(distanceToSurface(ribs, tip(4))).toBeLessThan(3);
  });

  it("III 型だけに帯があり、第1肋骨に届く", () => {
    for (const t of TYPES) expect(cervicalRib(t).band.length > 0).toBe(t === 3);
    expect(distanceToSurface(ribs, cervicalRib(3).band.at(-1)!.p)).toBeLessThan(3);
  });

  it("神経は頸肋の前を通り、骨にめり込まない。つながった型だけ押される", () => {
    for (const t of TYPES) {
      const plexus = brachialPlexus("normal", t);
      expect(plexus.some((n) => n.pressed)).toBe(t >= 3);
      for (const n of plexus) for (let i = 0; i + 1 < n.points.length; i++) for (let k = 0; k <= 4; k++) {
        const p = n.points[i].p.map((x, j) => x + ((n.points[i + 1].p[j] - x) * k) / 4) as Vec3;
        for (const b of cervicalRib(t).bone) expect(gap(p, b.p), `${t} ${n.name} ${p.map(Math.round)}`).toBeGreaterThan(4.4);
      }
    }
  });

  it("手術は IV 型から始まり、頸肋だけが無くなる", () => {
    const op = SCENARIO_BY_ID["cervical-rib-resection"];
    expect(op.before).toEqual(SCENARIO_BY_ID["cervical-rib-gruber-classification"].after);
    expect(op.after.jointLigaments?.[0].rib).toBeUndefined();
    expect(op.after.soft?.ribResection).toBeUndefined();
  });
});
