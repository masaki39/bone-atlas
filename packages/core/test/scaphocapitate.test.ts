import { describe, expect, it } from "vitest";
import { fromLocal, toLocal } from "../src/anatomy";
import type { Local } from "../src/anatomy";
import { CAPITATE_SCREW, capitateNeckFracture, fractureAxes, fracturedPoint, fragmentAt } from "../src/fracture";
import { atlas, geometry, insideMesh } from "./helpers";

describe("舟状骨有頭骨症候群 (左)", () => {
  const spec = capitateNeckFracture("L", 180);
  const f = fractureAxes(atlas, spec)!;
  const at = (p: Local) => fragmentAt(spec, f, fromLocal(f, p));
  it("頭の関節面が遠位を向き、骨折面が近位を向く。位置はほとんど変わらない", () => {
    const moved = (p: Local) => toLocal(f, fracturedPoint([spec], atlas, "capitate_L", fromLocal(f, p)));
    expect(moved([-12, -53.5, 8])[1]).toBeCloseTo(-60.5, 1);
    expect(moved([-12, -60.5, 8])[1]).toBeCloseTo(-53.5, 1);
    expect(moved([-12, -57, 8])[0]).toBeCloseTo(-12, 1);
  });
  it("スクリューは遠位から頭へ入り、骨の中に収まる", () => {
    const [entry, tip] = CAPITATE_SCREW;
    for (const t of [0.1, 0.3, 0.5, 0.75, 1]) for (const d of [-1.25, 0, 1.25]) expect(insideMesh(geometry("capitate_L"), fromLocal(f, entry.map((v, i) => v + (tip[i] - v) * t + (i === 0 ? d : 0)) as Local)), `${t} ${d}`).toBe(true);
    expect(at(entry)).toBe(1);
    expect(at(tip)).toBe(0);
  });
});
