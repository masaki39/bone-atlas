import { describe, expect, it } from "vitest";
import { fromLocal, type Local, type VertebraFrame } from "../src/anatomy";
import { classifyPoint, PARS_GAP } from "../src/deform";
import type { CutSpec } from "../src/scene";

// 腰椎くらいの寸法の、軸がそろった椎骨。
const f: VertebraFrame = {
  bone: "L5",
  origin: [0, 0, 0],
  left: [1, 0, 0],
  up: [0, 1, 0],
  ant: [0, 0, 1],
  height: 30,
  depth: 35,
  halfWidth: 25,
  uSup: 15,
  uInf: -15,
  aAnt: 17.5,
  aPost: -17.5,
  aCanalPost: -32,
  laminaHalf: 12,
};
const cut: CutSpec = { bone: "L5", kind: "parsDefect" };
const at = (p: Local) => classifyPoint(cut, f, fromLocal(f, p));

describe("parsDefect", () => {
  const l = f.laminaHalf; // 関節突起間部の外側
  const u = f.uInf + 0.35 * f.height;
  const edge = f.aCanalPost + 2; // 取り残される椎弓との境目

  it("removes only a narrow slit across the pars", () => {
    expect(at([l, u, edge + 0.5])).toBe("removed");
    expect(at([-l, u, edge + PARS_GAP - 0.5])).toBe("removed");
    expect(at([l, u, edge + PARS_GAP + 0.5])).toBe("keep");
    expect(at([l, u, edge + 6])).toBe("keep");
    expect(PARS_GAP).toBeLessThanOrEqual(4);
  });

  it("leaves the posterior lamina loose with the lower segment", () => {
    expect(at([0, u, f.aCanalPost - 5])).toBe("lowerSeg");
    expect(at([l, u, edge - 0.5])).toBe("lowerSeg");
    expect(at([l, f.uInf, f.aCanalPost + 6])).toBe("lowerSeg");
  });

  it("keeps the vertebral body", () => {
    expect(at([0, 0, 0])).toBe("keep");
  });
});
