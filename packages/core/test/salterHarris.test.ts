import { describe, expect, it } from "vitest";
import type { Local } from "../src/anatomy";
import { DISTAL_FEMORAL_PHYSIS, GROWTH_PLATES, SALTER_TINT, salterHarrisFracture } from "../src/fracture";

/** 大腿骨の点の入る骨片が、離れた (色の付いた) 骨片か */
const loose = (type: 1 | 2 | 3 | 4, p: Local) => salterHarrisFracture("L", type)[0].fragments.find((x) => x.planes.every(({ n, k }) => n[0] * p[0] + n[1] * p[1] + n[2] * p[2] > k))!.tint === SALTER_TINT;

const SHAFT: Local = [-5, 100, 0];
const METAPHYSIS: Local = [27, 62, 0];
const LATERAL: Local = [27, 35, 0];
const MEDIAL: Local = [-27, 35, 0];

describe("Salter-Harris classification", () => {
  it("each type separates its own parts", () => {
    const parts = (type: 1 | 2 | 3 | 4) => [SHAFT, METAPHYSIS, LATERAL, MEDIAL].map((p) => loose(type, p));
    expect(parts(1)).toEqual([false, false, true, true]);
    expect(parts(2)).toEqual([false, true, true, true]);
    expect(parts(3)).toEqual([false, false, true, false]);
    expect(parts(4)).toEqual([false, true, true, false]);
    expect(salterHarrisFracture("L", 5)).toEqual([]);
  });

  it("the growth plate is divided along the same plane as the bone in types III and IV", () => {
    const planes = (type: 3 | 4) => salterHarrisFracture("L", type)[0].fragments[0].planes;
    expect(planes(3)).toContainEqual(GROWTH_PLATES.femurSplit.cells[0][0]);
    expect(planes(4)).toContainEqual(GROWTH_PLATES.femurThrough.cells[0][0]);
    expect(planes(3)[0].k).toBe(-DISTAL_FEMORAL_PHYSIS.level);
  });
});
