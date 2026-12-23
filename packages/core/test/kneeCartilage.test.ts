import { describe, expect, it } from "vitest";
import { fractureAxes, fracturedPoint, fragmentAt, kneeOsteochondralAutograft, kneeOsteonecrosis, kneePoint } from "../src/fracture";
import type { FractureSpec, Vec3 } from "../src";
import { distance } from "../src/vec";
import { atlas, geometry } from "./helpers";

for (const s of ["L", "R"] as const) {
  const axes = (spec: FractureSpec) => fractureAxes(atlas, spec)!;
  /** 膝の向き (外側・近位・前、膝の中心から mm) で書いた点の、体の座標 */
  const world = (spec: FractureSpec, q: Vec3): Vec3 => {
    const [f, p] = [axes(spec), kneePoint(q)];
    return [0, 1, 2].map((i) => f.origin[i] + f.left[i] * p[0] + f.up[i] * p[1] + f.ant[i] * p[2]) as Vec3;
  };
  const vertices = (spec: FractureSpec, index: number): Vec3[] => {
    const { positions: p } = geometry(`femur_${s}`);
    return Array.from({ length: p.length / 3 }, (_, i): Vec3 => [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]]).filter((q) => fragmentAt(spec, axes(spec), q) === index);
  };

  describe(`大腿骨顆部骨壊死 (${s})`, () => {
    const spec = kneeOsteonecrosis(s, 3);
    it("病巣は内側顆の荷重面だけにある", () => {
      const lesion = vertices(spec, 0);
      expect(lesion.length).toBeGreaterThan(3);
      const c = atlas.landmark(`knee_center_${s}`).position;
      for (const q of lesion) expect(Math.abs(q[0])).toBeLessThan(Math.abs(c[0]) - 8);
      for (const id of ["medial_epicondyle", "lateral_epicondyle"]) expect(fragmentAt(spec, axes(spec), atlas.landmark(`${id}_${s}`).position)).toBe(2);
    });
    it("潰れると関節面が 3 mm 近位へ沈む", () => {
      const p = world(spec, [-21, 8, -2]);
      const q = fracturedPoint([spec], atlas, `femur_${s}`, p);
      expect(distance(p, q)).toBeCloseTo(3, 1);
      expect(q[1]).toBeGreaterThan(p[1] + 2.8);
    });
  });

  describe(`骨軟骨柱移植 (${s})`, () => {
    it("滑車の柱の頭が、傷の所のもとの関節面に、面を下に向けて収まる", () => {
      const [cored, grafted, intact] = (["cored", "grafted", "intact"] as const).map((x) => kneeOsteochondralAutograft(s, x));
      const move = (spec: FractureSpec, q: Vec3) => fracturedPoint([spec], atlas, `femur_${s}`, world(spec, q));
      // 柱の頭と、10 mm 奥の点
      const [head, deep] = [move(grafted, [21, 36.5, 30.8]), move(grafted, [21, 36.5, 20.9])];
      expect(distance(head, move(intact, [-19, 8.2, 4.3]))).toBeLessThan(0.3);
      expect(distance(deep, move(intact, [-19, 18.1, 4.3]))).toBeLessThan(0.3);
      // 抜いたときは骨の外へ
      expect(distance(move(cored, [21, 36.5, 30.8]), move(intact, [21, 36.5, 30.8]))).toBeCloseTo(22, 0);
    });
  });
}
