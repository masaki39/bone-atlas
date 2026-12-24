import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { fracturedPoint, shoulderGirdle } from "../src/fracture";
import { SCENARIO_BY_ID } from "../src/scenarios";
import { posedLookup } from "../src/three/rig";
import { ribResection } from "../src/three/structures";
import { brachialPlexus, RIB_RESECTION, SCALENES, scalene } from "../src/thoracicOutlet";
import { atlas, distanceToSurface, geometry, signedDepth } from "./helpers";

const rib = geometry("first_ribs");

describe("胸郭出口", () => {
  it("2 つの斜角筋は、動脈の前と神経のうしろで第1肋骨に付く", () => {
    for (const k of ["anterior", "middle"] as const) expect(distanceToSurface(rib, SCALENES[k].at(-1)!.p), k).toBeLessThan(4);
    const lower = brachialPlexus("normal").find((x) => x.name === "lower")!.points[2].p;
    expect(SCALENES.middle.at(-1)!.p[2]).toBeLessThan(lower[2]);
    expect(SCALENES.anterior.at(-1)!.p[2]).toBeGreaterThan(lower[2]);
  });

  it("神経の束は、第1肋骨・鎖骨・椎骨・動脈にめり込まない", () => {
    const bones = ["first_ribs", "clavicle_L", "scapula_L", "chest_arteries", "C6", "C7", "T1"].map((b) => [b, geometry(b)] as const);
    for (const n of brachialPlexus("normal").filter((x) => ["upper", "middle", "lower"].includes(x.name))) {
      const curve = new THREE.CatmullRomCurve3(n.points.map((x) => new THREE.Vector3(...x.p)), false, "centripetal");
      for (const p of curve.getPoints(40)) for (const [b, g] of bones) expect(signedDepth(g, p.toArray()), `${n.name} ${b} ${p.toArray().map(Math.round)}`).toBeLessThan(-0.5);
    }
  });

  it("押されると下の幹がいちばん細くなり、筋を離すともとに戻る", () => {
    const at = (s: Parameters<typeof brachialPlexus>[0], name: string) => brachialPlexus(s).find((x) => x.name === name)!.points[2].h;
    expect(at("tight", "lower")).toBeLessThan(at("tight", "upper"));
    expect(at("released", "lower")).toBe(at("normal", "lower"));
    expect(Math.min(...scalene("anterior", "released").map((x) => x.p[1]))).toBeGreaterThan(560);
  });

  it("肩を引き下げると鎖骨が第1肋骨に近づく", () => {
    const y = (m: Parameters<typeof shoulderGirdle>[1]) => posedLookup(atlas, {}, [], shoulderGirdle("L", m))("clavicle_mid_L");
    const [a, b] = [y({}), y({ back: 3, down: 6 })];
    expect(b[1]).toBeLessThan(a[1] - 4);
    expect(b[2]).toBeLessThan(a[2]);
  });

  it("左の第1肋骨の中ほどだけを切り取る", () => {
    const g = new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Float32Array(rib.positions), 3)).setIndex(Array.from(rib.index));
    g.computeVertexNormals();
    const parts = ribResection(g, "L");
    const box = new THREE.Box3().setFromBufferAttribute(parts.get("removed")!.getAttribute("position") as THREE.BufferAttribute);
    expect(box.min.x).toBeCloseTo(RIB_RESECTION.medial, 0);
    expect(box.max.z).toBeCloseTo(RIB_RESECTION.front, 0);
    const keep = new THREE.Box3().setFromBufferAttribute(parts.get("keep")!.getAttribute("position") as THREE.BufferAttribute);
    expect(keep.min.x).toBeLessThan(-60);
  });

  it("手術は疾患の状態から始まる", () => {
    expect(SCENARIO_BY_ID["first-rib-resection"].before).toEqual(SCENARIO_BY_ID["thoracic-outlet-syndrome"].after);
  });
});

describe("肩を引き下げたとき", () => {
  it("神経の束は、下がった鎖骨にめり込まない", () => {
    const rest = geometry("clavicle_L");
    const moved = shoulderGirdle("L", { back: 3, down: 6 });
    const positions = Array.from({ length: rest.positions.length / 3 }, (_, i) => fracturedPoint(moved, atlas, "clavicle_L", [rest.positions[i * 3], rest.positions[i * 3 + 1], rest.positions[i * 3 + 2]])).flat();
    const g = { ...rest, positions };
    for (const n of brachialPlexus("girdle").filter((x) => ["upper", "middle", "lower"].includes(x.name))) {
      const curve = new THREE.CatmullRomCurve3(n.points.map((x) => new THREE.Vector3(...x.p)), false, "centripetal");
      const deep = Math.max(...curve.getPoints(40).map((p) => signedDepth(g, p.toArray())));
      expect(deep, n.name).toBeLessThan(-1);
    }
  });
});
