import { describe, expect, it } from "vitest";
import { fromLocal, type Local } from "../src/anatomy";
import { fragmentAt, limbAxes, neckWindow, OSTEOID_OSTEOMA } from "../src/fracture";
import type { Side } from "../src/types";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";

describe.each(["L", "R"] as Side[])("大腿骨頸部の類骨骨腫 (%s)", (side) => {
  const bone = geometry(`femur_${side}`);
  const frame = limbAxes(atlas, `femur_${side}`)!;
  const { center, radius, entry } = OSTEOID_OSTEOMA;
  const at = (t: number) => center.map((x, i) => x + (entry[i] - x) * t) as Local;

  it("芯は骨の中に収まり、内下方の皮質に近い", () => {
    const p = fromLocal(frame, center);
    expect(insideMesh(bone, p)).toBe(true);
    expect(distanceToSurface(bone, p)).toBeGreaterThan(radius);
    expect(distanceToSurface(bone, p)).toBeLessThan(radius + 5);
  });

  it("針は外側の皮質から入り、骨の中だけを通って芯に届く", () => {
    expect(distanceToSurface(bone, fromLocal(frame, entry))).toBeLessThan(2);
    for (const t of [0.1, 0.3, 0.5, 0.7, 0.85]) expect(insideMesh(bone, fromLocal(frame, at(t))), `${t}`).toBe(true);
    // 骨頭 (関節の中) には入らない
    const head = atlas.landmark(`femoral_head_center_${side}`).position;
    for (const t of [0, 0.5, 1]) expect(Math.hypot(...fromLocal(frame, at(t)).map((x, i) => x - head[i]))).toBeGreaterThan(26);
  });

  it("前半分だけを外し、うしろ側と骨幹は残す", () => {
    const spec = neckWindow(side);
    const piece = (p: Local) => spec.fragments[fragmentAt(spec, frame, fromLocal(frame, p))].removed ?? false;
    expect(piece([center[0], center[1], center[2] + 3])).toBe(true);
    expect(piece([center[0], center[1], center[2] - 3])).toBe(false);
    expect(piece([0, -80, 5])).toBe(false);
  });
});
