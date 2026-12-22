import * as THREE from "three";
import { fillSection, sliceAtHeight } from "./solid";

/** 骨の断面 (海綿骨) の色 */
const BONE_SECTION = 0xd9b48f;

interface Cap {
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
  key: string;
  /** 面を作ったときの、メッシュ → 切る平面の座標系の行列の逆 */
  built: THREE.Matrix4;
}

/** 断面の切り口に張る面。切られるメッシュが動いたときだけ作り直す。 */
export class SectionCaps {
  readonly group = new THREE.Group();
  private readonly caps = new Map<THREE.Mesh, Cap>();
  /** 切る平面の座標系 (原点が平面上、+Y が法線)。group の行列と同じ */
  private plane: THREE.Matrix4 | null = null;

  /** plain: 色を付けていない骨の色。骨折などで色を変えた骨は、切り口も同じだけ色を変える */
  constructor(private readonly plain: THREE.Color) {
    this.group.name = "section-caps";
    this.group.matrixAutoUpdate = false;
  }

  get active(): boolean {
    return this.plane !== null;
  }

  /** 切る平面 (ワールド座標)。null で解除。 */
  setPlane(plane: THREE.Plane | null): void {
    if (!plane) {
      this.plane = null;
      this.clear();
      return;
    }
    // 描く側 (法線の向き) の反対を上にする
    const up = plane.normal.clone().negate();
    this.plane = new THREE.Matrix4()
      .makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), up))
      .setPosition(plane.coplanarPoint(new THREE.Vector3()));
    this.group.matrix.copy(this.plane);
    this.group.matrixWorldNeedsUpdate = true;
  }

  /** sources: 切るメッシュ。solid: 半透明でも切り口を不透明に張るもの (椎間板・ヘルニア・黄色靱帯)。under: そのさらに下に張るもの (硬膜管。中の脊髄や圧迫するものを上に見せる) */
  update(sources: THREE.Mesh[], solid: Set<THREE.Mesh> = new Set(), under: Set<THREE.Mesh> = new Set()): void {
    if (!this.plane) return;
    const toPlane = this.plane.clone().invert();
    const live = new Set(sources);
    for (const src of this.caps.keys()) if (!live.has(src)) this.remove(src);
    for (const src of sources) {
      const mat = src.material as THREE.MeshStandardMaterial;
      let cap = this.caps.get(src);
      if (!cap) {
        const m = new THREE.MeshStandardMaterial({ roughness: 0.8, side: THREE.DoubleSide });
        cap = { mesh: new THREE.Mesh(new THREE.BufferGeometry(), m), key: "", built: new THREE.Matrix4() };
        cap.mesh.matrixAutoUpdate = false;
        cap.mesh.name = `section:${src.name}`;
        this.caps.set(src, cap);
        this.group.add(cap.mesh);
      }
      // 半透明にした骨は中を見せるためのものなので面を張らない
      cap.mesh.visible = !mat.transparent || !!src.userData.part || solid.has(src) || under.has(src);
      if (!cap.mesh.visible) continue;
      if ((src.userData.bone && !src.userData.part) || src.userData.bony) {
        const { plain } = this;
        cap.mesh.material.color.set(BONE_SECTION);
        if (src.userData.bone) cap.mesh.material.color.multiply(new THREE.Color(mat.color.r / plain.r, mat.color.g / plain.g, mat.color.b / plain.b));
      }
      else cap.mesh.material.color.copy(mat.color);
      const pos = src.geometry.getAttribute("position") as THREE.BufferAttribute;
      const m = toPlane.clone().multiply(src.matrixWorld);
      // メッシュから見た平面の位置が同じなら (矢状断での前後屈など)、切り口は同じなのでメッシュと一緒に動かすだけでよい
      // 骨の面は平面から 0.15 mm 下げて張るので、0.05 mm ほどの違いは見えない
      const digits = src.userData.bone ? 3 : 6;
      const key = `${src.geometry.uuid}|${pos.version}|${[1, 5, 9, 13].map((i) => m.elements[i].toFixed(digits - (i === 13 ? 2 : 0))).join()}`;
      cap.mesh.matrix.identity();
      if (key === cap.key) {
        cap.mesh.matrix.multiplyMatrices(m, cap.built);
        cap.mesh.matrixWorldNeedsUpdate = true;
        continue;
      }
      cap.key = key;
      cap.built.copy(m).invert();
      cap.mesh.matrixWorldNeedsUpdate = true;
      const shells = (src.userData.shells as [number, number][] | undefined) ?? [undefined];
      const tris = shells.flatMap((range) => fillSection(sliceAtHeight(src.geometry, m, 0, range), [0, 1, 0]));
      // 切る平面にちょうど乗ると消えるので、わずかに下げる。椎間板などは骨にめり込んだ所で骨の切り口を優先させ、
      // 骨に入ったインプラントは骨の上に見せる
      const drop = typeof src.userData.drop === "number" ? src.userData.drop : under.has(src) ? 0.45 : solid.has(src) ? 0.3 : src.userData.bone ? 0.15 : src.userData.sheath ? 0.1 : 0.005;
      for (let i = 1; i < tris.length; i += 3) tris[i] -= drop;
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
