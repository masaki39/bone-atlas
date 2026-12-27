import { describe, expect, it } from "vitest";
import { fromLocal, toLocal } from "../src/anatomy";
import type { Local } from "../src/anatomy";
import { AIIS_SCREWS, aiisAvulsion, fractureAxes, fracturedPoint, fragmentAt } from "../src/fracture";
import type { Side } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

describe.each(["L", "R"] as Side[])("下前腸骨棘の裂離骨折 (%s)", (side) => {
  const bone = `hip_${side}`;
  const spec = aiisAvulsion(side);
  const f = fractureAxes(atlas, spec)!;
  const at = (p: Local) => fragmentAt(spec, f, fromLocal(f, p));
  it("下前腸骨棘だけがはがれ、上前腸骨棘と寛骨臼の縁は残る", () => {
    expect(at([18, 38, 33])).toBe(0);
    expect(at(toLocal(f, atlas.landmarks.get(`ASIS_${side}`)!.position))).toBe(1);
    expect(at([18, 25, 16])).toBe(1);
  });
  it("下前腸骨棘のランドマークは、はがれる骨片の上にある", () => {
    const p = atlas.landmarks.get(`AIIS_${side}`)!.position;
    expect(at(toLocal(f, p))).toBe(0);
    expect(atlas.landmarks.get(`ASIS_${side}`)!.position[1] - p[1]).toBeGreaterThan(35);
  });
  it("骨片は下と前へずれる", () => {
    const p: Local = [18, 38, 33];
    const q = toLocal(f, fracturedPoint([spec], atlas, bone, fromLocal(f, p)));
    expect(q[1] - p[1]).toBeLessThan(-18);
    expect(q[2] - p[2]).toBeGreaterThan(3);
  });
  it("スクリューは骨片から腸骨へ入り、骨の中に収まる", () => {
    for (const [entry, tip] of Object.values(AIIS_SCREWS)) {
      for (const t of [0.1, 0.3, 0.5, 0.75, 1]) expect(insideMesh(geometry(bone), fromLocal(f, entry.map((v, i) => v + (tip[i] - v) * t) as Local)), String(t)).toBe(true);
      expect(at(entry)).toBe(0);
      expect(at(tip)).toBe(1);
    }
  });
});
