import { describe, expect, it } from "vitest";
import { fromLocal, toLocal } from "../src/anatomy";
import type { Local } from "../src/anatomy";
import { coccyxFracture, fractureAxes, fracturedPoint, fragmentAt } from "../src/fracture";
import { atlas } from "./helpers";

describe("尾骨骨折と尾骨切除", () => {
  const spec = coccyxFracture({ angle: 45, forward: 5 });
  const f = fractureAxes(atlas, spec)!;
  /** 尾骨の先と、仙骨の下の端 */
  const TIP: Local = [-88, -26, -64];
  const S5: Local = [-88, 14, -70];
  const moved = (p: Local) => toLocal(f, fracturedPoint([spec], atlas, "sacrum", fromLocal(f, p))).map((v, i) => v - p[i]);
  it("下の骨片だけが前へ折れ曲がる", () => {
    expect(moved(TIP)[2]).toBeGreaterThan(12);
    expect(Math.hypot(...moved(S5))).toBeLessThan(1e-6);
  });
  it("切除では尾骨だけがなくなり、仙骨は残る", () => {
    const cut = coccyxFracture({ angle: 45, forward: 5, stage: "removed" });
    const at = (p: Local) => cut.fragments[fragmentAt(cut, f, fromLocal(f, p))];
    for (const p of [TIP, [-88, 4, -72] as Local]) expect(at(p).removed).toBe(true);
    expect(at(S5).removed).toBeUndefined();
  });
});
