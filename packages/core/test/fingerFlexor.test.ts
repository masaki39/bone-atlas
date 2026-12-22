import { describe, expect, it } from "vitest";
import { SCENARIOS } from "../src/scenarios";
import { distance } from "../src/vec";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";

const SIDES = ["L", "R"] as const;
const at = (id: string) => atlas.landmark(id).position;
const line = (key: string, n: number, s: string) => Array.from({ length: n }, (_, i) => at(`${key}${i + 1}_${s}`));

describe("flexor tendons of the index finger", () => {
  it("both tendons run in front of the bones and stay outside them", () => {
    for (const s of SIDES) {
      const bones = ["lunate", "capitate", "metacarpal2", "metacarpal3", "finger2"].map((b) => geometry(`${b}_${s}`));
      for (const [key, n] of [["fdp", 14], ["fds", 7], ["fds_radial", 7], ["fds_ulnar", 7]] as const)
        for (const [i, p] of line(key, n, s).entries()) for (const g of bones) expect(insideMesh(g, p), `${key}${i + 1} ${s}`).toBe(false);
      for (const p of line("fdp", 14, s).slice(4)) expect(distanceToSurface(geometry(`finger2_${s}`), p)).toBeLessThan(5);
    }
  });

  it("the superficial tendon splits around the deep one and ends on the middle phalanx, short of it", () => {
    for (const s of SIDES) {
      const k = s === "L" ? 1 : -1;
      const deep = at(`fdp8_${s}`);
      expect((at(`fds_radial4_${s}`)[0] - deep[0]) * k).toBeGreaterThan(2.9);
      expect((deep[0] - at(`fds_ulnar4_${s}`)[0]) * k).toBeGreaterThan(2.9);
      for (const key of ["fds_radial7", "fds_ulnar7"]) expect(at(`${key}_${s}`)[1]).toBeGreaterThan(at(`fdp13_${s}`)[1]);
    }
  });

  it("the pulleys have the published lengths and the cut lies between A2 and A3", () => {
    for (const s of SIDES) {
      for (const [key, length] of [["A1", 9.7], ["A2", 15.7], ["A3", 3.3], ["A4", 7.3]] as const) expect(distance(at(`flexor_${key}_a_${s}`), at(`flexor_${key}_b_${s}`))).toBeCloseTo(length, 1);
      // 滑車の頂点は、下を通る腱より手前 (掌側) にある
      for (const [key, i] of [["A1", 5], ["A2", 6], ["A3", 9], ["A4", 11]] as const) {
        const [a, b, top] = ["a", "b", "top"].map((x) => at(`flexor_${key}_${x}_${s}`));
        const up = top.map((v, j) => v - (a[j] + b[j]) / 2);
        const h = Math.hypot(...up);
        const tendon = at(`fdp${i}_${s}`).reduce((sum, v, j) => sum + ((v - (a[j] + b[j]) / 2) * up[j]) / h, 0);
        expect(tendon, `${key} ${s}`).toBeGreaterThan(1);
        expect(tendon + 1.35, `${key} ${s}`).toBeLessThan(h);
      }
      const cut = at(`fdp8_${s}`)[1];
      expect(cut).toBeLessThan(at(`flexor_A2_b_${s}`)[1]);
      expect(cut).toBeGreaterThan(at(`flexor_A3_a_${s}`)[1]);
    }
  });
});

describe("trigger finger", () => {
  it("the swelling sits short of the A1 pulley, and only A1 is opened by the release", () => {
    const [disease, release] = ["trigger-finger", "trigger-finger-release"].map((id) => SCENARIOS.find((s) => s.id === id)!);
    expect(disease.after.jointLigaments).toEqual([{ kind: "fingerFlexor", side: "L", swollen: true }]);
    expect(release.before).toEqual(disease.after);
    expect(release.after.jointLigaments).toEqual([{ kind: "fingerFlexor", side: "L", swollen: true, released: true }]);
    // こぶの中心は、A1 の手前で、手のひらの点 (fdp3) より先
    for (const s of SIDES) {
      const [a, b] = [at(`flexor_A1_a_${s}`), at(`flexor_A1_b_${s}`)];
      const knot = a[1] - 0.48 * (b[1] - a[1]);
      expect(knot).toBeGreaterThan(a[1]);
      expect(knot).toBeLessThan(at(`fdp3_${s}`)[1]);
    }
  });
});
