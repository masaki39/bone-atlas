import { describe, expect, it } from "vitest";
import { fromLocal, toLocal, type Local } from "../src/anatomy";
import { fracturedPoint, limbAxes, thumbMpDislocation, THUMB_VOLAR_PLATE } from "../src/fracture";
import { SCENARIOS } from "../src/scenarios";
import type { Side, Vec3 } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

const SIMPLE = { extension: 80, proximal: 3, dorsal: 9 };
const PUSHED = { extension: 50, proximal: -1, dorsal: 5.5 };
const COMPLEX = { extension: 12, proximal: 8, dorsal: 13.5 };

describe.each(["L", "R"] as Side[])("母指の MP 関節の背側脱臼 (%s)", (side) => {
  const f = limbAxes(atlas, `thumbAxis_${side}`)!;
  const head = geometry(`metacarpal1_${side}`);
  const at = (m: Parameters<typeof thumbMpDislocation>[1], p: Local) => toLocal(f, fracturedPoint([thumbMpDislocation(side, m)], atlas, `finger1_${side}`, fromLocal(f, p)));

  it("単純脱臼では基節骨が立ち、複雑脱臼では中手骨と平行に重なる", () => {
    const dir = (m: Parameters<typeof thumbMpDislocation>[1]) => {
      const [a, b] = [at(m, [0, -2, 0]), at(m, [0, -12, 0])];
      return (Math.atan2(a[2] - b[2], a[1] - b[1]) * 180) / Math.PI;
    };
    expect(dir({})).toBeCloseTo(0, 4);
    expect(dir(SIMPLE)).toBeCloseTo(80, 4);
    expect(dir(COMPLEX)).toBeCloseTo(12, 4);
    expect(at(COMPLEX, [-0.7, -2, -0.9])[1]).toBeCloseTo(6, 4);
    expect(at(COMPLEX, [-0.7, -2, -0.9])[2]).toBeCloseTo(-14.4, 4);
  });

  it("外れた基節骨は中手骨にめり込まない", () => {
    const g = geometry(`finger1_${side}`);
    for (const m of [SIMPLE, PUSHED, COMPLEX]) {
      const spec = [thumbMpDislocation(side, m)];
      let n = 0;
      for (let i = 0; i < g.positions.length; i += 3) {
        const p: Vec3 = [g.positions[i], g.positions[i + 1], g.positions[i + 2]];
        if (toLocal(f, p)[1] > -16 && insideMesh(head, fracturedPoint(spec, atlas, `finger1_${side}`, p))) n++;
      }
      expect(n, JSON.stringify(m)).toBe(0);
    }
  });

  it("掌側板は中手骨の外にあり、はさまると背側へ回る", () => {
    for (const [key, line] of Object.entries(THUMB_VOLAR_PLATE)) for (const [u, a] of line) expect(insideMesh(head, fromLocal(f, [-0.5, u, a])), `${key} ${u}`).toBe(false);
    expect(THUMB_VOLAR_PLATE.home.every(([, a]) => a > 0)).toBe(true);
    expect(THUMB_VOLAR_PLATE.trapped.every(([, a]) => a < 0)).toBe(true);
  });
});

it("シナリオの脱臼の量は、テストした量と同じ", () => {
  const s = SCENARIOS.find((x) => x.id === "thumb-mcp-closed-reduction")!;
  const injury = SCENARIOS.find((x) => x.id === "thumb-mcp-dislocation")!;
  expect(s.before.fractures).toEqual([thumbMpDislocation("R", SIMPLE)]);
  expect(s.steps![0].fractures).toEqual([thumbMpDislocation("R", PUSHED)]);
  expect(injury.after.fractures).toEqual([thumbMpDislocation("R", COMPLEX)]);
});
