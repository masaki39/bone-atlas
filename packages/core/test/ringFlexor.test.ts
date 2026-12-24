import { describe, expect, it } from "vitest";
import { distance } from "../src/vec";
import type { Vec3 } from "../src/types";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";

const at = (id: string): Vec3 => atlas.landmark(id).position;

describe.each(["L", "R"])("薬指の屈筋腱 (%s)", (s) => {
  const line = (key: string, n: number) => Array.from({ length: n }, (_, i) => at(`ring_${key}${i + 1}_${s}`));
  const finger = geometry(`finger4_${s}`);

  it("骨の外を通り、深い腱は指の骨に沿う", () => {
    const bones = ["lunate", "capitate", "metacarpal3", "metacarpal4", "metacarpal5", "finger4"].map((b) => geometry(`${b}_${s}`));
    for (const [key, n] of [["fdp", 14], ["fds", 7], ["fds_radial", 7], ["fds_ulnar", 7]] as const)
      for (const [i, p] of line(key, n).entries()) for (const g of bones) expect(insideMesh(g, p), `${key}${i + 1}`).toBe(false);
    for (const p of line("fdp", 14).slice(4)) expect(distanceToSurface(finger, p)).toBeLessThan(5);
  });

  it("示指の腱とは別の指を通る", () => {
    expect(distance(at(`ring_fdp14_${s}`), at(`fdp14_${s}`))).toBeGreaterThan(20);
  });

  it("アンカーは末節骨の付着部から入り、先は骨の中で背側の皮質を破らない", () => {
    const [p, tip] = [at(`ring_fdp_anchor_${s}`), at(`ring_fdp_anchor_tip_${s}`)];
    expect(distance(p, at(`ring_fdp13_${s}`))).toBeLessThan(5);
    expect(distanceToSurface(finger, p)).toBeLessThan(0.5);
    for (const t of [0.3, 0.6, 1]) expect(insideMesh(finger, p.map((x, i) => x + (tip[i] - x) * t) as Vec3), `${t}`).toBe(true);
    expect(distanceToSurface(finger, tip)).toBeGreaterThan(0.8);
  });
});
