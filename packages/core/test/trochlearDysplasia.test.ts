import { describe, expect, it } from "vitest";
import { fromLocal, toLocal } from "../src/anatomy";
import type { Local } from "../src/anatomy";
import { fractureAxes, fracturedPoint, TROCHLEAR_TAPES, trochlearDysplasia } from "../src/fracture";
import type { Side } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

describe.each(["L", "R"] as Side[])("大腿骨滑車の形成不全 (%s)", (side) => {
  const bone = `femur_${side}`;
  const specs = trochlearDysplasia(side, { bump: 1, lateral: 10, tilt: 18, forward: 6 });
  const f = fractureAxes(atlas, specs[0])!;
  /** 溝の高さ u での、骨の前の面の a 座標 */
  const front = (l: number, u: number) => {
    let a = 30;
    while (a > -40 && !insideMesh(geometry(bone), fromLocal(f, [l, u, a]))) a -= 0.25;
    return a;
  };
  const bent = (l: number, u: number) => toLocal(f, fracturedPoint(specs, atlas, bone, fromLocal(f, [l, u, front(l, u)])))[2];
  it("溝の底が、内側と外側の面の高さまで盛り上がる", () => {
    const [medial, floor, lateral] = [-12, 2, 20].map((l) => [front(l, -388), bent(l, -388)]);
    expect(Math.min(medial[0], lateral[0]) - floor[0]).toBeGreaterThan(1.5);
    expect(Math.min(medial[1], lateral[1]) - floor[1]).toBeLessThan(0.5);
  });
  it("膝蓋骨は外側へずれ、量を 0 にするともとに戻る", () => {
    const p: Local = [8, -397, 5];
    const move = (s: typeof specs) => toLocal(f, fracturedPoint(s, atlas, `patella_${side}`, fromLocal(f, p)))[0] - p[0];
    expect(move(specs)).toBeGreaterThan(5);
    expect(move(trochlearDysplasia(side))).toBeCloseTo(0, 6);
  });
  it("テープは溝の面に沿う", () => {
    for (const tape of TROCHLEAR_TAPES) for (const [l, u, a] of tape.slice(1)) expect(Math.abs(a - front(l, u)), `${l},${u}`).toBeLessThan(2.5);
  });
});
