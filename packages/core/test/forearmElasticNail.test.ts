import { describe, expect, it } from "vitest";
import { fromLocal } from "../src/anatomy";
import { limbAxes, ULNAR_ELASTIC_NAIL } from "../src/fracture";
import type { Side } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

describe.each(["L", "R"] as Side[])("尺骨の弾性髄内釘 (%s)", (side) => {
  it("肘頭の外側から入り、先端までずっと尺骨の中を通る", () => {
    const f = limbAxes(atlas, `radius_${side}`)!;
    const g = geometry(`ulna_${side}`);
    const { points } = ULNAR_ELASTIC_NAIL;
    expect(insideMesh(g, fromLocal(f, points[0]))).toBe(false);
    for (const q of points.slice(2)) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) expect(insideMesh(g, fromLocal(f, [q[0] + d[0], q[1], q[2] + d[1]])), String(q)).toBe(true);
  });
});
