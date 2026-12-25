import { describe, expect, it } from "vitest";
import { fromLocal, toLocal, vertebraFrame, type Local } from "../src/anatomy";
import { morphPoint } from "../src/deform";
import { atlas } from "./helpers";

describe("narrowCanal (短く、間の狭い椎弓根)", () => {
  const f = vertebraFrame(atlas, "L5")!;
  const at = (p: Local) => toLocal(f, morphPoint({ bone: "L5", kind: "narrowCanal", amount: 0.3, halfWidth: 9 }, f, fromLocal(f, p)));
  const canal = f.aPost - f.aCanalPost;

  it("椎弓が前へ寄り、内側の壁が正中へ寄る", () => {
    const [l, , a] = at([f.laminaHalf, 0, f.aCanalPost]);
    expect(l).toBeCloseTo(9, 3);
    expect(a - f.aCanalPost).toBeCloseTo(0.3 * canal, 3);
  });
  it("椎体の前は動かず、棘突起は細くならない", () => {
    expect(at([f.halfWidth, 0, 0])[0]).toBeCloseTo(f.halfWidth, 5);
    expect(at([3, 0, f.aCanalPost - 20])[0]).toBeCloseTo(3, 5);
  });
  it("左右の並びが入れ替わらない", () => {
    const x = Array.from({ length: 60 }, (_, i) => at([i, 0, f.aCanalPost])[0]);
    for (let i = 1; i < x.length; i++) expect(x[i]).toBeGreaterThan(x[i - 1]);
  });
});
