import { describe, expect, it } from "vitest";
import { coracoidFracture, fracturedPoint, fragmentAt, fractureAxes } from "../src/fracture";
import type { Side } from "../src/types";
import { distance, sub } from "../src/vec";
import { atlas } from "./helpers";

describe.each(["L", "R"] as Side[])("烏口突起の基部の骨折 (%s)", (side) => {
  const specs = coracoidFracture(side, { drop: 12, medial: 2 });
  const f = fractureAxes(atlas, specs[0])!;
  const p = (id: string) => atlas.landmark(`${id}_${side}`).position;

  it("烏口鎖骨靱帯の付着部は鎖骨の側に残り、関節窩と肩峰は下がる", () => {
    for (const id of ["cc_coracoid_top", "cc_coracoid_under"]) expect(distance(fracturedPoint(specs, atlas, `scapula_${side}`, p(id)), p(id))).toBeLessThan(0.001);
    for (const id of ["glenoid_center", "glenoid_superior", "acromion_inferior"]) expect(sub(fracturedPoint(specs, atlas, `scapula_${side}`, p(id)), p(id))[1]).toBeLessThan(-10);
  });

  it("スクリューは骨折線をまたいで、骨に収まる", () => {
    expect(fragmentAt(specs[0], f, p("coracoid_screw"))).toBe(0);
    expect(fragmentAt(specs[0], f, p("coracoid_screw_tip"))).toBe(1);
    expect(atlas.landmark(`coracoid_screw_${side}`).meta!.clearance).toBeGreaterThan(2);
    expect(atlas.landmark(`ac_wire_${side}`).meta!.clearance).toBeGreaterThan(1);
  });
});
