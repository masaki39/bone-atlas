import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { below, endplateKey, vertebraFrame } from "../src/anatomy";
import { boneClearance, discGap, discImplantParts, fromGap, replacedDiscs, type DiscGap, type DiscImplantPart } from "../src/discfit";
import type { BoneGeometry } from "../src/flavum";
import type { Pose } from "../src/pose";
import { SCENARIOS } from "../src/scenarios";
import { Rig } from "../src/three/rig";
import type { Vec3 } from "../src/types";
import { cross, dot, normalize, sub } from "../src/vec";
import { atlas, geometry, insideMesh } from "./helpers";

/** ポーズを当てた骨の座標変換 (骨ローカル → 全体) */
function posed(pose: Pose) {
  const root = new THREE.Group();
  const rig = new Rig(atlas, root);
  rig.applyPose(pose);
  root.updateMatrixWorld(true);
  const world = (bone: string) => rig.frameOf(bone).matrixWorld;
  const get = (id: string): Vec3 => {
    const l = atlas.landmark(id);
    const v = new THREE.Vector3(...l.position).applyMatrix4(world(l.bone));
    return [v.x, v.y, v.z];
  };
  const toBone = (bone: string, p: Vec3): Vec3 => {
    const v = new THREE.Vector3(...p).applyMatrix4(world(bone).clone().invert());
    return [v.x, v.y, v.z];
  };
  /** 骨の三角形を全体の座標へ */
  const worldGeometry = (bone: string): BoneGeometry => {
    const g = geometry(bone);
    const m = world(bone);
    const P = new Float32Array(g.positions.length);
    const v = new THREE.Vector3();
    for (let i = 0; i < P.length; i += 3) {
      v.set(g.positions[i], g.positions[i + 1], g.positions[i + 2]).applyMatrix4(m);
      P.set([v.x, v.y, v.z], i);
    }
    return { positions: P, index: g.index };
  };
  return { get, toBone, worldGeometry };
}

/** 六面体の中と表面の点 (各方向 5 点) */
function samples(g: DiscGap, corners: Vec3[]): Vec3[] {
  const lerp = (a: Vec3, b: Vec3, t: number): Vec3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const out: Vec3[] = [];
  const ts = [0, 0.25, 0.5, 0.75, 1];
  for (const z of ts) {
    const [c0, c1, c2, c3] = [0, 1, 2, 3].map((i) => lerp(corners[i], corners[i + 4], z));
    for (const x of ts) {
      const bot = lerp(c0, c1, x);
      const top = lerp(c3, c2, x);
      for (const y of ts) out.push(fromGap(g, lerp(bot, top, y)));
    }
  }
  return out;
}

const deg = (a: Vec3, b: Vec3) => (Math.acos(Math.min(1, Math.abs(dot(normalize(a), normalize(b))))) * 180) / Math.PI;

const cases = SCENARIOS.flatMap((s) =>
  (s.after.implants ?? []).flatMap((im) => (im.kind === "cage" ? [{ id: s.id, im, pose: s.after.pose ?? {} }] : [])),
);

describe("disc-replacing implants", () => {
  it("covers the cage and disc replacement scenarios", () => {
    const ids = new Set(cases.map((c) => c.id));
    for (const id of ["acdf", "acdf-2level", "cervical-tdr", "alif"]) expect(ids.has(id), id).toBe(true);
  });

  it.each(cases.map((c) => [`${c.id} ${c.im.type} ${c.im.joint}`, c] as const))(
    "%s does not overlap the vertebrae",
    (_, c) => {
      const { get, toBone, worldGeometry } = posed(c.pose);
      const j = c.im.joint;
      const lower = below(j)!;
      const lk = endplateKey(lower);
      const g = discGap(get(`${j}_inf_ant`), get(`${j}_inf_post`), get(`${lk}_sup_ant`), get(`${lk}_sup_post`), sub(get(`${lk}_sup_L`), get(`${lk}_sup_R`)));
      const clear = boneClearance(g, worldGeometry(lower), worldGeometry(j));
      const parts = discImplantParts(c.im.type, g, vertebraFrame(atlas, lower)!.halfWidth, c.im.side, clear);
      // 高さが残っている (つぶれていない)
      for (const part of parts) if (part.kind !== "core") {
        const h = (part.corners[3][1] - part.corners[0][1] + part.corners[7][1] - part.corners[4][1]) / 2;
        expect(h).toBeGreaterThan(part.kind === "plate" ? 0.5 : 2);
      }
      const meshes = [j, lower].map((b) => [b, geometry(b)] as const);
      const inBone: string[] = [];
      for (const part of parts) {
        if (part.kind === "core") continue;
        for (const p of samples(g, part.corners)) for (const [b, m] of meshes) if (insideMesh(m, toBone(b, p))) inBone.push(`${b} ${p.map((x) => x.toFixed(1))}`);
      }
      // 実際の骨のメッシュ (ポーズ後) の中に入る点がない
      expect(inBone).toEqual([]);
    },
    20_000,
  );

  it("cervical cages and disc replacement are 5-7 mm tall at the front (the disc space is distracted)", () => {
    for (const [id, j, type] of [["acdf", "C5", "ACDF"], ["acdf-2level", "C4", "ACDF"], ["acdf-2level", "C5", "ACDF"], ["cervical-tdr", "C5", "TDR"]] as const) {
      const s = SCENARIOS.find((x) => x.id === id)!;
      const { get, worldGeometry } = posed(s.after.pose ?? {});
      const lower = below(j)!;
      const g = discGap(get(`${j}_inf_ant`), get(`${j}_inf_post`), get(`${lower}_sup_ant`), get(`${lower}_sup_post`), sub(get(`${lower}_sup_L`), get(`${lower}_sup_R`)));
      const parts = discImplantParts(type, g, vertebraFrame(atlas, lower)!.halfWidth, "L", boneClearance(g, worldGeometry(lower), worldGeometry(j)));
      const solids = parts.filter((p): p is Extract<DiscImplantPart, { corners: Vec3[] }> => p.kind !== "core");
      const ant = solids[solids.length - 1].corners[7][1] - solids[0].corners[4][1];
      expect(ant, `${id} ${j}`).toBeGreaterThan(5);
      expect(ant, `${id} ${j}`).toBeLessThan(8);
    }
  }, 20_000);

  it("cervical cages and disc replacement rest on both vertebrae (no overhang in front of the bodies)", () => {
    for (const c of cases.filter((x) => x.im.joint.startsWith("C"))) {
      const { get, worldGeometry } = posed(c.pose);
      const j = c.im.joint;
      const lower = below(j)!;
      const g = discGap(get(`${j}_inf_ant`), get(`${j}_inf_post`), get(`${lower}_sup_ant`), get(`${lower}_sup_post`), sub(get(`${lower}_sup_L`), get(`${lower}_sup_R`)));
      const clear = boneClearance(g, worldGeometry(lower), worldGeometry(j));
      for (const part of discImplantParts(c.im.type, g, vertebraFrame(atlas, lower)!.halfWidth, "L", clear)) {
        if (part.kind === "core") continue;
        for (const a of [part.corners[0][2], part.corners[4][2]]) for (const h of [clear.lower(0, a), clear.upper(0, a)]) expect(h, `${c.id} ${j} a ${a}`).not.toBeNull();
      }
    }
  }, 20_000);

  it("disc replacement plates are parallel to their endplates (cervical TDR)", () => {
    const s = SCENARIOS.find((x) => x.id === "cervical-tdr")!;
    const { get, worldGeometry } = posed(s.after.pose ?? {});
    const [ua, up, la, lp] = ["C5_inf_ant", "C5_inf_post", "C6_sup_ant", "C6_sup_post"].map(get);
    const g = discGap(ua, up, la, lp, sub(get("C6_sup_L"), get("C6_sup_R")));
    const clear = boneClearance(g, worldGeometry("C6"), worldGeometry("C5"));
    const plates = discImplantParts("TDR", g, vertebraFrame(atlas, "C6")!.halfWidth, "L", clear).filter((p): p is Extract<DiscImplantPart, { corners: Vec3[] }> => p.kind === "plate");
    expect(plates).toHaveLength(2);
    const [lo, hi] = plates.map((p) => p.corners.map((x) => fromGap(g, x)));
    // 正中矢状断で、金属板の後縁 → 前縁が終板の後縁 → 前縁と平行
    expect(deg(sub(lo[4], lo[0]), sub(la, lp))).toBeLessThan(0.5);
    expect(deg(sub(hi[7], hi[3]), sub(ua, up))).toBeLessThan(0.5);
    // 金属板の面は終板と同じく左右に水平
    expect(deg(cross(sub(lo[4], lo[0]), sub(lo[1], lo[0])), cross(sub(la, lp), g.left))).toBeLessThan(0.5);
  });

  it("the replaced disc is not drawn (cages, disc replacement, corpectomy)", () => {
    const by = (id: string) => SCENARIOS.find((s) => s.id === id)!;
    expect(replacedDiscs(by("acdf-2level").after).sort()).toEqual(["C4", "C5"]);
    expect(replacedDiscs(by("cervical-tdr").after)).toEqual(["C5"]);
    expect(replacedDiscs(by("accf").after).sort()).toEqual(["C4", "C5"]);
    expect(replacedDiscs(by("cervical-tdr").before)).toEqual([]);
  });

  it("the TLIF cage runs from the back of the approach side to the front of the other side", () => {
    const g: DiscGap = { origin: [0, 0, 0], left: [1, 0, 0], up: [0, 1, 0], ant: [0, 0, 1], depth: 34, h0: 10, slope: 0 };
    for (const [side, k] of [["L", 1], ["R", -1]] as const) {
      const [cage] = discImplantParts("TLIF", g, 25, side);
      if (cage.kind === "core") throw new Error("not a cage");
      const mean = (c: Vec3[]) => [0, 2].map((i) => c.reduce((t, p) => t + p[i], 0) / c.length);
      const [back, front] = [mean(cage.corners.slice(0, 4)), mean(cage.corners.slice(4))];
      expect(back[0] * k).toBeGreaterThan(5);
      expect(front[0] * k).toBeLessThan(-5);
      expect(front[1]).toBeGreaterThan(back[1] + 10);
    }
  });
});
