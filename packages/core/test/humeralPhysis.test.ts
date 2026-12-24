import { describe, expect, it } from "vitest";
import { fromLocal } from "../src/anatomy";
import { fractureAxes, fragmentAt, HUMERAL_ELASTIC_NAILS, proximalHumeralPhysealFracture } from "../src/fracture";
import { posedLookup } from "../src/three/rig";
import type { Side } from "../src/types";
import { atlas } from "./helpers";

describe.each(["L", "R"] as Side[])("上腕骨近位の骨端線損傷 (%s)", (side) => {
  const specs = proximalHumeralPhysealFracture(side, { front: 20, medial: 6, angle: 18 });
  const f = fractureAxes(atlas, specs[0])!;
  it("大結節と骨頭は残り、骨幹が前腕といっしょに動く", () => {
    const g = posedLookup(atlas, {}, [], specs);
    const move = (id: string) => g(`${id}_${side}`).map((v, i) => v - atlas.landmark(`${id}_${side}`).position[i]);
    for (const id of ["greater_tuberosity", "humeral_head_apex"]) expect(Math.hypot(...move(id))).toBeLessThan(1e-6);
    const [elbow, ulna] = [move("humeral_epicondyle_lateral"), move("olecranon_tip")];
    expect(elbow[2]).toBeLessThan(-30); // 前へ凸に曲がるので、肘はうしろへ
    expect(ulna[2]).toBeLessThan(-30);
  });
  it("骨幹の端は骨幹の幅の 2/3 を超えて前へずれる (Neer-Horwitz IV)、うしろ内側の三角は骨頭に付く", () => {
    expect(fragmentAt(specs[0], f, fromLocal(f, [-2, -24, -8]))).toBe(1);
    expect(fragmentAt(specs[0], f, fromLocal(f, [14, -26, 6]))).toBe(2);
    expect(Math.hypot(20, 6) / 28).toBeGreaterThan(2 / 3);
  });
  it("髄内釘は 2 本とも成長軟骨を越えて骨頭に入る", () => {
    for (const path of HUMERAL_ELASTIC_NAILS) {
      expect(fragmentAt(specs[0], f, fromLocal(f, path[0]))).toBe(2);
      expect(fragmentAt(specs[0], f, fromLocal(f, path.at(-1)!))).toBe(0);
    }
  });
});
