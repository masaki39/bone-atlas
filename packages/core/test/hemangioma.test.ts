import { describe, expect, it } from "vitest";
import { fromLocal, vertebraFrame } from "../src/anatomy";
import { SCENARIO_BY_ID, scenarioStages } from "../src/scenarios";
import { trabeculae } from "../src/three/soft";
import type { Vec3 } from "../src/types";
import { atlas, geometry, signedDepth } from "./helpers";

describe("椎体の血管腫", () => {
  it("縦の骨梁は、いちばん大きい病変でも T8 の椎体に収まる", () => {
    const f = vertebraFrame(atlas, "T8")!;
    const [h, uc, ac, k] = [f.uSup - f.uInf, (f.uSup + f.uInf) / 2, (f.aAnt + f.aPost) / 2, 1.15];
    const rods = trabeculae([f.halfWidth * 0.72 * k, h * 0.42 * k, f.depth * 0.38 * k] as Vec3);
    expect(rods.length).toBeGreaterThan(12);
    const g = geometry("T8");
    for (const [x, z, half] of rods) for (const s of [-1, 0, 1]) expect(signedDepth(g, fromLocal(f, [x, uc + s * half, ac - 0.12 * f.depth + z])), `${x},${z},${s}`).toBeGreaterThan(-1);
  });

  it("脊髄の圧迫は、硬膜外の病変があるときだけ", () => {
    for (const id of ["vertebral-hemangioma", "vertebral-hemangioma-decompression"])
      for (const s of scenarioStages(SCENARIO_BY_ID[id])) expect(!!s.soft?.cordCompression).toBe(!!s.soft?.masses?.some((m) => m.site === "epidural"));
    expect(SCENARIO_BY_ID["vertebral-hemangioma-decompression"].before).toEqual(SCENARIO_BY_ID["vertebral-hemangioma"].after);
  });
});
