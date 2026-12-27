import * as THREE from "three";
import type { Vec3 } from "../types";
import { fillSection } from "./solid";

/*
 * 今の画面に見えている立体を、glb (glTF 2.0) にする。PowerPoint の「3D モデル」や、ほかの 3D ソフトに入れて回せる。
 * 断面 (clippingPlanes) は描くときに消しているだけなので、ここでは三角形を実際に切る。画面の外へ続く骨は、画面の縁で切ってふたをする。
 */

/** 1 頂点の数: 位置 3・法線 3・色 3 */
const STRIDE = 9;
/** これより薄いものは入れない (溶け込みの途中など) */
const FAINT = 0.02;

/** n·p <= d の側を残す */
export interface KeepPlane {
  n: Vec3;
  d: number;
  /** 切り口にふたをするか */
  cap?: boolean;
}

/** 三角形の列 (1 頂点 STRIDE 個) を平面で切り、残す側を返す */
export function clipTriangles(tris: Float32Array, { n, d, cap }: KeepPlane, capColor: Vec3 = [1, 1, 1]): Float32Array {
  const count = tris.length / STRIDE;
  const over = new Float64Array(count);
  let [most, least] = [-Infinity, Infinity];
  for (let i = 0; i < count; i++) {
    const s = tris[i * STRIDE] * n[0] + tris[i * STRIDE + 1] * n[1] + tris[i * STRIDE + 2] * n[2] - d;
    // 平面にちょうど乗る点は、残さない側に寄せる (切り口の輪が途切れないように)
    over[i] = Math.abs(s) < 1e-6 ? 1e-6 : s;
    most = Math.max(most, over[i]);
    least = Math.min(least, over[i]);
  }
  if (most < 0) return tris;
  if (least > 0) return new Float32Array(0);
  const out: number[] = [];
  const segs: number[] = [];
  const at = (i: number) => Array.from(tris.subarray(i * STRIDE, (i + 1) * STRIDE));
  for (let t = 0; t < count; t += 3) {
    const poly: number[][] = [];
    let [enter, leave]: (number[] | null)[] = [null, null];
    for (let i = 0; i < 3; i++) {
      const [p, q] = [t + i, t + ((i + 1) % 3)];
      if (over[p] < 0) poly.push(at(p));
      if (over[p] < 0 === over[q] < 0) continue;
      // 隣の三角形と同じ点になるよう、いつも残す側の端から補間する
      const [a, b] = over[p] < 0 ? [p, q] : [q, p];
      const [A, B, k] = [at(a), at(b), over[a] / (over[a] - over[b])];
      const x = A.map((v, j) => v + (B[j] - v) * k);
      poly.push(x);
      if (over[p] < 0) leave = x;
      else enter = x;
    }
    for (let i = 1; i + 1 < poly.length; i++) out.push(...poly[0], ...poly[i], ...poly[i + 1]);
    if (enter && leave) segs.push(...leave.slice(0, 3), ...enter.slice(0, 3));
  }
  if (cap) {
    const face = fillSection(segs, n);
    for (let i = 0; i < face.length; i += 3) out.push(face[i], face[i + 1], face[i + 2], ...n, ...capColor);
  }
  return Float32Array.from(out);
}

/** メッシュの三角形をワールド座標で並べる */
function worldTriangles(mesh: THREE.Mesh): Float32Array {
  const { index } = mesh.geometry;
  const pos = mesh.geometry.getAttribute("position");
  let nor = mesh.geometry.getAttribute("normal");
  if (!nor) {
    const g = new THREE.BufferGeometry().setAttribute("position", pos.clone()).setIndex(index);
    g.computeVertexNormals();
    nor = g.getAttribute("normal");
  }
  const color = mesh.geometry.getAttribute("color");
  const count = (index ?? pos).count;
  const out = new Float32Array((count - (count % 3)) * STRIDE);
  const normalMatrix = new THREE.Matrix3().getNormalMatrix(mesh.matrixWorld);
  const mirrored = mesh.matrixWorld.determinant() < 0;
  const v = new THREE.Vector3();
  for (let i = 0; i * STRIDE < out.length; i++) {
    // 鏡に映した部品は、面の向きが逆になるので順番を入れ替える
    const j = mirrored && i % 3 ? i + (i % 3 === 1 ? 1 : -1) : i;
    const k = index ? index.getX(j) : j;
    v.fromBufferAttribute(pos, k).applyMatrix4(mesh.matrixWorld).toArray(out, i * STRIDE);
    v.fromBufferAttribute(nor, k).applyMatrix3(normalMatrix).normalize().toArray(out, i * STRIDE + 3);
    out.set(color ? [color.getX(k), color.getY(k), color.getZ(k)] : [1, 1, 1], i * STRIDE + 6);
  }
  return out;
}

/** 切って補間した法線の長さをそろえる。長さのない法線は、面の向きにする。つぶれた三角形は除く */
function tidy(tris: Float32Array): Float32Array {
  const out = new Float32Array(tris.length);
  const [a, b, c, n, face] = [0, 1, 2, 3, 4].map(() => new THREE.Vector3());
  let size = 0;
  for (let t = 0; t < tris.length; t += STRIDE * 3) {
    [a, b, c].forEach((v, i) => v.fromArray(tris, t + i * STRIDE));
    face.crossVectors(b.sub(a), c.sub(a));
    if (!(face.length() > 1e-9)) continue;
    face.normalize();
    out.set(tris.subarray(t, t + STRIDE * 3), size);
    for (let i = 0; i < 3; i++) {
      n.fromArray(tris, t + i * STRIDE + 3);
      (n.length() > 1e-6 ? n.normalize() : n.copy(face)).toArray(out, size + i * STRIDE + 3);
    }
    size += STRIDE * 3;
  }
  return out.slice(0, size);
}

/** 数がすべて同じ頂点をまとめる */
export function weld(tris: Float32Array): { vertices: Float32Array; index: Uint32Array } {
  const bits = new Uint32Array(tris.buffer, tris.byteOffset, tris.length);
  const count = tris.length / STRIDE;
  const size = 2 ** Math.ceil(Math.log2(count * 2 + 2));
  const table = new Int32Array(size).fill(-1);
  const index = new Uint32Array(count);
  const vertices = new Float32Array(tris.length);
  const kept = new Uint32Array(vertices.buffer);
  let n = 0;
  for (let i = 0; i < count; i++) {
    let h = 0;
    for (let k = 0; k < STRIDE; k++) h = Math.imul(h ^ bits[i * STRIDE + k], 0x9e3779b1) ^ (h >>> 15);
    h = (h ^ (h >>> 16)) & (size - 1);
    const same = (j: number) => {
      for (let k = 0; k < STRIDE; k++) if (kept[j * STRIDE + k] !== bits[i * STRIDE + k]) return false;
      return true;
    };
    while (table[h] >= 0 && !same(table[h])) h = (h + 1) & (size - 1);
    if (table[h] < 0) {
      kept.set(bits.subarray(i * STRIDE, (i + 1) * STRIDE), n * STRIDE);
      table[h] = n++;
    }
    index[i] = table[h];
  }
  return { vertices: vertices.slice(0, n * STRIDE), index };
}

interface Look {
  color: number[];
  opacity: number;
  metal: number;
  rough: number;
  glow: number[];
  double: boolean;
}

/** 材料のうち glTF に書ける分。見えないもの・線・断面の下地は null */
function lookOf(material: THREE.Material): Look | null {
  const m = material as THREE.MeshStandardMaterial;
  const opacity = m.transparent ? m.opacity : 1;
  if (!m.visible || !m.colorWrite || opacity < FAINT) return null;
  const mark = (material as THREE.ShaderMaterial).uniforms?.color?.value as THREE.Color | undefined;
  const color = m.color ?? mark;
  if (!color) return null;
  return { color: color.toArray(), opacity, metal: m.metalness ?? 0, rough: m.roughness ?? 1, glow: m.emissive ? m.emissive.clone().multiplyScalar(m.emissiveIntensity ?? 1).toArray() : [0, 0, 0], double: m.side === THREE.DoubleSide };
}

const shown = (o: THREE.Object3D | null): boolean => !o || (o.visible && shown(o.parent));

export interface GlbOptions {
  /** 残す範囲 (画面の縁)。どの平面でも切る */
  frame: KeepPlane[];
  /** 断面の平面。断面でも切らない印 (ShaderMaterial) には当てない */
  section: KeepPlane[];
  /** 原点に置く点 */
  center: Vec3;
  name: string;
  copyright: string;
}

export function sceneToGlb(root: THREE.Object3D, { frame, section, center, name, copyright }: GlbOptions): Uint8Array<ArrayBuffer> {
  root.updateMatrixWorld(true);
  const looks = new Map<string, number>();
  const materials: object[] = [];
  const parts: { name: string; material: number; colored: boolean; tris: Float32Array; index: Uint32Array }[] = [];
  root.traverse((o) => {
    const mesh = o as THREE.Mesh & { isLineSegments2?: boolean };
    // 作図の線と矢印は、太さが画面の画素で決まる線なので入れない
    if (!mesh.isMesh || mesh.isLineSegments2 || mesh.renderOrder >= 9 || !shown(mesh)) return;
    const material = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
    const look = lookOf(material);
    if (!look || !mesh.geometry.getAttribute("position")) return;
    const sphere = new THREE.Sphere().copy(mesh.geometry.boundingSphere ?? (mesh.geometry.computeBoundingSphere(), mesh.geometry.boundingSphere!)).applyMatrix4(mesh.matrixWorld);
    const planes = (material as THREE.ShaderMaterial).isShaderMaterial ? frame : [...section, ...frame];
    if (planes.some(({ n, d }) => sphere.center.dot(new THREE.Vector3(...n)) - sphere.radius > d)) return;
    let tris = worldTriangles(mesh);
    const solid = look.opacity === 1 && !!(mesh.userData.bone || !look.double);
    for (const p of planes) tris = clipTriangles(tris, { ...p, cap: p.cap && solid });
    tris = tidy(tris);
    if (!tris.length) return;
    const { vertices, index } = weld(tris);
    const key = JSON.stringify(look);
    let at = looks.get(key);
    if (at === undefined) {
      looks.set(key, (at = materials.length));
      materials.push({
        pbrMetallicRoughness: { baseColorFactor: [...look.color, look.opacity], metallicFactor: look.metal, roughnessFactor: look.rough },
        ...(look.glow.some((x) => x > 0) && { emissiveFactor: look.glow.map((x) => Math.min(1, x)) }),
        ...(look.opacity < 1 && { alphaMode: "BLEND" }),
        ...(look.double && { doubleSided: true }),
      });
    }
    parts.push({ name: mesh.name || o.parent?.name || "part", material: at, colored: !!(material as THREE.MeshStandardMaterial).vertexColors, tris: vertices, index });
  });

  const bytes: (Float32Array | Uint32Array)[] = [];
  const views: object[] = [];
  const accessors: object[] = [];
  let offset = 0;
  /** tris の from 番目からの 3 つの数を抜き出して並べる */
  const push = (tris: Float32Array, from: number, map: (x: number, k: number) => number, range = false): number => {
    const data = new Float32Array((tris.length / STRIDE) * 3);
    const [min, max] = [[Infinity, Infinity, Infinity], [-Infinity, -Infinity, -Infinity]];
    for (let i = 0; i < data.length; i++) {
      const k = i % 3;
      data[i] = map(tris[((i - k) / 3) * STRIDE + from + k], k);
      min[k] = Math.min(min[k], data[i]);
      max[k] = Math.max(max[k], data[i]);
    }
    views.push({ buffer: 0, byteOffset: offset, byteLength: data.byteLength, target: 34962 });
    accessors.push({ bufferView: views.length - 1, componentType: 5126, count: data.length / 3, type: "VEC3", ...(range && { min, max }) });
    bytes.push(data);
    offset += data.byteLength;
    return accessors.length - 1;
  };
  const pushIndex = (index: Uint32Array): number => {
    views.push({ buffer: 0, byteOffset: offset, byteLength: index.byteLength, target: 34963 });
    accessors.push({ bufferView: views.length - 1, componentType: 5125, count: index.length, type: "SCALAR" });
    bytes.push(index);
    offset += index.byteLength;
    return accessors.length - 1;
  };
  const meshes = parts.map(({ name, material, colored, tris, index }) => ({
    name,
    primitives: [{
      attributes: {
        // glTF の長さはメートル
        POSITION: push(tris, 0, (x, k) => (x - center[k]) / 1000, true),
        NORMAL: push(tris, 3, (x) => x),
        ...(colored && { COLOR_0: push(tris, 6, (x) => Math.min(1, Math.max(0, x))) }),
      },
      indices: pushIndex(index),
      material,
    }],
  }));
  const nodes = meshes.map((m, mesh) => ({ name: m.name, mesh }));
  const doc = {
    asset: { version: "2.0", generator: "bone-atlas", copyright },
    scene: 0,
    scenes: [{ name, nodes: nodes.length ? [nodes.length] : [] }],
    nodes: nodes.length ? [...nodes, { name, children: nodes.map((_, i) => i) }] : undefined,
    ...(nodes.length && { meshes, materials, accessors, bufferViews: views, buffers: [{ byteLength: offset }] }),
  };
  const text = new TextEncoder().encode(JSON.stringify(doc));
  const head = text.length + (-text.length & 3);
  const out = new Uint8Array(20 + head + (offset ? 8 + offset : 0));
  const view = new DataView(out.buffer);
  const word = (at: number, x: number) => view.setUint32(at, x, true);
  word(0, 0x46546c67);
  word(4, 2);
  word(8, out.length);
  word(12, head);
  word(16, 0x4e4f534a);
  out.fill(0x20, 20, 20 + head);
  out.set(text, 20);
  if (offset) {
    word(20 + head, offset);
    word(24 + head, 0x004e4942);
    let at = 28 + head;
    for (const b of bytes) {
      out.set(new Uint8Array(b.buffer, b.byteOffset, b.byteLength), at);
      at += b.byteLength;
    }
  }
  return out;
}
