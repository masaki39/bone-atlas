import { describe, expect, it } from "vitest";
import { acromioclavicularDislocation, fractureAxes, fragmentAt, latarjetScapula, moveFragment, shoulderDislocation } from "../src/fracture";
import { toLocal } from "../src/anatomy";
import { SCENARIOS } from "../src/scenarios";
import { posedLookup } from "../src/three/rig";
import { coracoclavicularDistance } from "../src/measures";
import { distance, dot, normalize } from "../src/vec";
import type { Vec3 } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const at = (id: string) => atlas.landmark(id).position;
const points = (bone: string): Vec3[] => {
  const p = geometry(bone).positions;
  return Array.from({ length: p.length / 3 }, (_, i) => [p[3 * i], p[3 * i + 1], p[3 * i + 2]]);
};

describe("anterior shoulder dislocation", () => {
  it("puts the head in front of, medial to and below its socket", () => {
    for (const s of SIDES) {
      const g = posedLookup(atlas, {}, [], [shoulderDislocation(s, { out: 1 })]);
      const f = fractureAxes(atlas, latarjetScapula(s))!;
      const [out, up, ant] = toLocal(f, g(`humeral_head_center_${s}`));
      expect(ant).toBeGreaterThan(20);
      expect(up).toBeLessThan(-8);
      expect(out).toBeLessThan(15);
    }
  });

  it("dents the head where the front rim of the glenoid meets it, on the back outer side", () => {
    for (const s of SIDES) {
      const spec = shoulderDislocation(s, { out: 1, hillSachs: true });
      const f = fractureAxes(atlas, spec)!;
      const c = at(`humeral_head_center_${s}`);
      const dent = points(`humerus_${s}`).filter((p) => fragmentAt(spec, f, p) === 0);
      expect(dent.length).toBeGreaterThan(10);
      for (const p of dent) expect(toLocal(f, p)[2]).toBeLessThan(0);
      // 深さはへこみの中央 (骨頭の中心からへこみへ向かう線の上) で測る
      const dir = normalize([0.4, 0.27, -0.87]);
      const along = (p: Vec3) => dot(normalize(toLocal(f, p)), dir);
      const middle = dent.reduce((m, p) => (along(p) > along(m) ? p : m));
      expect(along(middle)).toBeGreaterThan(0.98);
      const depth = distance(middle, c) - 15.3;
      expect(depth).toBeGreaterThan(6.5);
      expect(depth).toBeLessThan(9.5);
    }
  });
});

describe("Latarjet procedure", () => {
  it("removes only the front rim, and moves only the tip of the coracoid", () => {
    for (const s of SIDES) {
      const spec = latarjetScapula(s, { transfer: true });
      const f = fractureAxes(atlas, spec)!;
      for (const id of ["glenoid_center", "glenoid_superior", "acromion_inferior"]) expect(spec.fragments[fragmentAt(spec, f, at(`${id}_${s}`))].shift, id).toBeUndefined();
    }
  });

  it("lays the graft flat on the defect, flush with the glenoid", () => {
    for (const s of SIDES) {
      const spec = latarjetScapula(s, { transfer: true });
      const f = fractureAxes(atlas, spec)!;
      const graft = points(`scapula_${s}`).filter((p) => fragmentAt(spec, f, p) === 2).map((p) => toLocal(f, moveFragment(spec.fragments[2], f, p)));
      expect(graft.length).toBeGreaterThan(50);
      expect(Math.min(...graft.map((q) => q[2]))).toBeGreaterThanOrEqual(6 - 1e-6);
      expect(Math.min(...graft.map((q) => q[2]))).toBeLessThan(7);
      expect(Math.max(...graft.map((q) => q[0]))).toBeLessThan(1);
      expect(Math.max(...graft.map((q) => q[0]))).toBeGreaterThan(-1.5);
    }
  });

  it("the screws run through the scapular neck behind the graft and just out of the back", () => {
    for (const s of SIDES) {
      const f = fractureAxes(atlas, latarjetScapula(s))!;
      for (const i of [1, 2]) {
        const [a, b] = [at(`latarjet_screw${i}_${s}`), at(`latarjet_screw${i}_tip_${s}`)];
        const on = (t: number) => a.map((x, k) => x + (b[k] - x) * t) as Vec3;
        const bed = (toLocal(f, a)[2] - 5) / (toLocal(f, a)[2] - toLocal(f, b)[2]);
        for (let t = bed; t < 0.93; t += 0.05) expect(insideMesh(geometry(`scapula_${s}`), on(t)), `${s} ${i} ${t}`).toBe(true);
        expect(toLocal(f, b)[0]).toBeLessThan(-6);
      }
    }
  });
});

describe("acromioclavicular dislocation", () => {
  it("widens the coracoclavicular space by 100–300% (Rockwood type V) and closes it again", () => {
    const [scenario] = SCENARIOS.filter((x) => x.id === "ac-joint-dislocation");
    const normal = coracoclavicularDistance(at, "L");
    const wide = coracoclavicularDistance(posedLookup(atlas, {}, [], scenario.after.fractures), "L");
    expect(wide / normal - 1).toBeGreaterThan(1);
    expect(wide / normal - 1).toBeLessThan(3);
    for (const s of SIDES) expect(coracoclavicularDistance(posedLookup(atlas, {}, [], acromioclavicularDislocation(s)), s)).toBeCloseTo(coracoclavicularDistance(at, s), 6);
  });

  it("the tunnel is vertical, 25 mm from the end of the clavicle, and inside both bones", () => {
    for (const s of SIDES) {
      const [a, b, c, d] = ["clavicle_top", "clavicle_under", "coracoid_top", "coracoid_under"].map((x) => at(`cc_${x}_${s}`));
      const end = Math.max(...points(`clavicle_${s}`).map((p) => Math.abs(p[0])));
      expect(end - Math.abs(a[0])).toBeCloseTo(25, 0);
      for (const [bone, p, q] of [["clavicle", a, b], ["scapula", c, d]] as const) {
        expect(p[1] - q[1]).toBeGreaterThan(6);
        for (const t of [0.1, 0.5, 0.9]) expect(insideMesh(geometry(`${bone}_${s}`), [p[0], p[1] + (q[1] - p[1]) * t, p[2]]), `${bone} ${s} ${t}`).toBe(true);
      }
    }
  });
});
