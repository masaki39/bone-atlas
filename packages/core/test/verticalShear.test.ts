import { describe, expect, it } from "vitest";
import { verticalShearInjury } from "../src/fracture";
import { SCENARIOS } from "../src/scenarios";
import { SCREW_DIAMETER } from "../src/scene";
import { posedLookup } from "../src/three/rig";
import type { Vec3 } from "../src/types";
import { atlas } from "./helpers";

describe("垂直剪断型の骨盤輪損傷", () => {
  it("左の半骨盤だけが上へずれ、仙骨と右は動かない", () => {
    const g = posedLookup(atlas, {}, [], verticalShearInjury({ up: 24, back: 6 }));
    const up = (id: string) => g(id)[1] - atlas.landmark(id).position[1];
    expect(up("iliac_crest_top_L")).toBeCloseTo(24, 0);
    for (const id of ["iliac_crest_top_R", "S1_sup_ant", "L5_inf_ant"]) expect(up(id)).toBeCloseTo(0, 6);
  });
});

describe("三角固定", () => {
  it("腸骨へのスクリューと腸骨仙骨スクリューが骨の中でぶつからない", () => {
    const implants = SCENARIOS.find((s) => s.id === "triangular-osteosynthesis")!.after.implants!;
    const iliac = implants.find((i) => i.kind === "screw" && i.bone === "sacrum");
    expect(iliac).toMatchObject({ technique: "S2AI" });
    const line = (name: string) => ["entry", "tip"].map((e) => atlas.landmark(`${name}_${e}_L`).position);
    const at = ([a, b]: Vec3[], t: number) => a.map((v, i) => v + (b[i] - v) * t);
    const [p, q] = [line("S2AI"), line("iliosacral_screw")];
    let gap = Infinity;
    for (let i = 0; i <= 100; i++) for (let j = 0; j <= 100; j++) gap = Math.min(gap, Math.hypot(...at(p, i / 100).map((v, k) => v - at(q, j / 100)[k])));
    expect(gap).toBeGreaterThan((SCREW_DIAMETER.S2AI + 7.3) / 2 + 2);
  });
});
