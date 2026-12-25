import { BREACH, WALL_MARGIN } from "../src/scenarios/pedicleScrew";
import { describe, expect, it } from "vitest";
import { dirFromLocal, toLocal, vertebraFrame } from "../src/anatomy";
import { rayDistances } from "../src/discfit";
import { SCENARIOS } from "../src/scenarios";
import type { Vec3 } from "../src/types";
import { atlas, distanceToSurface, geometry } from "./helpers";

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

  // PMC6286901: 内側 23–35°、長さ 37–51 mm
  it("S1: 23–35° medial, 37–51 mm long, and the tips do not cross", () => {
    const [ant, post] = ["S1_sup_ant", "S1_sup_post"].map((id) => atlas.landmark(id).position);
    const n = Math.hypot(ant[1] - post[1], ant[2] - post[2]);
    for (const side of ["L", "R"] as const) {
      const s = side === "L" ? 1 : -1;
      const [e, t] = axis("S1", side);
      const d = t.map((x, i) => x - e[i]);
      const forward = (d[1] * (ant[1] - post[1]) + d[2] * (ant[2] - post[2])) / n;
      const medial = (Math.atan2(-d[0] * s, forward) * 180) / Math.PI;
      expect(medial).toBeGreaterThan(23);
      expect(medial).toBeLessThan(35.5);
      expect(Math.hypot(...d)).toBeGreaterThan(37);
      expect(Math.hypot(...d)).toBeLessThan(51);
      expect((t[0] - ant[0]) * s).toBeGreaterThan(3);
    }
  });

  it("the Gertzbein-Robbins stages break the medial wall by the amount of each grade", () => {
    const f = vertebraFrame(atlas, "L4")!;
    const [e, t] = axis("L4", "L");
    const wall = Math.min(
      ...Array.from({ length: 41 }, (_, i) => {
        const k = i / 40;
        const p: Vec3 = [e[0] + (t[0] - e[0]) * k, e[1] + (t[1] - e[1]) * k, e[2] + (t[2] - e[2]) * k];
        const a = toLocal(f, p)[2];
        return a > f.aPost - 7 && a < f.aPost ? rayDistances(geometry("L4"), p, dirFromLocal(f, [-1, 0, 0]))[0] : Infinity;
      }),
    );
    const range = { B: [0, 2], C: [2, 4], D: [4, 6], E: [6, 9] } as const;
    for (const [grade, [low, high]] of Object.entries(range)) {
      const breach = BREACH[grade as keyof typeof range] + WALL_MARGIN + 2.5 - wall;
      expect(breach, grade).toBeGreaterThan(low);
      expect(breach, grade).toBeLessThan(high);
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

describe("cervical pedicle screws and the vertebral artery", () => {
  /** スクリューの軸から椎骨動脈の面までの、いちばん短い距離 */
  const gap = (side: "L" | "R", medialShift = 0) => {
    const f = vertebraFrame(atlas, "C5")!;
    const move = dirFromLocal(f, [(side === "L" ? -1 : 1) * medialShift, 0, 0]);
    const [e, t] = axis("C5", side).map((p) => p.map((x, i) => x + move[i]) as Vec3);
    const artery = geometry(`vertebral_artery_${side}`);
    return Math.min(...Array.from({ length: 31 }, (_, i) => distanceToSurface(artery, e.map((x, j) => x + ((t[j] - x) * i) / 30) as Vec3)));
  };

  it("a correct C5 screw (3.5 mm) stays clear of the artery on both sides", () => {
    for (const side of ["L", "R"] as const) expect(gap(side)).toBeGreaterThan(1.75 + 1);
  });

  it("the breach scenario touches the artery on the left", () => {
    const screw = SCENARIOS.find((s) => s.id === "cervical-pedicle-screw-breach")!.after.implants!.find((i) => i.kind === "screw" && i.side === "L") as { medialShift: number };
    expect(screw.medialShift).toBeLessThan(0);
    expect(gap("L", screw.medialShift)).toBeLessThan(1.75);
  });

  it("C1 lateral mass and C2 pedicle screws of the C1–C2 fusion stay at least 5 mm from the artery (axis to vessel)", () => {
    for (const side of ["L", "R"] as const) {
      const artery = geometry(`vertebral_artery_${side}`);
      for (const [a, b] of [[`C2_screw_entry_${side}`, `C2_screw_tip_${side}`], [`C1_lateral_mass_${side}`, `C1_lms_tip_${side}`]]) {
        const [e, t] = [a, b].map((id) => atlas.landmark(id).position);
        const d = Math.min(...Array.from({ length: 31 }, (_, i) => distanceToSurface(artery, e.map((x, j) => x + ((t[j] - x) * i) / 30) as Vec3)));
        expect(d).toBeGreaterThan(5);
      }
    }
  });

  it("the C5 corpectomy trough stays medial to both arteries", () => {
    const cut = SCENARIOS.find((s) => s.id === "accf")!.after.cuts![0] as { halfWidth: number };
    const c = atlas.landmark("C5_body_center").position;
    for (const side of ["L", "R"] as const) {
      const { positions: p } = geometry(`vertebral_artery_${side}`);
      let inner = Infinity;
      for (let i = 0; i < p.length; i += 3) if (Math.abs(p[i + 1] - c[1]) < 4) inner = Math.min(inner, Math.abs(p[i] - c[0]));
      expect(inner).toBeGreaterThan(cut.halfWidth + 3);
    }
  });
});
