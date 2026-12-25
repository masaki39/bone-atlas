import { describe, expect, it } from "vitest";
import { INGUINAL_LIGAMENT, LFCN, LFCN_CROSSING, LIGAMENT_CUT } from "../src/lateralFemoralCutaneous";
import type { Vec3 } from "../src/types";
import { atlas, distanceToSurface, geometry, signedDepth } from "./helpers";

const trunk = LFCN[0].path;
const dist = (a: Vec3, b: Vec3) => Math.hypot(...a.map((x, i) => x - b[i]));
const between = (a: Vec3, b: Vec3, t: number) => a.map((x, i) => x + (b[i] - x) * t) as Vec3;

describe("外側大腿皮神経と鼠径靱帯", () => {
  it("神経は骨にも筋にも入らず、腸骨筋の前を通る", () => {
    const solids = ["hip_L", "femur_L", "iliacus_L", "sartorius_L"].map((b) => [b, geometry(b)] as const);
    for (const { name, path } of LFCN) for (let i = 1; i < path.length; i++) for (const t of [0, 0.5]) {
      const p = between(path[i], path[i - 1], t);
      for (const [b, g] of solids) expect(signedDepth(g, p), `${name} ${p.map(Math.round)} ${b}`).toBeLessThan(0);
    }
    for (const p of trunk.slice(3, 7)) expect(distanceToSurface(geometry("iliacus_L"), p), `${p}`).toBeLessThan(16);
  });
  it("靱帯は棘と恥骨結節を結び、神経は棘の約 2 cm 内側でその後ろをくぐる", () => {
    const [asis, tubercle] = ["ASIS_L", "pubic_tubercle_L"].map((id) => atlas.landmark(id).position);
    expect(dist(INGUINAL_LIGAMENT[0], asis)).toBeLessThan(4);
    expect(dist(INGUINAL_LIGAMENT.at(-1)!, tubercle)).toBeLessThan(4);
    const p = trunk[LFCN_CROSSING];
    expect(Math.hypot(p[0] - asis[0], p[1] - asis[1])).toBeGreaterThan(15);
    expect(Math.hypot(p[0] - asis[0], p[1] - asis[1])).toBeLessThan(23);
    expect(INGUINAL_LIGAMENT[1][2] - p[2]).toBeGreaterThan(2);
  });
  it("切り開く範囲に、神経の通る所が入る", () => {
    const len = INGUINAL_LIGAMENT.slice(1).map((p, i) => dist(p, INGUINAL_LIGAMENT[i]));
    const t = len[0] / len.reduce((a, b) => a + b, 0);
    expect(t).toBeGreaterThan(LIGAMENT_CUT[0]);
    expect(t).toBeLessThan(LIGAMENT_CUT[1]);
  });
});
