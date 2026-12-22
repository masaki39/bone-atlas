import * as THREE from "three";
import type { VertebraFrame } from "../anatomy";
import type { Atlas } from "../atlas";
import type { BoneGeometry } from "../flavum";
import type { Vec3 } from "../types";

/** 軟部組織・インプラントが骨格に問い合わせるためのインターフェース。 */
export interface SceneContext {
  atlas: Atlas;
  /** ランドマークの (変形後の) 骨ローカル座標。 */
  local(id: string): Vec3;
  /** 骨の上の点 (骨ローカル = atlas 座標) が乗っている座標系。切除で分かれた部分も考える。 */
  segmentFor(bone: string, p: Vec3): THREE.Object3D;
  frame(bone: string): VertebraFrame | null;
  /** 骨が読み込まれていて表示中か */
  visible(bone: string): boolean;
  /** ワールドからシーンルートの座標へ (overlay と同じ座標) */
  root: THREE.Object3D;
  /** 骨の三角形 (骨ローカル)。骨の面に沿わせる軟部組織が使う */
  geometry?(bone: string): BoneGeometry | null;
  /** 初期の形の骨の上の点を、いまの変形 (骨折) のあとの位置へ。変形の途中でも使える */
  morph?(bone: string, p: Vec3): Vec3;
}

/** 骨の上の点。 */
export interface Anchor {
  bone: string;
  p: Vec3;
  /** p は変形前の点。骨の変形 (骨折) に毎回合わせて動かす */
  rest?: boolean;
}

const tmp = new THREE.Vector3();

export function anchorWorld(ctx: SceneContext, a: Anchor, out = new THREE.Vector3()): THREE.Vector3 {
  const seg = ctx.segmentFor(a.bone, a.p);
  seg.updateWorldMatrix(true, false);
  out.set(...(a.rest && ctx.morph ? ctx.morph(a.bone, a.p) : a.p)).applyMatrix4(seg.matrixWorld);
  return ctx.root.worldToLocal(out);
}

/** 骨ローカルの向きをワールド (ルート) の向きへ。 */
export function anchorDir(ctx: SceneContext, bone: string, at: Vec3, dir: Vec3, out = new THREE.Vector3()): THREE.Vector3 {
  const seg = ctx.segmentFor(bone, at);
  seg.updateWorldMatrix(true, false);
  const q = new THREE.Quaternion();
  seg.matrixWorld.decompose(tmp, q, new THREE.Vector3());
  return out.set(...dir).applyQuaternion(q).normalize();
}

export const MATERIALS = {
  disc: () => new THREE.MeshStandardMaterial({ color: 0x8fc1e0, roughness: 0.55, transparent: true, opacity: 0.85 }),
  discDegenerated: () => new THREE.MeshStandardMaterial({ color: 0x5f7f93, roughness: 0.8, transparent: true, opacity: 0.9 }),
  cord: () => new THREE.MeshStandardMaterial({ color: 0xf5d36b, roughness: 0.6 }),
  dura: () => new THREE.MeshStandardMaterial({ color: 0x9cc9ff, roughness: 0.4, transparent: true, opacity: 0.28, depthWrite: false }),
  hernia: () => new THREE.MeshStandardMaterial({ color: 0xe0716f, roughness: 0.5 }),
  tumor: () => new THREE.MeshStandardMaterial({ color: 0x9b4d96, roughness: 0.75 }),
  abscess: () => new THREE.MeshStandardMaterial({ color: 0xb9c24a, roughness: 0.6, transparent: true, opacity: 0.9 }),
  ossification: () => new THREE.MeshStandardMaterial({ color: 0xf4e7c4, roughness: 0.7, emissive: 0x2a1a00, emissiveIntensity: 0.25 }),
  flavum: () => new THREE.MeshStandardMaterial({ color: 0xe8c547, roughness: 0.6 }),
  titanium: () => new THREE.MeshStandardMaterial({ color: 0xa9b4be, metalness: 0.85, roughness: 0.3 }),
  rod: () => new THREE.MeshStandardMaterial({ color: 0xc4ccd4, metalness: 0.9, roughness: 0.25 }),
  peek: () => new THREE.MeshStandardMaterial({ color: 0x35a899, roughness: 0.45 }),
  cement: () => new THREE.MeshStandardMaterial({ color: 0xf2f6fa, roughness: 0.85 }),
  resected: () => new THREE.MeshStandardMaterial({ color: 0xff4d4f, roughness: 0.6, emissive: 0x801a1c, transparent: true, opacity: 0.36, depthWrite: false }),
  tube: () => new THREE.MeshStandardMaterial({ color: 0xb8c4d0, metalness: 0.7, roughness: 0.35, transparent: true, opacity: 0.55 }),
};

/** 単色で塗り、断面 (clippingPlanes) でも切らない材料。骨の手前に重ねる印に使う。 */
export function markMaterial(color: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { color: { value: new THREE.Color(color) } },
    vertexShader: "void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: "uniform vec3 color; void main() { gl_FragColor = vec4(color, 1.0);\n#include <colorspace_fragment>\n}",
    depthTest: false,
  });
}

/** 2 つの点を結ぶ直方体を毎フレーム合わせる。 */
export class Strut {
  readonly mesh: THREE.Mesh;
  private readonly a: Anchor;
  private readonly b: Anchor;
  private readonly normal: Vec3;
  private readonly width: number;
  private readonly thickness: number;
  private readonly offset: number;
  private readonly round: boolean;

  constructor(opts: { a: Anchor; b: Anchor; normal: Vec3; width: number; thickness: number; offset?: number; material: THREE.Material; round?: boolean }) {
    this.a = opts.a;
    this.b = opts.b;
    this.normal = opts.normal;
    this.width = opts.width;
    this.thickness = opts.thickness;
    this.offset = opts.offset ?? 0;
    this.round = !!opts.round;
    const geom = opts.round ? new THREE.CylinderGeometry(0.5, 0.5, 1, 24, 1) : new THREE.BoxGeometry(1, 1, 1);
    this.mesh = new THREE.Mesh(geom, opts.material);
    this.mesh.matrixAutoUpdate = false;
  }

  update(ctx: SceneContext): void {
    const A = anchorWorld(ctx, this.a);
    const B = anchorWorld(ctx, this.b);
    const axis = B.clone().sub(A);
    const len = axis.length();
    if (len < 1e-3) return;
    axis.divideScalar(len);
    const n = anchorDir(ctx, this.a.bone, this.a.p, this.normal);
    n.sub(axis.clone().multiplyScalar(n.dot(axis))).normalize();
    const w = new THREE.Vector3().crossVectors(axis, n);
    const center = A.add(B).multiplyScalar(0.5).addScaledVector(n, this.offset);
    const m = new THREE.Matrix4().makeBasis(w.multiplyScalar(this.width), axis.multiplyScalar(len), n.multiplyScalar(this.round ? this.width : this.thickness));
    m.setPosition(center);
    this.mesh.matrix.copy(m);
    this.mesh.matrixWorldNeedsUpdate = true;
  }
}

/** 管の断面を楕円にする指定。ap: 各点の前方向、widths: 各点の左右の半径 (radii は前後の半径になる)。 */
export interface TubeSection {
  ap: THREE.Vector3[];
  widths: number[];
}

/** 太さの変わる管 (脊髄など)。section を渡すと断面が左右に長い楕円になる。 */
export function buildTube(points: THREE.Vector3[], radii: number[], radial = 14, perSegment = 6, section?: TubeSection): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points, false, "centripetal");
  const n = Math.max(2, (points.length - 1) * perSegment);
  const frames = curve.computeFrenetFrames(n, false);
  const pos: number[] = [];
  const idx: number[] = [];
  const lerp = (arr: number[], f: number) => {
    const k = Math.min(arr.length - 2, Math.floor(f));
    return arr[k] + (arr[k + 1] - arr[k]) * (f - k);
  };
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const p = curve.getPointAt(t);
    const f = t * (radii.length - 1);
    const r = lerp(radii, f);
    let u = frames.normals[i];
    let w = frames.binormals[i];
    let rw = r;
    if (section) {
      // 前方向を接線に直交させ、左右 = 接線 × 前
      const k = Math.min(section.ap.length - 2, Math.floor(f));
      const tan = frames.tangents[i];
      const ap = section.ap[k].clone().lerp(section.ap[k + 1], f - k);
      u = ap.addScaledVector(tan, -ap.dot(tan)).normalize();
      w = new THREE.Vector3().crossVectors(tan, u).normalize();
      rw = lerp(section.widths, f);
    }
    for (let j = 0; j < radial; j++) {
      const th = (j / radial) * Math.PI * 2;
      const v = u.clone().multiplyScalar(Math.cos(th) * r).addScaledVector(w, Math.sin(th) * rw);
      pos.push(p.x + v.x, p.y + v.y, p.z + v.z);
    }
  }
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < radial; j++) {
      const a = i * radial + j;
      const b = i * radial + ((j + 1) % radial);
      const c = (i + 1) * radial + j;
      const d = (i + 1) * radial + ((j + 1) % radial);
      idx.push(a, c, b, b, c, d);
    }
  }
  // 両端のふた
  const capStart = pos.length / 3;
  const p0 = curve.getPointAt(0);
  const p1 = curve.getPointAt(1);
  pos.push(p0.x, p0.y, p0.z, p1.x, p1.y, p1.z);
  for (let j = 0; j < radial; j++) {
    idx.push(capStart, j, (j + 1) % radial);
    idx.push(capStart + 1, n * radial + ((j + 1) % radial), n * radial + j);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
