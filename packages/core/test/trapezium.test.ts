import { describe, expect, it } from "vitest";
import { fromLocal, toLocal } from "../src/anatomy";
import type { Local } from "../src/anatomy";
import { fractureAxes, fracturedPoint, fragmentAt, TRAPEZIUM_SCREWS, trapeziumFracture } from "../src/fracture";
import type { Side } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

describe.each(["L", "R"] as Side[])("大菱形骨骨折 (%s)", (side) => {
  const bone = `trapezium_${side}`;
  const specs = trapeziumFracture(side);
  const f = fractureAxes(atlas, specs[0])!;
  const moved = (b: string, p: Local) => {
    const q = toLocal(f, fracturedPoint(specs, atlas, b, fromLocal(f, p)));
    return Math.hypot(...q.map((v, i) => v - p[i]));
  };
  it("橈側の骨片は第1中手骨と同じだけ動き、尺側の骨片は動かない", () => {
    for (const [entry, tip] of Object.values(TRAPEZIUM_SCREWS)) {
      expect(fragmentAt(specs[0], f, fromLocal(f, entry))).toBe(0);
      expect(fragmentAt(specs[0], f, fromLocal(f, tip))).toBe(1);
      expect(moved(bone, entry)).toBeCloseTo(moved(`metacarpal1_${side}`, [15, -80, 18]), 6);
      expect(moved(bone, entry)).toBeGreaterThan(3);
      expect(moved(bone, tip)).toBeCloseTo(0, 6);
    }
  });
  it("スクリューは骨の中に収まる", () => {
    for (const [entry, tip] of Object.values(TRAPEZIUM_SCREWS))
      for (const t of [0.05, 0.3, 0.5, 0.7, 0.95]) expect(insideMesh(geometry(bone), fromLocal(f, entry.map((v, i) => v + (tip[i] - v) * t) as Local)), String(t)).toBe(true);
  });
});
