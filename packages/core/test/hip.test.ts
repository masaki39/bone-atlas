import { describe, expect, it } from "vitest";
import { acetabularDysplasia, bendPoint, fracturedPoint, fragmentAt, hipResection, limbAxes } from "../src/fracture";
import { blendHips, cupOpening, HIP_JOINT_SPACE, HIP_MIGRATION } from "../src/hip";
import { lateralCenterEdge } from "../src/measures";
import type { HipJointSpec, SoftTissueSpec } from "../src/scene";
import { SCENARIO_BY_ID, scenarioStages } from "../src/scenarios";
import { posedLookup } from "../src/three/rig";
import { distance } from "../src/vec";
import type { Vec3 } from "../src/types";
import { atlas, geometry, signedDepth } from "./helpers";

const deg = (r: number) => (r * 180) / Math.PI;
const soft = (...hips: HipJointSpec[]): SoftTissueSpec => ({ hips });

describe("cup opening", () => {
  it("is a unit vector that mirrors on the right and reads back as the radiographic angles", () => {
    const [l, r] = (["L", "R"] as const).map((side) => cupOpening(side, 40, 15));
    expect(l[0]).toBeGreaterThan(0);
    expect(r).toEqual([-l[0], l[1], l[2]]);
    for (const v of [l, r]) {
      expect(Math.hypot(...v)).toBeCloseTo(1, 10);
      expect(v[1]).toBeLessThan(0);
      expect(v[2]).toBeGreaterThan(0);
      expect(deg(Math.atan2(Math.abs(v[0]), -v[1]))).toBeCloseTo(40, 10);
      expect(deg(Math.asin(v[2]))).toBeCloseTo(15, 10);
    }
  });
});

describe("blending hip joints", () => {
  const worn = soft({ side: "L", wear: 1, femurSpurs: 1, rimSpurs: 1 });

  it("returns nothing when neither state has a hip", () => {
    expect(blendHips({}, {}, 0.5)).toEqual([]);
    expect(blendHips({}, undefined, 0.5)).toEqual([]);
  });

  it("stays constant between equal states, and keeps the first state without a second one", () => {
    const expected = [{ side: "L", cartilage: 1, wear: 1, femurSpurs: 1, rimSpurs: 1 }];
    for (const k of [0, 0.3, 0.5, 1]) {
      expect(blendHips(worn, worn, k)).toEqual(expected);
      expect(blendHips(worn, undefined, k)).toEqual(expected);
    }
  });

  it("fades a hip that exists in one state only, without changing its wear", () => {
    for (const k of [0, 0.5, 1]) {
      const [out] = blendHips(worn, {}, k);
      expect(out).toEqual({ side: "L", cartilage: 1 - k, wear: 1, femurSpurs: 1 - k, rimSpurs: 1 - k });
      const [into] = blendHips({}, worn, k);
      expect(into.cartilage).toBe(k);
      expect(into.wear).toBe(1);
    }
  });

  it("wears gradually", () => {
    expect(blendHips(soft({ side: "L" }), soft({ side: "L", wear: 1 }), 0.5)[0].wear).toBe(0.5);
  });
});

describe("hip scenarios", () => {
  it("osteoarthritis moves the left head up and outwards by less than the joint space", () => {
    const rest = posedLookup(atlas, {});
    const after = posedLookup(atlas, {}, [], SCENARIO_BY_ID["hip-osteoarthritis"].after.fractures);
    const [p, q] = [rest("femoral_head_center_L"), after("femoral_head_center_L")];
    expect(distance(p, q)).toBeCloseTo(Math.hypot(...HIP_MIGRATION), 6);
    expect(distance(p, q)).toBeLessThan(HIP_JOINT_SPACE);
    expect(q[0]).toBeGreaterThan(p[0]);
    expect(q[1]).toBeGreaterThan(p[1]);
    expect(distance(after("femoral_head_center_R"), rest("femoral_head_center_R"))).toBeCloseTo(0, 6);
  });

  it("arthroplasty leaves the distal femur where it was", () => {
    const rest = posedLookup(atlas, {});
    const after = posedLookup(atlas, {}, [], SCENARIO_BY_ID["total-hip-arthroplasty"].after.fractures);
    for (const id of ["femoral_nail_end_L", "lateral_epicondyle_L"]) expect(distance(after(id), rest(id)), id).toBeCloseTo(0, 6);
  });

  it("the neck cut removes the head and neck and keeps both trochanters", () => {
    const spec = hipResection("L");
    const f = limbAxes(atlas, "femur_L")!;
    const removed = (id: string) => !!spec.fragments[fragmentAt(spec, f, atlas.landmark(id).position)].removed;
    for (const id of ["femoral_head_center_L", "femoral_head_apex_L", "femoral_neck_center_L"]) expect(removed(id), id).toBe(true);
    for (const id of ["greater_trochanter_L", "lesser_trochanter_L"]) expect(removed(id), id).toBe(false);
  });

  it("implants go in cup first and stay in", () => {
    const stages = scenarioStages(SCENARIO_BY_ID["total-hip-arthroplasty"]).map((s) => (s.implants ?? []).map((i) => i.kind));
    const first = stages.findIndex((s) => s.length);
    expect(stages[first]).toEqual(["acetabularCup"]);
    stages.slice(1).forEach((s, i) => expect(s).toEqual(expect.arrayContaining(stages[i])));
  });
});

describe("acetabular dysplasia", () => {
  const lce = (side: "L" | "R", spec?: Parameters<typeof acetabularDysplasia>[1]) => lateralCenterEdge(posedLookup(atlas, {}, [], spec ? [acetabularDysplasia(side, spec)] : []), side);

  it("lowers the LCE angle, and the osteotomy raises it by the angle of rotation, alike on both sides", () => {
    for (const side of ["L", "R"] as const) {
      expect(lce(side)).toBeGreaterThan(25);
      expect(lce(side)).toBeLessThan(40);
      const low = lce(side, { dysplasia: 20 });
      expect(low).toBeLessThan(20);
      expect(lce(side, { dysplasia: 20, correction: 18 }) - low).toBeCloseTo(18, 0);
    }
    expect(Math.abs(lce("L") - lce("R"))).toBeLessThan(3);
  });

  it("the fragment holds the joint but not the crest, the pubic tubercle, the ischium or the back of the pelvis", () => {
    for (const side of ["L", "R"] as const) {
      const spec = acetabularDysplasia(side, { correction: 18 });
      const at = (id: string) => fragmentAt(spec, limbAxes(atlas, spec.bone)!, atlas.landmark(`${id}_${side}`).position);
      expect(at("acetabular_edge")).toBe(0);
      for (const id of ["ASIS", "PSIS", "iliac_crest_top", "pubic_tubercle", "ischial_tuberosity", "ischial_spine", "pao_screw1_entry", "pao_screw2_entry", "pao_screw3_entry"]) expect(at(id), id).toBe(1);
    }
  });

  it("the drawn screws run inside the dysplastic, corrected bone", () => {
    for (const side of ["L", "R"] as const) {
      const spec = acetabularDysplasia(side, { dysplasia: 20, correction: 18 });
      const g = geometry(`hip_${side}`);
      // 骨全体をそれぞれの骨片として動かし、どちらかの骨片の中にあるかを見る
      const [turned, still] = spec.fragments.map((f) => {
        const positions = new Float32Array(g.positions.length);
        for (let i = 0; i < positions.length; i += 3)
          positions.set(fracturedPoint([{ ...spec, fragments: [{ ...f, planes: [] }] }], atlas, spec.bone, [g.positions[i], g.positions[i + 1], g.positions[i + 2]]), i);
        return { ...g, positions };
      });
      for (const i of [1, 2, 3]) {
        const [a, b] = ["entry", "tip"].map((x) => bendPoint(spec, limbAxes(atlas, spec.bone)!, atlas.landmark(`pao_screw${i}_${x}_${side}`).position));
        for (let t = 0.05; t <= 1; t += 0.05) {
          const p = a.map((x, k) => x + (b[k] - x) * t) as Vec3;
          expect(Math.max(signedDepth(turned, p), signedDepth(still, p)), `${side}${i} ${t.toFixed(2)}`).toBeGreaterThan(1.5);
        }
      }
    }
  });

  it("screws stay in bone and out of the joint", () => {
    for (const side of ["L", "R"] as const) for (const i of [1, 2, 3]) {
      const tip = atlas.landmark(`pao_screw${i}_tip_${side}`).position;
      const center = atlas.landmark(`femoral_head_center_${side}`);
      expect(distance(tip, center.position)).toBeGreaterThan((center.meta?.radius ?? 23) + 5);
      expect(atlas.landmark(`pao_screw${i}_entry_${side}`).meta?.clearance).toBeGreaterThan(2);
    }
  });
});
