import { describe, expect, it } from "vitest";
import { dirFromLocal, toLocal, vertebraFrame } from "../src/anatomy";
import { rayDistances } from "../src/discfit";
import { SCENARIOS } from "../src/scenarios";
import type { Vec3 } from "../src/types";
import { atlas, geometry } from "./helpers";

const axis = (bone: string, side: "L" | "R") => ["entry", "tip"].map((e) => atlas.landmark(`${bone}_screw_${e}_${side}`).position);

describe("lumbar pedicle screws", () => {
  // 椎弓根の水平面での角度の報告 (PMC9121163) の上限
  it.each([["L3", 19], ["L4", 20], ["L5", 32]] as const)("%s: converge no more than the reported pedicle angle (%d°) and do not cross", (bone, limit) => {
    const f = vertebraFrame(atlas, bone)!;
    for (const side of ["L", "R"] as const) {
      const s = side === "L" ? 1 : -1;
      const [e, t] = axis(bone, side).map((p) => toLocal(f, p));
      expect((Math.atan2((e[0] - t[0]) * s, t[2] - e[2]) * 180) / Math.PI).toBeLessThan(limit + 0.5);
      expect(t[0] * s).toBeGreaterThan(4);
      expect(t[2]).toBeLessThan(f.aAnt - 5);
    }
  });

  it("the breach scenario breaks the medial wall by 2–4 mm (Gertzbein-Robbins C)", () => {
    const f = vertebraFrame(atlas, "L4")!;
    const [e, t] = axis("L4", "L");
    const screw = SCENARIOS.find((s) => s.id === "pedicle-screw-breach")!.after.implants!.find((i) => i.kind === "screw" && i.side === "L") as { medialShift: number };
    // 椎弓根のあたりで、軸から内壁までの距離のいちばん短い所
    const wall = Math.min(
      ...Array.from({ length: 41 }, (_, i) => {
        const k = i / 40;
        const p: Vec3 = [e[0] + (t[0] - e[0]) * k, e[1] + (t[1] - e[1]) * k, e[2] + (t[2] - e[2]) * k];
        const a = toLocal(f, p)[2];
        return a > f.aPost - 7 && a < f.aPost ? rayDistances(geometry("L4"), p, dirFromLocal(f, [-1, 0, 0]))[0] : Infinity;
      }),
    );
    const breach = screw.medialShift + 2.5 - wall;
    expect(breach).toBeGreaterThan(2);
    expect(breach).toBeLessThan(4);
  });
});
