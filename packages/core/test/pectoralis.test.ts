import { describe, expect, it } from "vitest";
import { PECTORALIS_RETRACTION, pectoralisPoint, type PectoralisHead } from "../src/pectoralis";
import type { Vec3 } from "../src/types";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";

const at = (side: "L" | "R", head: PectoralisHead, s: number, t: number): Vec3 => {
  const c = atlas.landmarks.get(`humeral_head_center_${side}`)!.position;
  const [l, u, a] = pectoralisPoint(head, s, t);
  return [c[0] + (side === "L" ? l : -l), c[1] + u, c[2] + a];
};
const T = [0, 0.25, 0.5, 0.75, 1];

describe("大胸筋", () => {
  for (const side of ["L", "R"] as const) {
    const bone = geometry(`humerus_${side}`);
    it(`${side}: 腱の端が上腕骨の表面に届く`, () => {
      for (const head of ["clavicular", "sternal"] as const) for (const t of T) expect(distanceToSurface(bone, at(side, head, 1, t)), `${head} ${t}`).toBeLessThan(5);
    });
    it(`${side}: 付着部より胸の側では、上腕骨・鎖骨・肩甲骨にめり込まない`, () => {
      for (const b of ["humerus", "clavicle", "scapula"]) {
        const g = geometry(`${b}_${side}`);
        for (const head of ["clavicular", "sternal"] as const) for (let s = 0; s <= 0.92; s += 0.04) for (const t of T) expect(insideMesh(g, at(side, head, s, t)), `${b} ${head} ${s} ${t}`).toBe(false);
      }
    });
  }
  it("胸骨頭は鎖骨頭より近位に付き、縮む量は 3〜6 cm", () => {
    expect(pectoralisPoint("sternal", 1, 0.5)[1]).toBeGreaterThan(pectoralisPoint("clavicular", 1, 0.5)[1] + 10);
    const [a, b] = [pectoralisPoint("sternal", 1, 0.5), pectoralisPoint("sternal", 1 - PECTORALIS_RETRACTION, 0.5)];
    const d = Math.hypot(...a.map((x, i) => x - b[i]));
    expect(d).toBeGreaterThan(30);
    expect(d).toBeLessThan(60);
  });
});
