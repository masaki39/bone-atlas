import { describe, expect, it } from "vitest";
import { fractureAxes, fracturedPoint, fragmentAt, patellofemoralJoint } from "../src/fracture";
import { distance } from "../src/vec";
import { atlas } from "./helpers";

describe("patellofemoral joint", () => {
  for (const s of ["L", "R"] as const) {
    const at = (id: string) => atlas.landmark(`${id}_${s}`).position;
    const material = (stage: "cut" | "implant", bone: string, id: string) => {
      const spec = patellofemoralJoint(s, { stage }).find((x) => x.bone === `${bone}_${s}`)!;
      return spec.fragments[fragmentAt(spec, fractureAxes(atlas, spec)!, at(id))];
    };

    it(`${s}: 傷んだ関節面は、膝蓋骨のうしろと滑車の外側で向かい合う`, () => {
      const [p, q] = [at("patellofemoral_wear_patella"), at("patellofemoral_wear_trochlea")];
      expect(distance(p, q)).toBeLessThan(9);
      expect(p[2]).toBeLessThan(at("patella_center")[2]);
      expect(Math.abs(p[0])).toBeGreaterThan(Math.abs(at("patella_center")[0]));
    });

    it(`${s}: 関節症では、膝蓋骨が外側・うしろへ動く`, () => {
      const c = at("patella_center");
      const moved = fracturedPoint(patellofemoralJoint(s, { lateral: 5, narrowing: 1.5 }), atlas, `patella_${s}`, c);
      expect(Math.abs(moved[0]) - Math.abs(c[0])).toBeGreaterThan(4);
      expect(c[2] - moved[2]).toBeGreaterThan(0.5);
    });

    it(`${s}: 部品は傷んだ面を覆い、脛骨と向き合う顆は残す`, () => {
      expect(material("implant", "femur", "patellofemoral_wear_trochlea").material).toBe("metal");
      expect(material("implant", "patella", "patellofemoral_wear_patella").material).toBe("polyethylene");
      expect(material("cut", "femur", "patellofemoral_wear_trochlea").removed).toBe(true);
      for (const id of ["knee_center", "lateral_epicondyle", "medial_epicondyle"]) expect(material("implant", "femur", id).material).toBeUndefined();
    });
  }
});
