import { describe, expect, it } from "vitest";
import { clavicleShaftFracture, floatingShoulder, fracturedPoint, limbAxes } from "../src/fracture";
import { dot, length, sub } from "../src/vec";
import { atlas } from "./helpers";

const at = (id: string) => atlas.landmark(id).position;

describe("floating shoulder", () => {
  const clavicle = { shortening: 15, drop: 12, forward: 4, elevation: 6 };
  const m = { clavicle, medial: 9, down: 5, tilt: 22 };

  it("keeps the acromion with the lateral end of the clavicle", () => {
    for (const s of ["L", "R"] as const) {
      const move = (bone: string, id: string) => sub(fracturedPoint(floatingShoulder(s, m), atlas, `${bone}_${s}`, at(`${id}_${s}`)), at(`${id}_${s}`));
      expect(length(sub(move("clavicle", "clavicle_lateral_end"), move("scapula", "acromion_inferior")))).toBeLessThan(0.1);
      const plain = fracturedPoint(clavicleShaftFracture(s, clavicle), atlas, `clavicle_${s}`, at(`clavicle_lateral_end_${s}`));
      expect(length(sub(plain, fracturedPoint(floatingShoulder(s, m), atlas, `clavicle_${s}`, at(`clavicle_lateral_end_${s}`))))).toBeLessThan(1e-6);
    }
  });

  it("moves the glenoid medially and down with the humerus and tilts it downwards", () => {
    for (const s of ["L", "R"] as const) {
      const spec = floatingShoulder(s, { medial: 9, down: 5, tilt: 22 });
      const f = limbAxes(atlas, `glenoid_${s}`)!;
      const p = (bone: string, id: string) => fracturedPoint(spec, atlas, `${bone}_${s}`, at(`${id}_${s}`));
      const w = sub(p("scapula", "glenoid_center"), at(`glenoid_center_${s}`));
      expect(dot(w, f.left)).toBeCloseTo(-9, 1);
      expect(dot(w, f.up)).toBeCloseTo(-5, 1);
      expect(length(sub(w, sub(p("humerus", "humeral_head_center"), at(`humeral_head_center_${s}`))))).toBeLessThan(0.1);
      const line = sub(p("scapula", "glenoid_superior"), p("scapula", "glenoid_inferior"));
      const before = sub(at(`glenoid_superior_${s}`), at(`glenoid_inferior_${s}`));
      const angle = (v: typeof line) => (Math.atan2(dot(v, f.left), dot(v, f.up)) * 180) / Math.PI;
      expect(angle(line) - angle(before)).toBeCloseTo(22, 0); // 上の縁が外側へ出て、関節窩が下を向く
      // 烏口突起は関節窩の骨片に付き、肩甲骨の体部は動かない
      expect(length(sub(p("scapula", "cc_coracoid_top"), at(`cc_coracoid_top_${s}`)))).toBeGreaterThan(2);
      expect(length(sub(p("scapula", "scapular_plate2"), at(`scapular_plate2_${s}`)))).toBeLessThan(1e-6);
      expect(length(sub(p("scapula", "acromion_inferior"), at(`acromion_inferior_${s}`)))).toBeLessThan(1e-6);
    }
  });
});
