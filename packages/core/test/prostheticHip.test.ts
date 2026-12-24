import { describe, expect, it } from "vitest";
import { prostheticHip } from "../src/fracture";
import { SCENARIOS } from "../src/scenarios";
import { posedLookup } from "../src/three/rig";
import { atlas } from "./helpers";

describe("人工股関節の脱臼", () => {
  it("大腿骨がうしろの上へずれ、膝は前へ出る", () => {
    for (const s of ["L", "R"] as const) {
      const g = posedLookup(atlas, {}, [], [prostheticHip(s, { shift: [10, 20, -45], flexion: 30, adduction: 12, internal: 30 })]);
      const move = (id: string) => g(id).map((x, k) => x - atlas.landmark(id).position[k]);
      const [t, k] = [move(`lesser_trochanter_${s}`), move(`lateral_epicondyle_${s}`)];
      expect(t[1]).toBeGreaterThan(2);
      expect(t[2]).toBeLessThan(-10);
      expect(k[2]).toBeGreaterThan(80);
      // 内転: 膝の側は体の中心へ寄る
      expect(k[0] * (s === "L" ? 1 : -1)).toBeLessThan(-30);
    }
  });

  it("デュアルモビリティの球の直径はカップの内径と合う", () => {
    const { after } = SCENARIOS.find((x) => x.id === "dual-mobility-revision")!;
    const cup = after.implants!.find((x) => x.kind === "acetabularCup")!;
    const head = after.implants!.find((x) => x.kind === "hipHead")!;
    expect(head.dual).toBe(cup.head);
    expect(head.diameter).toBeLessThan(head.dual!);
  });
});
