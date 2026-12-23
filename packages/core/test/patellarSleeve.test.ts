import { expect, it } from "vitest";
import { patellarSleeveFracture } from "../src/fracture";
import { posedLookup } from "../src/three/rig";
import { atlas } from "./helpers";

it("patellar sleeve fracture: the lower pole stays on the tendon while the patella rides up", () => {
  for (const s of ["L", "R"] as const) {
    const rest = posedLookup(atlas, {});
    const g = posedLookup(atlas, {}, [], [patellarSleeveFracture(s, { up: 13, forward: 2 })]);
    const up = (id: string) => g(`${id}_${s}`)[1] - rest(`${id}_${s}`)[1];
    // 本体の中心と上の孔の口は上がり、下の端 (引き寄せ締結のピンの先) は残る
    expect(up("patella_center")).toBeGreaterThan(11);
    expect(up("patellar_tunnel1_tip")).toBeGreaterThan(11);
    expect(up("patella_pin1_tip")).toBeCloseTo(0, 6);
  }
});
