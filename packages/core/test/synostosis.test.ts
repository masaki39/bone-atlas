import { describe, expect, it } from "vitest";
import { fromLocal, toLocal, type Local } from "../src/anatomy";
import { FOREARM_AXIS, fracturedPoint, limbAxes, radioulnarSynostosis, SYNOSTOSIS } from "../src/fracture";
import type { Side, Vec3 } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

describe.each(["L", "R"] as Side[])("先天性橈尺骨癒合症 (%s)", (side) => {
  const frame = limbAxes(atlas, `elbow_${side}`)!;
  const at = (bone: string, p: Vec3, derotated: number) => toLocal(frame, fracturedPoint(radioulnarSynostosis(side, 150, derotated), atlas, `${bone}_${side}`, p));
  // 尺骨から見た橈骨茎状突起の向き (前腕の軸に垂直な面での角度)
  const heading = (derotated: number) => {
    const [r, u] = [["radius", "radial_styloid"], ["ulna", "ulnar_styloid"]].map(([b, id]) => at(b, atlas.landmark(`${id}_${side}`).position, derotated));
    return (Math.atan2(r[2] - u[2], r[0] - u[0]) * 180) / Math.PI;
  };

  it("骨切りで、遠位の橈骨と尺骨が一緒に 60° 回外へ戻る", () => {
    const d = Math.abs(((heading(60) - heading(0) + 540) % 360) - 180);
    expect(d).toBeGreaterThan(52);
    expect(d).toBeLessThan(68);
    const gap = (deg: number) => {
      const [r, u] = [at("radius", atlas.landmark(`radial_styloid_${side}`).position, deg), at("ulna", atlas.landmark(`ulnar_styloid_${side}`).position, deg)];
      return Math.hypot(...r.map((x, i) => x - u[i]));
    };
    expect(gap(60)).toBeCloseTo(gap(0), 3);
  });

  it("骨切りより近位は動かない", () => {
    const olecranon = fromLocal(frame, [0, 5, -6]);
    at("ulna", olecranon, 60).forEach((x, i) => expect(x).toBeCloseTo([0, 5, -6][i], 5));
    const head = fromLocal(frame, FOREARM_AXIS.head as Local);
    at("radius", head, 60).forEach((x, i) => expect(x).toBeCloseTo(at("radius", head, 0)[i], 5));
  });

  it("骨の橋は、骨切りの点を通る", () => {
    expect(SYNOSTOSIS.line).toContainEqual(SYNOSTOSIS.cut);
    expect(insideMesh(geometry(`ulna_${side}`), fromLocal(frame, [8, SYNOSTOSIS.cut[1], 8]))).toBe(true);
  });
});
