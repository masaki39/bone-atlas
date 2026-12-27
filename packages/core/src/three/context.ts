import * as THREE from "three";
import { toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";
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
  /** 初期の形の骨の上の点を、骨の曲がり (`FractureSpec.bend` など) のあとの骨ローカル座標へ */
  bend(bone: string, p: Vec3): Vec3;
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
  // 奥の面だけを描く (手前に重ねると、中の脊髄の色がくすむ)
  dura: () => new THREE.MeshStandardMaterial({ color: 0x9cc9ff, roughness: 0.4, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.BackSide }),
  hernia: () => new THREE.MeshStandardMaterial({ color: 0xe0716f, roughness: 0.5 }),
  hemangioma: () => new THREE.MeshStandardMaterial({ color: 0xc22c34, roughness: 0.6, transparent: true, opacity: 0.55, depthWrite: false }),
  tumor: () => new THREE.MeshStandardMaterial({ color: 0x9b4d96, roughness: 0.75 }),
  /** 関節や靱帯のまわりで増えた、腫瘍ではない組織 */
  pannus: () => new THREE.MeshStandardMaterial({ color: 0xd98a6b, roughness: 0.7 }),
  /** 脊髄の中の出血とむくみ */
  contusion: () => new THREE.MeshStandardMaterial({ color: 0xc23a2b, roughness: 0.7 }),
  /** 脊髄の中の空洞にたまった髄液 */
  filum: () => new THREE.MeshStandardMaterial({ color: 0xe0564a, roughness: 0.55 }),
  syrinx: () => new THREE.MeshStandardMaterial({ color: 0x3f86d6, roughness: 0.35 }),
  cerebellum: () => new THREE.MeshStandardMaterial({ color: 0xd9a08f, roughness: 0.7 }),
  /** 椎体テザリングのひも (ポリエチレン) */
  tether: () => new THREE.MeshStandardMaterial({ color: 0x3fa9f5, roughness: 0.55 }),
  /** 硬膜の継ぎ当て */
  duraPatch: () => new THREE.MeshStandardMaterial({ color: 0xe6dcc0, roughness: 0.8, side: THREE.DoubleSide }),
  /** 骨の中のガスのたまったすき間 */
  vacuum: () => new THREE.MeshStandardMaterial({ color: 0x1b1f2a, roughness: 0.9 }),
  cyst: () => new THREE.MeshStandardMaterial({ color: 0x35b8a6, roughness: 0.35 }),
  abscess: () => new THREE.MeshStandardMaterial({ color: 0xb9c24a, roughness: 0.6, transparent: true, opacity: 0.9 }),
  graft: () => new THREE.MeshStandardMaterial({ color: 0xd9824a, roughness: 0.9, transparent: true }),
  /** 血の通わない骨 */
  fibrous: () => new THREE.MeshStandardMaterial({ color: 0xa9a3c4, roughness: 0.95 }),
  necrotic: () => new THREE.MeshStandardMaterial({ color: 0x8a6f9c, roughness: 0.85 }),
  /** 疲労骨折の線 */
  stress: () => new THREE.MeshStandardMaterial({ color: 0xc8321f, roughness: 0.8 }),
  hematoma: () => new THREE.MeshStandardMaterial({ color: 0xd02a38, roughness: 0.45, emissive: 0x500810, emissiveIntensity: 0.6 }),
  // 骨と同じ色にすると、椎体と見分けられない。脊髄 (黄)・硬膜 (水色)・骨の断面 (薄茶) のどれとも違う色にする
  ossification: () => new THREE.MeshStandardMaterial({ color: 0x63b76c, roughness: 0.7, emissive: 0x0a2a0e, emissiveIntensity: 0.25 }),
  /** 骨棘。`implants.ts` の骨棘 (spur) と同じ色 */
  spur: () => new THREE.MeshStandardMaterial({ color: 0xe39a45, roughness: 0.75 }),
  flavum: () => new THREE.MeshStandardMaterial({ color: 0xe8c547, roughness: 0.6 }),
  muscle: () => new THREE.MeshStandardMaterial({ color: 0xa8483f, roughness: 0.8 }),
  meniscus: () => new THREE.MeshStandardMaterial({ color: 0x7fb6d6, roughness: 0.5, side: THREE.DoubleSide }),
  tornMeniscus: () => new THREE.MeshStandardMaterial({ color: 0xe0716f, roughness: 0.5, side: THREE.DoubleSide }),
  tendon: () => new THREE.MeshStandardMaterial({ color: 0xd8705c, roughness: 0.6 }),
  ligament: () => new THREE.MeshStandardMaterial({ color: 0xd8705c, roughness: 0.65 }),
  /** 骨どうしをつなぐ癒合の橋 */
  coalition: () => new THREE.MeshStandardMaterial({ color: 0xe8a55c, roughness: 0.7 }),
  fat: () => new THREE.MeshStandardMaterial({ color: 0xf5d76e, roughness: 0.5 }),
  /** 頂点の色で塗る膜 (足底腱膜) */
  plantar: () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, side: THREE.DoubleSide }),
  pulley: () => new THREE.MeshStandardMaterial({ color: 0xe8dcc0, roughness: 0.6, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide }),
  artery: () => new THREE.MeshStandardMaterial({ color: 0xd0332f, roughness: 0.45 }),
  /** 血の流れない動脈 */
  stillArtery: () => new THREE.MeshStandardMaterial({ color: 0x5d4a5c, roughness: 0.6 }),
  synovium: () => new THREE.MeshStandardMaterial({ color: 0xe7a8a4, roughness: 0.5 }),
  nerve: () => new THREE.MeshStandardMaterial({ color: 0xf2cf5b, roughness: 0.55 }),
  pressedNerve: () => new THREE.MeshStandardMaterial({ color: 0xff7a00, roughness: 0.5, emissive: 0x4a2200, emissiveIntensity: 0.5 }),
  thickPulley: () => new THREE.MeshStandardMaterial({ color: 0xe9b23c, roughness: 0.6, transparent: true, opacity: 0.72, depthWrite: false, side: THREE.DoubleSide }),
  membrane: () => new THREE.MeshStandardMaterial({ color: 0xd8705c, roughness: 0.65, side: THREE.DoubleSide }),
  titanium: () => new THREE.MeshStandardMaterial({ color: 0xa9b4be, metalness: 0.85, roughness: 0.3 }),
  /** 広い平らな面。鏡のように光って白く飛ばないように粗くする */
  plate: () => new THREE.MeshStandardMaterial({ color: 0x929da8, metalness: 0.6, roughness: 0.62 }),
  /** アルミナセラミックの人工距骨 */
  ceramic: () => new THREE.MeshStandardMaterial({ color: 0x9fc4dc, roughness: 0.15 }),
  rod: () => new THREE.MeshStandardMaterial({ color: 0xc4ccd4, metalness: 0.9, roughness: 0.25 }),
  peek: () => new THREE.MeshStandardMaterial({ color: 0x35a899, roughness: 0.45 }),
  polyethylene: () => new THREE.MeshStandardMaterial({ color: 0xe9e4d3, roughness: 0.5 }),
  /** 膝のインサート。骨と隣り合うので、見分けられるように青みを付ける */
  insert: () => new THREE.MeshStandardMaterial({ color: 0x9fc6d8, roughness: 0.5 }),
  /** 創外固定の炭素繊維の棒。暗い背景に沈まない明るさにする */
  carbon: () => new THREE.MeshStandardMaterial({ color: 0x5b6672, roughness: 0.45, metalness: 0.2 }),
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

/**
 * 六面体 (DiscImplantPart の corners の順) の、上から見た角を radius で丸め、上下の縁を bevel だけ面取りした形。
 * もとの六面体の内側に収まるので、骨とのすき間は変わらない。
 */
export function roundedHex(corners: Vec3[], radius: number, bevel: number): THREE.BufferGeometry {
  const c = corners.map((p) => new THREE.Vector3(...p));
  const w = c[0].distanceTo(c[1]);
  const d = c[0].distanceTo(c[4]);
  const r = Math.min(radius, w / 2, d / 2);
  const STEPS = 8;
  // 中心から見た輪郭 (x: 左右, z: 前後)
  const outline = (inset: number): [number, number][] =>
    ([[1, 1], [-1, 1], [-1, -1], [1, -1]] as const).flatMap(([sx, sz], q) =>
      Array.from({ length: STEPS + 1 }, (_, i): [number, number] => {
        const th = ((q + i / STEPS) * Math.PI) / 2;
        return [sx * (w / 2 - r) + Math.cos(th) * (r - inset), sz * (d / 2 - r) + Math.sin(th) * (r - inset)];
      }),
    );
  // 足の位置 (x, z) と、下面 0 → 上面 1 の点
  const at = ([x, z]: [number, number], k: number, off: number) => {
    const [u, v] = [x / w + 0.5, z / d + 0.5];
    const mix = (a: number, b: number, e: number, f: number) => c[a].clone().lerp(c[b], u).lerp(c[e].clone().lerp(c[f], u), v);
    const lo = mix(0, 1, 4, 5);
    const hi = mix(3, 2, 7, 6);
    const h = lo.distanceTo(hi);
    return lo.lerp(hi, k === 0 ? Math.min(0.5, off / h) : 1 - Math.min(0.5, off / h));
  };
  const b = Math.min(bevel, r * 0.8);
  const rings = [
    outline(b).map((p) => at(p, 0, 0)),
    outline(b * 0.3).map((p) => at(p, 0, b * 0.3)),
    outline(0).map((p) => at(p, 0, b)),
    outline(0).map((p) => at(p, 1, b)),
    outline(b * 0.3).map((p) => at(p, 1, b * 0.3)),
    outline(b).map((p) => at(p, 1, 0)),
  ];
  const n = rings[0].length;
  const pos: number[] = [];
  const tri = (...ps: THREE.Vector3[]) => ps.forEach((p) => pos.push(p.x, p.y, p.z));
  const [bottom, top] = [at([0, 0], 0, 0), at([0, 0], 1, 0)];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    tri(bottom, rings[0][i], rings[0][j]);
    tri(top, rings[5][j], rings[5][i]);
    for (let k = 0; k < 5; k++) {
      tri(rings[k][i], rings[k + 1][i], rings[k][j]);
      tri(rings[k][j], rings[k + 1][i], rings[k + 1][j]);
    }
  }
  const geom = new THREE.BufferGeometry();
  geom.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  const out = toCreasedNormals(geom, (50 * Math.PI) / 180);
  // 上下の面は平らに見せる (縁の丸みと平均すると、面に筋が出る)
  const p = out.getAttribute("position");
  const nor = out.getAttribute("normal");
  const [q, e1, e2] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  for (let i = 0; i < p.count; i += 36) {
    for (const t of [i, i + 3]) {
      q.fromBufferAttribute(p, t);
      e1.fromBufferAttribute(p, t + 1).sub(q);
      e2.fromBufferAttribute(p, t + 2).sub(q);
      e1.cross(e2).normalize();
      for (let k = 0; k < 3; k++) nor.setXYZ(t + k, e1.x, e1.y, e1.z);
    }
  }
  return out;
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
  /** 角の丸み (mm)。長さが決まる最初の update で形を作る */
  private radius: number;

  constructor(opts: { a: Anchor; b: Anchor; normal: Vec3; width: number; thickness: number; offset?: number; material: THREE.Material; round?: boolean; radius?: number }) {
    this.a = opts.a;
    this.b = opts.b;
    this.normal = opts.normal;
    this.width = opts.width;
    this.thickness = opts.thickness;
    this.offset = opts.offset ?? 0;
    this.round = !!opts.round;
    this.radius = opts.radius ?? 0;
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
    if (this.radius) {
      const [x, z, h] = [this.width / 2, len / 2, this.thickness / 2];
      const hex = [-z, z].flatMap((d): Vec3[] => [[-x, -h, d], [x, -h, d], [x, h, d], [-x, h, d]]);
      this.mesh.geometry.dispose();
      // 行列で寸法を掛けるので、1 の大きさに戻しておく
      this.mesh.geometry = roundedHex(hex, this.radius, Math.min(0.8, h * 0.6)).rotateX(Math.PI / 2).scale(1 / this.width, 1 / len, 1 / this.thickness);
      this.radius = 0;
    }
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
      idx.push(a, b, c, b, d, c);
    }
  }
  // 両端のふた
  const capStart = pos.length / 3;
  const p0 = curve.getPointAt(0);
  const p1 = curve.getPointAt(1);
  pos.push(p0.x, p0.y, p0.z, p1.x, p1.y, p1.z);
  for (let j = 0; j < radial; j++) {
    idx.push(capStart, (j + 1) % radial, j);
    idx.push(capStart + 1, n * radial + j, n * radial + ((j + 1) % radial));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
