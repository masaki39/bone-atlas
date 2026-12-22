import type { Vec3 } from "./types";
import { add, distance, scale, sub } from "./vec";

/** スクリューの頭を、ロッドに合わせて動かしてよい距離 (mm)。多軸の頭と刺入の深さで合わせられる範囲として決めた推定値 */
export const ROD_REACH = 4;
/** 曲がりをならす強さ (推定) */
const STIFFNESS = 3;

/**
 * スクリューの頭 (頭側から順) を通るロッドの点。頭ごとの細かい折れをならし、どの点ももとの位置から ROD_REACH を超えて離れない。
 * 「もとの位置からのずれ」と「隣どうしを結ぶ線からの外れ」の二乗和が小さくなる位置を、くり返し計算で求める。
 */
export function contourRod(heads: Vec3[]): Vec3[] {
  const n = heads.length;
  if (n < 4) return heads;
  const gap = heads.slice(1).map((p, i) => Math.max(distance(p, heads[i]), 1e-6));
  // 点 i での曲がりは q[i] − (隣 2 点を結ぶ線の上の、間隔で分けた点)
  const share = heads.map((_, i) => (i > 0 && i < n - 1 ? gap[i - 1] / (gap[i - 1] + gap[i]) : 0));
  const q = heads.map((p): Vec3 => [...p]);
  // 曲がりの変化 (隣との差) をなくすと、一定の弧を描く部分はそのまま残る
  const kink = (i: number): { c: number[]; from: number } => {
    const row = (j: number) => [-(1 - share[j]), 1, -share[j]];
    const [a, b] = [row(i), row(i + 1)];
    return { from: i - 1, c: [-a[0], b[0] - a[1], b[1] - a[2], b[2]] };
  };
  const rows = Array.from({ length: n - 3 }, (_, i) => kink(i + 1));
  for (let pass = 0; pass < 200; pass++) {
    for (let i = 0; i < n; i++) {
      // ほかの点を止めて、点 i だけの最小を解く
      let weight = 1;
      let sum: Vec3 = [...heads[i]];
      for (const { c, from } of rows) {
        const k = c[i - from];
        if (i < from || i > from + 3 || !k) continue;
        let rest: Vec3 = [0, 0, 0];
        c.forEach((x, j) => { if (from + j !== i) rest = add(rest, scale(q[from + j], x)); });
        weight += STIFFNESS * k * k;
        sum = sub(sum, scale(rest, STIFFNESS * k));
      }
      const next = sub(scale(sum, 1 / weight), heads[i]);
      const far = Math.hypot(...next);
      q[i] = add(heads[i], far > ROD_REACH ? scale(next, ROD_REACH / far) : next);
    }
  }
  return q;
}
