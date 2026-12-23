import { describe, expect, it } from "vitest";
import { fractureAxes, fracturedPoint, fragmentAt, kneeOsteochondritis } from "../src/fracture";
import { distance } from "../src/vec";
import { atlas } from "./helpers";

describe("osteochondritis dissecans of the knee", () => {
  for (const s of ["L", "R"] as const) {
    const at = (id: string) => atlas.landmark(`${id}_${s}`).position;
    const part = (id: string) => {
      const spec = kneeOsteochondritis(s, "fixed");
      return fragmentAt(spec, fractureAxes(atlas, spec)!, at(id));
    };

    it(`${s}: 病巣は内側顆にあり、顆の端と外側顆は動かない`, () => {
      expect(Math.abs(at("knee_ocd")[0])).toBeLessThan(Math.abs(at("knee_center")[0]));
      expect(part("knee_ocd")).toBe(0);
      for (const id of ["medial_epicondyle", "lateral_epicondyle", "knee_center"]) expect(part(id)).toBe(2);
    });

    it(`${s}: スクリューはかけらから入り、底の骨まで届く`, () => {
      for (const k of [1, 2]) {
        expect(part(`knee_ocd_screw${k}_entry`)).toBe(0);
        expect(part(`knee_ocd_screw${k}_tip`)).toBe(2);
      }
      expect(distance(at("knee_ocd_screw1_entry"), at("knee_ocd_screw2_entry"))).toBeGreaterThan(6);
    });

    it(`${s}: 起こすとかけらは病巣から離れ、固定するともとの位置に戻る`, () => {
      const p = at("knee_ocd");
      const moved = (stage: "lifted" | "fixed") => distance(p, fracturedPoint([kneeOsteochondritis(s, stage)], atlas, `femur_${s}`, p));
      expect(moved("lifted")).toBeGreaterThan(8);
      expect(moved("fixed")).toBeLessThan(0.01);
    });
  }
});
