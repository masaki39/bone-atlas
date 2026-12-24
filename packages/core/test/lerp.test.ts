import { describe, expect, it } from "vitest";
import { fracturedPoint, lerpFractures } from "../src/fracture";
import { SCENARIOS, scenarioStages } from "../src/scenarios";
import type { FractureSpec } from "../src/scene";
import { atlas } from "./helpers";

describe("lerpFractures", () => {
  it("starts and ends where the two states are, even when the pivots differ", () => {
    const from: FractureSpec[] = [{ bone: "femur_L", fragments: [{ planes: [], pivot: [10, 20, 5], rotate: [20, -30, 15], shift: [3, 0, 1] }] }];
    const to: FractureSpec[] = [{ bone: "femur_L", fragments: [{ planes: [], pivot: [-40, 90, 0], rotate: [0, 10, -25], shift: [0, 4, 0] }] }];
    const p = [...atlas.landmarks.values()].find((l) => l.bone === "femur_L")!.position;
    const at = (s: FractureSpec[]) => fracturedPoint(s, atlas, "femur_L", p);
    for (const [t, s] of [[0, from], [1, to]] as const) at(lerpFractures(from, to, t)).forEach((v, i) => expect(v).toBeCloseTo(at(s)[i], 6));
  });

  it("no bone that stays whole jumps at the start of a movement", () => {
    const bad: string[] = [];
    const whole = (s?: FractureSpec) => !s || (s.fragments.length === 1 && !s.fragments[0].planes.length);
    for (const s of SCENARIOS) {
      const st = scenarioStages(s);
      st.slice(1).forEach((to, i) => {
        const [a, b] = [st[i].fractures ?? [], to.fractures ?? []];
        const start = lerpFractures(a, b, 0);
        for (const { bone } of start) {
          if (![a, b].every((x) => whole(x.find((y) => y.bone === bone)))) continue;
          for (const l of [...atlas.landmarks.values()].filter((l) => l.bone === bone).slice(0, 3)) {
            const [p, q] = [a, start].map((x) => fracturedPoint(x, atlas, bone, l.position));
            if (Math.hypot(...p.map((v, k) => v - q[k])) > 0.01) bad.push(`${s.id} ${i + 1} ${bone}`);
          }
        }
      });
    }
    expect([...new Set(bad)]).toEqual([]);
  });
});
