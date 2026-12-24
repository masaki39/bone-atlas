import { describe, expect, it } from "vitest";
import { fromLocal, toLocal, type Local } from "../src/anatomy";
import { fragmentAt, fracturedPoint, LESSER_TUBEROSITY_CENTER, LESSER_TUBEROSITY_SCREWS, lesserTuberosityFracture, limbAxes } from "../src/fracture";
import type { Side } from "../src/types";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";

describe.each(["L", "R"] as Side[])("上腕骨小結節骨折 (%s)", (side) => {
  const bone = geometry(`humerus_${side}`);
  const frame = limbAxes(atlas, `humerus_${side}`)!;
  const spec = lesserTuberosityFracture(side);
  const piece = (p: Local) => fragmentAt(spec, frame, fromLocal(frame, p));

  it("骨片は小結節だけで、大結節・骨頭の頂点・骨幹を含まない", () => {
    expect(insideMesh(bone, fromLocal(frame, LESSER_TUBEROSITY_CENTER))).toBe(true);
    expect(piece(LESSER_TUBEROSITY_CENTER)).toBe(0);
    for (const id of ["greater_tuberosity", "humeral_head_apex", "humeral_head_center"]) expect(fragmentAt(spec, frame, atlas.landmark(`${id}_${side}`).position), id).toBe(1);
    expect(piece([10, -25, 11])).toBe(1);
  });

  it("肩甲下筋に引かれて内側へずれ、整復すると戻る", () => {
    const p = fromLocal(frame, LESSER_TUBEROSITY_CENTER);
    const moved = (amount: number) => toLocal(frame, fracturedPoint([lesserTuberosityFracture(side, amount)], atlas, `humerus_${side}`, p));
    expect(moved(1)[0]).toBeCloseTo(LESSER_TUBEROSITY_CENTER[0] - 12, 5);
    moved(0).forEach((x, i) => expect(x).toBeCloseTo(LESSER_TUBEROSITY_CENTER[i], 5));
  });

  it("スクリューは骨片の面から入り、骨折線を越えて、先まで骨の中にある", () => {
    for (const [entry, tip] of LESSER_TUBEROSITY_SCREWS) {
      const at = (t: number) => entry.map((x, i) => x + (tip[i] - x) * t) as Local;
      expect(distanceToSurface(bone, fromLocal(frame, entry))).toBeLessThan(2.5);
      expect(piece(at(0.1))).toBe(0);
      expect(piece(at(0.4))).toBe(1);
      for (const t of [0.15, 0.4, 0.7, 1]) {
        expect(insideMesh(bone, fromLocal(frame, at(t))), `${t}`).toBe(true);
        expect(distanceToSurface(bone, fromLocal(frame, at(t))), `${t}`).toBeGreaterThan(1.6);
      }
    }
  });
});
