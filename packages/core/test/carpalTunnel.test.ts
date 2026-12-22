import { describe, expect, it } from "vitest";
import { SCENARIOS } from "../src/scenarios";
import { distance } from "../src/vec";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const at = (id: string) => atlas.landmark(id).position;
const line = (key: string, n: number, s: string) => Array.from({ length: n }, (_, i) => at(`${key}${i + 1}_${s}`));
const TENDONS = ["fdp2", "fdp3", "fdp4", "fdp5", "fds2", "fds3", "fds4", "fds5", "fpl"];

describe("carpal tunnel", () => {
  it("nine tendons and the median nerve pass between the bones and the retinaculum", () => {
    for (const s of SIDES) {
      const bones = ["scaphoid", "lunate", "triquetrum", "pisiform", "trapezium", "trapezoid", "capitate", "hamate", "metacarpal2", "metacarpal3", "metacarpal4", "metacarpal5"].map((b) => geometry(`${b}_${s}`));
      const paths = [...TENDONS.map((k) => line(`carpal_${k}_`, 9, s)), line("median_nerve", 7, s)];
      for (const path of paths) for (const p of path) expect(bones.some((b) => insideMesh(b, p))).toBe(false);
      // 管の中の 4 つの高さで、支帯は中身より前にある
      [1, 2, 3, 4].forEach((r) => {
        const roof = line(`retinaculum${r}_`, 9, s);
        for (const path of paths) {
          const p = path[r + 1];
          const i = roof.findIndex((q, k) => k > 0 && (q[0] - p[0]) * (roof[k - 1][0] - p[0]) <= 0);
          expect(i).toBeGreaterThan(0);
          const t = (p[0] - roof[i - 1][0]) / (roof[i][0] - roof[i - 1][0]);
          expect(roof[i - 1][2] + (roof[i][2] - roof[i - 1][2]) * t - p[2]).toBeGreaterThan(1);
        }
      });
    }
  });

  it("the retinaculum spans about 23 mm between the hamate hook and the trapezium", () => {
    for (const s of SIDES) {
      const [a, b] = [at(`retinaculum3_1_${s}`), at(`retinaculum3_9_${s}`)];
      expect(distance(a, b)).toBeGreaterThan(20);
      expect(distance(a, b)).toBeLessThan(27);
      expect(distanceToSurface(geometry(`hamate_${s}`), a)).toBeLessThan(1.5);
      expect(distanceToSurface(geometry(`trapezium_${s}`), b)).toBeLessThan(1.5);
    }
  });
});

describe("carpal tunnel cross-section", () => {
  it("is shown with the palm at the top of the screen", () => {
    const s = SCENARIOS.find((x) => x.id === "carpal-tunnel-syndrome")!;
    expect(s.view).toBe("superior");
    for (const scene of [s.before, s.after]) expect(scene.toesUp).toBe(true);
  });
});
