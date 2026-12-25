import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { vertebraFrame } from "../src/anatomy";
import { classifyPointAll, laminoplastyHinges, osteotomyHinge, type PieceLabel } from "../src/deform";
import { canalDiameter, MEASURE_BY_ID, slipPercent } from "../src/measures";
import { SCENARIO_BY_ID } from "../src/scenarios";
import type { SceneSpec } from "../src/scene";
import { C1_SHANK } from "../src/three/implants";
import { posedLookup, Rig } from "../src/three/rig";
import type { Vec3 } from "../src/types";
import { UPPER_CERVICAL_LANDMARKS } from "../src/upperCervical";
import { atlas, distanceToSurface, geometry, isInside, signedDepth } from "./helpers";

const frame = (b: string) => vertebraFrame(atlas, b);

/** ビューアと同じ手順で姿勢と骨折を当て、骨の上の点を動かす (画面なし)。 */
function posed(spec: SceneSpec) {
  const cuts = spec.cuts ?? [];
  const root = new THREE.Group();
  const rig = new Rig(atlas, root);
  rig.applyPose(spec.pose ?? {});
  const flapShift: Record<string, Vec3> = {};
  for (const c of cuts) {
    const f = frame(c.bone)!;
    const o = osteotomyHinge(c, f);
    if (o) rig.setOsteotomy(c.bone, o.hinge, f.left, o.flexion, 0, o.shift);
    for (const h of laminoplastyHinges(c, f)) flapShift[h.label] = h.shift ?? [0, 0, 0];
  }
  root.updateMatrixWorld(true);
  const matrix = (bone: string, label: PieceLabel) => {
    const g = label === "upper" ? rig.upperFrameOf(bone) : label === "lowerSeg" ? rig.lowerFrameOf(bone) : rig.frameOf(bone);
    const s = flapShift[label];
    return s ? g.matrixWorld.clone().multiply(new THREE.Matrix4().makeTranslation(...s)) : g.matrixWorld;
  };
  const label = (bone: string, p: Vec3) => classifyPointAll(cuts, frame, bone, p);
  const at = (id: string): Vec3 => {
    const l = atlas.landmark(id);
    const v = new THREE.Vector3(...l.position).applyMatrix4(matrix(l.bone, label(l.bone, l.position)));
    return [v.x, v.y, v.z];
  };
  /** a の頂点が b の中へ入りこむ最大の深さ (mm) */
  const penetration = (a: string, b: string): number => {
    const [ga, gb] = [geometry(a), geometry(b)];
    let max = 0;
    const v = new THREE.Vector3();
    const labels = new Set<PieceLabel>(["keep", ...(cuts.some((c) => c.bone === b) ? (["upper", "lowerSeg", "flapL", "flapR"] as const) : [])]);
    const inv = [...labels].map((l) => [l, matrix(b, l).clone().invert()] as const);
    for (let i = 0; i < ga.positions.length; i += 3) {
      const p: Vec3 = [ga.positions[i], ga.positions[i + 1], ga.positions[i + 2]];
      const la = label(a, p);
      if (la === "removed") continue;
      const m = matrix(a, la);
      for (const [lb, mi] of inv) {
        v.set(...p).applyMatrix4(m).applyMatrix4(mi);
        const q: Vec3 = [v.x, v.y, v.z];
        if (label(b, q) === lb && isInside(gb, q)) max = Math.max(max, distanceToSurface(gb, q));
      }
    }
    return max;
  };
  return { at, penetration };
}

const value = (id: string, spec: SceneSpec) => MEASURE_BY_ID[id].compute(posed(spec).at);
const lerp = (a: Vec3, b: Vec3, t: number): Vec3 => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t) as Vec3;

describe("upper cervical landmarks", () => {
  it("surface points lie on the bone they belong to", () => {
    const g = { C1: geometry("C1"), C2: geometry("C2") };
    for (const l of UPPER_CERVICAL_LANDMARKS) {
      if (/tip|odontoid/.test(l.id)) continue;
      // 大後頭孔の縁は後頭骨の点 (occiput.test.ts で確かめる)
      if (["basion", "opisthion", "skull_vertex", "mastoid_L", "mastoid_R"].includes(l.id)) continue; // 頭の骨の点
      expect(distanceToSurface(g[l.bone as "C1"], l.position), l.id).toBeLessThan(0.6);
    }
  });

  it("the resting atlas is normal: ADI <= 3 mm, PADI > 14 mm", () => {
    expect(value("ADI", {})).toBeGreaterThan(0);
    expect(value("ADI", {})).toBeLessThan(3);
    expect(value("PADI", {})).toBeGreaterThan(14);
    expect(Math.abs(value("DensDisp", {}))).toBeLessThan(0.3);
  });
});

describe("upper cervical screws", () => {
  it("C1 lateral mass screws stay inside the bone, aim medially and cranially, and their heads clear the arch", () => {
    const c1 = geometry("C1");
    const c2 = geometry("C2");
    for (const s of ["L", "R"]) {
      const [e, t] = [atlas.point(`C1_lateral_mass_${s}`), atlas.point(`C1_lms_tip_${s}`)];
      const len = Math.hypot(t[0] - e[0], t[1] - e[1], t[2] - e[2]);
      expect(len, s).toBeGreaterThan(16);
      // 刺入点の皮質から 2.5 mm 入ると、直径 3.5 mm の軸が全部骨の中にある
      for (let x = 2.5; x < len; x += 1) expect(signedDepth(c1, lerp(e, t, x / len)), `${s} ${x}`).toBeGreaterThan(1.7);
      expect(Math.abs(t[0] + 0.8), s).toBeLessThan(Math.abs(e[0] + 0.8));
      expect(t[1]).toBeGreaterThan(e[1]);
      // ヘッド (半径 3.8、長さ 8) は骨に触れない
      for (let x = C1_SHANK - 1; x <= C1_SHANK + 7; x += 1) for (const g of [c1, c2]) expect(-signedDepth(g, lerp(e, t, -x / len)), `head ${s} ${x}`).toBeGreaterThan(3.8);
    }
  });

  it("the odontoid screw runs inside C2 from the body, across the fracture, into the tip of the dens", () => {
    const g = geometry("C2");
    const [e, t] = [atlas.point("odontoid_screw_entry"), atlas.point("odontoid_screw_tip")];
    for (let k = 0.1; k < 0.95; k += 0.05) expect(signedDepth(g, lerp(e, t, k)), `${k}`).toBeGreaterThan(1.75);
    expect(isInside(g, t)).toBe(true);
    const cuts = SCENARIO_BY_ID["odontoid-screw"].after.cuts!;
    expect(classifyPointAll(cuts, frame, "C2", e)).toBe("keep");
    expect(classifyPointAll(cuts, frame, "C2", t)).toBe("upper");
  });
});

describe("upper cervical scenarios", () => {
  const after = (id: string) => SCENARIO_BY_ID[id].after;

  it("odontoid fracture: the dens and atlas move together", () => {
    const spec = after("odontoid-fracture");
    expect(value("DensDisp", spec)).toBeLessThan(-4);
    expect(value("DensDisp", spec)).toBeGreaterThan(-7);
    expect(value("ADI", spec)).toBeCloseTo(value("ADI", {}), 3);
    expect(Math.abs(value("DensDisp", after("odontoid-screw")))).toBeLessThan(0.3);
  });

  it("only the dens is separated (the superior facets stay with the body)", () => {
    const { cuts } = after("odontoid-fracture");
    for (const id of ["C2_facet_lat_L", "C2_facet_lat_R", "C2_neck_post", "C2_spinous"]) expect(classifyPointAll(cuts!, frame, "C2", atlas.point(id)), id).toBe("keep");
    for (const id of ["C2_dens_ant", "C1_canal_ant", "C2_dens_base_post"]) expect(classifyPointAll(cuts!, frame, "C2", atlas.point(id)), id).toBe("upper");
  });

  it("hangman's fracture: the arch stays on C3, the body slips more than 3 mm and the canal widens", () => {
    const spec = after("hangman-fracture");
    const rest = posed({}).at;
    const { at } = posed(spec);
    expect(at("C2_spinous")).toEqual(rest("C2_spinous"));
    expect(at("C2_inf_post")[2] - rest("C2_inf_post")[2]).toBeGreaterThan(3);
    expect(canalDiameter(at, "C2")).toBeGreaterThan(canalDiameter(rest, "C2") + 2);
  });

  it("Jefferson fracture: both lateral masses move out and the total overhang passes 7 mm", () => {
    const spec = after("jefferson-fracture");
    expect(value("LMO", spec) - value("LMO", {})).toBeCloseTo(6, 1);
    expect(value("LMO", spec)).toBeGreaterThan(7);
    for (const id of ["C1_arch_post", "C1_canal_post"]) expect(classifyPointAll(spec.cuts!, frame, "C1", atlas.point(id)), id).toBe("keep");
  });

  it("atlantoaxial subluxation passes the thresholds, and fusion restores them", () => {
    expect(value("ADI", after("atlantoaxial-subluxation"))).toBeGreaterThan(3);
    expect(value("PADI", after("atlantoaxial-subluxation"))).toBeLessThan(14);
    expect(value("ADI", after("c1-c2-fusion"))).toBeLessThan(3);
  });

  it("facet dislocation: at least 50% slip, with the C5 inferior facets locked in front of the C6 superior facets", () => {
    const spec = after("facet-dislocation");
    // 終板の点が偏っていて正常でも −26% と読めるので、正常からの変化で見る
    const change = slipPercent(posed(spec).at, "C5") - slipPercent(posed({}).at, "C5");
    expect(change).toBeGreaterThan(50);
    // 椎間板中心での移動は 60%。屈曲のぶん、後下縁では少し大きくなる
    expect(change).toBeLessThan(70);
    // C5 下関節突起の下端と C6 上関節突起の上端 (|x| > 12 の椎弓側の頂点)
    const tip = (s: SceneSpec, bone: string, sign: 1 | -1, side: 1 | -1): Vec3 => {
      const g = geometry(bone);
      let best: Vec3 = [0, -sign * Infinity, 0];
      const f = frame(bone)!;
      const root = new THREE.Group();
      const rig = new Rig(atlas, root);
      rig.applyPose(s.pose ?? {});
      root.updateMatrixWorld(true);
      const v = new THREE.Vector3();
      for (let i = 0; i < g.positions.length; i += 3) {
        const p: Vec3 = [g.positions[i], g.positions[i + 1], g.positions[i + 2]];
        if (side * p[0] < 12 || p[2] > f.origin[2] - f.depth / 2 - 4) continue;
        v.set(...p).applyMatrix4(rig.frameOf(bone).matrixWorld);
        if (sign * v.y > sign * best[1]) best = [v.x, v.y, v.z];
      }
      return best;
    };
    for (const side of [1, -1] as const) {
      expect(tip({}, "C5", -1, side)[2]).toBeLessThan(tip({}, "C6", 1, side)[2]);
      const [upper, lower] = [tip(spec, "C5", -1, side), tip(spec, "C6", 1, side)];
      expect(upper[2]).toBeGreaterThan(lower[2]);
      // 上端より下に落ちて噛み合っている
      expect(upper[1]).toBeLessThan(lower[1]);
    }
  });

  it("displaced bones do not run into each other", () => {
    const pairs: Record<string, [string, string][]> = {
      "odontoid-fracture": [["C1", "C2"]],
      "hangman-fracture": [["C1", "C2"], ["C2", "C3"]],
      "jefferson-fracture": [["C1", "C2"]],
      "atlantoaxial-subluxation": [["C1", "C2"]],
      "facet-dislocation": [["C4", "C5"], ["C5", "C6"]],
    };
    const deep: string[] = [];
    for (const [id, list] of Object.entries(pairs)) {
      const p = posed(after(id));
      for (const [a, b] of list) {
        const d = Math.max(p.penetration(a, b), p.penetration(b, a));
        if (d > 0.5) deep.push(`${id} ${a}/${b}: ${d.toFixed(2)} mm`);
      }
    }
    expect(deep).toEqual([]);
  });
});

it("posedLookup applies the displacement of an odontoid fracture", () => {
  const { after } = SCENARIO_BY_ID["odontoid-fracture"];
  const m = MEASURE_BY_ID["DensDisp"];
  const want = after.cuts!.find((c) => c.kind === "dens")!.displacement!;
  const got = (m.compute(posedLookup(atlas, after.pose ?? {}, after.cuts)) as number) - (m.compute(posedLookup(atlas, {})) as number);
  expect(want).not.toBe(0);
  expect(Math.sign(got)).toBe(Math.sign(want));
  expect(Math.abs(got - want)).toBeLessThan(1.5);
});
