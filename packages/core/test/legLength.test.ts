import { describe, expect, it } from "vitest";
import { fromLocal, type Local } from "../src/anatomy";
import { DISTAL_FEMORAL_PHYSIS, EPIPHYSIODESIS_SCREWS, fracturedPoint, lerpFractures, limbAxes, PROXIMAL_TIBIAL_PHYSIS, shortLeg } from "../src/fracture";
import { SCENARIO_BY_ID } from "../src/scenarios";
import { distance } from "../src/vec";
import { atlas, distanceToSurface, geometry, signedDepth } from "./helpers";

const at = (id: string) => atlas.landmark(id).position;
const moved = (spec: ReturnType<typeof shortLeg>, id: string, bone: string) => fracturedPoint(spec, atlas, bone, at(id));

describe("脚長差", () => {
  it("片脚が決めた長さだけ短くなり、膝では大腿骨の分だけ上がる", () => {
    for (const s of ["L", "R"] as const) {
      const length = distance(at(`femoral_head_center_${s}`), at(`ankle_center_${s}`));
      const spec = shortLeg(s, 30);
      expect(distance(moved(spec, `femoral_head_center_${s}`, `femur_${s}`), at(`femoral_head_center_${s}`))).toBeLessThan(1e-6);
      expect(length - distance(at(`femoral_head_center_${s}`), moved(spec, `ankle_center_${s}`, `tibia_${s}`))).toBeCloseTo(30, 0);
      expect(distance(moved(spec, `knee_center_${s}`, `femur_${s}`), at(`knee_center_${s}`))).toBeCloseTo(18, 3);
      expect(distance(moved(spec, `knee_center_${s}`, `tibia_${s}`), moved(spec, `knee_center_${s}`, `femur_${s}`))).toBeLessThan(1e-6);
    }
  });

  it("途中の長さは前と後の間をまっすぐ補う", () => {
    const mid = lerpFractures(shortLeg("L", 30), shortLeg("L", 5), 0.4);
    expect(distance(moved(mid, "ankle_center_L", "tibia_L"), at("ankle_center_L"))).toBeCloseTo(20, 3);
  });

  it("スクリューは皮質から入り、成長軟骨を貫いて骨端の中で止まる", () => {
    for (const s of ["L", "R"] as const) {
      const f = limbAxes(atlas, `tibia_${s}`)!;
      for (const { bone, head, tip } of EPIPHYSIODESIS_SCREWS) {
        const g = geometry(`${bone}_${s}`);
        const level = (bone === "femur" ? DISTAL_FEMORAL_PHYSIS : PROXIMAL_TIBIAL_PHYSIS).level;
        expect((head[1] - level) * (tip[1] - level)).toBeLessThan(0);
        const name = `${s} ${bone} ${head[0]}`;
        expect(distanceToSurface(g, fromLocal(f, head)), name).toBeLessThan(4);
        expect(signedDepth(g, fromLocal(f, tip)), name).toBeGreaterThan(3.5);
        const cross = (level - head[1]) / (tip[1] - head[1]);
        expect(signedDepth(g, fromLocal(f, head.map((x, i) => x + (tip[i] - x) * cross) as Local)), name).toBeGreaterThan(5);
        const lean = (Math.acos(Math.abs(tip[1] - head[1]) / distance(head, tip)) * 180) / Math.PI;
        expect(lean, name).toBeLessThan(18);
      }
    }
  });

  it("手術は疾患の状態から始まる", () => {
    expect(SCENARIO_BY_ID["percutaneous-epiphysiodesis"].before).toEqual(SCENARIO_BY_ID["leg-length-discrepancy"].after);
  });
});
