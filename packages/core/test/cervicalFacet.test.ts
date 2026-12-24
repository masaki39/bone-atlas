import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { type Local, toLocal } from "../src/anatomy";
import { cervicalFacetFracture, FACET_TINT, type FacetFractureType, limbAxes } from "../src/fracture";
import { SCENARIO_BY_ID, scenarioStages } from "../src/scenarios";
import { Rig } from "../src/three/rig";
import type { Vec3 } from "../src/types";
import { atlas, geometry, signedDepth } from "./helpers";

const verts = (bone: string): Vec3[] => {
  const p = geometry(bone).positions;
  return Array.from({ length: p.length / 3 }, (_, i): Vec3 => [p[3 * i], p[3 * i + 1], p[3 * i + 2]]);
};
/** 左の外側塊の頂点 (関節突起を含む) */
const mass = (bone: string) => verts(bone).filter((v) => ((q) => q[0] > 12.5 && q[2] < -7)(toLocal(limbAxes(atlas, bone)!, v)));
const inPiece = (type: FacetFractureType, p: Local) => cervicalFacetFracture(type).fragments[0].planes.every(({ n, k }) => n[0] * p[0] + n[1] * p[1] + n[2] * p[2] > k);

describe("cervical facet injuries (AO Spine F types)", () => {
  const c6 = mass("C6").map((v) => toLocal(limbAxes(atlas, "C6")!, v));
  const [bottom, top] = [Math.min(...c6.map((p) => p[1])), Math.max(...c6.map((p) => p[1]))];
  const lowest = (type: FacetFractureType) => Math.min(...c6.filter((p) => inPiece(type, p)).map((p) => p[1]));

  it("the F1 fragment is under 1 cm and 40% of the lateral mass, and barely moves", () => {
    const h = top - lowest("F1");
    expect(h).toBeGreaterThan(2);
    expect(h).toBeLessThan(Math.min(10, 0.4 * (top - bottom)));
    expect(Math.hypot(...cervicalFacetFracture("F1").fragments[0].shift!)).toBeLessThan(1);
  });

  it("the F2 fragment is over 40% of the lateral mass and displaced", () => {
    expect(top - lowest("F2")).toBeGreaterThan(0.4 * (top - bottom));
    expect(Math.hypot(...cervicalFacetFracture("F2").fragments[0].shift!)).toBeGreaterThan(2);
  });

  it("the F3 fragment carries both articular processes and leaves the body and spinous process", () => {
    const f = limbAxes(atlas, "C6")!;
    for (const y of [top, bottom]) expect(inPiece("F3", c6.find((p) => p[1] === y)!)).toBe(true);
    for (const id of ["C6_body_center", "C6_spinous", "C6_lateral_mass_R"]) expect(inPiece("F3", toLocal(f, atlas.landmarks.get(id)!.position))).toBe(false);
    expect(cervicalFacetFracture("F3").fragments[0].tint).toBe(FACET_TINT);
  });

  it("in the perched stage the tips meet end to end without running into each other", () => {
    const perched = scenarioStages(SCENARIO_BY_ID["cervical-facet-classification"])[4];
    const rig = new Rig(atlas, new THREE.Group());
    rig.applyPose(perched.pose!);
    rig.frameOf("C5").updateWorldMatrix(true, true);
    rig.frameOf("C6").updateWorldMatrix(true, true);
    const toC6 = rig.frameOf("C6").matrixWorld.clone().invert().multiply(rig.frameOf("C5").matrixWorld);
    const moved = mass("C5").map((v) => new THREE.Vector3(...v).applyMatrix4(toC6).toArray() as Vec3);
    const lower = moved.reduce((a, b) => (b[1] < a[1] ? b : a));
    const upper = mass("C6").reduce((a, b) => (b[1] > a[1] ? b : a));
    expect(Math.abs(lower[1] - upper[1])).toBeLessThan(1);
    expect(Math.abs(lower[2] - upper[2])).toBeLessThan(1);
    expect(Math.max(...moved.map((p) => signedDepth(geometry("C6"), p)))).toBeLessThan(0.5);
  });
});
