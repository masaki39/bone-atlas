import { describe, expect, it } from "vitest";
import { fracturedPoint, limbAxes, MCP_CUT, rheumatoidFingers } from "../src/fracture";
import { toLocal } from "../src/anatomy";
import type { Vec3 } from "../src/types";
import { dot, normalize, sub } from "../src/vec";
import { atlas, geometry, insideMesh } from "./helpers";

const at = (id: string) => atlas.landmark(id).position;

describe("rheumatoid fingers", () => {
  it("the frames of the MP joints point along the bones", () => {
    for (const s of ["L", "R"] as const) for (const k of [2, 3, 4, 5]) {
      const f = limbAxes(atlas, `finger${k}Mp_${s}`)!;
      expect(f.left[0] * (s === "L" ? 1 : -1)).toBeGreaterThan(0.7); // 橈側 (手のひらが前)
      expect(f.ant[2]).toBeGreaterThan(0.5); // 掌側
      expect(f.up[1]).toBeGreaterThan(0.7);
    }
  });

  it("the fingers drift to the ulnar side and slip to the palm", () => {
    for (const s of ["L", "R"] as const) for (const k of [2, 3, 4, 5]) {
      const f = limbAxes(atlas, `finger${k}Mp_${s}`)!;
      const specs = rheumatoidFingers(s, { drift: 32, volar: 7 });
      const p = at(`mcp_stem${k}_dist_${s}`);
      const q = toLocal(f, fracturedPoint(specs, atlas, `finger${k}_${s}`, p));
      expect(q[0]).toBeLessThan(toLocal(f, p)[0] - 6);
      expect(q[2]).toBeGreaterThan(toLocal(f, p)[2] + 6);
    }
  });

  it("the stems of the implants lie inside the bones and the cut is square to the metacarpal", () => {
    for (const s of ["L", "R"] as const) for (const k of [2, 3, 4, 5]) {
      const f = limbAxes(atlas, `finger${k}Mp_${s}`)!;
      for (const [x, bone] of [["prox", "metacarpal"], ["dist", "finger"]]) expect(insideMesh(geometry(`${bone}${k}_${s}`), at(`mcp_stem${k}_${x}_${s}`))).toBe(true);
      if (k < 4) continue;
      const w = normalize(sub(at(`metacarpal${k}_base_${s}`), at(`metacarpal${k}_head_${s}`)));
      const local: Vec3 = [dot(w, f.left), dot(w, f.up), dot(w, f.ant)];
      expect(dot(local, normalize(MCP_CUT.n as Vec3))).toBeGreaterThan(0.97); // 14° 以内
    }
  });
});
