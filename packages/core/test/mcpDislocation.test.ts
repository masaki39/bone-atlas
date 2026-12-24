import { describe, expect, it } from "vitest";
import { fromLocal, toLocal, type Local } from "../src/anatomy";
import { fracturedPoint, limbAxes, MCP_VOLAR_PLATE, mcpDislocation } from "../src/fracture";
import { SCENARIOS } from "../src/scenarios";
import type { Side } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

const OUT = { extension: 12, proximal: 8, dorsal: 12.5 };

describe.each(["L", "R"] as Side[])("示指の MP 関節の背側脱臼 (%s)", (side) => {
  const frame = limbAxes(atlas, `finger2Mp_${side}`)!;
  const head = geometry(`metacarpal2_${side}`);
  const at = (m: Parameters<typeof mcpDislocation>[1], p: Local) => toLocal(frame, fracturedPoint([mcpDislocation(side, m)], atlas, `finger2_${side}`, fromLocal(frame, p)));

  it("基節骨の付け根が、中手骨頭の背側・近位へ移る", () => {
    const p = at(OUT, [1, -4, 0]);
    expect(p[1]).toBeCloseTo(4, 5);
    expect(p[2]).toBeCloseTo(-12.5, 5);
    at({}, [1, -4, 0]).forEach((x, i) => expect(x).toBeCloseTo([1, -4, 0][i], 5));
    // extension が + で指先は背側へ、− で掌側へ
    expect(at({ extension: 30 }, [1, -40, 0])[2]).toBeLessThan(-10);
    expect(at({ extension: -30 }, [1, -40, 0])[2]).toBeGreaterThan(10);
  });

  it("脱臼した基節骨は中手骨にめり込まない", () => {
    const g = geometry(`finger2_${side}`);
    const spec = [mcpDislocation(side, OUT)];
    let n = 0;
    for (let i = 0; i < g.positions.length; i += 3) {
      const p = [g.positions[i], g.positions[i + 1], g.positions[i + 2]] as [number, number, number];
      if (toLocal(frame, p)[1] > -20 && insideMesh(head, fracturedPoint(spec, atlas, `finger2_${side}`, p))) n++;
    }
    expect(n).toBe(0);
  });

  it("掌側板は骨の外にあり、はさまると背側へ回る", () => {
    for (const key of ["home", "trapped"] as const) for (const [u, a] of MCP_VOLAR_PLATE[key]) {
      expect(insideMesh(head, fromLocal(frame, [1, u, a])), `${key} ${u}`).toBe(false);
      expect(a > 0).toBe(key === "home");
    }
  });
});

it("シナリオの脱臼の量は、テストした量と同じ", () => {
  const s = SCENARIOS.find((x) => x.id === "mcp-dorsal-dislocation")!;
  expect(s.after.fractures).toEqual([mcpDislocation("L", OUT)]);
});
