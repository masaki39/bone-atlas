import { describe, expect, it } from "vitest";
import { fromLocal } from "../src/anatomy";
import { limbAxes } from "../src/fracture";
import { BONE_BRIDGE, fingerAt, incisionLines, syndactylySkin, type SyndactylyStage, WEB_LEVEL } from "../src/syndactyly";
import { atlas, geometry, signedDepth } from "./helpers";

const f = limbAxes(atlas, "metacarpal4_L")!;
const STAGES: SyndactylyStage[] = ["normal", "incomplete", "complete", "complex", "marked", "separated", "closed"];

describe("合指症", () => {
  it("指の中心線は骨の中を通り、皮膚は骨の外にある", () => {
    for (const finger of [0, 1] as const) for (const t of [0.25, 0.4, 0.55, 0.7, 0.85]) {
      const { c, r, dorsal } = fingerAt(finger, t);
      const bone = geometry(`finger${finger + 3}_L`);
      expect(signedDepth(bone, fromLocal(f, c)), `${finger} ${t}`).toBeGreaterThan(-2.5);
      expect(signedDepth(bone, fromLocal(f, [0, 1, 2].map((i) => c[i] + dorsal[i] * r * 0.94) as typeof c)), `${finger} ${t}`).toBeLessThan(-1);
    }
  });

  it("どの段階の面も数が合い、向きの先が範囲に収まる", () => {
    for (const stage of STAGES) {
      const { positions, kinds, index } = syndactylySkin(stage);
      expect(kinds).toHaveLength(positions.length);
      expect(Math.max(...[...new Set(index)])).toBeLessThan(positions.length);
      expect(positions.flat().every(Number.isFinite)).toBe(true);
    }
  });

  it("皮弁と植皮は手術のあとだけにあり、傷は切り離したときだけにある", () => {
    const kinds = (stage: SyndactylyStage) => new Set(syndactylySkin(stage).kinds);
    expect(kinds("complete")).toEqual(new Set(["skin", "nail"]));
    expect(kinds("separated").has("raw")).toBe(true);
    expect(kinds("closed").has("raw")).toBe(false);
    for (const k of ["flap", "graft"] as const) expect(kinds("closed").has(k)).toBe(true);
  });

  it("新しい指の股は、正常より少し近位に作る", () => {
    expect(WEB_LEVEL.closed).toBeLessThan(WEB_LEVEL.normal);
  });

  it("切る線は 2 本で、骨のつながりは両方の指に届く", () => {
    expect(incisionLines()).toHaveLength(2);
    expect(signedDepth(geometry("finger3_L"), fromLocal(f, BONE_BRIDGE.from))).toBeGreaterThan(-3);
    expect(signedDepth(geometry("finger4_L"), fromLocal(f, BONE_BRIDGE.to))).toBeGreaterThan(-3);
  });
});
