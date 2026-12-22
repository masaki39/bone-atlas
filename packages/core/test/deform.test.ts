import { describe, expect, it } from "vitest";
import { fromLocal, toLocal, vertebraFrame, type VertebraFrame } from "../src/anatomy";
import { LAMINOTOMY, OVER_THE_TOP, classifyPoint, cutTree, GROOVE, laminaHinge, laminoplastyHinges, TUBE, PARS_GAP, type PieceLabel } from "../src/deform";
import type { CutSpec } from "../src/scene";
import { cutSolid, cutSolidAll, fillSection, sliceAtHeight } from "../src/three/solid";
import * as THREE from "three";
import { SCENARIOS } from "../src/scenarios";
import type { Vec3 } from "../src/types";
import { atlas, geometry } from "./helpers";

/** 骨を切って、部分ごとの三角形 (頂点を共有しない) を返す。 */
function pieces(bone: string, kind: CutSpec["kind"]) {
  const cut: CutSpec = { bone, kind };
  const f = vertebraFrame(atlas, bone)!;
  const g = geometry(bone);
  const out = cutSolid(g.positions, g.positions, g.index, cutTree(cut, f)!, f);
  return { cut, f, g, out: new Map([...out].map(([k, v]) => [k, v.getAttribute("position").array as Float32Array])) };
}

/** 閉じた面の体積 (mm³)。ふたが欠けていると合わなくなる。 */
function volume(pos: ArrayLike<number>, o: Vec3 = [0, 0, 0]): number {
  let v = 0;
  for (let i = 0; i < pos.length; i += 9) {
    const [a, b, c] = [0, 3, 6].map((k) => [pos[i + k] - o[0], pos[i + k + 1] - o[1], pos[i + k + 2] - o[2]]);
    v += a[0] * (b[1] * c[2] - b[2] * c[1]) + a[1] * (b[2] * c[0] - b[0] * c[2]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
  }
  return v / 6;
}

/** つながった塊ごとの体積 (大きい順)。 */
function components(pos: Float32Array, o: Vec3): number[] {
  const parent = new Map<string, string>();
  const find = (k: string): string => {
    while (parent.get(k)! !== k) k = parent.get(k)!;
    return k;
  };
  const key = (i: number) => [0, 1, 2].map((k) => Math.round(pos[i + k] * 500)).join();
  for (let i = 0; i < pos.length; i += 3) if (!parent.has(key(i))) parent.set(key(i), key(i));
  for (let i = 0; i < pos.length; i += 9) for (const k of [3, 6]) parent.set(find(key(i + k)), find(key(i)));
  const groups = new Map<string, number[]>();
  for (let i = 0; i < pos.length; i += 9) {
    const r = find(key(i));
    if (!groups.has(r)) groups.set(r, []);
    groups.get(r)!.push(...pos.slice(i, i + 9));
  }
  return [...groups.values()].map((p) => volume(p, o)).sort((a, b) => b - a);
}

const whole = (g: ReturnType<typeof geometry>) => Float32Array.from(Array.from(g.index).flatMap((i) => [g.positions[i * 3], g.positions[i * 3 + 1], g.positions[i * 3 + 2]]));

describe("cutSolid", () => {
  for (const [bone, kind] of [["L5", "parsDefect"], ["C3", "laminoplastyFrench"], ["C4", "laminoplastyFrench"], ["C5", "laminoplastyFrench"], ["C6", "laminoplastyFrench"]] as const) {
    it(`${bone} ${kind}: the pieces are closed and add up to the whole bone`, () => {
      const { f, g, out } = pieces(bone, kind);
      const total = volume(whole(g));
      expect([...out.values()].reduce((s, p) => s + volume(p), 0) / total).toBeCloseTo(1, 3);
      // 閉じた面の体積は原点の取り方によらない
      for (const [label, p] of out) expect(Math.abs(volume(p, [500, 300, -400]) - volume(p, f.origin)), label).toBeLessThan(total * 1e-3);
    });

    it(`${bone} ${kind}: the cut faces are flat, not jagged`, () => {
      // どの頂点も自分の部分の中か、その境目の平面の上にある
      const { cut, f, out } = pieces(bone, kind);
      for (const [label, p] of out) {
        for (let i = 0; i < p.length; i += 9) {
          const c = [0, 1, 2].map((k) => (p[i + k] + p[i + 3 + k] + p[i + 6 + k]) / 3);
          for (let v = 0; v < 9; v += 3) {
            const q = [0, 1, 2].map((k) => p[i + v + k] + (c[k] - p[i + v + k]) * 0.02) as Vec3;
            const area = new THREE.Triangle(...([0, 3, 6].map((k) => new THREE.Vector3(p[i + k], p[i + k + 1], p[i + k + 2])) as [THREE.Vector3, THREE.Vector3, THREE.Vector3])).getArea();
            // 切り口そのものの三角形は平面上なのでラベルが決まらない: 外側の面だけを見る
            if (area > 0.05 && !onPlane(cut, f, p, i)) expect(classifyPoint(cut, f, q)).toBe(label);
          }
        }
      }
    });
  }
});

describe("resections in the scenarios", () => {
  // 骨と切除の組み合わせごとに 1 回
  const sets = new Map<string, CutSpec[]>();
  for (const sc of SCENARIOS) {
    for (const spec of [sc.before, sc.after]) {
      for (const bone of new Set((spec.cuts ?? []).map((c) => c.bone))) {
        const cuts = spec.cuts!.filter((c) => c.bone === bone);
        sets.set(JSON.stringify(cuts), cuts);
      }
    }
  }
  const byKind = new Map<string, CutSpec[][]>();
  for (const cuts of sets.values()) {
    const name = [...new Set(cuts.map((c) => c.kind))].sort().join(" + ");
    byKind.set(name, [...(byKind.get(name) ?? []), cuts]);
  }
  for (const [name, list] of byKind) {
    it(`${name}: clean, closed cuts that add up to the whole bone`, () => {
      for (const cuts of list) {
        const { bone } = cuts[0];
        const f = vertebraFrame(atlas, bone)!;
        const g = geometry(bone);
        const trees = cuts.map((c) => cutTree(c, f));
        expect(trees.every(Boolean), `${bone} is cut by planes`).toBe(true);
        const out = cutSolidAll(g.positions, g.positions, g.index, trees.map((t) => t!), f);
        const total = volume(whole(g), f.origin);
        const parts = [...out].map(([label, geom]) => [label, geom.getAttribute("position").array as Float32Array] as const);
        expect(parts.reduce((s, [, p]) => s + volume(p, f.origin), 0) / total, bone).toBeCloseTo(1, 2);
        // ふたが欠けると、体積が原点の取り方で変わる
        for (const [label, p] of parts) expect(Math.abs(volume(p, [f.origin[0] + 100, f.origin[1] - 80, f.origin[2] + 60]) - volume(p, f.origin)) / total, `${bone} ${label}`).toBeLessThan(0.01);
      }
    });
  }

  it("a laminotomy keeps 5 mm of the pars laterally and widens towards the canal", () => {
    for (const bone of ["L3", "L4", "L5"]) {
      const f = vertebraFrame(atlas, bone)!;
      // 外縁の l: 窓の高さの中ほどで、切除が終わる所
      const edge = (a: number) => {
        let l = 5;
        while (classifyPoint({ bone, kind: "laminotomy", side: "L", part: "inferior" }, f, fromLocal(f, [l, f.uInf, a])) === "removed") l += 0.1;
        return l;
      };
      expect(edge(f.aCanalPost - 5), bone).toBeLessThanOrEqual(Math.min(f.laminaHalf, LAMINOTOMY.isthmus) - 5 + 0.11);
      expect(edge(f.aCanalPost + 2) - edge(f.aCanalPost - 5), bone).toBeGreaterThan(2);
    }
  });

  it("a bilateral laminotomy keeps the spinous process", () => {
    const f = vertebraFrame(atlas, "L4")!;
    const at = (side: "L" | "R", l: number, u: number, a: number) => classifyPoint({ bone: "L4", kind: "laminotomy", side, part: "inferior" }, f, fromLocal(f, [l, u, a]));
    for (const side of ["L", "R"] as const) {
      expect(at(side, 0, f.uInf, f.aCanalPost - 8)).toBe("keep");
      expect(at(side, (side === "L" ? 1 : -1) * f.laminaHalf * 0.5, f.uInf, f.aCanalPost - 2)).toBe("removed");
    }
  });
});

/** 三角形が切る平面の上に寝ているか */
function onPlane(cut: CutSpec, f: VertebraFrame, p: Float32Array, i: number): boolean {
  const L = [0, 3, 6].map((k) => toLocal(f, [p[i + k], p[i + k + 1], p[i + k + 2]]));
  const walk = (t: ReturnType<typeof cutTree>): boolean => {
    if (!t || typeof t === "string") return false;
    const { n, k } = t.plane;
    return L.every((q) => Math.abs(n[0] * q[0] + n[1] * q[1] + n[2] * q[2] - k) < 1e-3) || walk(t.below) || walk(t.above);
  };
  return walk(cutTree(cut, f));
}

describe("parsDefect (L5)", () => {
  const { cut, f, g, out } = pieces("L5", "parsDefect");
  const total = volume(whole(g));
  const at = (l: number, u: number, a: number) => classifyPoint(cut, f, fromLocal(f, [l, u, a]));

  it("leaves no island: one body side and one loose lamina", () => {
    for (const label of ["keep", "lowerSeg"] as PieceLabel[]) {
      const [main, ...rest] = components(out.get(label)!, f.origin);
      expect(main, label).toBeGreaterThan(total * 0.05);
      expect(rest.reduce((s, v) => s + Math.abs(v), 0), label).toBeLessThan(total * 1e-3);
    }
  });

  it("only removes a narrow cleft on each side", () => {
    expect(PARS_GAP).toBeLessThanOrEqual(2);
    expect(volume(out.get("removed")!, f.origin)).toBeLessThan(total * 0.02);
    expect(components(out.get("removed")!, f.origin).filter((v) => v > 1)).toHaveLength(2);
  });

  it("the lamina, spinous process and inferior facets are loose; the body and superior facets stay", () => {
    expect(at(0, f.uInf + 0.2 * f.height, f.aCanalPost - 8)).toBe("lowerSeg");
    for (const s of [1, -1]) {
      expect(at(s * f.laminaHalf, f.uInf - 5, f.aCanalPost + 4)).toBe("lowerSeg");
      expect(at(s * f.laminaHalf * 1.2, f.uInf, f.aCanalPost + 4)).toBe("lowerSeg");
      expect(at(s * f.laminaHalf, f.uSup, f.aCanalPost + 7)).toBe("keep");
    }
    expect(at(0, 0, 0)).toBe("keep");
  });
});

describe("lumbar laminectomy", () => {
  for (const bone of ["L3", "L4"]) {
    it(`${bone}: takes the whole spinous process and leaves 5 mm or more of the pars on each side`, () => {
      const { f } = pieces(bone, "laminectomy");
      const at = (l: number, u: number, a: number) => classifyPoint({ bone, kind: "laminectomy" }, f, fromLocal(f, [l, u, f.aCanalPost + a]));
      const g = geometry(bone);
      for (let i = 0; i < g.positions.length; i += 3) {
        const [l, , a] = toLocal(f, [g.positions[i], g.positions[i + 1], g.positions[i + 2]]);
        if (Math.abs(l) < 8 && a < f.aCanalPost - 8) expect(classifyPoint({ bone, kind: "laminectomy" }, f, fromLocal(f, toLocal(f, [g.positions[i], g.positions[i + 1], g.positions[i + 2]])))).toBe("removed");
      }
      const edge = Math.min(f.laminaHalf, LAMINOTOMY.isthmus) - LAMINOTOMY.keep;
      for (const s of [1, -1]) {
        expect(at(s * (edge - 0.5), -5, -5)).toBe("removed");
        expect(at(s * (edge + 0.5), -5, -5)).toBe("keep");
      }
    });
  }
});

describe("facetectomy and laminectomy for interbody fusion", () => {
  it("TLIF keeps the L5 transverse process and the screw entry points", () => {
    for (const [bone, part] of [["L4", "inferior"], ["L5", "superior"]] as const) {
      for (const side of ["L", "R"] as const) {
        const cut: CutSpec = { bone, kind: "facetectomy", side, part };
        const f = vertebraFrame(atlas, bone)!;
        const [l, u, a] = toLocal(f, atlas.point(`${bone}_screw_entry_${side}`));
        // 刺入点のまわり 4 mm
        for (const [dl, du] of [[0, 0], [4, 0], [-4, 0], [0, 4], [0, -4]]) expect(classifyPoint(cut, f, fromLocal(f, [l + dl, u + du, a])), `${bone} ${side}`).toBe("keep");
        const g = geometry(bone);
        for (let i = 0; i < g.positions.length; i += 3) {
          const p: Vec3 = [g.positions[i], g.positions[i + 1], g.positions[i + 2]];
          if (Math.abs(toLocal(f, p)[0]) > 31) expect(classifyPoint(cut, f, p), `${bone} ${side} transverse process`).toBe("keep");
        }
      }
    }
  });

  it("PLIF leaves the cranial lamina connecting both sides", () => {
    const cut: CutSpec = { bone: "L4", kind: "laminectomy", part: "inferior" };
    const f = vertebraFrame(atlas, "L4")!;
    for (let l = -9; l <= 9; l += 3) {
      expect(classifyPoint(cut, f, fromLocal(f, [l, -2, f.aCanalPost - 4]))).toBe("keep");
      expect(classifyPoint(cut, f, fromLocal(f, [l, -14, f.aCanalPost - 4]))).toBe("removed");
    }
  });
});

describe("tubular", () => {
  it("MED removes only the bone in line with the 16 mm tube", () => {
    const f = vertebraFrame(atlas, "L4")!;
    const cut: CutSpec = { bone: "L4", kind: "tubular", side: "L", part: "inferior" };
    const g = geometry("L4");
    const len = Math.hypot(...TUBE.dir);
    let removed = 0;
    for (let i = 0; i < g.positions.length; i += 3) {
      const p: Vec3 = [g.positions[i], g.positions[i + 1], g.positions[i + 2]];
      if (classifyPoint(cut, f, p) !== "removed") continue;
      removed++;
      const q = toLocal(f, p);
      const d = [q[0] - TUBE.lateral, q[1] - (f.uInf - 4), q[2] - (f.aCanalPost - TUBE.back)];
      const along = (d[0] * TUBE.dir[0] + d[1] * TUBE.dir[1] + d[2] * TUBE.dir[2]) / len;
      expect(Math.sqrt(d[0] ** 2 + d[1] ** 2 + d[2] ** 2 - along ** 2)).toBeLessThan(8 / Math.cos(Math.PI / 16) + 0.01);
    }
    expect(removed).toBeGreaterThan(3);
  });
});

describe("open-door laminoplasty and lateral corpectomy", () => {
  it("the door is cut free at the lateral mass on the opening side and hinges on the other", () => {
    for (const bone of ["C3", "C4", "C5", "C6"]) {
      const cut: CutSpec = { bone, kind: "laminoplastyOpen", side: "R", angle: 30 };
      const f = vertebraFrame(atlas, bone)!;
      const [h] = laminoplastyHinges(cut, f);
      expect(toLocal(f, h.hinge)[0], bone).toBeGreaterThan(8);
      const at = (l: number, a: number) => classifyPoint(cut, f, fromLocal(f, [l, 0, a]));
      const [l, , a] = toLocal(f, h.hinge);
      expect(at(0, f.aCanalPost - 5)).toBe("flapR");
      expect(at(-(l - 1), a - 2)).toBe("removed");
      expect(at(-(l + 2), a - 2)).toBe("keep");
      expect(at(l, a - 3)).toBe("removed");
      expect(at(l + 6, a - 2)).toBe("keep");
    }
  });

  it("a cervical laminectomy leaves the lateral mass and no lamina stump", () => {
    for (const bone of ["C3", "C4", "C5", "C6"]) {
      const cut: CutSpec = { bone, kind: "laminectomy" };
      const f = vertebraFrame(atlas, bone)!;
      const { l, a } = laminaHinge(f);
      const at = (x: number) => classifyPoint(cut, f, fromLocal(f, [x, 0, a - 2]));
      for (const s of [1, -1]) expect([at(s * (l - 1)), at(s * (l + 1))], bone).toEqual(["removed", "keep"]);
    }
  });

  it("over the top: the far lamina is thinned from inside and keeps its back", () => {
    const f = vertebraFrame(atlas, "L4")!;
    const at = (l: number, a: number, overTheTop = true) => classifyPoint({ bone: "L4", kind: "laminotomy", side: "L", part: "inferior", overTheTop }, f, fromLocal(f, [l, f.uInf + 5, a]));
    const { slope } = OVER_THE_TOP;
    // 右 (反対側) の内側だけ
    expect(at(-8, f.aCanalPost - 2 + slope * 8)).toBe("removed");
    expect(at(-8, f.aCanalPost - 7 + slope * 8)).toBe("keep");
    expect(at(-8, f.aCanalPost - 2 + slope * 8, false)).toBe("keep");
    // 棘突起は残り、左 (進入側) は全層
    expect(at(0, f.aCanalPost - 8)).toBe("keep");
    expect(at(8, f.aCanalPost - 7)).toBe("removed");
  });

  it("a corpectomy from the left keeps the anterior shell and the right wall", () => {
    const f = vertebraFrame(atlas, "L1")!;
    const at = (l: number, a: number) => classifyPoint({ bone: "L1", kind: "corpectomy", side: "L" }, f, fromLocal(f, [l, 0, a]));
    expect(at(0, 0)).toBe("removed");
    expect(at(f.halfWidth - 1, 0)).toBe("removed");
    expect(at(-(f.halfWidth - 3), 0)).toBe("keep");
    expect(at(0, f.aAnt - 2)).toBe("keep");
  });
});

describe("spinousSplit", () => {
  it("L4: two halves that add up to the bone, and the laminotomy behind them reaches the midline", () => {
    const { f, g, out } = pieces("L4", "spinousSplit");
    const total = volume(whole(g));
    expect([...out.values()].reduce((s, p) => s + volume(p), 0) / total).toBeCloseTo(1, 3);
    const [l, r] = (["flapL", "flapR"] as const).map((k) => volume(out.get(k)!, f.origin));
    expect(Math.min(l, r) / Math.max(l, r)).toBeGreaterThan(0.4);
    const [L, R] = laminoplastyHinges({ bone: "L4", kind: "spinousSplit", displacement: 11, angle: 12 }, f).map((h) => toLocal(f, fromLocal(f, [0, 0, 0]).map((v, i) => v + h.shift![i]) as Vec3)[0]);
    expect([L, R].map(Math.round)).toEqual([11, -11]);
    for (const x of [-2, -0.5, 0, 0.5, 2]) {
      expect(classifyPoint({ bone: "L4", kind: "laminotomy", part: "inferior", midline: true }, f, fromLocal(f, [x, -10, f.aCanalPost - 5])), String(x)).toBe("removed");
    }
  });
});

describe("laminoplastyFrench", () => {
  for (const bone of ["C3", "C4", "C5", "C6"]) {
    it(`${bone}: two flaps bend about the bottom of a groove, still touching the lateral mass`, () => {
      const { cut, f, g, out } = pieces(bone, "laminoplastyFrench");
      const total = volume(whole(g));
      const [l, r] = (["flapL", "flapR"] as const).map((k) => volume(out.get(k)!, f.origin));
      expect(Math.abs(l - r) / (l + r)).toBeLessThan(0.15);
      expect(l + r).toBeGreaterThan(total * 0.1);
      expect(volume(out.get("removed")!, f.origin)).toBeLessThan(total * 0.06);
      for (const h of laminoplastyHinges({ ...cut, angle: 25 }, f)) {
        const [hl, , ha] = toLocal(f, h.hinge);
        const s = Math.sign(hl);
        const at = (dl: number, da: number) => classifyPoint(cut, f, fromLocal(f, [hl + s * dl, 0, ha + da]));
        // ヒンジの両脇は椎弓と外側塊、すぐ後ろは溝
        expect(at(-0.2, 0)).toBe(h.label);
        expect(at(0.2, 0)).toBe("keep");
        expect(at(0, -2)).toBe("removed");
      }
      // 棘突起の先は削らず、正中で 2 つに割るだけ
      expect(classifyPoint(cut, f, fromLocal(f, [6, f.uInf - 4, f.aCanalPost - 12]))).toBe("flapL");
      expect(classifyPoint(cut, f, fromLocal(f, [-6, f.uInf - 4, f.aCanalPost - 12]))).toBe("flapR");
      // 25° 開いても溝は閉じきらない
      expect(GROOVE.lateral + GROOVE.medial).toBeGreaterThan(25);
    });
  }
});

describe("section", () => {
  it("fills a horizontal cut and keeps holes open", () => {
    const g = new THREE.TorusGeometry(10, 2, 24, 64).rotateX(Math.PI / 2);
    const tris = fillSection(sliceAtHeight(g, new THREE.Matrix4(), 0.1), [0, 1, 0]);
    let area = 0;
    for (let i = 0; i < tris.length; i += 9) {
      const [ax, , az, bx, , bz, cx, , cz] = tris.slice(i, i + 9);
      const s = ((bz - az) * (cx - ax) - (bx - ax) * (cz - az)) / 2;
      expect(s).toBeGreaterThanOrEqual(0); // 表が上
      area += s;
    }
    expect(area / (Math.PI * (12 ** 2 - 8 ** 2))).toBeCloseTo(1, 1);
  });
});
