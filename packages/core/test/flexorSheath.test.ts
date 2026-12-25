import { describe, expect, it } from "vitest";
import type { Local } from "../src/anatomy";
import { alongPath, SHEATH_RADIUS, sheathSac } from "../src/flexorSheath";
import { atlas } from "./helpers";

const at = (id: string) => atlas.landmark(id).position as Local;
const path = Array.from({ length: 14 }, (_, i) => at(`fdp${i + 1}_L`));
const dist = (a: Local, b: Local) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

describe("屈筋腱の腱鞘の膿", () => {
  const { points, radii } = sheathSac(path);

  it("A1 滑車の手前から A4 滑車の先まで広がり、腱の付着部には届かない", () => {
    const y = points.map((p) => p[1]);
    expect(Math.max(...y)).toBeGreaterThan(at("flexor_A1_a_L")[1]);
    expect(Math.min(...y)).toBeLessThan(at("flexor_A4_a_L")[1]);
    expect(dist(points.at(-1)!, path[13])).toBeGreaterThan(4);
  });

  it("両端は閉じ、途中は手前から先へ細くなる", () => {
    expect(radii[0]).toBeLessThan(0.1);
    expect(radii.at(-1)).toBeLessThan(0.1);
    const mid = radii.slice(5, -5);
    mid.slice(1).forEach((r, i) => expect(r).toBeLessThanOrEqual(mid[i]));
    expect(Math.max(...radii)).toBeLessThanOrEqual(SHEATH_RADIUS[0]);
  });

  it("通り道の分け方は端の点を通る", () => {
    const q = alongPath(path, 2, 5, 4);
    expect(q[0]).toEqual(path[2]);
    expect(q[3]).toEqual(path[5]);
  });
});
