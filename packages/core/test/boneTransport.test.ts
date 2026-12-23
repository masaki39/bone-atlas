import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { BONE_DEFECT, CORTICOTOMY, fracturedPoint, limbAxes, tibialBoneTransport, tibialLengthening } from "../src/fracture";
import { fromLocal } from "../src/anatomy";
import { distance } from "../src/vec";
import type { Vec3 } from "../src/types";
import { atlas } from "./helpers";

const at = (s: "L" | "R", u: number): Vec3 => fromLocal(limbAxes(atlas, `tibia_${s}`)!, [6, u, 14]);

describe("distraction osteogenesis of the tibia", () => {
  it("lengthening lowers everything below the cut, including the foot, by the same amount", () => {
    for (const s of ["L", "R"] as const) {
      const spec = tibialLengthening(s, 40);
      const moved = (bone: string, p: Vec3) => distance(p, fracturedPoint(spec, atlas, bone, p));
      expect(moved(`tibia_${s}`, at(s, CORTICOTOMY + 5))).toBeCloseTo(0);
      expect(moved(`tibia_${s}`, at(s, CORTICOTOMY - 5))).toBeCloseTo(40);
      expect(moved(`talus_${s}`, at(s, -370))).toBeCloseTo(40);
    }
  });

  it("transport moves only the middle segment, until it meets the distal bone", () => {
    const spec = tibialBoneTransport("L", { resected: true, moved: BONE_DEFECT.top - BONE_DEFECT.bottom });
    const go = (u: number) => fracturedPoint(spec, atlas, "tibia_L", at("L", u));
    expect(distance(go(-70), at("L", -70))).toBeCloseTo(0);
    expect(distance(go(-300), at("L", -300))).toBeCloseTo(0);
    expect(distance(go(BONE_DEFECT.top + 0.01), at("L", BONE_DEFECT.bottom))).toBeLessThan(0.1);
    expect(spec.map((x) => x.bone)).toEqual(["tibia_L"]); // 腓骨と足は動かない
    expect(new THREE.Vector3(...go(-150)).y).toBeLessThan(at("L", -150)[1] - 39);
  });
});
