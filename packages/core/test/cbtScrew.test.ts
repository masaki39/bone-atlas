import { describe, expect, it } from "vitest";
import { toLocal, vertebraFrame } from "../src/anatomy";
import { classifyPointAll } from "../src/deform";
import { SCENARIOS } from "../src/scenarios";
import type { Vec3 } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

const cases = ["L4", "L5"].flatMap((bone) => (["L", "R"] as const).map((side) => [bone, side] as const));

describe("cortical bone trajectory screws", () => {
  it.each(cases)("%s %s: stays in bone, 8–9° lateral and 25–26° cranial", (bone, side) => {
    const [a, b] = ["entry", "tip"].map((e) => atlas.landmark(`${bone}_cbt_${e}_${side}`).position);
    const at = (t: number): Vec3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    for (let t = 0.05; t <= 1; t += 0.05) expect(insideMesh(geometry(bone), at(t)), `t ${t.toFixed(2)}`).toBe(true);
    const f = vertebraFrame(atlas, bone)!;
    const [p, q] = [toLocal(f, a), toLocal(f, b)];
    const deg = (y: number, x: number) => (Math.atan2(y, x) * 180) / Math.PI;
    const [dl, du, da] = [(q[0] - p[0]) * (side === "L" ? 1 : -1), q[1] - p[1], q[2] - p[2]];
    expect(Math.abs(deg(dl, da) - 8.5)).toBeLessThan(0.7);
    expect(Math.abs(deg(du, Math.hypot(dl, da)) - 25.5)).toBeLessThan(0.7);
    // 通常の椎弓根スクリューより内側から入る
    expect(Math.abs(p[0])).toBeLessThan(Math.abs(toLocal(f, atlas.landmark(`${bone}_screw_entry_${side}`).position)[0]) - 5);
  });

  it("the decompression in cbt-plif leaves the bone around the entry points", () => {
    const cuts = SCENARIOS.find((s) => s.id === "cbt-plif")!.after.cuts!;
    for (const [bone, side] of cases) {
      const p = atlas.landmark(`${bone}_cbt_entry_${side}`).position;
      expect(classifyPointAll(cuts, (b) => vertebraFrame(atlas, b), bone, p), `${bone} ${side}`).toBe("keep");
    }
  });
});
