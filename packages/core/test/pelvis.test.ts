import { describe, expect, it } from "vitest";
import { fractureAxes, fragilityHFracture, fragilityPelvicFracture, fragmentAt, pelvicRingInjury, posteriorWallFracture, spinopelvicDissociation } from "../src/fracture";
import { MEASURE_BY_ID } from "../src/measures";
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

describe("posterior wall fracture of the acetabulum", () => {
  it("the head dislocates up and back, the limb turns inwards, and reduction restores both", () => {
    for (const s of SIDES) {
      const k = s === "L" ? 1 : -1;
      const g = posedLookup(atlas, {}, [], posteriorWallFracture(s, { displaced: 12, dislocated: 1 }));
      const head = sub(g(`femoral_head_apex_${s}`), at(`femoral_head_apex_${s}`));
      const knee = sub(g(`lateral_epicondyle_${s}`), at(`lateral_epicondyle_${s}`));
      expect(head[1]).toBeGreaterThan(15);
      expect(head[2]).toBeLessThan(-40);
      expect(k * knee[0]).toBeLessThan(-20); // 内転
      expect(knee[2]).toBeGreaterThan(50); // 屈曲
      const r = posedLookup(atlas, {}, [], posteriorWallFracture(s));
      for (const id of [`lateral_epicondyle_${s}`, `wall_lag1_${s}`]) expect(distance(r(id), at(id))).toBeCloseTo(0, 6);
    }
  });

  it("the lag screws run from the fragment into the intact bone, and every screw stays out of the joint", () => {
    for (const s of SIDES) {
      const [hip] = posteriorWallFracture(s);
      const f = fractureAxes(atlas, hip)!;
      const c = at(`femoral_head_center_${s}`);
      for (const i of [1, 2]) {
        expect(fragmentAt(hip, f, at(`wall_lag${i}_${s}`))).toBe(0);
        expect(fragmentAt(hip, f, at(`wall_lag${i}_tip_${s}`))).toBe(1);
      }
      for (const i of [1, 3, 7, 8]) expect(fragmentAt(hip, f, at(`wall_plate${i}_${s}`))).toBe(1);
      for (const id of ["wall_plate1", "wall_plate3", "wall_plate7", "wall_plate8", "wall_lag1", "wall_lag2"]) {
        const [a, b] = [at(`${id}_${s}`), at(`${id}_tip_${s}`)];
        expect(distance(a, b)).toBeGreaterThan(25);
        for (let t = 0; t <= 1; t += 0.05) expect(distance([0, 1, 2].map((j) => a[j] + (b[j] - a[j]) * t) as [number, number, number], c)).toBeGreaterThan(27);
      }
    }
  });
});

describe("spinopelvic dissociation", () => {
  it("the upper sacrum tips forward with the lumbar spine, and the rest of the pelvis stays", () => {
    const spec = spinopelvicDissociation({ kyphosis: 22, back: 5 });
    const g = posedLookup(atlas, {}, [], spec);
    for (const id of ["ASIS_L", "ASIS_R"]) expect(distance(g(id), at(id))).toBeCloseTo(0, 6);
    expect(MEASURE_BY_ID.PI.compute(g) - MEASURE_BY_ID.PI.compute(at)).toBeGreaterThan(12);
    // 腰椎と上位仙骨は 1 つの塊として動く
    for (const id of ["L5_inf_ant", "L1_sup_ant"]) expect(distance(g(id), g("S1_sup_ant"))).toBeCloseTo(distance(at(id), at("S1_sup_ant")), 6);
    expect(g("L1_sup_ant")[2] - at("L1_sup_ant")[2]).toBeGreaterThan(30);
  });

  it("the fracture is symmetric, and fixation restores the pelvic incidence", () => {
    const [sacrum] = spinopelvicDissociation();
    const f = fractureAxes(atlas, sacrum)!;
    // S1 の前仙骨孔の中心のおよその位置 (22, 66) の内側と外側
    for (const k of [1, -1]) expect([19, 25].map((x) => fragmentAt(sacrum, f, [k * x, 66, -40]))).toEqual([0, 1]);
    expect(fragmentAt(sacrum, f, [0, 20, -60])).toBe(1);
    const g = posedLookup(atlas, {}, [], SCENARIO_BY_ID["lumbopelvic-fixation"].after.fractures);
    expect(MEASURE_BY_ID.PI.compute(g)).toBeCloseTo(MEASURE_BY_ID.PI.compute(at), 6);
  });
});

describe("fragility fracture of the pelvis", () => {
  it("the hemipelvis moves a few millimetres, and the pubic body and the other side stay", () => {
    for (const s of SIDES) {
      const g = posedLookup(atlas, {}, [], fragilityPelvicFracture(s, { inward: 3, up: 3, out: 3 }));
      const other = s === "L" ? "R" : "L";
      expect(distance(g(`ASIS_${s}`), at(`ASIS_${s}`))).toBeGreaterThan(2);
      expect(distance(g(`ASIS_${s}`), at(`ASIS_${s}`))).toBeLessThan(12);
      for (const id of [`symphysis_sup_${s}`, `ASIS_${other}`, "S1_sup_ant"]) expect(distance(g(id), at(id))).toBeCloseTo(0, 6);
    }
  });

  it("the sacral line passes lateral to the S1 foramen", () => {
    for (const s of SIDES) {
      const [sacrum] = fragilityPelvicFracture(s);
      const k = s === "L" ? 1 : -1;
      // S1 の前仙骨孔の外側の縁 (およそ x = 28) は内側に残る
      expect([28, 48].map((x) => fragmentAt(sacrum, fractureAxes(atlas, sacrum)!, [k * x, 66, -40]))).toEqual([1, 0]);
    }
  });

  it("the H-type fracture has two alae, an upper and a lower fragment, and is symmetric", () => {
    const [sacrum] = fragilityHFracture();
    const f = fractureAxes(atlas, sacrum)!;
    for (const k of [1, -1]) expect([28, 48].map((x) => fragmentAt(sacrum, f, [k * x, 66, -40]))).toEqual([3, k > 0 ? 0 : 1]);
    // S1 のスクリューは横の骨折の上、S2 のスクリューは下を通り、どちらも両側の仙骨翼に届く
    for (const [n, part] of [["", 2], ["2", 3]] as const) {
      const p = at(`transsacral_screw${n}_L`);
      expect([48, 0, -48].map((x) => fragmentAt(sacrum, f, [x, p[1], p[2]])), n).toEqual([0, part, 1]);
    }
    const g = posedLookup(atlas, {}, [], fragilityHFracture({ kyphosis: 9, down: 5, back: 3, apart: 2 }));
    expect(MEASURE_BY_ID.PI.compute(g)).toBeGreaterThan(MEASURE_BY_ID.PI.compute(at) + 4);
    for (const id of ["ASIS_L", "ASIS_R"]) expect(distance(g(id), at(id))).toBeCloseTo(0, 6);
    expect(distance(g("L5_inf_ant"), g("S1_sup_ant"))).toBeCloseTo(distance(at("L5_inf_ant"), at("S1_sup_ant")), 6);
  });

  it.each([["", 7.3, 140], ["2", 6.5, 125]] as const)("the transsacral screw%s (%d mm) is level and has room for its radius", (n, d, width) => {
    const [l, r] = SIDES.map((s) => atlas.landmark(`transsacral_screw${n}_${s}`));
    expect(l.position[1]).toBeCloseTo(r.position[1], 1);
    expect(l.meta!.clearance).toBeGreaterThan(d / 2 + 2);
    expect(l.position[0] - r.position[0]).toBeGreaterThan(width);
  });
});
