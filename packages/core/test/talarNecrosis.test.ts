import { describe, expect, it } from "vitest";
import { toLocal } from "../src/anatomy";
import { bendPoint, fragmentAt, limbAxes, talarNecrosis } from "../src/fracture";
import type { Vec3 } from "../src/types";
import { atlas, geometry } from "./helpers";

describe.each(["R", "L"] as const)("osteonecrosis of the talus (%s)", (side) => {
  const f = limbAxes(atlas, `heel_${side}`)!;
  const { positions } = geometry(`talus_${side}`);
  const points = Array.from({ length: positions.length / 3 }, (_, i): Vec3 => [positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]]);

  it("the necrosis takes the dome but spares the head and the subtalar joint", () => {
    const spec = talarNecrosis(side, { stage: "necrosis" })[0];
    const dead = (p: Vec3) => spec.fragments[fragmentAt(spec, f, p)].material === "necrotic";
    expect(dead(atlas.landmark(`ankle_wear_dome_${side}`).position)).toBe(true);
    expect(dead(atlas.landmark(`subtalar_wear_talus_${side}`).position)).toBe(false);
    const front = Math.max(...points.map((p) => toLocal(f, p)[2]));
    expect(points.filter((p) => toLocal(f, p)[2] > front - 12).some(dead)).toBe(false);
  });

  it("the dome sinks as far as the tibia comes down, while the head stays", () => {
    const [talus, ...leg] = talarNecrosis(side, { stage: "necrosis", collapse: 4 });
    const sunk = (p: Vec3) => p[1] - bendPoint(talus, f, p)[1];
    const max = Math.max(...points.map(sunk));
    expect(max).toBeGreaterThan(3);
    expect(max).toBeLessThan(4.01);
    const front = Math.max(...points.map((p) => toLocal(f, p)[2]));
    for (const p of points.filter((p) => toLocal(f, p)[2] > front - 8)) expect(Math.abs(sunk(p))).toBeLessThan(0.3);
    expect(leg.map((x) => x.fragments[0].shift)).toEqual([[0, -4, 0], [0, -4, 0]]);
  });
});
