import { fromLocal, type Local, type VertebraFrame } from "./anatomy";
import type { Vec3 } from "./types";

/** 骨の三角形 (骨ローカル = atlas 座標)。 */
export interface BoneGeometry {
  positions: ArrayLike<number>;
  index: ArrayLike<number>;
}

/** 黄色靱帯の 1 列 (左右方向の 1 本)。 */
export interface FlavumColumn {
  /** 左右の位置 (-1: 右端 … +1: 左端) */
  s: number;
  /** 上位椎弓の前面 (上から下へ、最後が椎弓の下縁)。上位椎のローカル座標 */
  upper: Vec3[];
  /** 下位椎弓の上縁。下位椎のローカル座標 */
  lower: Vec3;
}

const COLUMNS = 9;
const STEP = 1;

/**
 * 椎弓の前面 (脊柱管側の面)。後ろから前へ光線を飛ばし、椎体の手前までで最後に骨から出る点。
 * 椎弓根の中に入る位置では椎弓根の後面になる。
 */
export function ventralSurface(g: BoneGeometry, f: VertebraFrame, l: number, u: number): Local | null {
  const a0 = f.aCanalPost - 40;
  const a1 = f.aPost - 1;
  const o = fromLocal(f, [l, u, a0]);
  const d = f.ant;
  let best: number | null = null;
  const { positions: P, index: I } = g;
  for (let i = 0; i < I.length; i += 3) {
    const ia = I[i] * 3;
    const ib = I[i + 1] * 3;
    const ic = I[i + 2] * 3;
    const e1 = [P[ib] - P[ia], P[ib + 1] - P[ia + 1], P[ib + 2] - P[ia + 2]];
    const e2 = [P[ic] - P[ia], P[ic + 1] - P[ia + 1], P[ic + 2] - P[ia + 2]];
    const px = d[1] * e2[2] - d[2] * e2[1];
    const py = d[2] * e2[0] - d[0] * e2[2];
    const pz = d[0] * e2[1] - d[1] * e2[0];
    const det = e1[0] * px + e1[1] * py + e1[2] * pz;
    // 骨から出る面だけ (面の法線が光線と同じ向き = det < 0)
    if (det > -1e-9) continue;
    const inv = 1 / det;
    const tx = o[0] - P[ia];
    const ty = o[1] - P[ia + 1];
    const tz = o[2] - P[ia + 2];
    const bu = (tx * px + ty * py + tz * pz) * inv;
    if (bu < 0 || bu > 1) continue;
    const qx = ty * e1[2] - tz * e1[1];
    const qy = tz * e1[0] - tx * e1[2];
    const qz = tx * e1[1] - ty * e1[0];
    const bv = (d[0] * qx + d[1] * qy + d[2] * qz) * inv;
    if (bv < 0 || bu + bv > 1) continue;
    const t = (e2[0] * qx + e2[1] * qy + e2[2] * qz) * inv;
    if (t > 0 && t < a1 - a0 && (best === null || t > best)) best = t;
  }
  return best === null ? null : [l, u, a0 + best];
}

/**
 * 高さ方向に下から上へ走査して、椎弓の前面が滑らかに続く区間に分ける。
 * 椎体のすぐ後ろ (椎弓のない高さ) や、棘突起・関節突起へ急に後ろへ反る所で区切る。
 */
function laminaRuns(g: BoneGeometry, f: VertebraFrame, l: number): Local[][] {
  const runs: Local[][] = [];
  let cur: Local[] = [];
  for (let u = f.uInf - 0.6 * f.height; u <= f.uSup + 0.6 * f.height; u += STEP) {
    const p = ventralSurface(g, f, l, u);
    const prev = cur[cur.length - 1];
    if (!p || p[2] > f.aPost - 3 || (prev && Math.abs(p[2] - prev[2]) > 1.5 * STEP)) {
      if (cur.length) runs.push(cur);
      cur = p && p[2] <= f.aPost - 3 ? [p] : [];
      continue;
    }
    cur.push(p);
  }
  if (cur.length) runs.push(cur);
  return runs;
}

const longest = (runs: Local[][]): Local[] => runs.reduce((a, b) => (b.length > a.length ? b : a), [] as Local[]);

/**
 * 黄色靱帯の付着部を骨の形から求める。上位椎弓の前面の下半分から、下位椎弓の上縁まで。
 * 左右は椎間関節の内側まで (正中で左右がつながった V 字の膜として扱う)。
 */
export function flavumColumns(fu: VertebraFrame, gu: BoneGeometry, fl: VertebraFrame, gl: BoneGeometry): FlavumColumn[] {
  const cols: { s: number; up: Local[]; low: Local[] }[] = [];
  for (let k = 0; k < COLUMNS; k++) {
    const s = (2 * k) / (COLUMNS - 1) - 1;
    const up = longest(laminaRuns(gu, fu, s * fu.laminaHalf * 0.85));
    const low = longest(laminaRuns(gl, fl, s * fl.laminaHalf * 0.85));
    if (up.length >= 3 && low.length >= 2) cols.push({ s, up, low });
  }
  // 正中では椎弓の前面が棘突起の下面へ続くので、椎弓の下縁は左右の列の中央値にそろえる
  const edges = cols.map((c) => c.up[0][1]).sort((a, b) => a - b);
  const edge = edges[Math.floor(edges.length / 2)] ?? 0;
  const out: FlavumColumn[] = [];
  for (const c of cols) {
    const up = c.up.filter((p) => p[1] >= edge - 3);
    if (up.length < 3) continue;
    // 上位椎弓は下縁から 10 mm (椎弓の半分を超えない) を覆う。走査は下から上なので先頭が下縁
    const n = Math.max(3, Math.min(Math.round(10 / STEP), Math.floor(up.length / 2)));
    const cover = up.slice(0, n).reverse();
    const upper = [cover[0], cover[Math.floor(cover.length / 2)], cover[cover.length - 1]].map((p) => fromLocal(fu, p));
    out.push({ s: c.s, upper, lower: fromLocal(fl, c.low[c.low.length - 1]) });
  }
  return out;
}

/** 片側の列だけにする (L: 患者の左 = s ≥ 0)。正中の列は両側に残して、膜が正中まで届くようにする。 */
export function flavumHalf<T extends { s: number }>(cols: T[], side?: "L" | "R"): T[] {
  return side === "L" ? cols.filter((c) => c.s >= 0) : side === "R" ? cols.filter((c) => c.s <= 0) : cols;
}

/** 左右方向の厚みの分布: 正中で薄く、椎間関節寄り (外側陥凹) で厚い。 */
export function flavumLateralProfile(s: number): number {
  const x = Math.abs(s);
  return x < 0.75 ? 0.55 + 0.45 * (x / 0.75) : 1 - 0.5 * ((x - 0.75) / 0.25);
}
