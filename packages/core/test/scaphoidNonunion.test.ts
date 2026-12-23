import { describe, expect, it } from "vitest";
import { fracturedPoint, fractureAxes, fragmentAt, scaphoidNonunion } from "../src/fracture";
import { add, distance, scale, sub } from "../src/vec";
import { atlas } from "./helpers";

describe("scaphoid nonunion", () => {
  for (const s of ["L", "R"] as const) {
    const lm = (id: string) => atlas.landmark(`${id}_${s}`).position;
    const [entry, tip] = [lm("scaphoid_screw_entry"), lm("scaphoid_screw_tip")];

    it(`${s}: スクリューは遠位の骨片・移植骨・近位の骨片をこの順に通る`, () => {
      const [spec] = scaphoidNonunion(s, { wedge: "graft" });
      const f = fractureAxes(atlas, spec)!;
      const path = Array.from({ length: 41 }, (_, i) => fragmentAt(spec, f, add(entry, scale(sub(tip, entry), i / 40))));
      expect([...new Set(path)]).toEqual([0, 2, 1]);
    });

    it(`${s}: つぶれると舟状骨が短くなり、遠位は掌側へ、月状骨は背側へ傾く。整復で元に戻る`, () => {
      const at = (m: Parameters<typeof scaphoidNonunion>[1], bone: string, p: typeof entry) => fracturedPoint(scaphoidNonunion(s, m), atlas, `${bone}_${s}`, p);
      const length = (m: Parameters<typeof scaphoidNonunion>[1]) => distance(at(m, "scaphoid", entry), at(m, "scaphoid", tip));
      expect(length({ collapse: 1 })).toBeLessThan(length({}) - 0.4);
      const [prox, dist] = [lm("lunate_axis_prox"), lm("lunate_axis_dist")];
      const tilt = (m: Parameters<typeof scaphoidNonunion>[1]) => {
        const d = sub(at(m, "lunate", dist), at(m, "lunate", prox));
        return Math.atan2(d[2], -d[1]);
      };
      expect(tilt({ collapse: 1 })).toBeLessThan(tilt({}) - 0.15);
      expect(distance(at({}, "scaphoid", entry), entry)).toBeLessThan(1e-6);
    });
  }
});
