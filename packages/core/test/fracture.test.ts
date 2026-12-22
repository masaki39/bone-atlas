import { describe, expect, it } from "vitest";
import { femoralNeckFracture, femoralShaftFracture, fractureTree, fracturedPoint, fragmentAt, intertrochantericFracture, lerpFractures, limbAxes, tipApexDistance } from "../src/fracture";
import { MEASURE_BY_ID } from "../src/measures";
import { SCENARIO_BY_ID } from "../src/scenarios";
import { posedLookup } from "../src/three/rig";
import type { Vec3 } from "../src/types";
import { distance, dot, normalize, sub } from "../src/vec";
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

describe("femoral neck fractures", () => {
  const sides = ["L", "R"] as const;
  const injured = SCENARIO_BY_ID["femoral-neck-fracture"].after;
  const lld = (fractures = [] as Parameters<typeof posedLookup>[3]) => MEASURE_BY_ID["LLD"].compute(posedLookup(atlas, {}, [], fractures));
  const pos = (id: string) => atlas.landmark(id).position;

  it("the head is in the first fragment, the trochanters and distal femur in the shaft", () => {
    for (const side of sides) {
      for (const resected of [false, true]) {
        const spec = femoralNeckFracture(side, { resected });
        const f = limbAxes(atlas, `femur_${side}`)!;
        const at = (id: string) => fragmentAt(spec, f, pos(`${id}_${side}`));
        const last = spec.fragments.length - 1;
        expect(["femoral_head_center", "femoral_head_apex"].map(at)).toEqual([0, 0]);
        expect(["greater_trochanter", "lesser_trochanter", "femoral_nail_end", "lateral_epicondyle"].map(at)).toEqual([last, last, last, last]);
        if (!resected) continue;
        expect(spec.fragments).toHaveLength(3);
        expect(spec.fragments.map((x) => !!x.removed)).toEqual([true, true, false]);
        for (const id of ["greater_trochanter", "lesser_trochanter"]) expect(spec.fragments[at(id)].removed, id).toBeFalsy();
      }
    }
  });

  it("the fracture shortens the leg and hemiarthroplasty restores its length", () => {
    expect(Math.abs(lld())).toBeLessThan(2);
    expect(lld(injured.fractures) - lld()).toBeGreaterThan(12);
    expect(lld(SCENARIO_BY_ID["hip-hemiarthroplasty"].after.fractures)).toBeCloseTo(lld(), 6);
  });

  it("the shaft does not jump when the neck is split off", () => {
    const { before, steps } = SCENARIO_BY_ID["hip-hemiarthroplasty"];
    const from = before.fractures!;
    const to = steps![0].fractures!;
    expect(from[0].fragments).toHaveLength(2);
    expect(to[0].fragments).toHaveLength(3);
    const p = pos("lateral_epicondyle_L");
    const want = fracturedPoint(from, atlas, "femur_L", p);
    for (const t of [0, 0.5]) {
      const got = fracturedPoint(lerpFractures(from, to, t), atlas, "femur_L", p);
      got.forEach((x, i) => expect(x).toBeCloseTo(want[i], 6));
    }
  });

  it("the three neck screws are parallel, form an inverted triangle and stay inside the head", () => {
    for (const side of sides) {
      const spec = femoralNeckFracture(side);
      const f = limbAxes(atlas, `femur_${side}`)!;
      const screws = [1, 2, 3].map((i) => ({ entry: pos(`femoral_neck_screw${i}_entry_${side}`), tip: pos(`femoral_neck_screw${i}_tip_${side}`) }));
      const dirs = screws.map((s) => normalize(sub(s.tip, s.entry)));
      for (const [i, j] of [[0, 1], [0, 2], [1, 2]]) expect((Math.acos(Math.min(1, dot(dirs[i], dirs[j]))) * 180) / Math.PI).toBeLessThan(1);
      const head = atlas.landmark(`femoral_head_center_${side}`);
      for (const s of screws) {
        expect(fragmentAt(spec, f, s.tip)).toBe(0);
        expect(fragmentAt(spec, f, s.entry)).toBe(spec.fragments.length - 1);
        expect(distance(s.tip, head.position)).toBeLessThan((head.meta!.radius as number) - 4);
      }
      // 1 本目が下
      expect(screws[0].entry[1]).toBeLessThan(screws[1].entry[1]);
      expect(screws[0].entry[1]).toBeLessThan(screws[2].entry[1]);
    }
  });
});

describe("femoral shaft fractures", () => {
  const sides = ["L", "R"] as const;
  const at = (side: "L" | "R", id: string) => fragmentAt(femoralShaftFracture(side), limbAxes(atlas, `femur_${side}`)!, atlas.landmark(`${id}_${side}`).position);

  it("the hip end, the wedge and the knee end are separate fragments", () => {
    for (const side of sides) {
      expect(["femoral_head_center", "lesser_trochanter", "femoral_canal1", "femoral_shaft_lock1_tip"].map((id) => at(side, id))).toEqual([1, 1, 1, 1]);
      expect(["femoral_canal3", "femoral_canal4", "femoral_shaft_lock2_tip", "femoral_shaft_lock3_tip", "lateral_epicondyle"].map((id) => at(side, id))).toEqual([2, 2, 2, 2, 2]);
      const f = limbAxes(atlas, `femur_${side}`)!;
      const medial = [0, 1, 2].map((i) => f.origin[i] - 12 * f.left[i] - 160 * f.up[i]) as Vec3;
      expect(fragmentAt(femoralShaftFracture(side), f, medial)).toBe(0);
    }
  });

  it("the proximal fragment turns about the head: its lower end moves forwards and outwards", () => {
    for (const side of sides) {
      const spec = [femoralShaftFracture(side, { flexion: 14, abduction: 8 })];
      const move = (id: string) => {
        const l = atlas.landmark(`${id}_${side}`);
        return sub(fracturedPoint(spec, atlas, l.bone, l.position), l.position);
      };
      const d = move("femoral_canal1");
      expect(d[2]).toBeGreaterThan(20);
      expect(d[0] * (side === "L" ? 1 : -1)).toBeGreaterThan(10);
      // 回転の中心は骨頭中心の近く (左右共通の数で書いた近似)
      expect(Math.hypot(...move("femoral_head_center"))).toBeLessThan(3);
    }
  });

  it("nailing restores the length", () => {
    const { before, after } = SCENARIO_BY_ID["femoral-shaft-nailing"];
    const lld = (s: typeof before) => MEASURE_BY_ID.LLD.compute(posedLookup(atlas, {}, [], s.fractures));
    expect(lld(before) - lld(after)).toBeCloseTo(25, 0);
    expect(lld(after)).toBeCloseTo(MEASURE_BY_ID.LLD.compute(posedLookup(atlas, {})), 6);
  });
});
