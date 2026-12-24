import { describe, expect, it } from "vitest";
import { fromLocal, toLocal, type Local } from "../src/anatomy";
import { CAVUS_SCREWS, cavusFoot, fracturedPoint, fragmentAt, limbAxes } from "../src/fracture";
import type { Side, Vec3 } from "../src/types";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";

const DEFORMED = { cavus: 1, varus: 14 };
const DONE = { cavus: 1, varus: 6, wedge: 8, ray: 9, stage: "closed", rayStage: "closed" } as const;

describe.each(["L", "R"] as Side[])("凹足 (%s)", (side) => {
  const frame = limbAxes(atlas, `heel_${side}`)!;
  const moved = (bone: string, m: Parameters<typeof cavusFoot>[1]): Local[] => {
    const { positions: p } = geometry(`${bone}_${side}`);
    const specs = cavusFoot(side, m);
    return Array.from({ length: p.length / 3 }, (_, i) => toLocal(frame, fracturedPoint(specs, atlas, `${bone}_${side}`, [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]])));
  };
  const low = (bone: string, m: Parameters<typeof cavusFoot>[1]) => Math.min(...moved(bone, m).map((q) => q[1]));
  /** もとの形でかかとのいちばん低い点の、左右の位置 (外側が +。mm) */
  const heelBottom = (m: Parameters<typeof cavusFoot>[1]) => {
    const { positions: p } = geometry(`calcaneus_${side}`);
    const rest = Array.from({ length: p.length / 3 }, (_, i) => toLocal(frame, [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]]));
const sole = rest.reduce((best, q, i) => (q[1] < rest[best][1] ? i : best), 0);
    return moved("calcaneus", m)[sole][0];
  };

  it("変形がなければ動かない", () => {
    expect(low("navicular", {})).toBeCloseTo(Math.min(...moved("navicular", { cavus: 0 }).map((q) => q[1])), 6);
    const p = atlas.landmark(`calcaneal_tuberosity_${side}`).position;
    fracturedPoint(cavusFoot(side), atlas, `calcaneus_${side}`, p).forEach((x, i) => expect(x).toBeCloseTo(p[i], 6));
  });

  it("土踏まずが高くなり、かかとと第1・第5中足骨の頭は床の近くに残る", () => {
    expect(low("navicular", DEFORMED) - low("navicular", {})).toBeGreaterThan(6);
    const floor = ["calcaneus", "metatarsal1", "metatarsal5"].map((b) => low(b, DEFORMED));
    expect(Math.max(...floor) - Math.min(...floor)).toBeLessThan(7);
  });

  it("第1中足骨の頭がほかの列より低く、手術でそろう", () => {
    expect(low("metatarsal2", DEFORMED) - low("metatarsal1", DEFORMED)).toBeGreaterThan(4);
    expect(Math.abs(low("metatarsal2", DONE) - low("metatarsal1", DONE))).toBeLessThan(2);
  });

  it("踵骨のくさびを閉じると、かかとの底が外側へ戻る", () => {
    expect(heelBottom({ ...DEFORMED, wedge: 8, stage: "closed" })).toBeGreaterThan(heelBottom(DEFORMED) + 2);
    expect(heelBottom(DONE)).toBeGreaterThan(heelBottom(DEFORMED) + 5);
  });

  it("抜くくさびは踵骨では外側ほど、第1中足骨では甲の側ほど厚い", () => {
    const open = { ...DEFORMED, wedge: 8, ray: 9, stage: "open", rayStage: "open" } as const;
    const thick = (bone: string, from: Local, dir: Local) => {
      const spec = cavusFoot(side, open).find((s) => s.bone === `${bone}_${side}`)!;
      let n = 0;
      for (let t = -12; t < 12; t += 0.1) if (fragmentAt(spec, frame, fromLocal(frame, from.map((x, i) => x + dir[i] * t) as Local)) === 1) n += 0.1;
      return n;
    };
    const heel: Local = [0, -0.649, -0.761];
    expect(thick("calcaneus", [5, -21.5, -5.4], heel)).toBeGreaterThan(thick("calcaneus", [-20, -21.5, -5.4], heel) + 2);
    const ray: Local = [0, -0.42, 0.908];
    expect(thick("metatarsal1", [-40, -5, 93], ray)).toBeGreaterThan(thick("metatarsal1", [-40, -18, 87], ray) + 1.5);
  });

  it.each(["heel", "ray"] as const)("スクリュー (%s) は骨から入り、先まで骨の中にある", (at) => {
    const { bone, entry, tip, d } = CAVUS_SCREWS[at];
    const g = geometry(`${bone}_${side}`);
    const p = (t: number): Vec3 => fromLocal(frame, entry.map((x, i) => x + (tip[i] - x) * t) as Local);
    expect(distanceToSurface(g, p(0))).toBeLessThan(4);
    for (const t of [0.2, 0.4, 0.6, 0.8, 0.95]) {
      expect(insideMesh(g, p(t)), `${t}`).toBe(true);
      expect(distanceToSurface(g, p(t)), `${t}`).toBeGreaterThan(d * 0.36);
    }
  });
});
