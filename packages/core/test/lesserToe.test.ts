import { describe, expect, it } from "vitest";
import { flexorPath, onToe, TOE_SHAPES } from "../src/lesserToe";

describe("lesserToe", () => {
  it("曲がる関節の組み合わせが定義どおり", () => {
    const { mallet, hammer, claw } = TOE_SHAPES;
    expect([mallet.mtp, mallet.pip]).toEqual([0, 0]);
    expect(mallet.dip).toBeGreaterThan(0);
    expect(hammer.dip).toBeLessThanOrEqual(0);
    expect(Math.min(claw.mtp, claw.pip, claw.dip)).toBeGreaterThan(0);
  });
  it("付け根が反ると趾は上へ、DIP 関節が曲がると先は下へ動く", () => {
    expect(onToe({ mtp: 30, pip: 0, dip: 0 }, "proximal", [0, 0, 25])[1]).toBeGreaterThan(10);
    expect(onToe(TOE_SHAPES.mallet, "distal", [2, 0, 60])[1]).toBeLessThan(-8);
  });
  it("切った腱は 2 本に分かれ、間があく", () => {
    const [near, far] = flexorPath(TOE_SHAPES.normal, true);
    expect(far[0][2] - near.at(-1)![2]).toBeGreaterThan(8);
    expect(flexorPath(TOE_SHAPES.normal)).toHaveLength(1);
  });
});
