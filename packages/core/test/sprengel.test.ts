import { describe, expect, it } from "vitest";
import { fracturedPoint } from "../src/fracture";
import { SCENARIOS } from "../src/scenarios";
import { OMOVERTEBRAL, originShift } from "../src/trapeziusPalsy";
import type { Vec3 } from "../src/types";
import { atlas, distanceToSurface, geometry, signedDepth } from "./helpers";

const high = SCENARIOS.find((s) => s.id === "sprengel-deformity")!.after.fractures!;
const low = SCENARIOS.find((s) => s.id === "woodward-procedure")!.after.fractures!;
const scapula = geometry("scapula_L");
const INFERIOR: Vec3 = [90, 375, -76];

describe("Sprengel 変形", () => {
  it("肩甲骨が上がり、下の角が内側へ寄る。手術で下がる", () => {
    const [h, l] = [high, low].map((f) => fracturedPoint(f, atlas, "scapula_L", INFERIOR));
    expect(h[1] - INFERIOR[1]).toBeGreaterThan(30);
    expect(INFERIOR[0] - h[0]).toBeGreaterThan(20);
    expect(l[1] - INFERIOR[1]).toBeLessThan(10);
  });

  it("肩甲骨が肋骨にめり込まない", () => {
    const ribs = [geometry("ribs"), geometry("first_ribs")];
    for (const f of [high, low]) for (let i = 0; i < scapula.positions.length; i += 3 * 9) {
      const p = [scapula.positions[i], scapula.positions[i + 1], scapula.positions[i + 2]] as Vec3;
      if (p[0] > 130) continue;
      const q = fracturedPoint(f, atlas, "scapula_L", p);
      for (const r of ribs) expect(signedDepth(r, q), q.map(Math.round).join()).toBeLessThan(0.5);
    }
  }, 60000);

  it("肩甲脊椎骨の両端が、頸椎と肩甲骨に接する", () => {
    expect(distanceToSurface(geometry("C6"), OMOVERTEBRAL.spine)).toBeLessThan(5);
    expect(distanceToSurface(scapula, OMOVERTEBRAL.scapula)).toBeLessThan(5);
  });

  it("首の線維といちばん下の端は動かさず、棘突起の起始だけを下げる", () => {
    expect(originShift(620, 28)[1]).toBeCloseTo(0);
    expect(originShift(248, 28)[1]).toBeCloseTo(0);
    expect(originShift(500, 28)[1]).toBe(-28);
  });
});
