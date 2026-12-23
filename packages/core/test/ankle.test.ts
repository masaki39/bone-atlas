import { describe, expect, it } from "vitest";
import { ankleFracture, calcanealFracture, fragmentAt, halluxValgus, limbAxes } from "../src/fracture";
import { boehlerAngle, halluxAngles } from "../src/measures";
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

  it("the posterior fragment takes about 30% of the plafond, moves up and back, and is held by the lowest screw", () => {
    for (const s of ["L", "R"] as const) {
      const spec = ankleFracture(s, { back: {} })[0];
      const f = limbAxes(atlas, `tibia_${s}`)!;
      const part = (l: number, u: number, a: number) => fragmentAt(spec, f, f.origin.map((v, i) => v + f.left[i] * l + f.up[i] * u + f.ant[i] * a) as [number, number, number]);
      const depth = Array.from({ length: 44 }, (_, i) => part(5, -350, i - 19)); // うしろの縁から前の縁まで
      expect(depth.filter((x) => x === 1).length / 44).toBeGreaterThan(0.22);
      expect(depth.filter((x) => x === 1).length / 44).toBeLessThan(0.35);
      const frag = (id: string) => fragmentAt(spec, f, atlas.landmark(`posterior_malleolus_plate${id}_${s}`).position);
      expect([frag("1"), frag("1_tip")]).toEqual([1, 2]);
      for (const i of [5, 6, 7]) expect([frag(`${i}`), frag(`${i}_tip`)], `${s}${i}`).toEqual([2, 2]);
    }
    const [b, rest] = [look(SCENARIO_BY_ID["trimalleolar-fracture"].after.fractures), look()];
    const [p, q] = [b("posterior_malleolus_plate1_L"), rest("posterior_malleolus_plate1_L")];
    expect(p[1] - q[1]).toBeGreaterThan(2);
    expect(p[2] - q[2]).toBeLessThan(-2);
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

describe("calcaneal fracture", () => {
  const SIDES = ["L", "R"] as const;
  const at = (id: string, s: string) => atlas.landmark(`calcaneal_${id}_${s}`).position;

  it("has a normal Böhler angle that falls when the posterior facet is depressed", () => {
    for (const s of SIDES) {
      const rest = boehlerAngle(posedLookup(atlas, {}), s);
      expect(rest).toBeGreaterThan(24.5);
      expect(rest).toBeLessThan(40);
      const broken = boehlerAngle(posedLookup(atlas, {}, [], [calcanealFracture(s, { depression: 5, tilt: 12, lateral: 4, rise: 1, varus: 5 })]), s);
      expect(broken).toBeLessThan(12);
      expect(broken).toBeGreaterThan(-10);
    }
  });

  it("the plate bridges the anterior part and the tuberosity, and the facet screws end in the sustentaculum", () => {
    for (const s of SIDES) {
      const spec = calcanealFracture(s);
      const f = limbAxes(atlas, spec.frame!)!;
      const part = (id: string) => fragmentAt(spec, f, at(id, s));
      expect(["facet", "tuberosity", "ant_process"].map(part)).toEqual([0, 2, 3]);
      expect([1, 2].map((i) => part(`plate${i}`))).toEqual([2, 2]);
      expect([5, 6].map((i) => part(`plate${i}`))).toEqual([3, 3]);
      expect([1, 2].map((i) => part(`facet_screw${i}_tip`))).toEqual([1, 1]);
    }
  });
});

describe("hallux valgus", () => {
  const angles = (s: "L" | "R", m?: Parameters<typeof halluxValgus>[1]) => halluxAngles(look(m ? halluxValgus(s, m) : []), s);

  it("opens the intermetatarsal angle and the hallux valgus angle by the given amounts, on both sides", () => {
    for (const s of ["L", "R"] as const) {
      const rest = angles(s);
      const bunion = angles(s, { adduction: 8, valgus: 9 });
      expect(bunion.ima - rest.ima).toBeCloseTo(8, 0);
      expect(bunion.hva - rest.hva).toBeCloseTo(17, 0);
      expect(bunion.hva).toBeGreaterThan(20);
      expect(bunion.hva).toBeLessThan(40);
    }
  });

  it("the osteotomy brings both angles back to normal and keeps the toe on the metatarsal head", () => {
    const m = { adduction: 8, valgus: -4, correction: 10, eminence: true };
    const after = angles("L", m);
    expect(after.ima).toBeLessThan(9);
    expect(after.hva).toBeLessThan(15);
    const gap = (l: ReturnType<typeof look>) => distance(l("metatarsal1_head_L"), l("hallux_base_L"));
    expect(Math.abs(gap(look(halluxValgus("L", m))) - gap(look()))).toBeLessThan(1.5);
  });

  it("two plate screws lie on each side of the osteotomy", () => {
    const spec = halluxValgus("L", { correction: 10 })[0];
    const f = limbAxes(atlas, spec.frame!)!;
    expect([1, 2, 4, 5].map((i) => fragmentAt(spec, f, atlas.landmark(`metatarsal1_plate${i}_L`).position))).toEqual([1, 1, 0, 0]);
    expect([1, 2, 4, 5].map((i) => fragmentAt(spec, f, atlas.landmark(`metatarsal1_plate${i}_tip_L`).position))).toEqual([1, 1, 0, 0]);
  });
});
