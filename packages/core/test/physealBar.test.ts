import { describe, expect, it } from "vitest";
import { fromLocal, toLocal, type Local } from "../src/anatomy";
import { FEMORAL_GROWTH_SCREWS, fractureAxes, fracturedPoint, fragmentAt, limbAxes, physealBar } from "../src/fracture";
import type { Side } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

describe.each(["L", "R"] as Side[])("大腿骨遠位の骨の橋 (%s)", (side) => {
  const f = limbAxes(atlas, `tibia_${side}`)!;
  const femur = `femur_${side}`;
  const moved = (p: Local, valgus: number, bone = femur) => toLocal(f, fracturedPoint(physealBar(side, { valgus }), atlas, bone, fromLocal(f, p)));

  it("成長軟骨より下と下腿が、外反の角度だけ一緒に傾く", () => {
    const angle = (bone: string) => {
      const [a, b] = ([[0, 40, 0], [0, 0, 0]] as Local[]).map((p) => moved(p, 12, bone));
      return (Math.atan2(b[0] - a[0], a[1] - b[1]) * 180) / Math.PI;
    };
    expect(angle(femur)).toBeCloseTo(12, 3);
    expect(angle(`tibia_${side}`)).toBeCloseTo(12, 3);
    expect(moved([0, 100, 0], 12)[1]).toBeCloseTo(100, 6);
  });

  it.each([0, 12])("外反 %s° でも、削る範囲は橋の所だけ", (valgus) => {
    const spec = physealBar(side, { valgus, resected: true })[0];
    const bent = physealBar(side, { valgus });
    const removed = (p: Local) => fragmentAt(spec, fractureAxes(atlas, spec)!, fracturedPoint(bent, atlas, femur, fromLocal(f, p))) === 0;
    expect(removed([26, 53, 0])).toBe(true);
    for (const p of [[10, 53, 0], [26, 42, 0], [26, 62, 0], [-26, 53, 0]] as Local[]) expect(removed(p), `${p}`).toBe(false);
  });

  it("プレートのスクリューは内側の面から入り、先は骨の中で、成長軟骨を挟む", () => {
    const inside = (p: Local) => insideMesh(geometry(femur), fromLocal(f, p));
    for (const [entry, tip] of FEMORAL_GROWTH_SCREWS) {
      expect(inside(entry)).toBe(false);
      expect(inside([entry[0] + 5, entry[1], entry[2]])).toBe(true);
      expect(inside(tip)).toBe(true);
    }
    expect(FEMORAL_GROWTH_SCREWS[0][0][1]).toBeLessThan(51);
    expect(FEMORAL_GROWTH_SCREWS[1][0][1]).toBeGreaterThan(53);
  });
});
