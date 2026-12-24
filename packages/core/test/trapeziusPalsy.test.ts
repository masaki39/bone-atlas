import { describe, expect, it } from "vitest";
import { droopedShoulder, fracturedPoint } from "../src/fracture";
import { SCENARIOS } from "../src/scenarios";
import { alongMuscle, insertionShift, INSERTIONS, type MovedMuscle, TRAPEZIUS } from "../src/trapeziusPalsy";
import type { Vec3 } from "../src/types";
import { atlas, distanceToSurface, geometry, signedDepth } from "./helpers";

const scapula = geometry("scapula_L");
const ribs = geometry("ribs");
const IDS = Object.keys(INSERTIONS) as MovedMuscle[];
const points = (id: string, step: number): Vec3[] => {
  const p = geometry(id).positions;
  return Array.from({ length: Math.floor(p.length / 3 / step) }, (_, i) => [p[i * step * 3], p[i * step * 3 + 1], p[i * step * 3 + 2]]);
};
const palsy = SCENARIOS.find((s) => s.id === "trapezius-palsy-winging")!;

describe("僧帽筋麻痺による翼状肩甲", () => {
  const moved = (p: Vec3) => fracturedPoint(palsy.after.fractures!, atlas, "scapula_L", p);

  it("肩が下がり、肩甲骨が外側へずれ、上の角が下の角より外へ動く", () => {
    const [sup, inf, acromion]: Vec3[] = [[69, 521, -54], [90, 375, -76], [152, 534, -34]];
    expect(moved(acromion)[1] - acromion[1]).toBeLessThan(-15);
    expect(moved(sup)[0] - sup[0]).toBeGreaterThan(moved(inf)[0] - inf[0] + 20);
    expect(moved([58, 472, -71])[0]).toBeGreaterThan(65); // 棘の根もとは外側へ
    expect(moved(inf)[2]).toBeLessThan(inf[2] - 5); // 下の角はうしろへ浮く
  });

  it("肩甲骨は肋骨に食い込まない", () => {
    for (const p of points("scapula_L", 15)) if (p[1] < 510 && p[0] < 130) expect(signedDepth(ribs, moved(p))).toBeLessThan(0);
  });

  it("上腕骨頭は関節窩から離れず、鎖骨と肩峰も離れない", () => {
    const f = droopedShoulder("L", { down: 8, forward: 6, turn: 8, lift: 10, tilt: 5 });
    const gap = (bone: string, p: Vec3, q: Vec3) => {
      const [a, b] = [fracturedPoint(f, atlas, bone, p), fracturedPoint(f, atlas, "scapula_L", q)];
      return Math.hypot(...a.map((x, i) => x - b[i])) - Math.hypot(...p.map((x, i) => x - q[i]));
    };
    const [head, glenoid] = [atlas.point("humeral_head_center_L"), atlas.point("glenoid_center_L")];
    expect(Math.abs(gap("humerus_L", head, glenoid))).toBeLessThan(1.5);
    expect(Math.abs(gap("clavicle_L", [141, 540, -8], [146, 536, -14]))).toBeLessThan(2);
  });

  it("僧帽筋の付着は骨のすぐ外にある", () => {
    for (const x of TRAPEZIUS) {
      expect(distanceToSurface(geometry(`${x.on}_L`), x.to), x.to.join()).toBeLessThan(12);
      expect(signedDepth(geometry(`${x.on}_L`), x.to), x.to.join()).toBeLessThan(0.5);
    }
  });
});

describe("Eden-Lange 変法", () => {
  it("3 本の筋は、外側から肩甲挙筋・小菱形筋・大菱形筋の順に肩甲棘に付く", () => {
    const x = IDS.map((id) => INSERTIONS[id].spine.map((p) => p[0]));
    expect(x[0][0]).toBeGreaterThan(x[1][1]);
    expect(x[1][0]).toBeGreaterThan(x[2][1]);
    for (const id of IDS) for (const p of INSERTIONS[id].spine) expect(distanceToSurface(scapula, p), id).toBeLessThan(12);
    // 肩甲挙筋は肩峰のうしろの角から約 5 cm 内側
    const corner = points("scapula_L", 1).filter((p) => p[1] > 510).sort((a, b) => b[0] - b[2] - (a[0] - a[2]))[0];
    const levator = INSERTIONS.levator_L.spine[1];
    expect(Math.hypot(...corner.map((c, i) => c - levator[i]))).toBeGreaterThan(44);
    expect(Math.hypot(...corner.map((c, i) => c - levator[i]))).toBeLessThan(56);
  });

  it("背骨の側は動かず、肩甲骨の側だけが動く", () => {
    for (const id of IDS) {
      const ts = points(id, 5).map((p) => ({ p, ...alongMuscle(id, p) }));
      const near = ts.filter((x) => (id === "levator_L" ? x.p[1] > 640 : x.p[0] < 2));
      expect(near.length, id).toBeGreaterThan(3);
      for (const x of near) expect(x.t, id).toBeLessThan(0.1);
      expect(Math.max(...ts.map((x) => x.t)), id).toBeGreaterThan(0.95);
      expect(Math.hypot(...insertionShift(id, 0.5)), id).toBeGreaterThan(20);
    }
  });
});
