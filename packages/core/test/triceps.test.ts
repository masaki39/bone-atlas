import { describe, expect, it } from "vitest";
import { fromLocal, type Local } from "../src/anatomy";
import { TRICEPS, TRICEPS_TUNNELS } from "../src/flexors";
import { limbAxes } from "../src/fracture";
import type { Side } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

describe.each(["L", "R"] as Side[])("上腕三頭筋の腱 (%s)", (side) => {
  const f = limbAxes(atlas, `elbow_${side}`)!;
  const inside = (bone: string, p: Local) => insideMesh(geometry(`${bone}_${side}`), fromLocal(f, p));
  const between = (a: Local, b: Local, t: number) => a.map((x, i) => x + (b[i] - x) * t) as Local;

  it.each(["whole", "torn"] as const)("%s: 骨を貫かない", (key) => {
    const line = TRICEPS[key].map((x) => x.at);
    for (let i = 0; i + 1 < line.length; i++) for (const t of [0, 0.25, 0.5, 0.75, 1]) for (const bone of ["humerus", "ulna"]) {
      expect(inside(bone, between(line[i], line[i + 1], t)), `${bone} ${i} ${t}`).toBe(false);
    }
  });

  it("着いているときは肘頭のうしろに触れ、切れると肘頭より上へ縮む", () => {
    const [l, u, a] = TRICEPS.whole.at(-2)!.at;
    expect(inside("ulna", [l, u, a + 5])).toBe(true);
    expect(TRICEPS.torn.at(-1)!.at[1]).toBeGreaterThan(12);
  });

  it("2 本の孔は尺骨の中を通って交差し、関節面を破らない", () => {
    for (const [a, b] of TRICEPS_TUNNELS) for (const t of [0.15, 0.3, 0.5, 0.7]) expect(inside("ulna", between(a, b, t)), `${t}`).toBe(true);
    const [[a, b], [c, d]] = TRICEPS_TUNNELS;
    expect(Math.sign(a[0] - c[0])).toBe(-Math.sign(b[0] - d[0]));
  });
});
