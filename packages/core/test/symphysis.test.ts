import { describe, expect, it } from "vitest";
import { SCENARIO_BY_ID } from "../src/scenarios";
import { edemaAt, symphysisPoint } from "../src/symphysis";
import { atlas, distanceToSurface, geometry, signedDepth } from "./helpers";

describe("恥骨結合", () => {
  it("線維軟骨は左右の恥骨の間にあり、中央は骨に入らず、両端は恥骨に届く", () => {
    for (const t of [-0.7, 0, 0.7]) {
      for (const bone of ["hip_L", "hip_R"]) expect(signedDepth(geometry(bone), symphysisPoint(0, t, 0)), `${bone} ${t}`).toBeLessThan(0);
      for (const [bone, x] of [["hip_L", 5.6], ["hip_R", -5.6]] as const) expect(signedDepth(geometry(bone), symphysisPoint(x, t, 0)), `${bone} ${t}`).toBeGreaterThan(-0.6);
    }
  });

  it("浮腫は恥骨結合の近くで強く、恥骨の枝の外側や坐骨には及ばない", () => {
    expect(edemaAt(symphysisPoint(5, 0, 0))).toBeGreaterThan(0.9);
    expect(edemaAt(symphysisPoint(14, 0, 0))).toBeGreaterThan(0.1);
    expect(edemaAt(symphysisPoint(30, 0, 0))).toBe(0);
    for (const id of ["ischial_tuberosity_L", "ASIS_R", "femoral_head_center_L"]) expect(edemaAt(atlas.landmark(id).position)).toBe(0);
    expect(distanceToSurface(geometry("hip_L"), symphysisPoint(5.6, 0, 0))).toBeLessThan(3);
  });

  it("固定術は疾患の状態から始まり、プレートは最後に付く", () => {
    const s = SCENARIO_BY_ID["pubic-symphysis-arthrodesis"];
    expect(s.before).toEqual(SCENARIO_BY_ID["osteitis-pubis"].after);
    expect(s.before.implants).toBeUndefined();
    expect(s.after.implants).toEqual([{ kind: "symphysealPlate" }]);
  });
});
