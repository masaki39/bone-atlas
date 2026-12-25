import type { CutTree } from "./deform";
import type { Vec3 } from "./types";
import { add, cross, dot, normalize, scale, sub } from "./vec";

/**
 * 動揺胸郭 (フレイルチェスト)。左の第4〜7肋骨を前外側と後外側の 2 か所で折り、間の胸壁を動かす。atlas 座標 (mm)。
 * 折れる位置、胸壁が落ち込む量、プレートの長さと形は推定
 */
export interface FlailSpec {
  /** broken: 折れただけ、sunken: 息を吸ったときに骨片が内側へ引かれる、plated: 元に戻してプレートで留めた */
  stage: "broken" | "sunken" | "plated";
}

/** 折れる肋骨と、その肋骨のメッシュを探すための後ろの点 */
const RIBS: { rib: number; seed: Vec3; back: number; front: number }[] = [
  { rib: 4, seed: [36, 470, -53], back: -36, front: 27 },
  { rib: 5, seed: [36, 442, -60], back: -33, front: 31 },
  { rib: 6, seed: [37, 412, -60], back: -37, front: 28 },
  { rib: 7, seed: [37, 381, -59], back: -34, front: 25 },
];
/** 息を吸ったときに、骨片が内側へ動く量 */
export const SUNKEN: Vec3 = [-15, 0, -2];
/** 角度を測る縦の軸の x (z = 0)。角度 0 が真横、+ が前 */
const AXIS = 30;
const RAD = Math.PI / 180;
/** その角度の向き (外向き) */
const outward = (deg: number): Vec3 => [Math.cos(deg * RAD), 0, Math.sin(deg * RAD)];

/** 頂点のつながりで分けた、折れる 4 本の肋骨の三角形と、残りの三角形 */
export function splitRibs(positions: ArrayLike<number>, index: ArrayLike<number>): { ribs: number[][]; rest: number[] } {
  const n = positions.length / 3;
  const parent = Array.from({ length: n }, (_, i) => i);
  const root = (i: number): number => {
    while (parent[i] !== i) i = parent[i] = parent[parent[i]];
    return i;
  };
  const seen = new Map<string, number>();
  const near = RIBS.map(() => ({ d: Infinity, i: 0 }));
  for (let i = 0; i < n; i++) {
    const p = [0, 1, 2].map((k) => positions[i * 3 + k]);
    const key = p.map((x) => x.toFixed(2)).join();
    const same = seen.get(key);
    if (same === undefined) seen.set(key, i);
    else parent[root(i)] = root(same);
    RIBS.forEach(({ seed }, k) => {
      const d = Math.hypot(...p.map((x, j) => x - seed[j]));
      if (d < near[k].d) near[k] = { d, i };
    });
  }
  for (let i = 0; i < index.length; i += 3) for (const k of [1, 2]) parent[root(index[i + k])] = root(index[i]);
  const roots = near.map((x) => root(x.i));
  const ribs: number[][] = RIBS.map(() => []);
  const rest: number[] = [];
  for (let i = 0; i < index.length; i += 3) {
    const k = roots.indexOf(root(index[i]));
    (k < 0 ? rest : ribs[k]).push(index[i], index[i + 1], index[i + 2]);
  }
  return { ribs, rest };
}

/** 肋骨 (splitRibs の順) の切り方。removed が、間の動く骨片 */
export function flailCut(rib: number): CutTree {
  // 縦の軸を通る平面。表側が、その角度より前
  const plane = (deg: number) => {
    const n: Vec3 = [-Math.sin(deg * RAD), 0, Math.cos(deg * RAD)];
    return { n, k: n[0] * AXIS };
  };
  const { back, front } = RIBS[rib];
  // 椎体の側 (内側) の端は、前の平面の裏にも表にも出ないように x で分ける
  return { plane: { n: [1, 0, 0], k: AXIS + 15 }, below: "keep", above: { plane: plane(back), below: "keep", above: { plane: plane(front), below: "removed", above: "keep" } } };
}

/** 縦の軸から角度 deg の向きへ見て、いちばん外の面の点。高さは、その向きの面の中ほど */
function outerPoint(positions: ArrayLike<number>, tris: number[], deg: number): Vec3 | null {
  const n: Vec3 = [-Math.sin(deg * RAD), 0, Math.cos(deg * RAD)];
  const hits: { r: number; y: number }[] = [];
  for (let i = 0; i < tris.length; i += 3) {
    const p = [0, 1, 2].map((k): Vec3 => [positions[tris[i + k] * 3] - AXIS, positions[tris[i + k] * 3 + 1], positions[tris[i + k] * 3 + 2]]);
    const d = p.map((q) => q[0] * n[0] + q[2] * n[2]);
    for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) {
      if (d[a] < 0 === d[b] < 0) continue;
      const t = d[a] / (d[a] - d[b]);
      const q = p[a].map((x, k) => x + (p[b][k] - x) * t);
      const r = q[0] * Math.cos(deg * RAD) + q[2] * Math.sin(deg * RAD);
      if (r > 0) hits.push({ r, y: q[1] });
    }
  }
  if (!hits.length) return null;
  const ys = hits.map((h) => h.y);
  const mid = (Math.min(...ys) + Math.max(...ys)) / 2;
  const r = Math.max(...hits.filter((h) => Math.abs(h.y - mid) < PLATE.width / 2 + 1).map((h) => h.r));
  if (!Number.isFinite(r)) return null;
  const o = outward(deg);
  return [AXIS + o[0] * r, mid, o[2] * r];
}

export interface RibPlate {
  /** 骨の外側の面に沿う点と、その外向き・幅の向き */
  path: { p: Vec3; out: Vec3; wide: Vec3 }[];
  /** スクリューを入れる path の番号 */
  screws: number[];
}
export const PLATE = { half: 15, width: 8, thick: 1.6, steps: 16 };

/** 1 本の肋骨の、後ろと前の骨折をまたぐ 2 枚のプレート */
export function ribPlates(rib: number, positions: ArrayLike<number>, tris: number[]): RibPlate[] {
  const { back, front } = RIBS[rib];
  return [back, front].map((at) => {
    const raw = Array.from({ length: PLATE.steps + 1 }, (_, i) => outerPoint(positions, tris, at - PLATE.half + (2 * PLATE.half * i) / PLATE.steps)).filter((p) => p !== null);
    // 粗い面のでこぼこをならす。外へは、もとの面より内側に入らないようにする
    const smooth = raw.map((p, i) => {
      const near = raw.slice(Math.max(0, i - 3), i + 4);
      return scale(near.reduce((s, q) => add(s, q) as Vec3, [0, 0, 0] as Vec3), 1 / near.length) as Vec3;
    });
    const path = smooth.map((p, i) => {
      const along = normalize(sub(smooth[Math.min(smooth.length - 1, i + 1)], smooth[Math.max(0, i - 1)])) as Vec3;
      const o = normalize([p[0] - AXIS, 0, p[2]]) as Vec3;
      const wide = normalize(cross(o, along)) as Vec3;
      return { p, out: normalize(cross(along, wide)) as Vec3, wide };
    });
    // ならしたぶん骨にめり込む所があれば、プレートの全体を外へ出す
    const lift = Math.max(0, ...path.map((x, i) => dot(sub(raw[i], x.p), x.out)));
    for (const x of path) x.p = add(x.p, scale(x.out, lift)) as Vec3;
    return { path, screws: [1, 3, 5, 11, 13, 15].filter((i) => i < path.length) };
  });
}
