import { expect, it } from "vitest";
import { fromLocal } from "../src/anatomy";
import { AKIN_SCREW, CLOSING_WEDGE_PLATE, DISTAL_RADIUS_WIRES, DORSAL_BRIDGE_PLATE, FIBULAR_NAIL, limbAxes, PATELLA_PLATES, RETROGRADE_NAIL, SCARF_SCREWS, SHOULDER_FUSION_SCREWS, TIBIAL_FIXATOR, WRIST_FIXATOR } from "../src/fracture";
import type { Vec3 } from "../src/types";
import { SHORT_HUMERAL_NAIL_LOCKS } from "../src/humeralNail";
import { atlas, geometry, signedDepth } from "./helpers";

const along = ([a, b]: Vec3[], t: number) => a.map((v, k) => v + (b[k] - v) * t) as Vec3;

it("shoulder arthrodesis: the three screws from the head reach well into the socket", () => {
  const f = limbAxes(atlas, "glenoid_L")!;
  for (const [entry, tip] of SHOULDER_FUSION_SCREWS.slice(0, 3)) {
    const inside = Array.from({ length: 60 }, (_, i) => signedDepth(geometry("scapula_L"), fromLocal(f, along([entry, tip], i / 59)))).filter((d) => d > 0);
    expect((inside.length / 59) * Math.hypot(...entry.map((v, k) => v - tip[k]))).toBeGreaterThan(10);
  }
});

it("Akin osteotomy: the screw ends inside the phalanx", () => {
  const f = limbAxes(atlas, "heel_L")!;
  for (const t of [0.4, 0.6, 0.8]) expect(signedDepth(geometry("toe1_L"), fromLocal(f, along(AKIN_SCREW, t)))).toBeGreaterThan(1.2);
});

it("scarf osteotomy: both screws cross the shaft of the first metatarsal", () => {
  const f = limbAxes(atlas, "heel_L")!;
  for (const [entry, tip] of SCARF_SCREWS) for (const t of [0.3, 0.45]) expect(signedDepth(geometry("metatarsal1_L"), fromLocal(f, along([entry, tip], t)))).toBeGreaterThan(1.5);
});

it("bridging wrist fixator: the pins pass through the middle of the bones", () => {
  for (const [bone, p] of WRIST_FIXATOR.pins) expect(signedDepth(geometry(`${bone}_L`), p)).toBeGreaterThan(2);
});

it("retrograde femoral nail: the nail stays inside the femur", () => {
  for (const p of RETROGRADE_NAIL.path.slice(1)) expect(signedDepth(geometry("femur_L"), p)).toBeGreaterThan(RETROGRADE_NAIL.radius);
});

it("dorsal bridge plate: every screw crosses its bone from the back", () => {
  for (const [bone, entry, tip] of DORSAL_BRIDGE_PLATE.screws) {
    expect(signedDepth(geometry(`${bone}_L`), entry)).toBeLessThan(0);
    const inside = [0.1, 0.2, 0.3, 0.4].map((t) => signedDepth(geometry(`${bone}_L`), along([tip, entry], t) as [number, number, number]));
    expect(Math.max(...inside)).toBeGreaterThan(2);
  }
});

it("fibular nail: the nail and its locking screws stay in the fibula", () => {
  const g = geometry("fibula_L");
  for (const p of FIBULAR_NAIL.path.slice(1)) expect(signedDepth(g, p)).toBeGreaterThan(FIBULAR_NAIL.radius.shaft);
  for (const s of FIBULAR_NAIL.locks) for (const t of [0.3, 0.6, 0.95]) expect(signedDepth(g, along(s, t))).toBeGreaterThan(0);
});

it("short humeral nail: the head screws stop short of the joint surface", () => {
  const f = limbAxes(atlas, "humerus_L")!;
  for (const s of SHORT_HUMERAL_NAIL_LOCKS.proximal) expect(signedDepth(geometry("humerus_L"), fromLocal(f, s[1]))).toBeGreaterThan(3);
});

it("tibial fixator: every pin crosses the canal and reaches the far cortex without going far past it", () => {
  const g = geometry("tibia_L");
  const { pins, dir, depth } = TIBIAL_FIXATOR;
  pins.forEach(([, p], i) => {
    const at = (d: number) => p.map((v, k) => v + dir[k] * d) as Vec3;
    expect(signedDepth(g, p)).toBeGreaterThan(6);
    expect(signedDepth(g, at(-depth[i] + 4))).toBeGreaterThan(0);
    expect(signedDepth(g, at(-depth[i]))).toBeGreaterThan(-3);
  });
});

it("distal radius wires: they hold both the fragment and the shaft", () => {
  const g = geometry("radius_L");
  for (const w of DISTAL_RADIUS_WIRES) {
    for (const t of [0.4, 0.6, 0.8, 0.95]) expect(signedDepth(g, along(w, t))).toBeGreaterThan(0);
    expect(signedDepth(g, w[1])).toBeGreaterThan(-2);
    expect(w[1][1]).toBeGreaterThan(38);
  }
});

it("patella plates: the screws stay out of the joint", () => {
  const f = limbAxes(atlas, "patella_L")!;
  const g = geometry("patella_L");
  for (const { l, points, screws } of PATELLA_PLATES) for (const [i, d] of screws) expect(signedDepth(g, fromLocal(f, [l, points[i - 1][0], points[i - 1][1] - d]))).toBeGreaterThan(0.8);
});

it("closing-wedge plate: it sits on the lateral surface and its screws end in bone", () => {
  const f = limbAxes(atlas, "tibia_L")!;
  const g = geometry("tibia_L");
  for (const p of CLOSING_WEDGE_PLATE.points) expect(Math.abs(signedDepth(g, fromLocal(f, p)))).toBeLessThan(1.5);
  for (const [, tip] of CLOSING_WEDGE_PLATE.screws) expect(signedDepth(g, fromLocal(f, tip))).toBeGreaterThan(0);
});
