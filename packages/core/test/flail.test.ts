import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { ribPlates, splitRibs } from "../src/flail";
import { flailSegment } from "../src/three/structures";
import { distance } from "../src/vec";
import { distanceToSurface, geometry } from "./helpers";

const g = geometry("ribs");
const { ribs, rest } = splitRibs(g.positions, g.index);
const box = (geom: THREE.BufferGeometry) => new THREE.Box3().setFromBufferAttribute(geom.getAttribute("position") as THREE.BufferAttribute);

describe("動揺胸郭", () => {
  it("左の 4 本の肋骨だけを取り出し、残りの三角形はなくならない", () => {
    expect(ribs).toHaveLength(4);
    expect(ribs.reduce((s, r) => s + r.length, rest.length)).toBe(g.index.length);
    const tops = ribs.map((tris) => {
      expect(tris.length).toBeGreaterThan(3000);
      expect(Math.min(...tris.map((v) => g.positions[v * 3]))).toBeGreaterThan(5);
      return Math.max(...tris.map((v) => g.positions[v * 3 + 1]));
    });
    expect(tops).toEqual([...tops].sort((a, b) => b - a));
  });

  it("前後 2 か所で切れた骨片と、残りの胸郭に分ける", () => {
    const geom = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(g.positions, 3)).setIndex(Array.from(g.index));
    geom.computeVertexNormals();
    const parts = flailSegment(geom);
    const [loose, rest] = [box(parts.get("removed")!), box(parts.get("keep")!)];
    expect(loose.min.x).toBeGreaterThan(45);
    expect(loose.max.z).toBeLessThan(75);
    // 後ろにも前にも、つながったままの胸郭が残る
    expect(rest.min.z).toBeLessThan(loose.min.z - 5);
    expect(rest.max.z).toBeGreaterThan(loose.max.z + 40);
  });

  it("プレートは肋骨の外側に沿い、骨から離れず、長さは約 5 cm", () => {
    ribs.forEach((tris, i) => {
      const plates = ribPlates(i, g.positions, tris);
      expect(plates).toHaveLength(2);
      for (const { path, screws } of plates) {
        const length = path.slice(1).reduce((s, x, k) => s + distance(x.p, path[k].p), 0);
        expect(length).toBeGreaterThan(38);
        expect(length).toBeLessThan(65);
        expect(screws).toHaveLength(6);
        for (const x of path) {
          expect(distanceToSurface(g, x.p)).toBeLessThan(4);
        }
      }
    });
  });
});
