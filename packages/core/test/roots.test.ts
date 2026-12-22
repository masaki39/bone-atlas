import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { toLocal, VERTEBRAE, vertebraFrame } from "../src/anatomy";
import { classifyPointAll } from "../src/deform";
import { exitingRoot, NERVE_ROOTS, restPoint, rootExit, rootPath, squeezedPath, traversingRoot, type RootSource } from "../src/roots";
import type { SceneSpec } from "../src/scene";
import { SCENARIOS } from "../src/scenarios";
import { Rig } from "../src/three/rig";
import { poseHernia, rootGeometry, rootName, sampleRoot, type RootSample } from "../src/three/roots";
import { duraWidth, herniaBody } from "../src/three/soft";
import type { Side, Vec3 } from "../src/types";
import { atlas, geometry, signedDepth } from "./helpers";

const geoms = new Map<string, ReturnType<typeof geometry>>();
const geom = (b: string) => geoms.get(b) ?? geoms.set(b, geometry(b)).get(b)!;
const frame = (b: string) => vertebraFrame(atlas, b);
const src: RootSource = { local: (id) => (atlas.landmarks.has(id) ? atlas.point(id) : null), frame, geometry: geom, duraWidth };
const SIDES = ["L", "R"] as const;

/** 骨の外接直方体から 4 mm 以上離れていれば調べない (距離の計算は全三角形を回るので遅い) */
const boxes = new Map<string, THREE.Box3>();
function near(b: string, p: Vec3): boolean {
  if (!boxes.has(b)) boxes.set(b, new THREE.Box3().setFromArray(geom(b).positions).expandByScalar(4));
  return boxes.get(b)!.containsPoint(new THREE.Vector3(...p));
}

/** 根が通る椎骨とその上下 */
function around(root: string): string[] {
  const all = [...VERTEBRAE, "sacrum"];
  const i = all.indexOf(rootExit(root).pedicle);
  return [all[i - 1], all[i], all[i + 1]].filter(Boolean);
}

describe("nerve root anatomy", () => {
  it("cervical roots exit above, thoracic and lumbar roots below the pedicle of the same number", () => {
    expect(rootExit("C6")).toEqual({ joint: "C5", pedicle: "C6", passes: "above" });
    expect(rootExit("C8")).toEqual({ joint: "C7", pedicle: "T1", passes: "above" });
    expect(rootExit("T1")).toEqual({ joint: "T1", pedicle: "T1", passes: "below" });
    expect(rootExit("L4")).toEqual({ joint: "L4", pedicle: "L4", passes: "below" });
    expect(() => rootExit("X1")).toThrow();
    expect([exitingRoot("L4"), traversingRoot("L4")]).toEqual(["L4", "L5"]);
    expect([exitingRoot("L5"), traversingRoot("L5")]).toEqual(["L5", "S1"]);
    expect([exitingRoot("C5"), traversingRoot("C5")]).toEqual(["C6", null]);
    expect(exitingRoot("C7")).toBe("C8");
    for (const r of NERVE_ROOTS) {
      const j = rootExit(r).joint;
      if (j) expect(exitingRoot(j), r).toBe(r);
    }
  });

  it("the drawn root really passes on that side of the pedicle", () => {
    for (const r of NERVE_ROOTS.filter((x) => x !== "S1")) {
      const { pedicle, passes } = rootExit(r);
      const f = frame(pedicle)!;
      for (const s of SIDES) {
        const ped = toLocal(f, atlas.point(`${pedicle}_pedicle_${s}`));
        const inForamen = rootPath(src, r, s)!.filter((st) => st.zone === "foramen").map((st) => toLocal(f, restPoint(st)));
        expect(inForamen.length, r).toBeGreaterThan(0);
        for (const p of inForamen) {
          expect(Math.sign(p[0]), `${r}_${s}`).toBe(s === "L" ? 1 : -1);
          if (passes === "below") expect(p[1], `${r}_${s}`).toBeLessThan(ped[1]);
          else expect(p[1], `${r}_${s}`).toBeGreaterThan(ped[1]);
        }
      }
    }
  });

  it("lumbar roots leave the sac above the disc of the level above; cervical roots run almost horizontally", () => {
    const start = (r: string) => restPoint(rootPath(src, r, "L")![0]);
    expect(start("L5")[1]).toBeGreaterThan(atlas.point("L5_sup_post")[1]);
    expect(start("S1")[1]).toBeGreaterThan(atlas.point("S1_sup_post")[1]);
    for (const r of ["C5", "C6", "C7"]) {
      const st = rootPath(src, r, "L")!;
      const a = restPoint(st[0]);
      const b = restPoint(st.filter((x) => x.zone === "foramen")[0]);
      expect(Math.abs(b[1] - a[1]), r).toBeLessThan(0.5 * Math.hypot(b[0] - a[0], b[2] - a[2]));
    }
  });

  it("clears the bone all along its course in the neutral pose", () => {
    let min = Infinity;
    let worst = "";
    for (const r of NERVE_ROOTS) {
      for (const s of SIDES) {
        const samples = sampleRoot(rootPath(src, r, s)!, (_b, p) => new THREE.Vector3(...p));
        samples.forEach((o, i) => {
          for (const b of around(r)) {
            if (!near(b, o.p.toArray() as Vec3)) continue;
            const c = -signedDepth(geom(b), o.p.toArray() as Vec3) - Math.max(o.rn, o.rw);
            if (c < min) [min, worst] = [c, `${r}_${s} #${i} ${b}`];
          }
        });
      }
    }
    expect(min, worst).toBeGreaterThan(0);
  }, 30_000);

  it("builds an outward-facing closed tube", () => {
    const samples: RootSample[] = [0, 5, 10].map((x) => ({ p: new THREE.Vector3(x, 0, 0), n: new THREE.Vector3(0, 1, 0), rn: 1, rw: 2 }));
    const g = rootGeometry(samples);
    const P = g.getAttribute("position");
    const I = g.index!;
    const v = (i: number) => new THREE.Vector3().fromBufferAttribute(P, I.getX(i));
    let vol = 0;
    for (let i = 0; i < I.count; i += 3) vol += v(i).dot(v(i + 1).cross(v(i + 2))) / 6;
    // 楕円柱 π·1·2·10 = 62.8 (12 角形なので少し小さい)
    expect(vol).toBeGreaterThan(55);
    expect(vol).toBeLessThan(63);
    expect(g.boundingSphere!.radius).toBeGreaterThan(5);
  });

  it("names roots in both languages", () => {
    expect(rootName("L5", "en")).toBe("L5 root");
    expect(rootName("L5", "ja")).toBe("L5 神経根");
  });
});

/** シナリオの姿勢・切除を当てた根 (viewer と同じ置き方) */
function posed(spec: SceneSpec) {
  const root = new THREE.Group();
  const rig = new Rig(atlas, root);
  rig.applyPose(spec.pose ?? {});
  root.updateMatrixWorld(true);
  const cuts = spec.cuts ?? [];
  const label = (b: string, p: Vec3) => (cuts.some((c) => c.bone === b) ? classifyPointAll(cuts, frame, b, p) : "main");
  const matrix = (b: string, p: Vec3) => (label(b, p) === "lowerSeg" ? rig.lowerFrameOf(b) : rig.frameOf(b)).matrixWorld;
  const hernias = (spec.soft?.hernias ?? []).map((h) => {
    const body = herniaBody({ atlas, frame, local: (id) => atlas.point(id) }, h)!;
    return { side: body.side, ...poseHernia(body, matrix(body.bone, body.center)) };
  });
  return (spec.soft?.roots ?? []).flatMap((r) =>
    (r.side ? [r.side] : SIDES).map((side: Side) => {
      const f = frame(rootExit(r.root).pedicle)!;
      const dir = (v: Vec3, k: number) => new THREE.Vector3(...v).multiplyScalar(k).transformDirection(matrix(f.bone, f.origin));
      const home = matrix(f.bone, f.origin).clone().invert();
      const into = (b: string, p: Vec3, at?: Vec3) => new THREE.Vector3(...p).applyMatrix4(matrix(b, at ?? frame(b)?.origin ?? p)).applyMatrix4(home).toArray() as Vec3;
      const rest = rootPath(src, r.root, side)!;
      const st = r.compressed === "foramen" ? squeezedPath(src, r.root, rest, into) : rest;
      const place = (b: string, p: Vec3, at = p) => new THREE.Vector3(...p).applyMatrix4(matrix(b, at));
      const opts = { up: dir(f.up, 1), back: dir(f.ant, -1), hernias: hernias.filter((h) => !h.side || h.side === side) };
      const free = sampleRoot(st, place, opts);
      const drawn = sampleRoot(st, place, { ...opts, compressed: r.compressed });
      /** 断面 (押される向き) の骨へのめり込み (mm)。切除された部分は数えない */
      const overlap = () => {
        let worst = -Infinity;
        // 1 mm ほどの間隔なので 1 つおきで足りる
        for (const o of drawn.filter((_, i) => i % 2 === 0)) {
          for (const b of around(r.root)) {
            for (const lower of cuts.some((c) => c.bone === b) ? [false, true] : [false]) {
              const q = o.p.clone().applyMatrix4((lower ? rig.lowerFrameOf(b) : rig.frameOf(b)).matrixWorld.clone().invert()).toArray() as Vec3;
              if (!near(b, q)) continue;
              const l = label(b, q);
              if (l === "removed" || (l === "lowerSeg") !== lower) continue;
              worst = Math.max(worst, signedDepth(geom(b), q) + o.rn);
            }
          }
        }
        return worst;
      };
      return { spec: r, side, free, drawn, push: Math.max(...drawn.map((o, i) => o.p.distanceTo(free[i].p))), overlap };
    }),
  );
}

describe("nerve roots in scenarios", () => {
  const withRoots = SCENARIOS.flatMap((s) => ([s.before, s.after] as const).filter((x) => x.soft?.roots).map((spec) => ({ s, spec })));

  it("the herniation compresses the right root: traversing when paracentral or central, exiting when foraminal or cervical", () => {
    let n = 0;
    for (const { s, spec } of withRoots) {
      for (const h of spec.soft!.hernias ?? []) {
        const expected = h.location === "paracentral" || h.location === "central" ? traversingRoot(h.joint) ?? exitingRoot(h.joint) : exitingRoot(h.joint);
        const pressed = spec.soft!.roots!.filter((r) => r.compressed === "hernia" || r.compressed === "foramen");
        expect(pressed.map((r) => [r.root, r.side]), s.id).toEqual([[expected, h.side]]);
        n++;
      }
    }
    expect(n).toBeGreaterThanOrEqual(5);
  });

  it("a root shown as compressed by a herniation is actually pushed and flattened by it", () => {
    for (const { s, spec } of withRoots) {
      for (const r of posed(spec)) {
        if (r.spec.compressed === "hernia") {
          expect(r.push, `${s.id} ${r.spec.root}`).toBeGreaterThan(0.7);
          expect(Math.min(...r.drawn.map((o) => o.rn / o.rw)), s.id).toBeLessThan(0.75);
        } else expect(r.push, `${s.id} ${r.spec.root}`).toBe(0);
      }
    }
  }, 60_000);

  it("stays out of the bone after slip, disc-height loss and cuts (overlap up to 1 mm)", () => {
    // すべり・椎間板高の減少で骨が根に寄る分 (変性すべりの L5 根で 0.7 mm) は、圧迫を示すものとして 1 mm まで許す
    const done = new Set<string>();
    for (const { s, spec } of withRoots) {
      for (const r of posed(spec)) {
        // 同じ姿勢・切除・根の組み合わせは 1 度だけ
        const key = JSON.stringify([spec.pose ?? {}, spec.cuts ?? [], spec.soft?.hernias ?? [], r.spec.root, r.spec.compressed, r.side]);
        if (done.has(key)) continue;
        done.add(key);
        expect(r.overlap(), `${s.id} ${r.spec.root}_${r.side}`).toBeLessThan(1);
      }
    }
  }, 60_000);

  it("follows the bone: the L5 root moves forward with the L5 body in isthmic slip", () => {
    const s = SCENARIOS.find((x) => x.id === "isthmic-spondylolisthesis")!;
    const z = (spec: SceneSpec) => posed(spec).find((r) => r.spec.root === "L5" && r.side === "L")!.free[15].p.z;
    expect(z(s.after)).toBeGreaterThan(z(s.before) + 5);
  });

  it("says that the root dimensions are estimates wherever roots are drawn", () => {
    for (const { s } of withRoots) {
      expect(s.text.ja.assumptions?.join(), s.id).toContain("神経根");
      expect(s.text.en.assumptions?.join(), s.id).toContain("roots");
    }
  });
});
