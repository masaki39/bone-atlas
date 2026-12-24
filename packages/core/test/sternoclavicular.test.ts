import { describe, expect, it } from "vitest";
import { fromLocal } from "../src/anatomy";
import { limbAxes, sternoclavicularDislocation } from "../src/fracture";
import { clavicleAxis, FIGURE_OF_EIGHT, pressedBehindClavicle } from "../src/mediastinum";
import { SCENARIO_BY_ID } from "../src/scenarios";
import { posedLookup } from "../src/three/rig";
import { atlas, distanceToSurface, geometry, isInside } from "./helpers";

const end = (m: Parameters<typeof sternoclavicularDislocation>[1]) => posedLookup(atlas, {}, [], sternoclavicularDislocation("L", m))("clavicle_medial_end_L");

describe("胸鎖関節", () => {
  it("内側端が、前方脱臼では前へ、後方脱臼では後ろへ動く", () => {
    const rest = atlas.landmark("clavicle_medial_end_L").position;
    expect(end({ angle: 9, medial: 3, up: 4 })[2] - rest[2]).toBeGreaterThan(15);
    expect(end({ angle: -8, medial: 6 })[2] - rest[2]).toBeLessThan(-15);
    expect(end({ angle: 9, medial: 3, up: 4 })[1]).toBeGreaterThan(rest[1]);
  });

  it("鎖骨が動かなければ血管は変わらず、後ろへ動くと鎖骨のうしろへ薄く押される", () => {
    const axis = clavicleAxis(atlas, "L").map((p) => ({ p, back: 0 }));
    const p = [20, 515, 45] as [number, number, number];
    expect(pressedBehindClavicle(p, axis)).toEqual(p);
    const moved = axis.map((a) => ({ p: [a.p[0], a.p[1], a.p[2] - 20] as [number, number, number], back: 20 }));
    const [front, back] = [45, 30].map((z) => pressedBehindClavicle([20, 515, z], moved)[2]);
    expect(front).toBeLessThan(33);
    expect(back).toBeLessThan(front);
    expect(front - back).toBeLessThan(5);
  });

  it("移植腱は鎖骨と胸骨柄を貫く", () => {
    const [clavicle, sternum] = [geometry("clavicle_L"), geometry("sternum")];
    for (const i of [1, 9]) expect(isInside(clavicle, FIGURE_OF_EIGHT[i])).toBe(true);
    for (const i of [5, 13]) expect(isInside(sternum, FIGURE_OF_EIGHT[i])).toBe(true);
    // 前で交わる 2 本は、鎖骨と胸骨の外を通る
    for (const i of [7, 15]) for (const g of [clavicle, sternum]) expect(isInside(g, FIGURE_OF_EIGHT[i]) ? distanceToSurface(g, FIGURE_OF_EIGHT[i]) : 0).toBeLessThan(0.5);
  });

  it("鎖骨の芯は骨の中にある", () => {
    const g = geometry("clavicle_L");
    for (const p of clavicleAxis(atlas, "L")) expect(isInside(g, p)).toBe(true);
    expect(fromLocal(limbAxes(atlas, "clavicle_L")!, [0, 0, 0])[0]).toBeGreaterThan(0);
  });

  it("整復の手術は後方脱臼の状態から始まる", () => {
    expect(SCENARIO_BY_ID["sternoclavicular-reconstruction"].before).toEqual(SCENARIO_BY_ID["sternoclavicular-dislocation"].after);
  });
});
