import { describe, expect, it } from "vitest";
import { toLocal } from "../src/anatomy";
import { chopartDislocation, fracturedPoint, limbAxes } from "../src/fracture";
import type { Side, Vec3 } from "../src/types";
import { distance } from "../src/vec";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";

const at = (id: string): Vec3 => atlas.landmark(id).position;

describe.each(["L", "R"] as Side[])("ショパール関節の脱臼 (%s)", (side) => {
  const frame = limbAxes(atlas, `heel_${side}`)!;
  const move = (bone: string, p: Vec3, m: Parameters<typeof chopartDislocation>[1]) => fracturedPoint(chopartDislocation(side, m), atlas, `${bone}_${side}`, p);

  it("距骨と踵骨は動かず、舟状骨と立方骨が内側へ動く", () => {
    const bones = chopartDislocation(side, { medial: 1 }).map((s) => s.bone);
    expect(bones).not.toContain(`talus_${side}`);
    expect(bones).not.toContain(`calcaneus_${side}`);
    for (const b of ["navicular", "cuboid"]) {
      const p = Array.from(geometry(`${b}_${side}`).positions);
      const c: Vec3 = [0, 1, 2].map((k) => p.reduce((sum, x, i) => (i % 3 === k ? sum + x : sum), 0) / (p.length / 3)) as Vec3;
      expect(toLocal(frame, move(b, c, { medial: 1 }))[0]).toBeLessThan(toLocal(frame, c)[0] - 15);
    }
  });

  it("整復すると元の位置に戻る", () => {
    const p = at(`metatarsal1_head_${side}`);
    expect(distance(move("metatarsal1", p, {}), p)).toBeLessThan(1e-6);
  });

  // 太さ 1.8 mm の鋼線が、先まで骨の中に収まる
  it.each([["talonavicular_screw1", "talus"], ["talonavicular_screw2", "talus"], ["calcaneocuboid_screw", "cuboid"]])("鋼線 %s の先は %s の中にある", (id, bone) => {
    const tip = at(`${id}_tip_${side}`);
    expect(insideMesh(geometry(`${bone}_${side}`), tip)).toBe(true);
    expect(distanceToSurface(geometry(`${bone}_${side}`), tip)).toBeGreaterThan(0.9);
  });
});
