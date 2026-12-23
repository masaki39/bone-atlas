import { describe, expect, it } from "vitest";
import { drawnEstimate } from "../src/estimates";
import { elbowFlexion, fracturedPoint, limbAxes } from "../src/fracture";
import { SCENARIO_BY_ID } from "../src/scenarios";
import { distance } from "../src/vec";
import { atlas } from "./helpers";

const SIDES = ["L", "R"] as const;

describe("変形性肘関節症", () => {
  it.each(SIDES)("曲げると手首が前へ動き、尺骨は滑車から離れない (%s)", (s) => {
    const spec = elbowFlexion(s, 20);
    const at = (id: string) => {
      const l = atlas.landmark(`${id}_${s}`);
      return [l.position, fracturedPoint(spec, atlas, l.bone, l.position)];
    };
    const [p, q] = at("ulnar_styloid");
    expect(q[2] - p[2]).toBeGreaterThan(50);
    // 滑車の中心から切痕の底までの距離は変わらない
    const f = limbAxes(atlas, `elbow_${s}`)!;
    const centre = f.origin.map((v, i) => v + f.up[i] * 3 + f.ant[i] * 11) as [number, number, number];
    const [a, b] = at("trochlear_notch");
    expect(distance(b, centre)).toBeCloseTo(distance(a, centre), 3);
  });

  it.each(SIDES)("骨棘は肘頭と鉤状突起の先、それがはまるくぼみに付く (%s)", (s) => {
    const f = limbAxes(atlas, `elbow_${s}`)!;
    const local = (id: string) => {
      const d = atlas.landmark(`elbow_spur_${id}_${s}`).position.map((v, i) => v - f.origin[i]);
      return [f.up, f.ant].map((e) => d.reduce((sum, v, i) => sum + v * e[i], 0));
    };
    const [olecranon, coronoid, back, front] = ["olecranon", "coronoid", "olecranon_fossa", "coronoid_fossa"].map(local);
    expect(olecranon[0]).toBeGreaterThan(8);
    expect(coronoid[1]).toBeGreaterThan(17);
    expect(back[0]).toBeGreaterThan(olecranon[0]);
    expect(front[1]).toBeGreaterThan(back[1] + 5);
  });

  it("骨が割れていない症例では、推定値の文に骨折線を出さない", () => {
    const text = (id: string) => drawnEstimate(SCENARIO_BY_ID[id].before, SCENARIO_BY_ID[id].after, "ja");
    expect(text("elbow-osteoarthritis")).toContain("関節の動き");
    expect(text("elbow-osteoarthritis")).not.toContain("骨折線");
    expect(text("trimalleolar-fracture")).toContain("骨折線");
  });
});
