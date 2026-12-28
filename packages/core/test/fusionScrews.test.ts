import { expect, it } from "vitest";
import { fromLocal } from "../src/anatomy";
import { AKIN_SCREW, limbAxes, SCARF_SCREWS, SHOULDER_FUSION_SCREWS, WRIST_FIXATOR } from "../src/fracture";
import type { Vec3 } from "../src/types";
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
