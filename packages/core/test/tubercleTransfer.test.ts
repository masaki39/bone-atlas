import { describe, expect, it } from "vitest";
import { fromLocal, toLocal } from "../src/anatomy";
import { fragmentAt, limbAxes, TRANSFER_SCREWS, tubercleTransfer } from "../src/fracture";
import type { Vec3 } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

describe.each(["L", "R"] as const)("tibial tubercle transfer (%s)", (side) => {
  const f = limbAxes(atlas, `tibia_${side}`)!;
  const bone = geometry(`tibia_${side}`);
  const tuberosity = atlas.landmarks.get(`tibial_tuberosity_${side}`)!.position;
  const [, tibia] = tubercleTransfer(side, { turn: 13 });
  const [block] = tibia.fragments;
  /** 骨片の動き (下腿の座標): 回旋・内外反・屈曲の順 */
  const move = (p: readonly number[]) => {
    const [l, u, a] = block.rotate!.map((d) => (d * Math.PI) / 180);
    let v = p.map((x, i) => x - block.pivot![i]);
    v = [v[0] * Math.cos(u) + v[2] * Math.sin(u), v[1], -v[0] * Math.sin(u) + v[2] * Math.cos(u)];
    v = [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a), v[2]];
    v = [v[0], v[1] * Math.cos(l) - v[2] * Math.sin(l), v[1] * Math.sin(l) + v[2] * Math.cos(l)];
    return v.map((x, i) => x + block.pivot![i]);
  };

  it("cuts only a block under the patellar tendon", () => {
    expect(fragmentAt(tibia, f, atlas.landmarks.get(`patellar_tendon6_${side}`)!.position)).toBe(0);
    for (const id of ["knee_center", "tibial_plateau_medial", "tibial_plateau_lateral", "ankle_center"]) expect(fragmentAt(tibia, f, atlas.landmarks.get(`${id}_${side}`)!.position)).toBe(1);
  });

  it("moves the tubercle medially and forward by about 10 and 7 mm", () => {
    const p = toLocal(f, tuberosity);
    const q = move(p);
    expect(p[0] - q[0]).toBeGreaterThan(8);
    expect(p[0] - q[0]).toBeLessThan(11.5);
    expect(q[2] - p[2]).toBeGreaterThan(5);
    expect(q[2] - p[2]).toBeLessThan(8.5);
  });

  it.each([1, 2] as const)("screw %i stops at the back of the tibia", (index) => {
    const tip = TRANSFER_SCREWS[index][1];
    expect(insideMesh(bone, fromLocal(f, [tip[0], tip[1], tip[2] + 8]) as Vec3)).toBe(true);
    expect(insideMesh(bone, fromLocal(f, [tip[0], tip[1], tip[2] - 5]) as Vec3)).toBe(false);
  });

  it("leaves the tibia alone when no turn is given", () => {
    expect(tubercleTransfer(side, { lateral: 9 })).toHaveLength(1);
  });
});
