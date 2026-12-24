import { describe, expect, it } from "vitest";
import { crescentFracture, fractureAxes, fragmentAt } from "../src/fracture";
import { posedLookup } from "../src/three/rig";
import type { Side } from "../src/types";
import { atlas } from "./helpers";

describe.each(["L", "R"] as Side[])("三日月骨折 (%s)", (side) => {
  const spec = crescentFracture(side, { inward: 9, medial: 3, up: 3 });
  const f = fractureAxes(atlas, spec)!;
  const at = (id: string) => fragmentAt(spec, f, atlas.landmark(`${id}_${side}`).position);
  it("上後腸骨棘は仙骨に付いて残り、前の部分は内へ動く", () => {
    const g = posedLookup(atlas, {}, [], [spec]);
    const move = (id: string) => g(`${id}_${side}`).map((v, i) => v - atlas.landmark(`${id}_${side}`).position[i]);
    expect(Math.hypot(...move("PSIS"))).toBeLessThan(1e-6);
    const s = side === "L" ? 1 : -1;
    expect(s * move("ASIS")[0]).toBeLessThan(-8);
    expect(at("pubic_tubercle")).toBe(1);
  });
  it("うしろのスクリューは骨折線を貫き、腸骨仙骨スクリューは前の骨片から入る", () => {
    expect([at("iliac_screw_entry"), at("iliac_screw_tip"), at("iliosacral_screw_entry")]).toEqual([0, 2, 2]);
  });
});
