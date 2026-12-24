import { describe, expect, it } from "vitest";
import { toLocal } from "../src/anatomy";
import type { Vec3 } from "../src/types";
import { bendPoint, fractureAxes, fragmentAt, transitionalVertebra } from "../src/fracture";
import { atlas, geometry, insideMesh } from "./helpers";

describe("腰仙部の移行椎", () => {
  const spec = transitionalVertebra();
  const f = fractureAxes(atlas, spec)!;
  const { positions } = geometry("L5");
  const points = Array.from({ length: positions.length / 3 }, (_, i): Vec3 => [positions[3 * i], positions[3 * i + 1], positions[3 * i + 2]]);
  const sacrum = geometry("sacrum");
  const moved = points.map((p) => ({ p, q: bendPoint(spec, f, p) })).filter(({ p, q }) => Math.hypot(...q.map((v, i) => v - p[i])) > 0.5);

  it("左の横突起の先だけが大きくなり、椎体と棘突起は変わらない", () => {
    expect(moved.length).toBeGreaterThan(5);
    for (const { p } of moved) expect(toLocal(f, p)[0]).toBeGreaterThan(-87.4 + 20);
  });
  it("仙骨翼のすぐ近くまで届くが、深くは食い込まない", () => {
    const low = Math.min(...moved.map(({ q }) => toLocal(f, q)[1]));
    expect(low).toBeLessThan(114);
    for (const { q } of moved) expect(insideMesh(sacrum, [q[0], q[1] + 3, q[2]])).toBe(false);
  });
  it("切除すると、大きくなった部分がなくなる", () => {
    const cut = transitionalVertebra(1, { resected: true });
    const tip = moved.reduce((a, b) => (toLocal(f, a.q)[1] < toLocal(f, b.q)[1] ? a : b)).p;
    expect(cut.fragments[fragmentAt(cut, f, tip)].removed).toBe(true);
  });
});
