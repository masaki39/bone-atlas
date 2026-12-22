import { above, dirFromLocal, fromLocal, isVertebra, regionOf, toLocal, VERTEBRAE, type Local, type VertebraFrame } from "./anatomy";
import type { BoneGeometry } from "./flavum";
import type { Side, Vec3 } from "./types";

/*
 * 神経根の通り道。骨の形とランドマークから、静止姿勢 (atlas 座標) の中心線を求める純関数。
 * 各点は椎骨に結び付けてあるので、姿勢 (すべり・椎間板高・側弯) を当てると骨と一緒に動く。
 *
 * 高位の数え方: 胸椎・腰椎の根は同じ番号の椎骨の椎弓根の「下」、頸椎の根 (C1–C7) は「上」、
 * C8 は C7 の下 (T1 の椎弓根の上) を出る。
 */

/** 描ける神経根。C1・C2 は椎間孔を通らず (環椎後弓の上・環軸関節の後ろ) 走行が別なので含めない。 */
export const NERVE_ROOTS = [
  "C3", "C4", "C5", "C6", "C7", "C8",
  "T1", "T2", "T3", "T4", "T5", "T6", "T7", "T8", "T9", "T10", "T11", "T12",
  "L1", "L2", "L3", "L4", "L5", "S1",
] as const;
export type RootId = (typeof NERVE_ROOTS)[number];

export interface RootExit {
  /** 通る椎間孔の椎間 (上位椎 ID)。S1 は椎間孔ではなく仙骨の中へ入るので null */
  joint: string | null;
  /** 根が沿う椎弓根の骨 */
  pedicle: string;
  /** その椎弓根の下を出るか上を出るか */
  passes: "below" | "above";
}

/** 神経根がどの椎弓根の上下を通って出るか。 */
export function rootExit(root: string): RootExit {
  if (root === "S1") return { joint: null, pedicle: "sacrum", passes: "below" };
  if (root === "C8") return { joint: "C7", pedicle: "T1", passes: "above" };
  if (!isVertebra(root)) throw new Error(`unknown nerve root: ${root}`);
  if (root[0] === "C") return { joint: above(root), pedicle: root, passes: "above" };
  return { joint: root, pedicle: root, passes: "below" };
}

/** 椎間 (上位椎 ID) の椎間孔を出る根。L4/5 なら L4、C5/6 なら C6、C7/T1 なら C8。 */
export function exitingRoot(joint: string): string {
  if (joint === "C7") return "C8";
  if (joint[0] !== "C") return joint;
  return VERTEBRAE[(VERTEBRAE as readonly string[]).indexOf(joint) + 1];
}

/** 椎間板の後ろを通り過ぎて 1 つ下の椎間孔から出る根。L4/5 なら L5、L5/S1 なら S1。腰椎でだけ意味がある。 */
export function traversingRoot(joint: string): string | null {
  if (regionOf(joint) !== "lumbar") return null;
  return joint === "L5" ? "S1" : VERTEBRAE[(VERTEBRAE as readonly string[]).indexOf(joint) + 1];
}

/**
 * 根と後根神経節の半径 (mm)。出典を確かめていない推定値で、
 * 腰椎 > 頸椎 > 胸椎、下位腰椎ほど太いという順だけを合わせてある。
 */
export function rootRadius(root: string): { nerve: number; ganglion: number } {
  if (root[0] === "C") return { nerve: 1.2, ganglion: 1.7 };
  if (root[0] === "T") return { nerve: 1.1, ganglion: 1.5 };
  if (root === "L4" || root === "L5" || root === "S1") return { nerve: 1.8, ganglion: 2.6 };
  return { nerve: 1.6, ganglion: 2.2 };
}

/**
 * 硬膜管から分かれる高さ。上位椎の中心 (0) から下位椎の中心 (1) までの割合。
 * 腰椎・S1 は 1 つ上の椎間板のすぐ上 (約 1 椎間分を斜めに下る)、頸椎・胸椎はほぼ同じ高さ。いずれも推定。
 */
const takeOff = (root: string): number => (root[0] === "L" || root[0] === "S" ? 0.3 : root[0] === "T" ? 0.85 : 0.42);

/** 椎骨に結び付けた点。at があれば、切除で分かれた骨のどちらに乗るかをその点で決める。 */
export interface RootAnchor {
  bone: string;
  /** 骨ローカル (= 静止姿勢の atlas) 座標 */
  p: Vec3;
  /** 重み (1 点の合計が 1) */
  w: number;
  at?: Vec3;
}

export type RootZone = "sac" | "recess" | "foramen" | "outside";

export interface RootStation {
  zone: RootZone;
  anchors: RootAnchor[];
  radius: number;
}

export interface RootSource {
  /** ランドマーク (変形後の骨ローカル座標)。なければ null */
  local(id: string): Vec3 | null;
  frame(bone: string): VertebraFrame | null;
  geometry(bone: string): BoneGeometry | null;
  /** 硬膜管の左右の半径 (mm) */
  duraWidth(level: string): number;
}

// ------------------------------------------------------------ 骨との距離

/** 点と三角形の距離の 2 乗 (Ericson)。T は 9 個ずつ並んだ頂点座標。 */
function triDistSq(T: Float64Array, o: number, x: number, y: number, z: number): number {
  const ax = T[o], ay = T[o + 1], az = T[o + 2];
  const abx = T[o + 3] - ax, aby = T[o + 4] - ay, abz = T[o + 5] - az;
  const acx = T[o + 6] - ax, acy = T[o + 7] - ay, acz = T[o + 8] - az;
  const apx = x - ax, apy = y - ay, apz = z - az;
  const at = (v: number, w: number) => {
    const dx = apx - abx * v - acx * w, dy = apy - aby * v - acy * w, dz = apz - abz * v - acz * w;
    return dx * dx + dy * dy + dz * dz;
  };
  const d1 = abx * apx + aby * apy + abz * apz;
  const d2 = acx * apx + acy * apy + acz * apz;
  if (d1 <= 0 && d2 <= 0) return at(0, 0);
  const bb = abx * abx + aby * aby + abz * abz;
  const bc = abx * acx + aby * acy + abz * acz;
  const cc = acx * acx + acy * acy + acz * acz;
  const d3 = d1 - bb, d4 = d2 - bc;
  if (d3 >= 0 && d4 <= d3) return at(1, 0);
  const vc = d1 * d4 - d3 * d2;
  if (vc <= 0 && d1 >= 0 && d3 <= 0) return at(d1 / (d1 - d3), 0);
  const d5 = d1 - bc, d6 = d2 - cc;
  if (d6 >= 0 && d5 <= d6) return at(0, 1);
  const vb = d5 * d2 - d1 * d6;
  if (vb <= 0 && d2 >= 0 && d6 <= 0) return at(0, d2 / (d2 - d6));
  const va = d3 * d6 - d5 * d4;
  if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) {
    const w = (d4 - d3) / (d4 - d3 + d5 - d6);
    return at(1 - w, w);
  }
  const den = 1 / (va + vb + vc);
  return at(vb * den, vc * den);
}

/** 点が閉じた骨メッシュの中か (+Z 向きの半直線と面の交差の偶奇)。 */
function inside({ positions: P, index: I }: BoneGeometry, p: Vec3): boolean {
  const x = p[0] + 1.3e-4;
  const y = p[1] + 0.9e-4;
  let hit = false;
  for (let i = 0; i < I.length; i += 3) {
    const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3;
    const ax = P[a] - x, bx = P[b] - x, cx = P[c] - x;
    if ((ax > 0 && bx > 0 && cx > 0) || (ax < 0 && bx < 0 && cx < 0)) continue;
    const ay = P[a + 1] - y, by = P[b + 1] - y, cy = P[c + 1] - y;
    const wa = bx * cy - cx * by, wb = cx * ay - ax * cy, wc = ax * by - bx * ay;
    if (!((wa > 0 && wb > 0 && wc > 0) || (wa < 0 && wb < 0 && wc < 0))) continue;
    if ((wa * P[a + 2] + wb * P[b + 2] + wc * P[c + 2]) / (wa + wb + wc) > p[2]) hit = !hit;
  }
  return hit;
}

/** 根の近くの三角形だけを集めて、骨までの距離を速く調べる。 */
class Surroundings {
  private readonly tris: Float64Array;
  private readonly geoms: BoneGeometry[];

  constructor(geoms: BoneGeometry[], near: Vec3[], margin: number) {
    this.geoms = geoms;
    const lo = [0, 1, 2].map((k) => Math.min(...near.map((p) => p[k])) - margin);
    const hi = [0, 1, 2].map((k) => Math.max(...near.map((p) => p[k])) + margin);
    const out: number[] = [];
    for (const { positions: P, index: I } of geoms) {
      for (let i = 0; i < I.length; i += 3) {
        const v = [I[i] * 3, I[i + 1] * 3, I[i + 2] * 3];
        if ([0, 1, 2].every((k) => Math.max(P[v[0] + k], P[v[1] + k], P[v[2] + k]) >= lo[k] && Math.min(P[v[0] + k], P[v[1] + k], P[v[2] + k]) <= hi[k])) {
          for (const q of v) out.push(P[q], P[q + 1], P[q + 2]);
        }
      }
    }
    this.tris = Float64Array.from(out);
  }

  /** 骨の外にあり、表面から need mm 以上離れているか */
  clear(p: Vec3, need: number): boolean {
    const n2 = need * need;
    for (let o = 0; o < this.tris.length; o += 9) if (triDistSq(this.tris, o, p[0], p[1], p[2]) < n2) return false;
    return !this.geoms.some((g) => inside(g, p));
  }
}

/** 探す順 (近い順) のずらし方: [左右, 上下, 前後] (mm) */
const OFFSETS: Local[] = (() => {
  const out: Local[] = [];
  for (const l of [-1.5, 0, 1.5]) for (let u = -7; u <= 7; u++) for (let a = -7; a <= 7; a++) out.push([l, u * 0.75, a * 0.75]);
  return out.sort((p, q) => Math.hypot(...p) - Math.hypot(...q));
})();

// ------------------------------------------------------------ 通り道

/** 骨から残すすき間 (mm)。図示のために決めた値 (推定) */
const GAP = 0.5;

interface Way {
  zone: RootZone;
  /** 椎弓根の骨の局所座標。左右は外側を正とする */
  p: Local;
  r: number;
  /** 椎弓根の骨と、相手の椎骨 (下を出る根は 1 つ下、上を出る根は 1 つ上) の重み */
  w: number;
}

/** 列 (l, a) を椎弓根の高さから上下 (dir) へたどって骨から出る高さ。始点が骨の外なら null */
function leave(g: BoneGeometry, f: VertebraFrame, start: Local, dir: 1 | -1): number | null {
  const step = 0.5;
  if (!inside(g, fromLocal(f, start))) return null;
  for (let i = 1; i < 40; i++) {
    const u = start[1] + dir * step * i;
    if (!inside(g, fromLocal(f, [start[0], u, start[2]]))) return u;
  }
  return null;
}

/** 椎弓根の上 / 下の縁と前後の位置。椎体の後縁から前後 [from, to] mm の列で、最も椎弓根側に食い込んだ所 */
function pedicleEdge(g: BoneGeometry, f: VertebraFrame, l: number, u: number, dir: 1 | -1, [from, to]: [number, number]): { u: number; a: number } | null {
  const hits: { u: number; a: number }[] = [];
  for (let a = f.aPost + from; a >= f.aPost + to; a--) {
    const e = leave(g, f, [l, u, a], dir);
    if (e !== null) hits.push({ u: e, a });
  }
  if (!hits.length) return null;
  const best = dir > 0 ? Math.min(...hits.map((h) => h.u)) : Math.max(...hits.map((h) => h.u));
  const near = hits.filter((h) => Math.abs(h.u - best) <= 1);
  return { u: best, a: near.reduce((s, h) => s + h.a, 0) / near.length };
}

const lerp3 = (a: Vec3, b: Vec3, t: number): Vec3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/**
 * 1 本の神経根の通り道 (硬膜管 → 外側陥凹 → 椎弓根の上 / 下 → 椎間孔の外)。
 * 骨やランドマークが足りなければ null。
 */
export function rootPath(src: RootSource, root: string, side: Side): RootStation[] | null {
  const { pedicle, passes } = rootExit(root);
  const upper = above(pedicle);
  if (!upper) return null;
  const f = src.frame(pedicle);
  const g = src.geometry(pedicle);
  const gu = src.geometry(upper);
  const ua = src.local(`${upper}_canal_ant`);
  const up = src.local(`${upper}_canal_post`);
  if (!f || !g || !gu || !ua || !up) return null;
  const s = side === "R" ? -1 : 1;
  const { nerve: r, ganglion: rg } = rootRadius(root);
  const out = ([l, u, a]: Local): Vec3 => fromLocal(f, [s * l, u, a]);

  // 硬膜管の中心線 (上位椎 → この椎骨) の上で分かれる点
  const t = takeOff(root);
  const topMid = lerp3(ua, up, 0.5);
  const la = src.local(`${pedicle}_canal_ant`);
  const lp = src.local(`${pedicle}_canal_post`);
  // 仙骨には脊柱管のランドマークがないので、S1 上終板の後縁の 8 mm 後ろを中心とする (推定)
  const lowMid = la && lp ? lerp3(la, lp, 0.5) : fromLocal(f, [0, -2, f.aPost - 8]);
  const leaveSac = lerp3(topMid, lowMid, t);
  const sac = toLocal(f, leaveSac);
  const w = src.duraWidth(upper);
  // 腰椎の根は硬膜管の前外側から出て、椎間板の後面に沿って下る
  const sacStart: Local = [s * sac[0] + w * 0.55, sac[1], sac[2] + (root[0] === "L" || root === "S1" ? 2 : 0.5)];

  const ways: Way[] = [];
  const other = passes === "above" ? upper : pedicle === "sacrum" ? null : VERTEBRAE[(VERTEBRAE as readonly string[]).indexOf(pedicle) + 1] ?? "sacrum";
  if (pedicle === "sacrum") {
    // 仙骨のモデルは S1 より下の仙骨管と前仙骨孔への道が埋まっているので、仙骨管に入った所までを描く
    ways.push({ zone: "recess", p: [8, 2, f.aPost - 6.5], r, w: 1 }, { zone: "recess", p: [9.5, -4, f.aPost - 6.5], r, w: 1 }, { zone: "recess", p: [9.5, -12, f.aPost - 6.5], r, w: 1 });
  } else {
    const ped = src.local(`${pedicle}_pedicle_${side}`);
    if (!ped) return null;
    const [pl, pu, pa] = toLocal(f, ped);
    const mid: Local = [Math.abs(pl), pu, pa];
    // 椎弓根の内側の壁
    let wall = mid[0];
    while (wall > 2 && inside(g, out([wall, pu, pa]))) wall -= 0.5;
    if (passes === "below") {
      const roof = pedicleEdge(g, f, s * mid[0], pu, -1, root[0] === "L" ? [-1, -8] : [-1, -12]);
      if (!roof) return null;
      const lumbar = root[0] === "L";
      // L5 は椎弓根が横突起へ続いて外側の壁が遠いので、頭打ちにする
      const lat = mid[0] + Math.min(mid[0] - wall, 6);
      if (lumbar) ways.push({ zone: "recess", p: [wall - r - GAP, pu + 1, f.aPost - r - 1.5], r, w: 1 });
      ways.push(
        { zone: "recess", p: [wall + 0.5, roof.u - r - 1, roof.a], r, w: 1 },
        // 腰椎の根は椎間孔の中でも斜めに下り続ける
        { zone: "foramen", p: [mid[0], roof.u - rg - (lumbar ? 2.5 : 1.2), roof.a], r: rg, w: 1 },
        { zone: "foramen", p: [lat, roof.u - r - (lumbar ? 7 : 3.5), roof.a + 1.5], r, w: 0.85 },
      );
      if (lumbar) ways.push({ zone: "outside", p: [lat + 3.5, roof.u - 14, roof.a + 4], r, w: 0.6 }, { zone: "outside", p: [lat + 6, roof.u - 22, roof.a + 8], r, w: 0.4 });
      else ways.push({ zone: "outside", p: [lat + 6, roof.u - r - 6, roof.a + 1], r, w: 0.7 }, { zone: "outside", p: [lat + 13, roof.u - r - 8, roof.a - 3], r, w: 0.7 });
    } else {
      // 頸椎の椎弓根のランドマークは外側塊寄りなので、椎弓根の上縁は内側の壁から 3 mm 外で測る
      const floor = pedicleEdge(g, f, s * (wall + 3), pu, 1, [2, -5]);
      if (!floor) return null;
      ways.push(
        { zone: "recess", p: [wall - 1, floor.u + r + 1.5, floor.a - 0.5], r, w: 0.6 },
        { zone: "foramen", p: [wall + 3, floor.u + rg + 0.8, floor.a + 0.5], r: rg, w: 0.6 },
        { zone: "foramen", p: [wall + 7, floor.u + r, floor.a + 2], r, w: 0.7 },
        { zone: "outside", p: [wall + 12, floor.u, floor.a + 5], r, w: 0.85 },
        { zone: "outside", p: [wall + 17, floor.u - 4, floor.a + 9], r, w: 1 },
      );
    }
  }

  const go = other ? src.geometry(other) : null;
  const near = new Surroundings([g, gu, ...(go && other !== upper ? [go] : [])], [out(sacStart), ...ways.map((x) => out(x.p))], 9);
  // 骨に近すぎる点を、最も近い空いた所へずらす
  const settle = (x: Way): Way => {
    for (const need of [x.r + GAP, x.r + 0.1]) {
      for (const d of OFFSETS) {
        const p: Local = [x.p[0] + d[0], x.p[1] + d[1], x.p[2] + d[2]];
        if (near.clear(out(p), need)) return { ...x, p };
      }
    }
    return x;
  };
  // ずれは次の点にも半分引き継いで、折れを減らす
  let carry = [0, 0];
  let settled = ways.map((x) => {
    const y = settle({ ...x, p: [x.p[0], x.p[1] + carry[0] / 2, x.p[2] + carry[1] / 2] });
    carry = [y.p[1] - x.p[1], y.p[2] - x.p[2]];
    return y;
  });
  // 点のあいだが骨をかすめる所には、中間の点を足して骨を避ける
  for (let pass = 0; pass < 2; pass++) {
    settled = settled.flatMap((x, i) => {
      const y = settled[i + 1];
      if (!y) return [x];
      const m: Way = { zone: y.zone, p: lerp3(x.p, y.p, 0.5) as Local, r: (x.r + y.r) / 2, w: (x.w + y.w) / 2 };
      return near.clear(out(m.p), m.r + 0.3) ? [x] : [x, settle(m)];
    });
  }

  // 硬膜管から外側陥凹までの途中の点 (硬膜管の外へ出る所)
  const first = settled[0].p;
  const k = 0.45;
  const stations: RootStation[] = [];
  for (const m of [0, k]) {
    const tt = m === 0 ? t : t + (1 - t) * k * 0.8;
    const p = out([sacStart[0] + (first[0] - sacStart[0]) * m, sacStart[1] + (first[1] - sacStart[1]) * m, sacStart[2] + (first[2] - sacStart[2]) * m]);
    // 硬膜管と同じ点 (脊柱管の前後の壁の中点) に付け、分離すべりなどで管の形が変わっても離れないようにする
    const canal: { bone: string; q: Vec3; c: Vec3; w: number }[] = [
      { bone: upper, q: ua, c: topMid, w: (1 - tt) / 2 },
      { bone: upper, q: up, c: topMid, w: (1 - tt) / 2 },
      ...(la && lp ? [{ bone: pedicle, q: la, c: lowMid, w: tt / 2 }, { bone: pedicle, q: lp, c: lowMid, w: tt / 2 }] : [{ bone: pedicle, q: lowMid, c: lowMid, w: tt }]),
    ];
    // 静止姿勢では重み付きの和がちょうど p になる
    stations.push({ zone: "sac", radius: r, anchors: canal.map(({ bone, q, w: ww }) => ({ bone, p, w: ww, at: q })) });
  }
  for (const x of settled) {
    const p = out(x.p);
    stations.push({ zone: x.zone, radius: x.r, anchors: [{ bone: pedicle, p, w: x.w }, ...(other && x.w < 1 ? [{ bone: other, p, w: 1 - x.w }] : [])] });
  }
  return stations;
}

/** 圧迫された根の、押された向きの厚み (元の半径に対する割合)。推定 */
export const ROOT_FLATTEN = 0.55;

/**
 * 椎間孔が狭くなった姿勢で、骨と骨のすき間を通る道に直す。
 * 根は椎弓根と一緒に下がるので、そのままだと下の骨に食い込む。実際には残ったすき間に押し込まれてつぶれる。
 * toPedicle は、いまの姿勢での骨ローカルの点を椎弓根の骨のローカル座標へ移す。すき間がなければその点は動かさない。
 */
export function squeezedPath(src: RootSource, root: string, stations: RootStation[], toPedicle: (bone: string, p: Vec3, at?: Vec3) => Vec3): RootStation[] {
  const { pedicle } = rootExit(root);
  const f = src.frame(pedicle);
  const i = VERTEBRAE.indexOf(pedicle as (typeof VERTEBRAE)[number]);
  if (!f || i < 0) return stations;
  const placed = stations.map((st) => {
    const p: Vec3 = [0, 0, 0];
    for (const a of st.anchors) toPedicle(a.bone, a.p, a.at).forEach((v, k) => (p[k] += v * a.w));
    return { zone: st.zone, radius: st.radius, p };
  });
  // 点のあいだも確かめられるように、椎間孔から先を細かく分ける
  const from = placed.findIndex((x) => x.zone === "foramen");
  if (from < 0) return stations;
  const dense = placed.flatMap((x, k) => {
    const y = placed[k + 1];
    if (!y || k < from - 1) return [x];
    const n = Math.max(1, Math.round(Math.hypot(...y.p.map((v, j) => v - x.p[j])) / 3));
    return Array.from({ length: n }, (_, j) => (j ? { zone: y.zone, radius: x.radius + ((y.radius - x.radius) * j) / n, p: lerp3(x.p, y.p, j / n) } : x));
  });
  const geoms = [VERTEBRAE[i - 1], pedicle, VERTEBRAE[i + 1] ?? "sacrum"].flatMap((b): BoneGeometry[] => {
    const g = b ? src.geometry(b) : null;
    if (!g || b === pedicle) return g ? [g] : [];
    const positions = new Float32Array(g.positions.length);
    for (let k = 0; k < positions.length; k += 3) positions.set(toPedicle(b, [g.positions[k], g.positions[k + 1], g.positions[k + 2]]), k);
    return [{ positions, index: g.index }];
  });
  const near = new Surroundings(geoms, dense.map((x) => x.p), 9);
  let carry: Vec3 = [0, 0, 0];
  return dense.map((x, k) => {
    let p = x.p;
    let zone = x.zone;
    if (k >= from) {
      const need = x.radius * ROOT_FLATTEN + 0.2;
      // 隣の点のずれを引き継いで、折れを減らす
      const start: Vec3 = [x.p[0] + carry[0], x.p[1] + carry[1], x.p[2] + carry[2]];
      const d = OFFSETS.find((o) => near.clear(add3(start, dirFromLocal(f, o)), need));
      if (d) p = add3(start, dirFromLocal(f, d));
      carry = [0, 1, 2].map((j) => (p[j] - x.p[j]) * 0.8) as Vec3;
      // もとの太さでは通れない所だけをつぶす
      zone = near.clear(p, x.radius) ? "outside" : "foramen";
    }
    return { zone, radius: x.radius, anchors: [{ bone: pedicle, p, w: 1 }] };
  });
}

const add3 = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** 静止姿勢での中心線の点 (重み付きの和)。 */
export const restPoint = (st: RootStation): Vec3 =>
  st.anchors.reduce<Vec3>((q, a) => [q[0] + a.p[0] * a.w, q[1] + a.p[1] * a.w, q[2] + a.p[2] * a.w], [0, 0, 0]);
