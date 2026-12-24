import { describe, expect, it } from "vitest";
import { fromLocal, toLocal } from "../src/anatomy";
import type { Local } from "../src/anatomy";
import { fractureAxes, fracturedPoint, TIBIOFIBULAR_BUTTON, tibiofibularDislocation } from "../src/fracture";
import type { Side } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

describe.each(["L", "R"] as Side[])("近位脛腓関節の脱臼 (%s)", (side) => {
  const spec = tibiofibularDislocation(side);
  const f = fractureAxes(atlas, spec)!;
  const moved = (p: Local) => {
    const q = toLocal(f, fracturedPoint([spec], atlas, `fibula_${side}`, fromLocal(f, p)));
    return q.map((v, i) => v - p[i]);
  };
  it("腓骨頭は前と外側へ動き、足首の側はほとんど動かない", () => {
    const [l, , a] = moved([34, -20, -18]);
    expect(l).toBeGreaterThan(10);
    expect(a).toBeGreaterThan(12);
    expect(Math.hypot(...moved([28, -335, -14]))).toBeLessThan(2);
  });
  it("糸は腓骨頭と脛骨の中を通り、ボタンは骨の外に出る", () => {
    const [a, b] = TIBIOFIBULAR_BUTTON;
    const at = (t: number) => fromLocal(f, a.map((v, i) => v + (b[i] - v) * t) as Local);
    expect(insideMesh(geometry(`fibula_${side}`), at(0.2))).toBe(true);
    for (const t of [0.5, 0.7, 0.85]) expect(insideMesh(geometry(`tibia_${side}`), at(t)), String(t)).toBe(true);
    expect(insideMesh(geometry(`tibia_${side}`), at(1.06))).toBe(false);
    expect(insideMesh(geometry(`fibula_${side}`), at(-0.06))).toBe(false);
  });
});
