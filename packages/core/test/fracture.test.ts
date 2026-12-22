import { describe, expect, it } from "vitest";
import { fractureTree, fracturedPoint, fragmentAt, intertrochantericFracture, lerpFractures, limbAxes, tipApexDistance } from "../src/fracture";
import { MEASURE_BY_ID } from "../src/measures";
import { SCENARIO_BY_ID } from "../src/scenarios";
import { posedLookup } from "../src/three/rig";
import type { Vec3 } from "../src/types";
import { atlas } from "./helpers";

const nsa = (side: string, fractures = [] as Parameters<typeof posedLookup>[3]) => MEASURE_BY_ID[`NSA-${side}`].compute(posedLookup(atlas, {}, [], fractures));

describe("femoral fractures", () => {
  it("the uninjured neck–shaft angle is within the reported range on both sides", () => {
    for (const side of ["L", "R"]) {
      expect(nsa(side)).toBeGreaterThan(127.3 - 5.4);
      expect(nsa(side)).toBeLessThan(127.3 + 5.4);
    }
  });

  it("the same numbers mirror on the right, and varus lowers the angle by the same amount", () => {
    for (const side of ["L", "R"] as const) expect(nsa(side) - nsa(side, [intertrochantericFracture(side, { varus: 20, external: 30 })])).toBeCloseTo(20, 0);
    const [l, r] = (["L", "R"] as const).map((side) => fracturedPoint([intertrochantericFracture(side, { external: 30, shortening: 12 })], atlas, `femur_${side}`, atlas.landmark(`lateral_epicondyle_${side}`).position));
    expect(l[0] + r[0]).toBeCloseTo(0, -1);
    // 外旋すると外側上顆は後ろへ、短縮すると上へ動く
    const rest = atlas.landmark("lateral_epicondyle_L").position;
    expect(l[2]).toBeLessThan(rest[2] - 10);
    expect(l[1]).toBeGreaterThan(rest[1] + 8);
  });

  it("the head, the lesser trochanter and the shaft belong to different fragments", () => {
    const spec = intertrochantericFracture("L");
    const f = limbAxes(atlas, "femur_L")!;
    const at = (id: string) => fragmentAt(spec, f, atlas.landmark(id).position);
    expect(["femoral_head_center_L", "femoral_neck_center_L", "femoral_lag_tip_L"].map(at)).toEqual([0, 0, 0]);
    expect(at("lesser_trochanter_L")).toBe(1);
    expect(["greater_trochanter_L", "femoral_nail_top_L", "femoral_lag_entry_L", "lateral_epicondyle_L"].map(at)).toEqual([2, 2, 2, 2]);
    // 描画に使う木も同じ分け方をする
    const label = (p: Vec3) => {
      const d = p.map((x, i) => x - f.origin[i]);
      const q = [f.left, f.up, f.ant].map((e) => e[0] * d[0] + e[1] * d[1] + e[2] * d[2]);
      let t = fractureTree(spec);
      while (typeof t !== "string") t = t.plane.n.reduce((s, n, i) => s + n * q[i], 0) < t.plane.k ? t.below : t.above;
      return t;
    };
    for (const l of atlas.manifest.landmarks.filter((x) => x.bone === "femur_L")) expect(label(l.position), l.id).toBe(`frag${fragmentAt(spec, f, l.position)}`);
  });

  it("a fracture opens gradually from no displacement", () => {
    const to = [intertrochantericFracture("L", { varus: 20 })];
    expect(nsa("L", lerpFractures([], to, 0))).toBeCloseTo(nsa("L"), 6);
    expect(nsa("L", lerpFractures([], to, 0.5))).toBeCloseTo(nsa("L") - 10, 0);
    expect(nsa("L", lerpFractures([], to, 1))).toBeCloseTo(nsa("L", to), 6);
  });

  it("nailing restores the angle, with a tip–apex distance under 25 mm", () => {
    const { before, after } = SCENARIO_BY_ID["intertrochanteric-nailing"];
    expect(nsa("L", before.fractures)).toBeLessThan(115);
    expect(nsa("L", after.fractures)).toBeCloseTo(nsa("L"), 6);
    for (const side of ["L", "R"] as const) expect(tipApexDistance(posedLookup(atlas, {}), side)).toBeCloseTo(20, 0);
  });
});
