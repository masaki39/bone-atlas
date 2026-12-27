import { describe, expect, it } from "vitest";
import { fromLocal } from "../src/anatomy";
import { fragmentAt, LAPIDUS_SCREWS, lapidus, limbAxes } from "../src/fracture";
import type { Vec3 } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

describe("Lapidus procedure", () => {
  const f = limbAxes(atlas, "heel_L")!;
  const [mt, , cun] = lapidus("L", "closed");

  it.each([0, 1])("screw %i runs through both bones", (i) => {
    const [entry, tip] = LAPIDUS_SCREWS[i];
    const body = mt.fragments.at(-1)!;
    // 骨の中か。中足骨は動かしたあとの位置なので、点を骨の初期の位置へ戻してから調べる
    const [px, , pa] = body.pivot!;
    const t = (body.rotate![1] * Math.PI) / 180;
    const home = (p: number[]): Vec3 => {
      const [l, u, a] = p.map((v, k) => v - body.shift![k]);
      const [x, z] = [l - px, a - pa];
      return [px + x * Math.cos(-t) + z * Math.sin(-t), u, pa - x * Math.sin(-t) + z * Math.cos(-t)];
    };
    const hit = { mt: 0, cun: 0, out: 0 };
    for (let k = 2; k <= 19; k++) {
      const p = entry.map((v, j) => v + ((tip[j] - v) * k) / 20) as Vec3;
      if (insideMesh(geometry("cuneiform1_L"), fromLocal(f, p) as Vec3)) hit.cun++;
      else if (insideMesh(geometry("metatarsal1_L"), fromLocal(f, home(p)) as Vec3)) hit.mt++;
      else hit.out++;
    }
    expect(hit.cun).toBeGreaterThan(4);
    expect(hit.mt).toBeGreaterThan(4);
    expect(hit.out).toBeLessThanOrEqual(2);
  });

  it("trims a thin slice on both sides of the joint", () => {
    expect(fragmentAt(cun, f, fromLocal(f, [-40, -11, 72]) as Vec3)).toBe(0);
    expect(fragmentAt(cun, f, fromLocal(f, [-36, -8, 60]) as Vec3)).toBe(1);
    expect(fragmentAt(mt, f, fromLocal(f, [-42, -12, 74]) as Vec3)).toBe(0);
  });
});
