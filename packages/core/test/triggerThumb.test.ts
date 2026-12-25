import { describe, expect, it } from "vitest";
import { fromLocal } from "../src/anatomy";
import { limbAxes } from "../src/fracture";
import { LOCKED, noduleHeight, PULLEYS, pulleyArc, radialNervePath, tendonPath } from "../src/triggerThumb";
import type { Vec3 } from "../src/types";
import { atlas, geometry, signedDepth } from "./helpers";

const f = limbAxes(atlas, "thumbAxis_R")!;
const bones = ["metacarpal1_R", "finger1_R"].map(geometry);
const depth = (p: Vec3) => Math.max(...bones.map((g) => signedDepth(g, p)));

describe("小児の強剛母指", () => {
  it("伸ばした腱と神経は骨に入らない", () => {
    for (const path of [tendonPath(0).slice(1, -1), radialNervePath(0)]) {
      for (let i = 1; i < path.length; i++) for (const t of [0, 0.5, 1]) {
        const p = path[i - 1].map((x, k) => x + (path[i][k] - x) * t) as Vec3;
        expect(depth(fromLocal(f, p)), `${p}`).toBeLessThan(-0.6);
      }
    }
  });
  it("曲がった位置ではこぶが A1 滑車の手前、伸ばすと滑車の中を通る", () => {
    const [near, far] = PULLEYS.A1.ulnar;
    expect(noduleHeight(LOCKED)).toBeGreaterThan(near + 3);
    expect(noduleHeight(0)).toBeLessThan(near);
    expect(noduleHeight(0)).toBeGreaterThan(far);
  });
  it("斜走滑車は近位の尺側から遠位の橈側へ走る", () => {
    const row = pulleyArc("oblique")[0];
    expect(row[0][0]).toBeGreaterThan(row.at(-1)![0]);
    expect(row[0][1]).toBeLessThan(row.at(-1)![1] - 5);
  });
  it("IP 関節を曲げると、末節骨の側の点だけが手のひらの側へ動く", () => {
    const [a, b] = [tendonPath(0), tendonPath(LOCKED)];
    expect(b[5]).toEqual(a[5]);
    expect(b.at(-1)![2]).toBeGreaterThan(a.at(-1)![2] + 3);
  });
});
