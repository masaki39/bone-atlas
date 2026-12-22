import { describe, expect, it } from "vitest";
import { fractureAxes, fragmentAt, pelvicRingInjury } from "../src/fracture";
import { SCENARIO_BY_ID } from "../src/scenarios";
import { posedLookup } from "../src/three/rig";
import { distance, sub } from "../src/vec";
import { atlas } from "./helpers";

const SIDES = ["L", "R"] as const;
const at = (id: string) => atlas.landmark(id).position;

describe("pelvic ring injury", () => {
  it("the hemipelvis moves up and opens in front, with the sacrum lateral to the foramina", () => {
    for (const s of SIDES) {
      const spec = pelvicRingInjury(s, { up: 15, back: 6, open: 9 });
      const g = posedLookup(atlas, {}, [], spec);
      const k = s === "L" ? 1 : -1;
      const move = sub(g(`symphysis_sup_${s}`), at(`symphysis_sup_${s}`));
      expect(move[1]).toBeCloseTo(15, 6);
      expect(k * move[0]).toBeGreaterThan(8);
      expect(k * move[0]).toBeLessThan(18);
      const o = s === "L" ? "R" : "L";
      for (const id of [`symphysis_sup_${o}`, "S1_sup_ant", `S1_screw_entry_${o}`]) expect(distance(g(id), at(id))).toBeCloseTo(0, 6);
    }
  });

  it("the fracture runs through the S1 and S2 foramina", () => {
    for (const s of SIDES) {
      const [sacrum] = pelvicRingInjury(s);
      const f = fractureAxes(atlas, sacrum)!;
      const k = s === "L" ? 1 : -1;
      const part = (x: number, y: number) => fragmentAt(sacrum, f, [k * x, y, -40]);
      // 前仙骨孔の中心のおよその位置 (S1: 22, 66 / S2: 17, 47) の内側と外側
      for (const [x, y] of [[22, 66], [17, 47]]) expect([part(x - 3, y), part(x + 3, y)]).toEqual([1, 0]);
      expect(part(8, 0)).toBe(1);
    }
  });

  it("the iliosacral screw stays inside the bone, crosses the fracture and ends in the S1 body", () => {
    for (const s of SIDES) {
      const [entry, tip] = [atlas.landmark(`iliosacral_screw_entry_${s}`), atlas.landmark(`iliosacral_screw_tip_${s}`)];
      expect(entry.meta!.clearance).toBeGreaterThan(7.3 / 2 + 1);
      expect(Math.abs(tip.position[0])).toBeLessThan(6);
      expect(distance(entry.position, tip.position)).toBeGreaterThan(65);
      const [sacrum] = pelvicRingInjury(s);
      expect(fragmentAt(sacrum, fractureAxes(atlas, sacrum)!, tip.position)).toBe(1);
    }
  });

  it("the symphyseal plate has three screws on each side, and the reduction is complete", () => {
    for (const i of [1, 2, 3]) expect(atlas.landmark(`symphysis_plate${i}_tip`).bone).toBe("hip_L");
    for (const i of [5, 6, 7]) expect(atlas.landmark(`symphysis_plate${i}_tip`).bone).toBe("hip_R");
    for (const i of [1, 2, 3, 5, 6, 7]) expect(distance(at(`symphysis_plate${i}`), at(`symphysis_plate${i}_tip`))).toBeGreaterThan(15);
    const g = posedLookup(atlas, {}, [], SCENARIO_BY_ID["iliosacral-screw-fixation"].after.fractures);
    expect(distance(g("symphysis_sup_L"), at("symphysis_sup_L"))).toBeCloseTo(0, 6);
  });
});
