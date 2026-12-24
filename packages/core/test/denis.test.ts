import { describe, expect, it } from "vitest";
import type { Local } from "../src/anatomy";
import { DENIS_TINTS, denisFracture } from "../src/fracture";

const at = (type: 0 | 1 | 2 | 3 | 4, p: Local) => denisFracture(type).find((x) => x.bone === "sacrum")!.fragments.find((x) => x.planes.every(({ n, k }) => n[0] * p[0] + n[1] * p[1] + n[2] * p[2] > k))!;
const [ALA, FORAMEN, CANAL] = DENIS_TINTS;

/** 寛骨の座標 (正中は l = -88) での、S1 の高さの点 */
const LEFT_ALA: Local = [-38, 75, -20];
const LEFT_S1: Local = [-62, 65, -20];
const CENTER: Local = [-88, 70, -30];
const mirror = ([l, u, a]: Local): Local => [-176 - l, u, a];

describe("Denis classification", () => {
  it("the zones are symmetric: ala, foramina, canal", () => {
    for (const side of [(p: Local) => p, mirror]) {
      expect(at(0, side(LEFT_ALA)).tint).toBe(ALA);
      expect(at(0, side(LEFT_S1)).tint).toBe(FORAMEN);
    }
    expect(at(0, CENTER).tint).toBe(CANAL);
    for (const x of denisFracture(0)[0].fragments) expect([x.shift, x.rotate]).toEqual([undefined, undefined]);
  });

  it("each fracture line runs through its own zone", () => {
    // 折れた線のすぐ外側とすぐ内側で、動く骨片が変わる
    const edge = (type: 1 | 2 | 3) => {
      let l = -30;
      while (at(type, [l, 65, -30]).tint) l -= 0.5;
      return at(0, [l, 65, -30]).tint;
    };
    expect(edge(1)).toBe(ALA);
    expect(edge(2)).toBe(FORAMEN);
    expect(edge(3)).toBe(CANAL);
  });

  it("the U-shaped fracture takes the lumbar spine with the upper sacrum and leaves the hips", () => {
    const spec = denisFracture(4);
    expect(spec.map((x) => x.bone)).toEqual(["sacrum", "L1", "L2", "L3", "L4", "L5"]);
    expect(at(4, CENTER).tint).toBe(CANAL);
    expect(at(4, LEFT_ALA).tint).toBeUndefined();
  });
});
