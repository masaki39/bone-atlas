import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { faceOutward } from "../src/three/outward";

/** 立方体 (一辺 2、原点が中心) の三角形。wrong: 向きを逆にする三角形の番号 */
const cube = (wrong: number[], indexed: boolean, skip = -1) => {
  const box = new THREE.BoxGeometry(2, 2, 2);
  const src = box.index!.array;
  const tris = Array.from({ length: 12 }, (_, t) => [src[t * 3], src[t * 3 + 1], src[t * 3 + 2]]).map(([a, b, c], t) => (wrong.includes(t) ? [a, c, b] : [a, b, c])).filter((_, t) => t !== skip);
  const g = new THREE.BufferGeometry().setAttribute("position", box.getAttribute("position").clone()).setIndex(tris.flat());
  const out = indexed ? g : g.toNonIndexed();
  out.computeVertexNormals();
  return out;
};
/** 外を向いた三角形の数 */
const outside = (g: THREE.BufferGeometry) => {
  const flat = g.index ? g.toNonIndexed() : g;
  const [p, n] = [flat.getAttribute("position"), flat.getAttribute("normal")];
  let count = 0;
  for (let t = 0; t < p.count; t += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => new THREE.Vector3().fromBufferAttribute(p, t + k));
    const face = b.clone().sub(a).cross(c.clone().sub(a));
    if (face.dot(a) > 0 && new THREE.Vector3().fromBufferAttribute(n, t).dot(face) > 0) count++;
  }
  return count;
};
const all = Array.from({ length: 12 }, (_, i) => i);

describe("面の向きをそろえる", () => {
  it("全体が裏返った形も、一部の面だけ裏返った形も、外向きになる", () => {
    for (const indexed of [true, false]) for (const wrong of [all, [0, 1], [3, 7, 8, 9, 10, 11]]) {
      const g = cube(wrong, indexed);
      expect(outside(g)).toBeLessThan(12);
      expect(faceOutward(g)).toBe(wrong.length);
      expect(outside(g), `${indexed} ${wrong}`).toBe(12);
    }
  });

  it("正しい形と、穴のある形は変えない", () => {
    expect(faceOutward(cube([], true))).toBe(0);
    expect(faceOutward(new THREE.LatheGeometry([new THREE.Vector2(0, -1), new THREE.Vector2(1, 0), new THREE.Vector2(0, 1)], 12))).toBe(0);
    expect(faceOutward(cube(all, true, 4))).toBe(0);
  });
});
