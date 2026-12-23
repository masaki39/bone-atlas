import { describe, expect, it } from "vitest";
import { fractureAxes, fragmentAt, fracturedPoint, hammertoe, limbAxes } from "../src/fracture";
import { fromLocal, toLocal } from "../src/anatomy";
import { SCENARIOS } from "../src/scenarios";
import { distance } from "../src/vec";
import type { Vec3 } from "../src/types";
import { atlas, geometry } from "./helpers";

describe("hammertoe", () => {
  const find = (id: string) => SCENARIOS.find((s) => s.id === id)!;
  /** 趾の先端 (いちばん遠位の頂点) */
  const tip = (s: string): Vec3 => {
    const f = limbAxes(atlas, `toe2Axis_${s}`)!;
    const P = geometry(`toe2_${s}`).positions;
    let best: Vec3 = [0, 0, 0];
    let far = -Infinity;
    for (let i = 0; i < P.length; i += 3) {
      const p: Vec3 = [P[i], P[i + 1], P[i + 2]];
      const a = toLocal(f, p)[2];
      if (a > far) [far, best] = [a, p];
    }
    return best;
  };

  it.each(["L", "R"] as const)("PIP 関節が上がり、趾の先は近づいて下を向く (%s)", (s) => {
    const f = limbAxes(atlas, `toe2Axis_${s}`)!;
    const bent = hammertoe(s, { mtp: 28, pip: 65, dip: 12 });
    const at = (p: Vec3) => toLocal(f, fracturedPoint([bent], atlas, `toe2_${s}`, p));
    const pip = fromLocal(f, [2, 0.6, 30]);
    const end = tip(s);
    expect(at(pip)[1]).toBeGreaterThan(12);
    expect(at(end)[1]).toBeLessThan(at(pip)[1] - 12);
    expect(at(end)[2]).toBeLessThan(toLocal(f, end)[2] - 5);
  });

  it.each(["L", "R"] as const)("固定では 6 mm 短くなり、鋼線は骨の中を通る (%s)", (s) => {
    const fused = hammertoe(s, { fused: true });
    const end = tip(s);
    expect(distance(end, fracturedPoint([fused], atlas, `toe2_${s}`, end))).toBeCloseTo(6, 3);
    const f = fractureAxes(atlas, fused)!;
    expect(fused.fragments[fragmentAt(fused, f, fromLocal(f, [2, 0.6, 34]))].removed).toBe(true);
    expect(atlas.landmark(`hammertoe_wire_${s}`).meta!.clearance).toBeGreaterThan(0.8 + 0.4);
  });

  it("手術は変形した状態から始まる", () => {
    const op = find("hammertoe-pip-arthrodesis");
    expect(op.before).toEqual(find("hammertoe").after);
    expect(op.after.implants!.map((i) => i.kind)).toEqual(["hammertoeWire"]);
  });
});
