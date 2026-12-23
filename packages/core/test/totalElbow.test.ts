import { describe, expect, it } from "vitest";
import { fractureAxes, fragmentAt, totalElbowCuts } from "../src/fracture";
import { SCENARIOS } from "../src/scenarios";
import { add, distance, scale, sub } from "../src/vec";
import type { Vec3 } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

describe("total elbow arthroplasty", () => {
  const find = (id: string) => SCENARIOS.find((s) => s.id === id)!;
  const p = (id: string, s: string): Vec3 => atlas.landmark(`${id}_${s}`).position;

  it.each(["L", "R"] as const)("ステムの先は髄腔の中にあり、まわりに骨が残る (%s)", (s) => {
    for (const [bone, r] of [["humerus", 3.6], ["ulna", 2.6]] as const) {
      const g = geometry(`${bone}_${s}`);
      const tip = p(`elbow_canal_${bone}3`, s);
      for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) expect(insideMesh(g, add(tip, [x * (r + 1), 0, z * (r + 1)]))).toBe(true);
    }
  });

  it.each(["L", "R"] as const)("肘の軸のまわりを切り取り、内外の上顆の柱は残す (%s)", (s) => {
    const spec = totalElbowCuts(s)[0];
    const f = fractureAxes(atlas, spec)!;
    const [c, lat] = [p("elbow_axis", s), p("elbow_axis_lateral", s)];
    const d = scale(sub(lat, c), 1 / distance(lat, c));
    for (const x of [-11, 0, 11]) expect(fragmentAt(spec, f, add(c, scale(d, x)))).toBe(0);
    for (const e of ["medial", "lateral"]) expect(fragmentAt(spec, f, p(`humeral_epicondyle_${e}`, s))).toBe(1);
  });

  it("置換は関節リウマチの肘から始まる", () => {
    const op = find("total-elbow-arthroplasty");
    expect(op.before).toEqual(find("elbow-rheumatoid-arthritis").after);
    expect(op.steps!.map((x) => x.implants!.length)).toEqual([0, 1]);
  });
});
