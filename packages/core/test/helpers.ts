import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { Atlas } from "../src/atlas";
import type { BoneGeometry } from "../src/flavum";
import type { LandmarkOverrides, Manifest, Vec3 } from "../src/types";

const root = new URL("../../../assets/", import.meta.url);
export const manifest = JSON.parse(readFileSync(fileURLToPath(new URL("manifest.json", root)), "utf8")) as Manifest;
const manualUrl = new URL("landmarks.manual.json", root);
/** 手動修正 (assets/landmarks.manual.json)。アプリと同じく自動推定の上に重ねる */
export const overrides = (existsSync(fileURLToPath(manualUrl)) ? JSON.parse(readFileSync(fileURLToPath(manualUrl), "utf8")) : {}) as LandmarkOverrides;
export const atlas = new Atlas(manifest, "/atlas", overrides);

/** glb から位置と添字だけを読む。 */
export function geometry(bone: string): BoneGeometry {
  const b = readFileSync(fileURLToPath(new URL(`models/${bone}.glb`, root)));
  const jsonLen = b.readUInt32LE(12);
  const gltf = JSON.parse(b.subarray(20, 20 + jsonLen).toString("utf8"));
  const bin = b.subarray(20 + jsonLen + 8);
  const prim = gltf.meshes[0].primitives[0];
  const read = (i: number) => {
    const acc = gltf.accessors[i];
    const view = gltf.bufferViews[acc.bufferView];
    const off = bin.byteOffset + (view.byteOffset ?? 0) + (acc.byteOffset ?? 0);
    const n = acc.count * (acc.type === "VEC3" ? 3 : 1);
    const buf = bin.buffer.slice(off, off + n * 4);
    return acc.componentType === 5126 ? new Float32Array(buf) : acc.componentType === 5125 ? new Uint32Array(buf) : new Uint16Array(bin.buffer.slice(off, off + n * 2));
  };
  return { positions: read(prim.attributes.POSITION), index: read(prim.indices) };
}

/** 点から骨の表面までの距離 (mm)。三角形ごとの最近点 (Ericson) で求める。 */
export function distanceToSurface(g: BoneGeometry, p: Vec3): number {
  const P = g.positions;
  const I = g.index;
  let best = Infinity;
  const sub = (a: number[], b: number[]) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  for (let i = 0; i < I.length; i += 3) {
    const a = [P[I[i] * 3], P[I[i] * 3 + 1], P[I[i] * 3 + 2]];
    const b = [P[I[i + 1] * 3], P[I[i + 1] * 3 + 1], P[I[i + 1] * 3 + 2]];
    const c = [P[I[i + 2] * 3], P[I[i + 2] * 3 + 1], P[I[i + 2] * 3 + 2]];
    const ab = sub(b, a), ac = sub(c, a), ap = sub(p, a);
    const d1 = dot(ab, ap), d2 = dot(ac, ap);
    let q: number[];
    if (d1 <= 0 && d2 <= 0) q = a;
    else {
      const bp = sub(p, b), d3 = dot(ab, bp), d4 = dot(ac, bp);
      if (d3 >= 0 && d4 <= d3) q = b;
      else {
        const cp = sub(p, c), d5 = dot(ab, cp), d6 = dot(ac, cp);
        const vc = d1 * d4 - d3 * d2, vb = d5 * d2 - d1 * d6, va = d3 * d6 - d5 * d4;
        if (d6 >= 0 && d5 <= d6) q = c;
        else if (vc <= 0 && d1 >= 0 && d3 <= 0) { const v = d1 / (d1 - d3); q = [a[0] + ab[0] * v, a[1] + ab[1] * v, a[2] + ab[2] * v]; }
        else if (vb <= 0 && d2 >= 0 && d6 <= 0) { const w = d2 / (d2 - d6); q = [a[0] + ac[0] * w, a[1] + ac[1] * w, a[2] + ac[2] * w]; }
        else if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / (d4 - d3 + (d5 - d6)); q = [b[0] + (c[0] - b[0]) * w, b[1] + (c[1] - b[1]) * w, b[2] + (c[2] - b[2]) * w]; }
        else { const den = 1 / (va + vb + vc), v = vb * den, w = vc * den; q = [a[0] + ab[0] * v + ac[0] * w, a[1] + ab[1] * v + ac[1] * w, a[2] + ab[2] * v + ac[2] * w]; }
      }
    }
    const d = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
    if (d < best) best = d;
  }
  return best;
}

/** 点が骨の中にあるか (+Z 向きのレイと表面の交差の偶奇)。 */
export function isInside(g: BoneGeometry, p: Vec3): boolean {
  const P = g.positions;
  const I = g.index;
  // 頂点・辺にちょうど当たらないようにわずかにずらす
  const x = p[0] + 1.3e-4;
  const y = p[1] + 0.9e-4;
  let inside = false;
  for (let i = 0; i < I.length; i += 3) {
    const [a, b, c] = [I[i] * 3, I[i + 1] * 3, I[i + 2] * 3];
    const det = (P[b] - P[a]) * (P[c + 1] - P[a + 1]) - (P[c] - P[a]) * (P[b + 1] - P[a + 1]);
    if (det === 0) continue;
    const v = ((x - P[a]) * (P[c + 1] - P[a + 1]) - (P[c] - P[a]) * (y - P[a + 1])) / det;
    const w = ((P[b] - P[a]) * (y - P[a + 1]) - (x - P[a]) * (P[b + 1] - P[a + 1])) / det;
    if (v < 0 || w < 0 || v + w > 1) continue;
    if (P[a + 2] + v * (P[b + 2] - P[a + 2]) + w * (P[c + 2] - P[a + 2]) > p[2]) inside = !inside;
  }
  return inside;
}

/** 骨の中なら正、外なら負の、表面までの距離 (mm)。 */
export const signedDepth = (g: BoneGeometry, p: Vec3): number => (isInside(g, p) ? 1 : -1) * distanceToSurface(g, p);
/** 点が閉じた骨メッシュの内側か (+X 方向の半直線と三角形の交差数の偶奇)。 */
export function insideMesh(g: BoneGeometry, p: Vec3): boolean {
  const P = g.positions;
  const I = g.index;
  let n = 0;
  // 三角形の辺に当たらないよう、少し斜めの向き
  const d = [1, 1e-3, 2e-3];
  for (let i = 0; i < I.length; i += 3) {
    const a = [P[I[i] * 3], P[I[i] * 3 + 1], P[I[i] * 3 + 2]];
    const b = [P[I[i + 1] * 3], P[I[i + 1] * 3 + 1], P[I[i + 1] * 3 + 2]];
    const c = [P[I[i + 2] * 3], P[I[i + 2] * 3 + 1], P[I[i + 2] * 3 + 2]];
    const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const e2 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const h = [d[1] * e2[2] - d[2] * e2[1], d[2] * e2[0] - d[0] * e2[2], d[0] * e2[1] - d[1] * e2[0]];
    const det = e1[0] * h[0] + e1[1] * h[1] + e1[2] * h[2];
    if (Math.abs(det) < 1e-12) continue;
    const f = 1 / det;
    const s = [p[0] - a[0], p[1] - a[1], p[2] - a[2]];
    const u = f * (s[0] * h[0] + s[1] * h[1] + s[2] * h[2]);
    if (u < 0 || u > 1) continue;
    const q = [s[1] * e1[2] - s[2] * e1[1], s[2] * e1[0] - s[0] * e1[2], s[0] * e1[1] - s[1] * e1[0]];
    const v = f * (d[0] * q[0] + d[1] * q[1] + d[2] * q[2]);
    if (v < 0 || u + v > 1) continue;
    if (f * (e2[0] * q[0] + e2[1] * q[1] + e2[2] * q[2]) > 0) n++;
  }
  return n % 2 === 1;
}
