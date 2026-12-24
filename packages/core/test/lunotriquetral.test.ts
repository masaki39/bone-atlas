import { describe, expect, it } from "vitest";
import { toLocal } from "../src/anatomy";
import { fracturedPoint, limbAxes, lunotriquetralDissociation } from "../src/fracture";
import { scapholunate } from "../src/measures";
import { SCENARIOS } from "../src/scenarios";
import { posedLookup } from "../src/three/rig";
import type { Vec3 } from "../src/types";
import { atlas, distanceToSurface, geometry, insideMesh } from "./helpers";

const MOVE = { flexion: 25, step: 1.5 };
const at = (id: string) => atlas.landmark(id).position as Vec3;
const between = (a: Vec3, b: Vec3, t: number) => a.map((x, k) => x + (b[k] - x) * t) as Vec3;

describe.each(["L", "R"] as const)("月状三角骨解離 (%s)", (s) => {
  const specs = lunotriquetralDissociation(s, MOVE);
  const f = limbAxes(atlas, `radius_${s}`)!;

  it("月状骨が掌側へ倒れ、舟状月状骨角が小さくなる", () => {
    const get = posedLookup(atlas, {}, [], specs);
    expect(scapholunate(at, s).angle - scapholunate(get, s).angle).toBeCloseTo(25 * 0.65, 0);
    const axis = (g: (id: string) => Vec3) => toLocal(f, g(`lunate_axis_dist_${s}`))[2] - toLocal(f, g(`lunate_axis_prox_${s}`))[2];
    expect(axis(get as (id: string) => Vec3)).toBeGreaterThan(axis(at) + 3);
  });

  it("動いた骨は、となりの骨とほとんど重ならない", () => {
    for (const [bone, others] of [["scaphoid", ["radius", "capitate", "trapezium"]], ["lunate", ["radius", "capitate", "triquetrum", "ulna"]], ["triquetrum", ["ulna", "hamate"]]] as const) {
      const pos = geometry(`${bone}_${s}`).positions;
      for (let i = 0; i < pos.length; i += 3) {
        const p = fracturedPoint(specs, atlas, `${bone}_${s}`, [pos[i], pos[i + 1], pos[i + 2]]);
        for (const b of others) if (insideMesh(geometry(`${b}_${s}`), p)) expect(distanceToSurface(geometry(`${b}_${s}`), p), `${bone} ${b}`).toBeLessThan(1.5);
      }
    }
  });

  it("靱帯は骨の外を通り、三角骨から月状骨へ付く", () => {
    for (const key of ["upper", "lower"]) for (let i = 1; i <= 8; i++) for (const b of ["lunate", "triquetrum"]) {
      const p = at(`lt_ligament_${key}${i}_${s}`);
      if (insideMesh(geometry(`${b}_${s}`), p)) expect(distanceToSurface(geometry(`${b}_${s}`), p), `${key}${i} ${b}`).toBeLessThan(0.4);
    }
    for (const key of ["upper", "lower"]) {
      expect(distanceToSurface(geometry(`triquetrum_${s}`), at(`lt_ligament_${key}1_${s}`))).toBeLessThan(1);
      expect(distanceToSurface(geometry(`lunate_${s}`), at(`lt_ligament_${key}8_${s}`))).toBeLessThan(1);
    }
  });

  it("固定術のスクリューは三角骨から月状骨へ入り、ほかの骨を通らず、互いに当たらない", () => {
    const lines = [1, 2].map((n) => Array.from({ length: 31 }, (_, k) => between(at(`lt_fusion${n}_entry_${s}`), at(`lt_fusion${n}_tip_${s}`), k / 30)));
    for (const line of lines) {
      expect(insideMesh(geometry(`triquetrum_${s}`), line[3])).toBe(true);
      expect(insideMesh(geometry(`lunate_${s}`), line[30])).toBe(true);
      expect(distanceToSurface(geometry(`lunate_${s}`), line[30])).toBeGreaterThan(1.3);
      for (const p of line) for (const b of ["hamate", "capitate", "scaphoid", "radius", "ulna"]) expect(insideMesh(geometry(`${b}_${s}`), p), b).toBe(false);
    }
    const gap = Math.min(...lines[0].flatMap((p) => lines[1].map((q) => Math.hypot(...p.map((x, i) => x - q[i])))));
    expect(gap).toBeGreaterThan(2.6);
  });
});

it("シナリオの量は、テストした量と同じ", () => {
  expect(SCENARIOS.find((x) => x.id === "lunotriquetral-dissociation")!.after.fractures).toEqual(lunotriquetralDissociation("L", MOVE));
});
