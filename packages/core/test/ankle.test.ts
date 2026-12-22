import { describe, expect, it } from "vitest";
import { ankleFracture, fragmentAt, limbAxes } from "../src/fracture";
import { SCENARIO_BY_ID } from "../src/scenarios";
import type { FractureSpec } from "../src/scene";
import { posedLookup } from "../src/three/rig";
import { distance } from "../src/vec";
import { atlas } from "./helpers";

const look = (fractures: FractureSpec[] = []) => posedLookup(atlas, {}, [], fractures);

describe("ankle fractures", () => {
  it("every foot bone exists on both sides and moves with the fracture", () => {
    for (const s of ["L", "R"] as const) {
      const foot = atlas.manifest.bones.filter((b) => b.group === "foot" && b.side === s).map((b) => b.id);
      expect(foot.length).toBe(17);
      const moved = ankleFracture(s).map((f) => f.bone);
      for (const id of foot) expect(moved, id).toContain(id);
    }
  });

  it("screws cross the fracture where they should, and the plate has screws in both fragments", () => {
    for (const s of ["L", "R"] as const) {
      const frag = (id: string) => {
        const l = atlas.landmark(`${id}_${s}`);
        return fragmentAt(ankleFracture(s).find((x) => x.bone === l.bone)!, limbAxes(atlas, l.bone)!, l.position);
      };
      // 腓骨: 0 が近位、1 が外果
      for (const i of [1, 2, 3]) expect([frag(`fibular_plate${i}`), frag(`fibular_plate${i}_tip`)], `${s}${i}`).toEqual([0, 0]);
      for (const i of [6, 7]) expect([frag(`fibular_plate${i}`), frag(`fibular_plate${i}_tip`)], `${s}${i}`).toEqual([1, 1]);
      expect([frag("fibular_lag_entry"), frag("fibular_lag_tip")]).toEqual([0, 1]);
      // 脛骨: 0 が内果
      for (const i of [1, 2]) expect([frag(`medial_malleolar_screw${i}_entry`), frag(`medial_malleolar_screw${i}_tip`)], `${s}${i}`).toEqual([0, 1]);
      expect(frag("ankle_center")).toBe(1);
    }
  });

  it("both malleoli move laterally with the talus and fixation restores them", () => {
    const { before, after } = SCENARIO_BY_ID["ankle-fixation"];
    const [b, a, rest] = [look(before.fractures), look(after.fractures), look()];
    for (const id of ["lateral_malleolus_L", "medial_malleolus_L"]) {
      expect(b(id)[0], id).toBeGreaterThan(rest(id)[0] + 3);
      expect(distance(a(id), rest(id)), id).toBeCloseTo(0, 6);
    }
    expect(distance(b("ankle_center_L"), rest("ankle_center_L"))).toBeCloseTo(0, 6);
  });
});
