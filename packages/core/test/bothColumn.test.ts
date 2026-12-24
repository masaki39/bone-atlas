import { describe, expect, it } from "vitest";
import { anteriorColumnHemitransverse, bothColumnFracture, fractureAxes, fragmentAt } from "../src/fracture";
import { posedLookup } from "../src/three/rig";
import { distance, sub } from "../src/vec";
import type { Vec3 } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const at = (id: string) => atlas.landmark(id).position;

describe("both-column acetabular fracture", () => {
  it("leaves no joint surface on the intact ilium, and splits the socket between the two columns", () => {
    for (const s of SIDES) {
      const [hip] = bothColumnFracture(s);
      const f = fractureAxes(atlas, hip)!;
      const part = (p: Vec3) => fragmentAt(hip, f, p);
      expect([`PSIS_${s}`, `ASIS_${s}`, `ischial_spine_${s}`, `ischial_tuberosity_${s}`, `symphysis_sup_${s}`].map((id) => part(at(id)))).toEqual([1, 3, 2, 2, 0]);
      const c = at(`femoral_head_center_${s}`);
      const p = geometry(`hip_${s}`).positions;
      const joint = new Set<number>();
      for (let i = 0; i < p.length; i += 3) {
        const q: Vec3 = [p[i], p[i + 1], p[i + 2]];
        if (distance(q, c) < 27) joint.add(part(q));
      }
      expect([...joint].sort()).toEqual([2, 3]);
    }
  });

  it("the head and both columns move inwards, while the trunk side and the pubic body stay", () => {
    for (const s of SIDES) {
      const g = posedLookup(atlas, {}, [], bothColumnFracture(s, { central: 13 }));
      const inward = (id: string) => sub(g(id), at(id))[0] * (s === "L" ? -1 : 1);
      expect(inward(`femoral_head_center_${s}`)).toBeCloseTo(13, 1);
      expect(inward(`ischial_spine_${s}`)).toBeGreaterThan(6);
      for (const id of [`PSIS_${s}`, `symphysis_sup_${s}`]) expect(distance(g(id), at(id))).toBeCloseTo(0, 6);
    }
  });

  it("the long screws cross the fractures inside the bone and clear of the head", () => {
    for (const s of SIDES) {
      const [hip] = bothColumnFracture(s);
      const f = fractureAxes(atlas, hip)!;
      const c = at(`femoral_head_center_${s}`);
      const ends = [1, 2].map((i) => [at(`column_screw${i}_${s}`), at(`column_screw${i}_tip_${s}`)]);
      expect(ends.map((e) => e.map((p) => fragmentAt(hip, f, p)))).toEqual([[1, 2], [3, 1]]);
      ends.forEach(([a, b], i) => {
        expect(atlas.landmark(`column_screw${i + 1}_${s}`).meta!.clearance).toBeGreaterThan(3.25);
        for (let t = 0.1; t < 1; t += 0.1) {
          const p = a.map((x, k) => x + (b[k] - x) * t) as Vec3;
          expect(insideMesh(geometry(`hip_${s}`), p), `${s} ${i} ${t}`).toBe(true);
          expect(distance(p, c)).toBeGreaterThan(23 + 3.25 + 2);
        }
      });
      // プレートは、体幹側の腸骨と恥骨体をつなぐ
      expect([1, 2, 8, 9].map((i) => fragmentAt(hip, f, at(`brim_plate${i}_${s}`)))).toEqual([1, 1, 0, 0]);
    }
  });
});

describe("前柱 + 後方半横骨折", () => {
  it("屋根のうしろは体幹側に残り、前柱と後柱の下半分が分かれ、スクリューとプレートがつなぐ", () => {
    for (const s of SIDES) {
      const [hip] = anteriorColumnHemitransverse(s);
      const f = fractureAxes(atlas, hip)!;
      const part = (p: Vec3) => fragmentAt(hip, f, p);
      expect([`PSIS_${s}`, `ASIS_${s}`, `ischial_tuberosity_${s}`, `symphysis_sup_${s}`].map((id) => part(at(id)))).toEqual([3, 3, 2, 0]);
      const c = at(`femoral_head_center_${s}`);
      const p = geometry(`hip_${s}`).positions;
      const joint = new Set<number>();
      for (let i = 0; i < p.length; i += 3) {
        const q: Vec3 = [p[i], p[i + 1], p[i + 2]];
        if (distance(q, c) < 27) joint.add(part(q));
      }
      expect([...joint].sort()).toEqual([1, 2, 3]); // 両柱骨折と違い、関節面の一部が体幹側に残る
      expect([1, 2].map((i) => [part(at(`column_screw${i}_${s}`)), part(at(`column_screw${i}_tip_${s}`))])).toEqual([[3, 2], [1, 3]]);
      const plate = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => part(at(`brim_plate${i}_${s}`)));
      expect([plate[0], plate[1], plate[7], plate[8]]).toEqual([3, 3, 0, 0]);
      expect(plate).toContain(1);
    }
  });
});
