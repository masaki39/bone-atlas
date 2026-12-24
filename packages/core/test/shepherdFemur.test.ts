import { describe, expect, it } from "vitest";
import { toLocal } from "../src/anatomy";
import { fragmentAt, fracturedPoint, limbAxes, shepherdFemur } from "../src/fracture";
import { neckShaftAngle } from "../src/measures";
import type { Vec3 } from "../src/types";
import { atlas, geometry } from "./helpers";

for (const side of ["L", "R"] as const) {
  describe(`羊飼いの杖変形 ${side}`, () => {
    const bone = `femur_${side}`;
    const f = limbAxes(atlas, bone)!;
    const mark = (id: string) => atlas.landmark(id)!.position as Vec3;
    const angle = (stage?: "cut" | "closed") => neckShaftAngle((id) => fracturedPoint([shepherdFemur(side, stage)], atlas, bone, mark(id)), side);
    it("骨頭は寛骨臼に残り、頸体角が 85〜105° まで減って、膝が上がる", () => {
      const spec = shepherdFemur(side);
      const head = mark(`femoral_head_center_${side}`);
      const moved = fracturedPoint([spec], atlas, bone, head);
      expect(Math.hypot(...moved.map((v, i) => v - head[i]))).toBeLessThan(1.5);
      expect(angle()).toBeGreaterThan(85);
      expect(angle()).toBeLessThan(105);
      const g = geometry(bone);
      const lowest = (s?: typeof spec) => {
        let y = Infinity;
        for (let i = 0; i < g.positions.length; i += 3) {
          const p: Vec3 = [g.positions[i], g.positions[i + 1], g.positions[i + 2]];
          y = Math.min(y, (s ? fracturedPoint([s], atlas, bone, p) : p)[1]);
        }
        return y;
      };
      expect(lowest(spec)).toBeGreaterThan(lowest() + 10);
    });
    it("抜くくさびは外側だけにあり、閉じると頸体角が 120〜135° に戻る", () => {
      const spec = shepherdFemur(side, "cut");
      const g = geometry(bone);
      const removed = spec.fragments.map((x, i) => (x.removed ? i : -1)).filter((i) => i >= 0);
      expect(removed).toHaveLength(2);
      const whole = shepherdFemur(side);
      let [wedge, medial] = [0, 0];
      const bare = { ...spec, fragments: [{ planes: [] }] };
      for (let i = 0; i < g.positions.length; i += 3) {
        const p: Vec3 = [g.positions[i], g.positions[i + 1], g.positions[i + 2]];
        if (!removed.includes(fragmentAt(spec, f, fracturedPoint([bare], atlas, bone, p)))) continue;
        wedge++;
        if (toLocal(f, p)[0] < -23) medial++;
      }
      expect(whole.fragments.some((x) => x.removed)).toBe(false);
      expect(wedge).toBeGreaterThan(5);
      expect(medial).toBe(0);
      expect(angle("closed")).toBeGreaterThan(120);
      expect(angle("closed")).toBeLessThan(135);
    });
  });
}
