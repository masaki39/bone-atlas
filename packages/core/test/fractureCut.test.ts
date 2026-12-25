import { expect, it } from "vitest";
import { fractureTree, limbAxes } from "../src/fracture";
import { SCENARIOS, scenarioStages } from "../src/scenarios";
import { cutSolid } from "../src/three/solid";
import { atlas, geometry } from "./helpers";

// 平面の多い骨折 (円柱にくり抜くなど) で、同じ平面を何度も当てると面の数が 100 万を超え、画面が 1 分固まった
it("cutting a bone for a fracture does not blow up the number of triangles", () => {
  const seen = new Set<string>();
  for (const s of SCENARIOS) {
    for (const spec of scenarioStages(s).flatMap((x) => x.fractures ?? [])) {
      const key = JSON.stringify([spec.bone, spec.frame, spec.fragments.map((x) => x.planes)]);
      const tree = fractureTree(spec);
      if (seen.has(key) || typeof tree === "string") continue;
      seen.add(key);
      const g = geometry(spec.bone);
      const parts = cutSolid(g.positions, new Float32Array(g.positions.length), g.index, tree, limbAxes(atlas, spec.frame ?? spec.bone)!);
      const count = [...parts.values()].reduce((n, x) => n + x.getAttribute("position").count / 3, 0);
      expect(count, `${s.id}: ${spec.bone}`).toBeLessThan(g.index.length / 3 + 30_000);
    }
  }
  expect(seen.size).toBeGreaterThan(50);
  // 全症例を切るので、症例が増えるほど長くなる (単独で約 3 秒。ほかのテストと並ぶと 5 秒を超える)
}, 30_000);
