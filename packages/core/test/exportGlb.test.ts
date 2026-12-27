import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { sceneToGlb, weld, type KeepPlane } from "../src/three/exportGlb";

const read = (glb: Uint8Array) => {
  const view = new DataView(glb.buffer);
  const size = view.getUint32(12, true);
  const doc = JSON.parse(new TextDecoder().decode(glb.subarray(20, 20 + size)));
  return { doc, length: view.getUint32(8, true), bin: new DataView(glb.buffer, Math.min(glb.length, 28 + size)) };
};
const cube = (material: THREE.Material = new THREE.MeshStandardMaterial({ color: 0xffffff }), bone = true) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(100, 100, 100), material);
  if (bone) m.userData.bone = "femur_L";
  return m;
};
const make = (root: THREE.Object3D, frame: KeepPlane[] = [], section: KeepPlane[] = []) => read(sceneToGlb(root, { frame, section, center: [10, 0, 0], name: "箱", copyright: "credit" }));
/** 閉じた形の体積 (m³)。面の表が外を向いていれば正 */
const volume = ({ doc, bin }: ReturnType<typeof read>, mesh = 0) => {
  const { attributes, indices } = doc.meshes[mesh].primitives[0];
  const [p, q] = [attributes.POSITION, indices].map((i) => ({ at: doc.bufferViews[doc.accessors[i].bufferView].byteOffset, count: doc.accessors[i].count }));
  const v = (i: number) => new THREE.Vector3(...[0, 4, 8].map((k) => bin.getFloat32(p.at + bin.getUint32(q.at + i * 4, true) * 12 + k, true)));
  let sum = 0;
  for (let i = 0; i < q.count; i += 3) sum += v(i).dot(v(i + 1).cross(v(i + 2))) / 6;
  return sum;
};

describe("sceneToGlb", () => {
  it("メートルに直し、中心を原点に置き、出典を書く", () => {
    const g = make(cube());
    expect(g.length).toBeGreaterThan(0);
    expect(g.doc.asset).toMatchObject({ version: "2.0", copyright: "credit" });
    expect(g.doc.scenes[0].name).toBe("箱");
    const { min, max } = g.doc.accessors[g.doc.meshes[0].primitives[0].attributes.POSITION];
    expect(min.map((x: number) => +x.toFixed(4))).toEqual([-0.06, -0.05, -0.05]);
    expect(max.map((x: number) => +x.toFixed(4))).toEqual([0.04, 0.05, 0.05]);
    expect(volume(g)).toBeCloseTo(0.001, 6);
  });
  it("画面の縁で切った骨は、ふたのある閉じた形になる", () => {
    expect(volume(make(cube(), [{ n: [1, 0, 0], d: 0, cap: true }]))).toBeCloseTo(0.0005, 6);
    const s = Math.SQRT1_2;
    expect(volume(make(cube(), [{ n: [s, s, 0], d: 0, cap: true }]))).toBeCloseTo(0.0005, 6);
  });
  it("鏡に映した部品も、面が外を向く", () => {
    const m = cube();
    m.scale.x = -1;
    expect(volume(make(m))).toBeCloseTo(0.001, 6);
  });
  it("見えないもの・範囲の外・作図の線は入れない", () => {
    const root = new THREE.Group();
    const hidden = new THREE.Group();
    hidden.visible = false;
    hidden.add(cube());
    const line = cube();
    line.renderOrder = 12;
    const far = cube();
    far.position.x = 500;
    root.add(hidden, line, far, cube(new THREE.MeshStandardMaterial({ transparent: true, opacity: 0 })), cube(new THREE.MeshBasicMaterial({ colorWrite: false })));
    expect(make(root, [{ n: [1, 0, 0], d: 200 }]).doc.meshes).toBeUndefined();
    root.add(cube(new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.4 })));
    const { doc } = make(root, [{ n: [1, 0, 0], d: 200 }]);
    expect(doc.meshes).toHaveLength(1);
    expect(doc.materials[0]).toMatchObject({ alphaMode: "BLEND" });
  });
  it("断面で切っても、断面でも切らない印は残す", () => {
    const root = new THREE.Group().add(cube(), cube(new THREE.ShaderMaterial({ uniforms: { color: { value: new THREE.Color(1, 0, 0) } } }), false));
    const g = make(root, [], [{ n: [0, 1, 0], d: -60 }]);
    expect(g.doc.meshes).toHaveLength(1);
    expect(g.doc.materials[0].pbrMetallicRoughness.baseColorFactor).toEqual([1, 0, 0, 1]);
  });
});

it("weld は同じ頂点だけをまとめ、順番を保つ", () => {
  const v = (x: number) => [x, 0, 0, 0, 0, 1, 1, 1, 1];
  const { vertices, index } = weld(Float32Array.from([1, 2, 3, 2, 1, 4].flatMap(v)));
  expect([...index]).toEqual([0, 1, 2, 1, 0, 3]);
  expect(vertices.length).toBe(36);
});
