import { fromLocal, toLocal, type Local, type VertebraFrame } from "./anatomy";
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

const COLUMNS = 13;
/** 上位椎弓に付く部分の行数 */
export const FLAVUM_COVER = 5;
const STEP = 1;
/** 上下の椎弓のあいだに見える部分の、いちばん短い所の長さ (mm、推定) */
const MIN_SPAN = 4;
const MAX_FORWARD = 1;

/** o から d の向きへ光線を飛ばし、maxT までで最後に骨から出る距離。当たらなければ null。 */
export function lastExit(g: BoneGeometry, o: Vec3, d: Vec3, maxT: number): number | null {
  let best: number | null = null;
  const { positions: P, index: I } = g;
  for (let i = 0; i < I.length; i += 3) {
    const ia = I[i] * 3;
    const ib = I[i + 1] * 3;
    const ic = I[i + 2] * 3;
    const e1x = P[ib] - P[ia], e1y = P[ib + 1] - P[ia + 1], e1z = P[ib + 2] - P[ia + 2];
    const e2x = P[ic] - P[ia], e2y = P[ic + 1] - P[ia + 1], e2z = P[ic + 2] - P[ia + 2];
    const px = d[1] * e2z - d[2] * e2y;
    const py = d[2] * e2x - d[0] * e2z;
    const pz = d[0] * e2y - d[1] * e2x;
    const det = e1x * px + e1y * py + e1z * pz;
    // 骨から出る面だけ (面の法線が光線と同じ向き = det < 0)
    if (det > -1e-9) continue;
    const inv = 1 / det;
    const tx = o[0] - P[ia];
    const ty = o[1] - P[ia + 1];
    const tz = o[2] - P[ia + 2];
    const bu = (tx * px + ty * py + tz * pz) * inv;
    if (bu < 0 || bu > 1) continue;
    const qx = ty * e1z - tz * e1y;
    const qy = tz * e1x - tx * e1z;
    const qz = tx * e1y - ty * e1x;
    const bv = (d[0] * qx + d[1] * qy + d[2] * qz) * inv;
    if (bv < 0 || bu + bv > 1) continue;
    const t = (e2x * qx + e2y * qy + e2z * qz) * inv;
    if (t > 0 && t < maxT && (best === null || t > best)) best = t;
  }
  return best;
}

/**
 * 椎弓の前面 (脊柱管側の面)。後ろから前へ光線を飛ばし、椎体の手前までで最後に骨から出る点。
 * 椎弓根の中に入る位置では椎弓根の後面になる。
 */
export function ventralSurface(g: BoneGeometry, f: VertebraFrame, l: number, u: number): Local | null {
  const a0 = f.aCanalPost - 40;
  const t = lastExit(g, fromLocal(f, [l, u, a0]), f.ant, f.aPost - 1 - a0);
  return t === null ? null : [l, u, a0 + t];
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
  const grid: { s: number; upper: Local[]; lower: Local }[] = [];
  for (const c of cols) {
    const up = c.up.filter((p) => p[1] >= edge - 3);
    if (up.length < 3) continue;
    // 上位椎弓は下縁から 10 mm (椎弓の半分を超えない) を覆う。走査は下から上なので先頭が下縁
    const n = Math.max(3, Math.min(Math.round(10 / STEP), Math.floor(up.length / 2)));
    const cover = up.slice(0, n).reverse();
    const upper = Array.from({ length: FLAVUM_COVER }, (_, i) => sampleAt(cover, i / (FLAVUM_COVER - 1)));
    // 胸椎の外側では下位の関節突起が瓦状に上へ重なる。膜が折り返さないよう、上位椎弓の下縁より下に付ける
    const below = c.low.filter((p) => toLocal(fu, fromLocal(fl, p))[1] <= cover[cover.length - 1][1] - MIN_SPAN);
    // 外側で椎弓根や関節突起の前へ回り込まないよう、上位椎弓の下縁から前へは MAX_FORWARD まで (それより先は骨の中に隠れる)
    const [l, u, a] = toLocal(fu, fromLocal(fl, below[below.length - 1] ?? c.low[0]));
    grid.push({ s: c.s, upper, lower: toLocal(fl, fromLocal(fu, [l, u, Math.min(a, cover[cover.length - 1][2] + MAX_FORWARD)])) });
  }
  // 骨の面の細かい凹凸と 1 mm 刻みの走査の段差を、左右の列のあいだでならす
  const rows = Array.from({ length: FLAVUM_COVER }, (_, i) => smoothRow(grid.map((c) => c.upper[i])));
  const lows = smoothRow(grid.map((c) => c.lower));
  return grid.map((c, k) => ({ s: c.s, upper: rows.map((r) => fromLocal(fu, r[k])), lower: fromLocal(fl, lows[k]) }));
}

/** 点の列の、割合 t (0–1) の位置。 */
function sampleAt(pts: Local[], t: number): Local {
  const x = t * (pts.length - 1);
  const i = Math.min(pts.length - 2, Math.floor(x));
  const w = x - i;
  return [0, 1, 2].map((k) => pts[i][k] + (pts[i + 1][k] - pts[i][k]) * w) as Local;
}

/** 左右に並んだ点の高さと前後をならす (左右の位置は変えない)。飛び離れた点は中央値で除いてから平均する。 */
function smoothRow(row: Local[]): Local[] {
  const n = row.length;
  const at = (v: number[], i: number) => v[Math.min(n - 1, Math.max(0, i))];
  const smooth = (v: number[]) => {
    let w = v.map((_, i) => [at(v, i - 1), v[i], at(v, i + 1)].sort((a, b) => a - b)[1]);
    for (let pass = 0; pass < 2; pass++) w = w.map((x, i) => 0.25 * at(w, i - 1) + 0.5 * x + 0.25 * at(w, i + 1));
    return w;
  };
  const [u, a] = [smooth(row.map((p) => p[1])), smooth(row.map((p) => p[2]))];
  return row.map((p, i) => [p[0], u[i], a[i]]);
}

/** 片側の列だけにする (L: 患者の左 = s ≥ 0)。正中の列は両側に残して、膜が正中まで届くようにする。 */
export function flavumHalf<T extends { s: number }>(cols: T[], side?: "L" | "R"): T[] {
  return side === "L" ? cols.filter((c) => c.s >= 0) : side === "R" ? cols.filter((c) => c.s <= 0) : cols;
}

/** 左右方向の厚みの分布: 正中で薄く、椎間関節寄り (外側陥凹) で厚い。縁の丸みは flavumEdge。 */
export function flavumLateralProfile(s: number): number {
  const x = Math.min(1, Math.abs(s) / 0.7);
  return 0.55 + 0.45 * x * x * (3 - 2 * x);
}

/** 縁の丸み: 縁 (x = 0) で 0、縁から e まで円弧で厚くなり、内側で 1。 */
export function flavumEdge(x: number, e: number): number {
  const y = 1 - Math.min(1, Math.max(0, x) / e);
  return Math.sqrt(1 - y * y);
}
