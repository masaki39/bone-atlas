import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { fromLocal, toLocal, vertebraFrame } from "../src/anatomy";
import { classifyPointAll, morphPoint, osteotomyHinge } from "../src/deform";
import { levelMeasures } from "../src/measures";
import { measureById, SCENARIO_BY_ID } from "../src/scenarios";
import type { SceneSpec } from "../src/scene";
import { THORACOLUMBAR } from "../src/scenarios/thoracolumbar";
import { Rig } from "../src/three/rig";
import type { Vec3 } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

const frame = (b: string) => vertebraFrame(atlas, b);

/** 画面 (AtlasViewer) と同じく、姿勢・骨折の潰れ・骨切りをすべて当てたときの骨の点。 */
function posed(spec: SceneSpec) {
  const root = new THREE.Group();
  const rig = new Rig(atlas, root);
  for (const m of spec.morphs ?? []) rig.setMorph(m);
  for (const c of spec.cuts ?? []) {
    const f = frame(c.bone)!;
    const o = osteotomyHinge(c, f);
    if (o) rig.setOsteotomy(c.bone, o.hinge, f.left, o.flexion);
  }
  rig.applyPose(spec.pose ?? {});
  root.updateMatrixWorld(true);
  return (bone: string, p: Vec3): THREE.Vector3 => {
    const label = classifyPointAll(spec.cuts ?? [], frame, bone, p);
    const m = spec.morphs?.find((x) => x.bone === bone);
    const q = m ? morphPoint(m, frame(bone)!, p) : p;
    const seg = label === "upper" ? rig.upperFrameOf(bone) : label === "lowerSeg" ? rig.lowerFrameOf(bone) : rig.frameOf(bone);
    return new THREE.Vector3(...q).applyMatrix4(seg.matrixWorld);
  };
}
const lookup = (spec: SceneSpec) => {
  const at = posed(spec);
  return (id: string): Vec3 => {
    const l = atlas.landmark(id);
    return at(l.bone, l.position).toArray() as Vec3;
  };
};
const value = (id: string, phase: "before" | "after", measure: string) => {
  const s = SCENARIO_BY_ID[id];
  expect(s.measures.map((m) => m.id), id).toContain(measure);
  return measureById(measure).compute(lookup(s[phase]));
};
const pair = (id: string, measure: string) => [value(id, "before", measure), value(id, "after", measure)];

describe("thoracolumbar scenarios", () => {
  it("every scenario declares its estimates in both languages", () => {
    for (const s of THORACOLUMBAR) {
      expect(s.assumptions?.length, s.id).toBeGreaterThan(0);
      expect(s.en?.assumptions?.length, s.id).toBe(s.assumptions!.length);
      expect(s.en?.points.length, s.id).toBe(s.points.length);
    }
  });

  it("spondylodiscitis: both bodies lose height and the level becomes kyphotic", () => {
    const id = "pyogenic-spondylodiscitis";
    for (const b of ["BH-L3", "BH-L4"]) {
      const [x, y] = pair(id, b);
      expect(y, b).toBeLessThan(x * 0.95);
    }
    const [k0, k1] = pair(id, "LK-L3-L4");
    expect(k1).toBeGreaterThan(k0 + 8);
    // 後壁は保たれる
    const get = lookup(SCENARIO_BY_ID[id].after);
    const post = (g: (i: string) => Vec3) => new THREE.Vector3(...g("L4_sup_post")).distanceTo(new THREE.Vector3(...g("L4_inf_post")));
    expect(post(get)).toBeCloseTo(post((i) => atlas.landmark(i).position), 0);
  });

  it("metastasis: the body collapses, the disc below is spared", () => {
    const [a0, a1] = pair("vertebral-metastasis", "AH-T10");
    expect(a1).toBeLessThan(a0 * 0.8);
    const [k0, k1] = pair("vertebral-metastasis", "LK-T9-T11");
    expect(k1).toBeGreaterThan(k0 + 8);
    const [d0, d1] = pair("vertebral-metastasis", "DH-T10");
    expect(d1).toBeCloseTo(d0, 0);
  });

  it("separation surgery frees the cord but leaves tumour and collapse in the body", () => {
    const s = SCENARIO_BY_ID["separation-surgery"];
    expect(s.before.soft?.masses?.some((m) => m.site === "epidural")).toBe(true);
    expect(s.after.soft?.masses?.map((m) => m.site)).toEqual(["body"]);
    expect(s.after.soft?.cordCompression).toBeUndefined();
    const [a, b] = pair("separation-surgery", "AH-T10");
    expect(b).toBeCloseTo(a, 6);
  });

  it("thoracic herniation narrows the cord, not the bony canal", () => {
    const [a, b] = pair("thoracic-disc-herniation", "canal-T10");
    expect(b).toBeCloseTo(a, 6);
    const [d0, d1] = pair("thoracic-disc-herniation", "DH-T10");
    expect(d1).toBeLessThan(d0);
    expect(SCENARIO_BY_ID["thoracic-disc-herniation"].after.soft?.cordCompression?.T10).toBeLessThan(1);
  });

  it("foraminal stenosis: the L5 pedicle comes down toward the sacrum", () => {
    const s = SCENARIO_BY_ID["lumbar-foraminal-stenosis"];
    const gap = (spec: SceneSpec) => {
      const g = lookup(spec);
      return g("L5_pedicle_L")[1] - g("S1_sup_post")[1];
    };
    expect(gap(s.after)).toBeLessThan(gap(s.before) - 5);
    const [a, b] = pair("lumbar-foraminal-stenosis", "DH-L5");
    expect(b).toBeLessThan(a * 0.5);
  });

  it("high-grade slip is Meyerding III with lumbosacral kyphosis and a retroverted pelvis; surgery corrects them", () => {
    const id = "high-grade-spondylolisthesis";
    expect(value(id, "after", "slip-L5")).toBeGreaterThan(50);
    expect(value(id, "after", "slip-L5")).toBeLessThan(75);
    expect(value(id, "after", "SL-L5")).toBeLessThan(-10);
    expect(value(id, "after", "PT")).toBeGreaterThan(20);
    const op = "high-grade-reduction-fusion";
    // 部分整復: I 度に残す
    expect(value(op, "after", "slip-L5")).toBeGreaterThan(5);
    expect(value(op, "after", "slip-L5")).toBeLessThan(25);
    expect(value(op, "after", "SL-L5")).toBeGreaterThan(0);
    expect(value(op, "after", "PT")).toBeLessThan(20);
  });

  it("high-grade slip: the L5 body does not sink into the sacrum", () => {
    const spec = SCENARIO_BY_ID["high-grade-spondylolisthesis"].after;
    const at = posed(spec);
    const f = frame("L5")!;
    const g = geometry("L5");
    const sac = geometry("sacrum");
    const toSacrum = new THREE.Matrix4();
    // 骨盤ごと動くので、仙骨の 1 点ずつではなく逆行列で仙骨の座標へ戻す
    const o = at("sacrum", [0, 0, 0]);
    const ax = ([[1, 0, 0], [0, 1, 0], [0, 0, 1]] as Vec3[]).map((e) => at("sacrum", e).sub(o));
    toSacrum.makeBasis(ax[0], ax[1], ax[2]).setPosition(o).invert();
    let n = 0;
    let inside = 0;
    for (let i = 0; i < g.positions.length; i += 9) {
      const p: Vec3 = [g.positions[i], g.positions[i + 1], g.positions[i + 2]];
      const a = f.ant[0] * (p[0] - f.origin[0]) + f.ant[1] * (p[1] - f.origin[1]) + f.ant[2] * (p[2] - f.origin[2]);
      if (a < f.aPost) continue;
      n++;
      if (insideMesh(sac, at("L5", p).applyMatrix4(toSacrum).toArray() as Vec3)) inside++;
    }
    expect(n).toBeGreaterThan(50);
    expect(inside / n).toBeLessThan(0.02);
  });

  it("adjacent segment disease changes L3/4 and leaves the fused level alone", () => {
    const [d0, d1] = pair("adjacent-segment-disease", "DH-L3");
    expect(d1).toBeLessThan(d0 * 0.7);
    expect(value("adjacent-segment-disease", "after", "slip-L3")).toBeGreaterThan(10);
    const [s0, s1] = pair("adjacent-segment-disease", "slip-L4");
    expect(s1).toBeCloseTo(s0, 6);
  });

  it("PJK meets the definition (PJA >= 10 deg and >= 10 deg more than before) while LL is kept", () => {
    const id = "proximal-junctional-kyphosis";
    const [a, b] = pair(id, "LK-T8-T10");
    expect(b).toBeGreaterThanOrEqual(10);
    expect(b - a).toBeGreaterThanOrEqual(10);
    const [l0, l1] = pair(id, "LL");
    expect(l1).toBeCloseTo(l0, 6);
    const [s0, s1] = pair(id, "SVA");
    expect(s1).toBeGreaterThan(s0 + 40);
  });

  it("fracture operations reduce the kyphosis", () => {
    for (const [id, m] of [["percutaneous-fixation", "LK-L1-L3"], ["corpectomy-expandable-cage", "LK-T12-L2"]]) {
      const [a, b] = pair(id, m);
      expect(b, id).toBeLessThan(a - 10);
    }
  });

  it("lumbar disc replacement restores height and lordosis; the interspinous spacer flexes the level", () => {
    const [h0, h1] = pair("lumbar-tdr", "DH-L4");
    expect(h1).toBeGreaterThan(h0 * 1.5);
    const [t0, t1] = pair("lumbar-tdr", "SL-L4");
    expect(t1).toBeGreaterThan(t0);
    const [s0, s1] = pair("interspinous-spacer", "SL-L4");
    expect(s1).toBeLessThan(s0 - 5);
  });

  it("SI joint fusion changes no pelvic parameter", () => {
    for (const m of ["PI", "SS"]) {
      const [a, b] = pair("si-joint-fusion", m);
      expect(b).toBeCloseTo(a, 6);
    }
  });

  it("keyhole foraminotomy removes a small window on one side only", () => {
    const s = SCENARIO_BY_ID["posterior-cervical-foraminotomy"];
    for (const bone of ["C5", "C6"]) {
      const g = geometry(bone);
      const f = frame(bone)!;
      let removed = 0;
      for (let i = 0; i < g.positions.length; i += 3) {
        const p: Vec3 = [g.positions[i], g.positions[i + 1], g.positions[i + 2]];
        if (classifyPointAll(s.after.cuts!, frame, bone, p) !== "removed") continue;
        removed++;
        // 患者の左だけ
        expect(p[0] - f.origin[0]).toBeGreaterThan(0);
      }
      expect(removed, bone).toBeGreaterThan(0);
      expect(removed / (g.positions.length / 3), bone).toBeLessThan(0.15);
    }
  });
});

describe("hemivertebra", () => {
  const byId = (id: string) => SCENARIO_BY_ID[id];
  const local = (s: SceneSpec) => levelMeasures.coronalCobb("T12", "L2").compute(lookup(s));

  it("wedges the spine at L1 and the resection takes most of the curve away", () => {
    const [disease, op] = [byId("congenital-scoliosis-hemivertebra"), byId("hemivertebra-resection")];
    expect(local(disease.before)).toBeLessThan(5);
    expect(local(disease.after)).toBeGreaterThan(25);
    expect(local(op.after)).toBeLessThan(12);
  });

  it("keeps the height on the convex side only, and mirrors for the left side", () => {
    const f = frame("L1")!;
    const height = (side: "L" | "R", x: number) => {
      const at = (u: number) => morphPoint({ bone: "L1", kind: "hemivertebra", amount: 1, side }, f, fromLocal(f, [x, u, f.aAnt]));
      return toLocal(f, at(f.uSup))[1] - toLocal(f, at(f.uInf))[1];
    };
    expect(height("R", -f.halfWidth)).toBeCloseTo(f.height, 3);
    expect(height("L", f.halfWidth)).toBeCloseTo(f.height, 3);
    expect(height("R", f.halfWidth)).toBeLessThan(0.55 * f.height);
  });
});
