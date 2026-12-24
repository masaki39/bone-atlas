import { describe, expect, it } from "vitest";
import { AO_2R3_TINTS, ao2r3Fracture, type Ao2r3Type, limbAxes } from "../src/fracture";
import { toLocal, type Local } from "../src/anatomy";
import { posedLookup } from "../src/three/rig";
import { atlas } from "./helpers";

const [RADIAL, ULNAR, THIRD, CRUSHED] = AO_2R3_TINTS;
const TYPES: Ao2r3Type[] = ["A1", "A2", "A3", "B1", "B2", "B3", "C1", "C2", "C3"];
const f = limbAxes(atlas, "radius_L")!;
const at = (type: Ao2r3Type, p: Local) => ao2r3Fracture("L", type)[0].fragments.find((x) => x.planes.every(({ n, k }) => n[0] * p[0] + n[1] * p[1] + n[2] * p[2] > k))!;
const lm = (id: string) => toLocal(f, atlas.landmarks.get(id)!.position);
/** 関節面の点: 掌側の縁・背側の縁・尺側の角・茎状突起 */
const joint = ["radial_volar_rim_L", "radial_dorsal_rim_L", "radial_ulnar_corner_L", "radial_styloid_L"].map(lm);

describe("AO/OTA 2R3 classification", () => {
  it("in B part of the joint surface stays on the shaft, in C none does", () => {
    for (const type of ["B1", "B2", "B3"] as const) {
      const tints = joint.map((p) => at(type, p).tint);
      expect(tints).toContain(undefined);
      expect(tints).toContain(RADIAL);
    }
    for (const type of ["C1", "C2", "C3"] as const) expect(joint.map((p) => at(type, p).tint)).not.toContain(undefined);
  });

  it("in A2 and A3 the joint surface stays in one piece", () => {
    for (const type of ["A2", "A3"] as const) expect(new Set(joint.map((p) => at(type, p).tint))).toEqual(new Set([RADIAL]));
  });

  it("B2 takes the dorsal rim and B3 the volar rim", () => {
    const [volar, dorsal] = joint;
    expect([at("B2", dorsal).tint, at("B2", volar).tint]).toEqual([RADIAL, undefined]);
    expect([at("B3", dorsal).tint, at("B3", volar).tint]).toEqual([undefined, RADIAL]);
  });

  it("the metaphysis is crushed only in A3, C2 and C3, and the joint is in three pieces only in C3", () => {
    const tints = (type: Ao2r3Type) => new Set(ao2r3Fracture("L", type)[0].fragments.map((x) => x.tint));
    expect(TYPES.filter((type) => tints(type).has(CRUSHED))).toEqual(["A3", "C2", "C3"]);
    expect(TYPES.filter((type) => tints(type).has(ULNAR))).toEqual(["C1", "C2", "C3"]);
    expect(TYPES.filter((type) => tints(type).has(THIRD))).toEqual(["C3"]);
  });

  it("the hand follows the broken rim backwards in B2 and forwards in B3", () => {
    const depth = (type: Ao2r3Type) => toLocal(f, posedLookup(atlas, {}, [], ao2r3Fracture("L", type))("lunate_axis_prox_L"))[2] - lm("lunate_axis_prox_L")[2];
    expect(depth("B2")).toBeLessThan(-3);
    expect(depth("B3")).toBeGreaterThan(3);
    expect(depth("B1")).toBeCloseTo(0, 5);
  });
});
