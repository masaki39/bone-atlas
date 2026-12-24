import { describe, expect, it } from "vitest";
import { fromLocal, toLocal } from "../src/anatomy";
import type { Local } from "../src/anatomy";
import { fractureAxes, fracturedPoint, fragmentAt, ringApophysisFracture } from "../src/fracture";
import { atlas, geometry } from "./helpers";

describe("腰椎の終板輪の骨折 (L5 の上のうしろの縁)", () => {
  const spec = ringApophysisFracture();
  const f = fractureAxes(atlas, spec)!;
  it("うしろの角だけがはがれ、椎弓と関節突起は残る", () => {
    expect(fragmentAt(spec, f, atlas.landmarks.get("L5_sup_post")!.position)).toBe(0);
    const { positions } = geometry("L5");
    let n = 0;
    for (let i = 0; i < positions.length; i += 3) {
      const p = [positions[i], positions[i + 1], positions[i + 2]] as Local;
      if (fragmentAt(spec, f, p) !== 0) continue;
      n++;
      const [l, u, a] = toLocal(f, p);
      expect(Math.abs(l)).toBeLessThanOrEqual(10);
      expect(u).toBeGreaterThan(3);
      expect(a).toBeLessThan(-9);
    }
    expect(n).toBeGreaterThan(0);
  });
  it("骨片は脊柱管 (うしろ) へずれるが、脊柱管の後壁には届かない", () => {
    const back = toLocal(f, fracturedPoint([spec], atlas, "L5", fromLocal(f, [0, 12, -18])))[2];
    expect(back).toBeLessThan(-20);
    expect(back).toBeGreaterThan(toLocal(f, atlas.landmarks.get("L5_canal_post")!.position)[2] + 8);
  });
});
