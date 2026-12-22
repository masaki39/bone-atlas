import * as THREE from "three";
import { fillSection, sliceAtHeight } from "./solid";

/** 骨の断面 (海綿骨) の色 */
const BONE_SECTION = 0xd9b48f;

interface Cap {
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
  key: string;
}

/** 水平断の切り口に張る面。切られるメッシュが動いたときだけ作り直す。 */
export class SectionCaps {
  readonly group = new THREE.Group();
  private readonly caps = new Map<THREE.Mesh, Cap>();
  private y: number | null = null;

  constructor() {
    this.group.name = "section-caps";
  }

  get active(): boolean {
    return this.y !== null;
  }

  /** 切る高さ (ワールド座標)。null で解除。 */
  setHeight(y: number | null): void {
    this.y = y;
    if (y === null) this.clear();
  }

  update(sources: THREE.Mesh[]): void {
    if (this.y === null) return;
    const y = this.y;
    const live = new Set(sources);
    for (const src of this.caps.keys()) if (!live.has(src)) this.remove(src);
    for (const src of sources) {
      const mat = src.material as THREE.MeshStandardMaterial;
      let cap = this.caps.get(src);
      if (!cap) {
        const m = new THREE.MeshStandardMaterial({ roughness: 0.8, side: THREE.DoubleSide });
        cap = { mesh: new THREE.Mesh(new THREE.BufferGeometry(), m), key: "" };
        cap.mesh.name = `section:${src.name}`;
        this.caps.set(src, cap);
        this.group.add(cap.mesh);
      }
      // 半透明にした骨は中を見せるためのものなので面を張らない
      cap.mesh.visible = !mat.transparent;
      if (mat.transparent) continue;
      if (src.userData.bone) cap.mesh.material.color.set(BONE_SECTION);
      else cap.mesh.material.color.copy(mat.color);
      const pos = src.geometry.getAttribute("position") as THREE.BufferAttribute;
      const key = `${y}|${src.geometry.uuid}|${pos.version}|${src.matrixWorld.elements.map((v) => v.toFixed(4)).join()}`;
      if (key === cap.key) continue;
      cap.key = key;
      const tris = fillSection(sliceAtHeight(src.geometry, src.matrixWorld, y), [0, 1, 0]);
      // 切る平面にちょうど乗ると消えるので、わずかに下げる
      for (let i = 1; i < tris.length; i += 3) tris[i] -= 0.005;
      cap.mesh.geometry.dispose();
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(tris, 3));
      g.computeVertexNormals();
      cap.mesh.geometry = g;
    }
  }

  private remove(src: THREE.Mesh): void {
    const cap = this.caps.get(src);
    if (!cap) return;
    cap.mesh.removeFromParent();
    cap.mesh.geometry.dispose();
    cap.mesh.material.dispose();
    this.caps.delete(src);
  }

  private clear(): void {
    for (const src of [...this.caps.keys()]) this.remove(src);
  }

  dispose(): void {
    this.clear();
    this.group.removeFromParent();
  }
}
