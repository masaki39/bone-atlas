import { describe, expect, it } from "vitest";
import { MEASURE_BY_ID } from "../src/measures";
import { fracturedPoint, openBookInjury } from "../src/fracture";
import type { Vec3 } from "../src/types";
import { distance } from "../src/vec";
import { atlas } from "./helpers";

const rest = (id: string) => atlas.landmark(id).position;

describe("オープンブック型の骨盤輪損傷と創外固定", () => {
  it.each(["L", "R"] as const)("恥骨結合が 2.5 cm より広く開き、仙腸関節の後ろはほとんど動かない (%s)", (s) => {
    const spec = openBookInjury(s, 14);
    const at = (id: string): Vec3 => (atlas.landmark(id).bone === `hip_${s}` ? fracturedPoint(spec, atlas, `hip_${s}`, rest(id)) : rest(id));
    const gap = MEASURE_BY_ID.PSD.compute;
    // 上縁の目印は正常でも 13 mm ほど離れているので、増えた分で見る
    expect(gap(at) - gap(rest)).toBeGreaterThan(25);
    expect(gap(at) - gap(rest)).toBeLessThan(32);
    expect(distance(at(`PSIS_${s}`), rest(`PSIS_${s}`))).toBeLessThan(8);
    // 上下にはずれない
    expect(Math.abs(at(`symphysis_sup_${s}`)[1] - rest(`symphysis_sup_${s}`)[1])).toBeLessThan(1);
  });

  it.each(["L", "R"] as const)("ピンは股関節の上から後ろ上へ入り、骨に収まる (%s)", (s) => {
    const [entry, tip, end, head] = [`pelvic_fixator_entry_${s}`, `pelvic_fixator_tip_${s}`, `pelvic_fixator_end_${s}`, `femoral_head_center_${s}`].map(rest);
    expect(atlas.landmark(`pelvic_fixator_entry_${s}`).meta!.clearance).toBeGreaterThan(3);
    expect(distance(entry, tip)).toBeCloseTo(70, 1);
    expect(tip[2]).toBeLessThan(entry[2] - 40);
    expect(Math.abs(tip[0])).toBeLessThan(Math.abs(entry[0]));
    expect(end[2]).toBeGreaterThan(entry[2] + 60);
    // 骨頭 (半径 24 mm ほど) と軟骨から離れて通る
    const d = Array.from({ length: 71 }, (_, i) => distance(head, entry.map((v, k) => v + ((tip[k] - v) * i) / 70) as Vec3));
    expect(Math.min(...d)).toBeGreaterThan(33);
  });
});
