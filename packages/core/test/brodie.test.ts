import { describe, expect, it } from "vitest";
import { fromLocal } from "../src/anatomy";
import { ANTIBIOTIC_BEADS, BRODIE, brodieTibia, fragmentAt, limbAxes } from "../src/fracture";
import type { Vec3 } from "../src/types";
import { atlas, geometry, signedDepth } from "./helpers";

const f = limbAxes(atlas, "tibia_L")!;
const tibia = geometry("tibia_L");
const { center: c, size, sclerosis } = BRODIE;

describe("ブロディ膿瘍", () => {
  it("硬くなった骨まで含めて、脛骨の中に収まる", () => {
    for (let q = 0; q < 2 * Math.PI; q += 0.3) {
      const p: Vec3 = [c[0] + Math.cos(q) * (size[0] + sclerosis) * 1.03, c[1] + Math.sin(q) * (size[1] + sclerosis) * 1.03, c[2]];
      expect(signedDepth(tibia, fromLocal(f, p) as Vec3), p.join()).toBeGreaterThan(0.5);
    }
    // 空洞の奥の壁は、後ろの皮質まで届かない
    expect(signedDepth(tibia, fromLocal(f, [c[0], c[1], c[2] - size[2]]) as Vec3)).toBeGreaterThan(3);
  });

  it("掻き出すと、膿のあった所だけが空洞になる", () => {
    const at = (p: Vec3, cleared: boolean) => {
      const spec = brodieTibia("L", cleared);
      return !!spec.fragments[fragmentAt(spec, f, fromLocal(f, p) as Vec3)].removed;
    };
    const inside: Vec3 = [c[0], c[1], c[2] - 5];
    expect(at(inside, false)).toBe(false);
    expect(at(inside, true)).toBe(true);
    for (const p of [[c[0] + 13, c[1], c[2] - 1], [c[0], c[1] + 16, c[2] - 1], [c[0], c[1], c[2] - 11]] as Vec3[]) expect(at(p, true), p.join()).toBe(false);
  });

  it("ビーズは空洞に収まり、重ならない", () => {
    const { radius, depth, at } = ANTIBIOTIC_BEADS;
    at.forEach(([l, u], i) => {
      for (let q = 0; q < 2 * Math.PI; q += 0.4) for (const t of [0, -0.8, -Math.PI / 2]) {
        const p = [l + Math.cos(q) * Math.cos(t) * radius, u + Math.sin(q) * Math.cos(t) * radius, -depth + Math.sin(t) * radius];
        expect(Math.hypot(p[0] / size[0], p[1] / size[1], p[2] / size[2]), `${i}`).toBeLessThan(1.04);
      }
      for (const [m, v] of at.slice(i + 1)) expect(Math.hypot(l - m, u - v)).toBeGreaterThan(radius * 2 - 0.05);
    });
  });
});
