import { describe, expect, it } from "vitest";
import { HAWKINS_TINTS, hawkinsFracture } from "../src/fracture";

const TYPES = [0, 1, 2, 3, 4] as const;
const parts = (type: (typeof TYPES)[number]) => {
  const spec = hawkinsFracture("R", type);
  const [head, body] = spec.find((x) => x.bone === "talus_R")!.fragments;
  return { head, body, foot: spec.find((x) => x.bone === "navicular_R")!.fragments[0], heel: spec.find((x) => x.bone === "calcaneus_R")!.fragments[0] };
};
const length = (v: readonly number[] = [0, 0, 0]) => Math.hypot(...v);

describe("Hawkins classification", () => {
  it("each type dislocates one more joint", () => {
    // 距骨下 (距骨体と踵骨)、足関節 (距骨体と、動かない脛骨)、距舟 (骨頭と舟状骨)
    const joints = TYPES.map((type) => {
      const { head, body, foot, heel } = parts(type);
      const between = (a?: readonly number[], b?: readonly number[]) => length([0, 1, 2].map((i) => (a?.[i] ?? 0) - (b?.[i] ?? 0)));
      return [between(body.shift, heel.shift) > 2, length(body.shift) > 20, between(head.shift, foot.shift) > 10];
    });
    expect(joints).toEqual([
      [false, false, false],
      [false, false, false],
      [true, false, false],
      [true, true, false],
      [true, true, true],
    ]);
  });

  it("type I shows only a thin fracture line", () => {
    expect(length(parts(1).head.shift)).toBeLessThan(1);
    expect(parts(0).head.shift).toBeUndefined();
  });

  it("the head and body keep their colours", () => {
    for (const type of TYPES) expect([parts(type).head.tint, parts(type).body.tint]).toEqual([HAWKINS_TINTS.head, HAWKINS_TINTS.body]);
  });
});
