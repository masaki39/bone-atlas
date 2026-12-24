import { describe, expect, it } from "vitest";
import { fromLocal, toLocal } from "../src/anatomy";
import type { Local } from "../src/anatomy";
import { ASIS_MUSCLES, ASIS_SCREWS, asisAvulsion, fractureAxes, fracturedPoint, fragmentAt } from "../src/fracture";
import type { Side } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

describe.each(["L", "R"] as Side[])("上前腸骨棘の裂離骨折 (%s)", (side) => {
  const bone = `hip_${side}`;
  const spec = asisAvulsion(side);
  const f = fractureAxes(atlas, spec)!;
  const at = (p: Local) => fragmentAt(spec, f, fromLocal(f, p));
  it("上前腸骨棘だけがはがれ、下前腸骨棘と腸骨稜は残る", () => {
    expect(at(toLocal(f, atlas.landmarks.get(`ASIS_${side}`)!.position))).toBe(0);
    expect(at([18, 38, 33])).toBe(1);
    expect(at([40, 110, 40])).toBe(1);
  });
  it("骨片は下へ約 20 mm、前へずれる", () => {
    const p: Local = [40, 80, 52];
    const q = toLocal(f, fracturedPoint([spec], atlas, bone, fromLocal(f, p)));
    expect(q[1] - p[1]).toBeCloseTo(-20, 0);
    expect(q[2] - p[2]).toBeCloseTo(8, 0);
  });
  it("2 つの筋は骨片から始まる", () => {
    for (const { name, path } of ASIS_MUSCLES) expect(at(path[0].slice(0, 3) as Local), name).toBe(0);
  });
  it("スクリューは骨片から腸骨へ入り、骨の中に収まる", () => {
    for (const [entry, tip] of Object.values(ASIS_SCREWS)) {
      for (const t of [0.1, 0.3, 0.5, 0.75, 1]) for (const d of [-2, 0, 2]) expect(insideMesh(geometry(bone), fromLocal(f, entry.map((v, i) => v + (tip[i] - v) * t + (i === 0 ? d : 0)) as Local)), `${t} ${d}`).toBe(true);
      expect(at(entry)).toBe(0);
      expect(at(tip)).toBe(1);
    }
  });
});
