import type { BoneGeometry } from "./flavum";
import type { Vec3 } from "./types";

/**
 * inside の中にある maxEdge (mm) より長い辺を、中点で割っていく。形は変わらず、頂点だけが増える。
 * 骨の面が粗い所に変形 (骨片の突出など) を当てると、頂点のない所の動きが抜け落ちて、計測値より小さく見えるため。
 * 割るかどうかは辺だけで決まるので、隣の三角形とのあいだにすき間はできない。
 * inside には辺の中点と、辺の長さの半分を渡す (中点が外でも、長い辺が範囲を通り抜けることがある。骨幹の縦に長い三角形など)。
 * parents を渡すと、増えた頂点の順に、もとの 2 頂点の番号を書き込む (法線などを割り振るため)。
 */
export function refineMesh(g: BoneGeometry, inside: (p: Vec3, half: number) => boolean, maxEdge: number, parents?: number[]): { positions: Float32Array; index: Uint32Array } {
  const P = Array.from(g.positions);
  let tris = Array.from(g.index);
  // どの辺も割らなかった三角形。辺だけで決まるので、次の回も割れない
  const done: number[] = [];
  for (let pass = 0; pass < 8; pass++) {
    const mids = new Map<number, number>();
    const mid = (a: number, b: number): number => {
      const key = a < b ? a * 2 ** 26 + b : b * 2 ** 26 + a;
      const known = mids.get(key);
      if (known !== undefined) return known;
      const [p, q] = [a * 3, b * 3];
      const m: Vec3 = [(P[p] + P[q]) / 2, (P[p + 1] + P[q + 1]) / 2, (P[p + 2] + P[q + 2]) / 2];
      const edge = Math.hypot(P[p] - P[q], P[p + 1] - P[q + 1], P[p + 2] - P[q + 2]);
      let id = -1;
      if (edge > maxEdge && inside(m, edge / 2)) {
        id = P.length / 3;
        P.push(...m);
        parents?.push(a, b);
      }
      mids.set(key, id);
      return id;
    };
    const next: number[] = [];
    for (let i = 0; i < tris.length; i += 3) {
      const v = [tris[i], tris[i + 1], tris[i + 2]];
      const m = [mid(v[0], v[1]), mid(v[1], v[2]), mid(v[2], v[0])];
      const n = m.filter((x) => x >= 0).length;
      if (!n) done.push(v[0], v[1], v[2]);
      else if (n === 3) next.push(v[0], m[0], m[2], m[0], v[1], m[1], m[2], m[1], v[2], m[0], m[1], m[2]);
      else if (n === 1) {
        const k = m.findIndex((x) => x >= 0);
        const [a, b, c] = [v[k], v[(k + 1) % 3], v[(k + 2) % 3]];
        next.push(a, m[k], c, m[k], b, c);
      } else {
        // 割らない辺 a–b の向かいの頂点 c から、割った 2 辺の三角形を切り離す
        const k = m.findIndex((x) => x < 0);
        const [a, b, c] = [v[k], v[(k + 1) % 3], v[(k + 2) % 3]];
        const [bc, ca] = [m[(k + 1) % 3], m[(k + 2) % 3]];
        next.push(ca, bc, c, a, b, bc, a, bc, ca);
      }
    }
    tris = next;
    if (!tris.length) break;
  }
  return { positions: new Float32Array(P), index: new Uint32Array(done.concat(tris)) };
}
