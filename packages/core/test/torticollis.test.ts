import { describe, expect, it } from "vitest";
import { posedLookup } from "../src/three/rig";
import { retracted, scmFollow, SCM_RANGE, torticollisPose } from "../src/torticollis";
import type { Vec3 } from "../src/types";
import { distance } from "../src/vec";
import { atlas } from "./helpers";

const [rest, tilted] = [0, 1].map((x) => posedLookup(atlas, torticollisPose("L", x)));

describe("筋性斜頸", () => {
  it("頭は左へ傾き、顔は右を向く", () => {
    const up = tilted("skull_vertex")!.map((x, i) => x - tilted("basion")![i]);
    expect(Math.atan2(up[0], up[1]) * (180 / Math.PI)).toBeCloseTo(14, 0);
    const across = tilted("mastoid_L")!.map((x, i) => x - tilted("mastoid_R")![i]);
    // 左の乳様突起が前へ出る = 顔が右を向く
    expect(Math.atan2(across[2], across[0]) * (180 / Math.PI)).toBeCloseTo(25, 0);
  });

  it("左の胸鎖乳突筋の両端は近づき、右は離れる", () => {
    const length = (get: typeof rest, s: "L" | "R") => distance(get(`mastoid_${s}`)!, get(`clavicle_medial_end_${s}`)!);
    expect(length(tilted, "L")).toBeLessThan(length(rest, "L") - 5);
    expect(length(tilted, "R")).toBeGreaterThan(length(rest, "R"));
  });

  it("筋の両端は、頭と胸にそれぞれ付いて動く", () => {
    expect(scmFollow(SCM_RANGE.top)).toBe(1);
    expect(scmFollow(SCM_RANGE.bottom)).toBe(0);
  });

  it("切り離した端は上へ 2〜4 cm 縮み、上の半分は動かない", () => {
    const end: Vec3 = [8, 500, 70];
    const moved = distance(end, retracted(end, "L"));
    expect(moved).toBeGreaterThan(20);
    expect(moved).toBeLessThan(40);
    expect(retracted([45, 640, 10], "L")).toEqual([45, 640, 10]);
  });
});
