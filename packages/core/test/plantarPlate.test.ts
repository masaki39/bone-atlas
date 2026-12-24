import { describe, expect, it } from "vitest";
import { fromLocal, toLocal } from "../src/anatomy";
import type { Local } from "../src/anatomy";
import { fractureAxes, fracturedPoint, PLANTAR_PLATE, PLANTAR_PLATE_TUNNELS, plantarPlateTear, WEIL_SCREW } from "../src/fracture";
import type { Side } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

describe.each(["L", "R"] as Side[])("第2趾の足底板 (%s)", (side) => {
  const [head, toe] = [`metatarsal2_${side}`, `toe2_${side}`];
  const f = fractureAxes(atlas, plantarPlateTear(side, { toe: 1 })[0])!;
  const move = (specs: ReturnType<typeof plantarPlateTear>, bone: string, p: Local) => toLocal(f, fracturedPoint(specs, atlas, bone, fromLocal(f, p)));
  it("足底板は長さ 17〜26 mm で、骨の外を通る", () => {
    const len = PLANTAR_PLATE.slice(1).reduce((sum, p, i) => sum + Math.hypot(...p.map((v, k) => v - PLANTAR_PLATE[i][k])), 0);
    expect(len).toBeGreaterThan(17);
    expect(len).toBeLessThan(26);
    for (const p of PLANTAR_PLATE) for (const b of [head, toe]) expect(insideMesh(geometry(b), fromLocal(f, p)), String(p)).toBe(false);
  });
  it("断裂では趾が背側へ浮き、母趾の側へ傾く", () => {
    const tip: Local = [8, 11, 30];
    const q = move(plantarPlateTear(side, { toe: 1 }), toe, tip);
    expect(q[1]).toBeGreaterThan(tip[1] + 8);
    expect(q[0]).toBeLessThan(tip[0] - 3);
  });
  it("ワイル骨切りで骨頭と趾が同じだけ近位へ動き、骨幹は動かない", () => {
    const specs = plantarPlateTear(side, { weil: true });
    const [a, b] = [move(specs, head, [0, -3, 3]), move(specs, toe, [3, 4, 12])];
    expect(a[2]).toBeCloseTo(3 - 3 * 0.8417, 3);
    expect(b[2]).toBeCloseTo(12 - 3 * 0.8417, 3);
    expect(move(specs, head, [0, 4, -20])[2]).toBeCloseTo(-20, 6);
  });
  it("スクリューはずらした骨頭の中で終わり、骨孔は基節骨の中を通る", () => {
    const tip = WEIL_SCREW[1];
    expect(insideMesh(geometry(head), fromLocal(f, [tip[0], tip[1] + 3 * 0.54, tip[2] + 3 * 0.8417]))).toBe(true);
    for (const [low, high] of PLANTAR_PLATE_TUNNELS) expect(insideMesh(geometry(toe), fromLocal(f, low.map((v, i) => (v + high[i]) / 2) as Local))).toBe(true);
  });
});
