import { describe, expect, it } from "vitest";
import { DISSOLVE, dissolveSpan, timeline } from "../src/three/timeline";

describe("timeline", () => {
  it("dissolves, moves, then dissolves again, with no step between them", () => {
    expect(timeline(DISSOLVE - 1e-6, DISSOLVE)).toMatchObject({ part: "start", at: expect.closeTo(1, 4) });
    expect(timeline(DISSOLVE + 1e-6, DISSOLVE)).toMatchObject({ part: "move", at: expect.closeTo(0, 4) });
    expect(timeline(0.5, DISSOLVE)).toEqual({ part: "move", at: 0.5 });
    expect(timeline(1 - DISSOLVE - 1e-6, DISSOLVE)).toMatchObject({ part: "move", at: expect.closeTo(1, 4) });
    expect(timeline(1 - DISSOLVE + 1e-6, DISSOLVE)).toMatchObject({ part: "end", at: expect.closeTo(0, 4) });
    expect(timeline(1 - 1e-6, DISSOLVE)).toMatchObject({ part: "end", at: expect.closeTo(1, 4) });
  });

  it("only moves when nothing but the pose differs", () => {
    const a = { ghost: ["hip_L"], pose: { pelvicTilt: 0 } };
    expect(dissolveSpan(a, { ...a, pose: { pelvicTilt: 10 } }, false)).toBe(0);
    expect(dissolveSpan(a, { ghost: [], pose: { pelvicTilt: 10 } }, false)).toBe(DISSOLVE);
    // 動くものがなければ溶け込みだけにする
    expect(dissolveSpan(a, { ...a, ghost: [] }, false)).toBe(0.5);
    expect(dissolveSpan(a, { ...a, ghost: [] }, true)).toBe(DISSOLVE);
    expect(timeline(0.5, 0.5)).toEqual({ part: "move", at: 1 });
    expect(timeline(1e-6, 0).part).toBe("move");
    expect(timeline(1 - 1e-6, 0).part).toBe("move");
  });

  it("never goes back", () => {
    const place = (t: number) => {
      const { part, at } = timeline(t, DISSOLVE);
      return ["start", "move", "end"].indexOf(part) + at;
    };
    for (let i = 1; i < 200; i++) expect(place(i / 200)).toBeGreaterThanOrEqual(place((i - 1) / 200) - 1e-9);
  });
});
