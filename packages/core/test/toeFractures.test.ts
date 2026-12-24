import { describe, expect, it } from "vitest";
import { toLocal } from "../src/anatomy";
import { BUDDY_TAPE, fracturedPoint, HALLUX_FRACTURE, HALLUX_WIRES, halluxPhalanxFracture, limbAxes, littleToeFracture } from "../src/fracture";
import { fromLocal } from "../src/anatomy";
import type { Vec3 } from "../src/types";
import { atlas, geometry, signedDepth } from "./helpers";

const ray5 = limbAxes(atlas, "ray5_L")!;
const mtp1 = limbAxes(atlas, "mtp1_L")!;
const vertices = (bone: string): Vec3[] => {
  const p = geometry(bone).positions;
  return Array.from({ length: p.length / 3 }, (_, i) => [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]]);
};

describe("足趾の骨折", () => {
  it("小趾は骨折線より先だけが外へ動き、整復で元へ戻る", () => {
    const f = littleToeFracture("L", { lateral: 28, dorsal: 6 });
    const at = (a: number): Vec3 => fromLocal(ray5, [0.5, 3, a]) as Vec3;
    const move = (a: number) => toLocal(ray5, fracturedPoint([f], atlas, "toe5_L", at(a)))[0] - 0.5;
    expect(move(74)).toBeCloseTo(0);
    expect(move(106)).toBeGreaterThan(8);
    fracturedPoint([littleToeFracture("L")], atlas, "toe5_L", at(106)).forEach((x, i) => expect(x).toBeCloseTo(at(106)[i]));
  });

  it("テープは第4・第5趾の骨を両方とも囲む", () => {
    for (const { a, hull } of BUDDY_TAPE) {
      for (const bone of ["toe4_L", "toe5_L"]) {
        const inside = vertices(bone).map((p) => toLocal(ray5, p)).filter((p) => p[2] > a[0] && p[2] < a[1]);
        expect(inside.length, bone).toBeGreaterThan(5);
        for (const [l, u] of inside) {
          // 反時計回りの輪郭の、どの辺でも内側 (0.6 mm までの丸めを許す)
          hull.forEach((p, i) => {
            const q = hull[(i + 1) % hull.length];
            const d = ((q[0] - p[0]) * (u - p[1]) - (q[1] - p[1]) * (l - p[0])) / Math.hypot(q[0] - p[0], q[1] - p[1]);
            expect(d, `${bone} ${l},${u}`).toBeGreaterThan(-0.6);
          });
        }
      }
    }
  });

  it("母趾は骨折線より先が外へ倒れて背側へ反る", () => {
    const f = halluxPhalanxFracture("L", { lateral: 16, dorsal: 14, short: 2 });
    const p: Vec3 = [16, 14, 56];
    const q = toLocal(mtp1, fracturedPoint([f], atlas, "toe1_L", fromLocal(mtp1, p) as Vec3));
    expect(q[0]).toBeGreaterThan(p[0] + 6);
    expect(q[1]).toBeGreaterThan(p[1] + 6);
  });

  it("2 本の鋼線は骨折線を越え、骨の中を通り、ぶつからない", () => {
    const toe = geometry("toe1_L");
    const on = (i: 1 | 2, t: number) => HALLUX_WIRES[i][0].map((x, k) => x + (HALLUX_WIRES[i][1][k] - x) * t) as Vec3;
    const beyond = (p: Vec3) => p.reduce((s, x, k) => s + x * HALLUX_FRACTURE.n[k], 0) > HALLUX_FRACTURE.k;
    for (const i of [1, 2] as const) {
      expect(beyond(on(i, 0))).toBe(false);
      expect(beyond(on(i, 1))).toBe(true);
      for (let t = 0.15; t <= 1; t += 0.05) expect(signedDepth(toe, fromLocal(mtp1, on(i, t)) as Vec3), `${i} ${t}`).toBeGreaterThan(0.7);
    }
    let gap = Infinity;
    for (let s = 0; s <= 1; s += 0.02) for (let t = 0; t <= 1; t += 0.02) gap = Math.min(gap, Math.hypot(...on(1, s).map((x, k) => x - on(2, t)[k])));
    expect(gap).toBeGreaterThan(1.4);
  });
});
