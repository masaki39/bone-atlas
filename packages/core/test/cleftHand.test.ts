import { describe, expect, it } from "vitest";
import { BASE_CUT, cleftHand, INDEX_SHAFT, MIDDLE_SHAFT } from "../src/cleftHand";
import { fromLocal, type Local } from "../src/anatomy";
import { fracturedPoint, limbAxes } from "../src/fracture";
import { atlas } from "./helpers";

const f = limbAxes(atlas, "metacarpal2_L")!;
/** 中手骨の骨頭の中心 (骨のメッシュから読んだ、前腕の座標系の点) */
const HEAD: Record<number, Local> = { 2: [6, -136, 10.4], 4: [-31, -127, 12] };
const head = (stage: "cleft" | "moved" | "closed", ray: number) => fracturedPoint(cleftHand("L", stage), atlas, `metacarpal${ray}_L`, fromLocal(f, HEAD[ray]));
const gap = (stage: "cleft" | "moved" | "closed") => Math.hypot(...head(stage, 2).map((x, i) => x - head(stage, 4)[i]));

describe("裂手", () => {
  it("示指を移すとすき間が狭くなり、閉じるとさらに狭くなる", () => {
    expect(gap("moved")).toBeLessThan(gap("cleft") - 15);
    expect(gap("closed")).toBeLessThan(gap("moved"));
    expect(gap("closed")).toBeGreaterThan(12);
  });
  it("移した示指の骨頭は、もとの中指の骨頭の位置の近くに来る", () => {
    const middle = atlas.landmark("metacarpal3_head_L").position;
    expect(Math.hypot(...head("closed", 2).map((x, i) => x - middle[i]))).toBeLessThan(10);
  });
  it("切る高さは、示指と中指でそろっている", () => {
    expect(INDEX_SHAFT[1]).toBe(BASE_CUT);
    expect(MIDDLE_SHAFT[1]).toBe(BASE_CUT);
  });
});
