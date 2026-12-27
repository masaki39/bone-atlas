import { describe, expect, it } from "vitest";
import { bendPoint, fractureAxes, fragmentAt, fracturedPoint, limbAxes, salterOsteotomy } from "../src/fracture";
import { fromLocal, toLocal } from "../src/anatomy";
import { lateralCenterEdge } from "../src/measures";
import { distance } from "../src/vec";
import type { Vec3 } from "../src/types";
import { atlas, geometry, signedDepth } from "./helpers";

const SIDES = ["L", "R"] as const;
const at = (side: "L" | "R", angle: number, dysplasia = 20) => {
  const specs = salterOsteotomy(side, { dysplasia, angle });
  return (id: string): Vec3 => {
    const l = atlas.landmark(id);
    return fracturedPoint(specs, atlas, l.bone, l.position);
  };
};

describe("Salter 骨盤骨切り", () => {
  it.each(SIDES)("寛骨臼・坐骨・恥骨が一緒に動き、腸骨の上は残る (%s)", (s) => {
    const spec = salterOsteotomy(s, { dysplasia: 20, angle: 20 })[0];
    const part = (id: string) => fragmentAt(spec, fractureAxes(atlas, spec)!, atlas.landmark(`${id}_${s}`).position);
    for (const id of ["acetabular_edge", "ischial_tuberosity", "ischial_spine", "pubic_tubercle", "symphysis_sup", "AIIS"]) expect(part(id), id).toBe(0); // 下前腸骨棘のすぐ上を切るので、棘は寛骨臼の側に付く
    for (const id of ["ASIS", "PSIS", "iliac_crest_top"]) expect(part(id), id).toBe(1);
  });

  it.each(SIDES)("恥骨結合はほとんど動かず、骨頭は寛骨臼と一緒に動いて、外側の被覆が増える (%s)", (s) => {
    const [before, after] = [at(s, 0), at(s, 20)];
    expect(distance(before(`symphysis_sup_${s}`), after(`symphysis_sup_${s}`))).toBeLessThan(2);
    // 大腿骨は大腿骨の座標系で動かすので、骨盤の座標系との傾きの分だけわずかにずれる
    expect(Math.abs(distance(after(`acetabular_edge_${s}`), after(`femoral_head_center_${s}`)) - distance(before(`acetabular_edge_${s}`), before(`femoral_head_center_${s}`)))).toBeLessThan(1);
    expect(lateralCenterEdge(after, s) - lateralCenterEdge(before, s)).toBeGreaterThan(8);
    // 切り口の前が開く (下前腸骨棘の下)
    const f = limbAxes(atlas, `hip_${s}`)!;
    const spec = salterOsteotomy(s, { dysplasia: 0, angle: 20 });
    const front = fromLocal(f, [18, 47, 35]);
    const moved = toLocal(f, fracturedPoint(spec, atlas, `hip_${s}`, front));
    expect(moved[1]).toBeLessThan(47 - 15);
    expect(moved[0]).toBeGreaterThan(18); // 外側へ
  });

  it.each(SIDES)("鋼線は骨か移植骨の中を通り、関節に入らない (%s)", (s) => {
    const specs = salterOsteotomy(s, { dysplasia: 20, angle: 20 });
    const [spec] = specs;
    const f = limbAxes(atlas, `hip_${s}`)!;
    const bent = (id: string) => bendPoint(spec, f, atlas.landmark(id).position);
    // 骨の面を手術後の位置へ動かして、点から面までの距離と内外を調べる
    const g = geometry(`hip_${s}`);
    const P = new Float32Array(g.positions.length);
    for (let i = 0; i < P.length; i += 3) P.set(fracturedPoint(specs, atlas, `hip_${s}`, [g.positions[i], g.positions[i + 1], g.positions[i + 2]]), i);
    const head = fracturedPoint(specs, atlas, `femur_${s}`, atlas.landmark(`femoral_head_center_${s}`).position);
    for (const i of [1, 2]) {
      const [a, b] = [bent(`salter_wire${i}_tip_${s}`), bent(`salter_wire${i}_${s}`)];
      expect(atlas.landmark(`salter_wire${i}_tip_${s}`).meta?.clearance).toBeGreaterThan(1.5);
      for (let t = 0; t <= 1; t += 0.05) {
        const p = a.map((x, k) => x + (b[k] - x) * t) as Vec3;
        expect(distance(p, head)).toBeGreaterThan(27);
      }
      // 先は寛骨臼の側の骨片の中
      expect(signedDepth({ ...g, positions: P }, b)).toBeGreaterThan(1.5);
    }
  });
});
