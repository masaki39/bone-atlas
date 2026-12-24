import { describe, expect, it } from "vitest";
import { fromLocal, toLocal, type Local } from "../src/anatomy";
import { fracturedPoint, limbAxes, thumbDroop } from "../src/fracture";
import type { Side } from "../src/types";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";

const BONES = ["radius", "scaphoid", "lunate", "capitate", "trapezium", "trapezoid", "metacarpal1", "metacarpal2", "metacarpal3", "finger1", "finger2"];

describe.each(["L", "R"] as Side[])("長母指伸筋腱と示指伸筋腱 (%s)", (side) => {
  const bones = BONES.map((b) => geometry(`${b}_${side}`));
  const path = (key: string, n: number) => Array.from({ length: n }, (_, i) => atlas.landmark(`${key}${i + 1}_${side}`).position);
  const frame = limbAxes(atlas, `thumbAxis_${side}`)!;

  it.each([["epl", 15], ["eip", 9], ["eip_moved", 8]] as const)("%s は骨の外を通る", (key, n) => {
    for (const p of path(key, n)) for (const b of bones) {
      expect(insideMesh(b, p)).toBe(false);
      expect(distanceToSurface(b, p)).toBeGreaterThan(0.9);
    }
  });

  it("長母指伸筋腱は末節骨に届き、移した示指伸筋腱は切れた腱の遠位の部分に届く", () => {
    const epl = path("epl", 15);
    expect(toLocal(frame, epl[14])[1]).toBeLessThan(-30);
    expect(distanceToSurface(geometry(`finger1_${side}`), epl[14])).toBeLessThan(3.2);
    const end = path("eip_moved", 8)[7];
    expect(Math.min(...epl.slice(8, 11).map((p) => Math.hypot(...p.map((x, i) => x - end[i]))))).toBeLessThan(8);
  });

  it("母指の先が垂れると掌側へ動き、基節骨は動かない", () => {
    const at = (flexion: number, p: Local) => toLocal(frame, fracturedPoint([thumbDroop(side, flexion)], atlas, `finger1_${side}`, fromLocal(frame, p)));
    const tip: Local = [-5, -50, 5];
    expect(at(45, tip)[2]).toBeGreaterThan(tip[2] + 10);
    at(0, tip).forEach((x, i) => expect(x).toBeCloseTo(tip[i], 5));
    at(45, [-1, -10, 0]).forEach((x, i) => expect(x).toBeCloseTo([-1, -10, 0][i], 5));
  });
});
