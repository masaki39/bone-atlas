import { describe, expect, it } from "vitest";
import { COMPARTMENTS, legSection, type P2 } from "../src/compartments";
import { atlas, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const LEVELS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const section = (s: "L" | "R", i: number, opts = {}) => {
  const k = s === "L" ? 1 : -1;
  const at = (key: string): P2 => {
    const p = atlas.landmark(`leg_${key}${i}_${s}`).position;
    return [p[0] * k, p[2]];
  };
  return legSection({ crest: at("crest"), medial: at("medial"), lateral: at("lateral"), fibulaFront: at("fibula_front"), fibulaInner: at("fibula_inner"), fibulaBack: at("fibula_back") }, (i - 1) / 8, opts);
};
const area = (p: P2[]) => p.reduce((a, q, i) => a + q[0] * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * q[1], 0) / 2;
const inside = (p: P2[], [x, z]: P2) => p.reduce((c, a, i) => {
  const b = p[(i + 1) % p.length];
  return a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0] ? !c : c;
}, false);

describe("compartments of the leg", () => {
  it("the shin bone stays under the skin", () => {
    for (const s of SIDES) {
      const p = geometry(`tibia_${s}`).positions;
      for (const i of LEVELS) {
        const y = atlas.landmark(`leg_crest${i}_${s}`).position[1];
        const skin = section(s, i).skin.flat();
        const outer = (d: P2) => Math.max(...skin.map((q) => q[0] * d[0] + q[1] * d[1]));
        for (let j = 0; j < p.length; j += 3) {
          if (Math.abs(p[j + 1] - y) > 1.5) continue;
          const q: P2 = [p[j] * (s === "L" ? 1 : -1), p[j + 2]];
          for (const d of [[-0.8, 0.6], [-1, 0], [-0.5, 0.87], [0, 1]] as P2[]) expect(q[0] * d[0] + q[1] * d[1], `${i}${s}`).toBeLessThan(outer(d) - 1);
        }
      }
    }
  });

  it("every compartment is a counter-clockwise outline, and the calf is thickest near the top", () => {
    for (const s of SIDES) {
      for (const i of LEVELS) for (const c of COMPARTMENTS) expect(area(section(s, i).muscles[c]), `${c}${i}${s}`).toBeGreaterThan(15);
      const calf = LEVELS.map((i) => area(section(s, i).muscles.superficialPosterior));
      expect(calf[2]).toBeGreaterThan(calf[8] * 2);
    }
  });

  it("each nerve and artery runs in its own compartment and outside the bones", () => {
    for (const s of SIDES) for (const i of LEVELS) {
      const { muscles, nerves, arteries } = section(s, i);
      const where: [string, P2, (typeof COMPARTMENTS)[number]][] = [
        ["deep peroneal", nerves.deepPeroneal, "anterior"],
        ["superficial peroneal", nerves.superficialPeroneal, "lateral"],
        ["tibial", nerves.tibial, "deepPosterior"],
        ["anterior tibial", arteries.anteriorTibial, "anterior"],
        ["posterior tibial", arteries.posteriorTibial, "deepPosterior"],
        ["peroneal", arteries.peroneal, "deepPosterior"],
      ];
      const y = atlas.landmark(`leg_crest${i}_${s}`).position[1];
      for (const [name, p, c] of where) {
        for (const other of COMPARTMENTS) expect(inside(muscles[other], p), `${name} ${i}${s} in ${other}`).toBe(other === c);
        for (const bone of ["tibia", "fibula"]) expect(insideMesh(geometry(`${bone}_${s}`), [p[0] * (s === "L" ? 1 : -1), y, p[1]]), `${name} ${i}${s} in ${bone}`).toBe(false);
      }
    }
  });

  it("swelling enlarges every compartment, and the release opens the skin in two places", () => {
    for (const c of COMPARTMENTS) expect(area(section("L", 4, { swell: 4 }).muscles[c])).toBeGreaterThan(area(section("L", 4).muscles[c]));
    const cut = section("L", 4, { swell: 2, released: true });
    const whole = section("L", 4, { swell: 2 });
    const total = (p: P2[][]) => p.reduce((a, q) => a + Math.abs(area(q)), 0);
    expect(cut.skin).toHaveLength(2);
    expect(total(cut.skin)).toBeLessThan(total(whole.skin) * 0.8);
  });
});
