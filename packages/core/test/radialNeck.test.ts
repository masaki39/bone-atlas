import { describe, expect, it } from "vitest";
import { fromLocal, toLocal } from "../src/anatomy";
import { fractureAxes, fragmentAt, limbAxes, RADIAL_ELASTIC_NAIL, radialNeckFracture } from "../src/fracture";
import { posedLookup } from "../src/three/rig";
import type { Side } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

describe.each(["L", "R"] as Side[])("小児の橈骨頸部骨折 (%s)", (side) => {
  it("橈骨頭だけが外側へ傾き、下がる", () => {
    const spec = radialNeckFracture(side, 50);
    const f = fractureAxes(atlas, spec)!;
    const head = atlas.landmark(`radial_head_center_${side}`).position;
    expect(fragmentAt(spec, f, head)).toBe(0);
    expect(fragmentAt(spec, f, atlas.landmark(`radial_neck_axis_${side}`).position)).toBe(1);
    const p = toLocal(f, posedLookup(atlas, {}, [], [spec])(`radial_head_center_${side}`));
    expect(p[0]).toBeGreaterThan(5);
    expect(p[1]).toBeLessThan(-4);
  });

  it("髄内釘は、刺入点から先がずっと橈骨の中を通る", () => {
    const f = limbAxes(atlas, `radius_${side}`)!;
    const g = geometry(`radius_${side}`);
    const { points } = RADIAL_ELASTIC_NAIL;
    expect(insideMesh(g, fromLocal(f, points[0]))).toBe(false);
    for (const q of points.slice(2)) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) expect(insideMesh(g, fromLocal(f, [q[0] + d[0], q[1], q[2] + d[1]])), String(q)).toBe(true);
  });
});
