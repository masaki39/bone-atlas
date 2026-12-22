import { vertebraRange } from "./anatomy";
import type { BoneGeometry } from "./flavum";
import type { CageType, SceneSpec } from "./scene";
import type { Side, Vec3 } from "./types";
import { add, cross, dot, midpoint, normalize, scale, sub } from "./vec";

/*
 * 椎間板を置き換えるインプラント (ケージ・人工椎間板) を、上下の終板のあいだに収める。three.js には依存しない。
 * 座標は下位椎の上終板に沿った局所座標 (l: 左, h: 終板からの高さ, a: 前)。
 */

/** インプラントと終板のあいだのすき間 (mm)。骨に食い込まないように */
export const ENDPLATE_GAP = 0.3;

export interface DiscGap {
  /** 下位椎の上終板の中点 */
  origin: Vec3;
  left: Vec3;
  /** 下位椎の上終板の法線 */
  up: Vec3;
  /** 下位椎の上終板の後縁 → 前縁 */
  ant: Vec3;
  /** 下位椎の上終板の前後径 */
  depth: number;
  /** 上位椎の下終板 (正中矢状断の直線): 高さ h = h0 + slope * a */
  h0: number;
  slope: number;
}

/**
 * 終板の前縁・後縁 (同じ座標系) から椎間の形をつくる。
 * ua/up: 上位椎の下終板の前縁・後縁、la/lp: 下位椎の上終板の前縁・後縁、leftHint: 左方向のめやす。
 */
export function discGap(ua: Vec3, up: Vec3, la: Vec3, lp: Vec3, leftHint: Vec3): DiscGap {
  const along = sub(la, lp);
  const left0 = normalize(leftHint);
  const ant = normalize(sub(along, scale(left0, dot(along, left0))));
  const upN = normalize(cross(ant, left0));
  const left = cross(upN, ant);
  const origin = midpoint(la, lp);
  const loc = (p: Vec3) => [dot(sub(p, origin), ant), dot(sub(p, origin), upN)] as const;
  const [aa, ha] = loc(ua);
  const [ap, hp] = loc(up);
  const slope = Math.abs(aa - ap) > 1e-6 ? (ha - hp) / (aa - ap) : 0;
  return { origin, left, up: upN, ant, depth: dot(along, ant), h0: ha - slope * aa, slope };
}

/** 上位椎の下終板の、前後位置 a での高さ */
export const gapHeight = (g: DiscGap, a: number) => g.h0 + g.slope * a;

/** 局所座標 (l, h, a) → 元の座標 */
export function fromGap(g: DiscGap, q: Vec3): Vec3 {
  return add(add(add(g.origin, scale(g.left, q[0])), scale(g.up, q[1])), scale(g.ant, q[2]));
}

/** 足の位置 (l, a) で、下位椎の上面・上位椎の下面の高さ h を返す (骨がなければ null)。 */
export interface DiscClearance {
  lower(l: number, a: number): number | null;
  upper(l: number, a: number): number | null;
}

/** o から d 方向の光線と三角形の交点までの距離 (正のもの、昇順)。 */
export function rayDistances(g: BoneGeometry, o: Vec3, d: Vec3): number[] {
  const { positions: P, index: I } = g;
  const out: number[] = [];
  for (let i = 0; i < I.length; i += 3) {
    const ia = I[i] * 3;
    const ib = I[i + 1] * 3;
    const ic = I[i + 2] * 3;
    const e1 = [P[ib] - P[ia], P[ib + 1] - P[ia + 1], P[ib + 2] - P[ia + 2]];
    const e2 = [P[ic] - P[ia], P[ic + 1] - P[ia + 1], P[ic + 2] - P[ia + 2]];
    const h = [d[1] * e2[2] - d[2] * e2[1], d[2] * e2[0] - d[0] * e2[2], d[0] * e2[1] - d[1] * e2[0]];
    const det = e1[0] * h[0] + e1[1] * h[1] + e1[2] * h[2];
    if (Math.abs(det) < 1e-12) continue;
    const f = 1 / det;
    const sv = [o[0] - P[ia], o[1] - P[ia + 1], o[2] - P[ia + 2]];
    const u = f * (sv[0] * h[0] + sv[1] * h[1] + sv[2] * h[2]);
    if (u < 0 || u > 1) continue;
    const q = [sv[1] * e1[2] - sv[2] * e1[1], sv[2] * e1[0] - sv[0] * e1[2], sv[0] * e1[1] - sv[1] * e1[0]];
    const v = f * (d[0] * q[0] + d[1] * q[1] + d[2] * q[2]);
    if (v < 0 || u + v > 1) continue;
    const t = f * (e2[0] * q[0] + e2[1] * q[1] + e2[2] * q[2]);
    if (t > 1e-6) out.push(t);
  }
  return out.sort((x, y) => x - y);
}

/**
 * 実際の骨の面から椎間の空き (下位椎の上面・上位椎の下面) を引く。
 * lower / upper は g と同じ座標系に置いた下位椎・上位椎の三角形。
 */
export function boneClearance(g: DiscGap, lower: BoneGeometry, upper: BoneGeometry): DiscClearance {
  const down: Vec3 = [-g.up[0], -g.up[1], -g.up[2]];
  // 椎間の中ほどから上下へ光線を飛ばす。出発点が骨の中なら (交点が奇数)、反対向きで最初に出る面が求める面
  const surface = (mesh: BoneGeometry, dirSign: 1 | -1, l: number, a: number): number | null => {
    const hm = gapHeight(g, a) / 2;
    const o = fromGap(g, [l, hm, a]);
    const toward = dirSign > 0 ? g.up : down;
    const away = dirSign > 0 ? down : g.up;
    const fwd = rayDistances(mesh, o, toward);
    if (!fwd.length) return null;
    if (fwd.length % 2 === 1) {
      const back = rayDistances(mesh, o, away);
      return back.length ? hm - dirSign * back[0] : null;
    }
    return hm + dirSign * fwd[0];
  };
  return { lower: (l, a) => surface(lower, -1, l, a), upper: (l, a) => surface(upper, 1, l, a) };
}

/**
 * インプラントの部品。solid / plate は 8 頂点の六面体 (下面 4 点 → 上面 4 点ではなく、
 * 後ろの面 [左下, 右下, 右上, 左上] → 前の面 [同じ順] の順。l は −x → +x)。
 */
export type DiscImplantPart =
  | { kind: "solid" | "plate"; corners: Vec3[]; /** 上から見た角の丸み (mm)。推定 */ radius: number }
  | { kind: "core"; center: Vec3; radii: Vec3; /** 左右軸まわりの傾き (rad) */ tilt: number };

/**
 * 足 (l, a の 4 点) の上に、下は終板 + すき間、上は上位終板 − すき間 (bottom/top で上書き可) の六面体をつくる。
 */
function prism(
  g: DiscGap,
  clear: DiscClearance | undefined,
  lc: number,
  ac: number,
  w: number,
  d: number,
  yaw = 0,
  shape: (fit: { bottom: number; top: (a: number) => number }) => { bottom: (a: number) => number; top: (a: number) => number } = (fit) => ({ bottom: () => fit.bottom, top: fit.top }),
): Vec3[] {
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  // yaw は上方向 (h) の軸まわりの回転 (three.js の Y 軸回転と同じ向き)
  const foot = (x: number, z: number): [number, number] => [lc + x * c + z * s, ac - x * s + z * c];
  // 下面は下位終板に平行、上面は上位終板に平行。足の範囲で骨の面に当たらない所まで下げる・上げる
  let lowMax = 0;
  let topShift = 0;
  if (clear) {
    for (let i = 0; i <= 6; i++) {
      for (let k = 0; k <= 6; k++) {
        const [l, a] = foot(w * (i / 6 - 0.5), d * (k / 6 - 0.5));
        const lo = clear.lower(l, a);
        const hi = clear.upper(l, a);
        if (lo !== null) lowMax = Math.max(lowMax, lo);
        if (hi !== null) topShift = Math.min(topShift, hi - gapHeight(g, a));
      }
    }
  }
  const { bottom, top } = shape({ bottom: lowMax + ENDPLATE_GAP, top: (a) => gapHeight(g, a) + topShift - ENDPLATE_GAP });
  const out: Vec3[] = [];
  for (const z of [-d / 2, d / 2]) {
    const [l0, a0] = foot(-w / 2, z);
    const [l1, a1] = foot(w / 2, z);
    out.push([l0, bottom(a0), a0], [l1, bottom(a1), a1], [l1, top(a1), a1], [l0, top(a0), a0]);
  }
  return out;
}

/** 骨の面がこの範囲 (mm) で終板に沿っていれば、その上に乗れるとみなす */
const SEAT_TOLERANCE = 4;

/** 前後の中心 ac と奥行き d を、正中で上下の椎体の両方に乗る範囲に収める (前後の縁から 0.5 mm 内側まで)。 */
function seat(g: DiscGap, clear: DiscClearance | undefined, ac: number, d: number): [ac: number, d: number] {
  if (!clear) return [ac, d];
  const on = (a: number) => {
    const [lo, hi] = [clear.lower(0, a), clear.upper(0, a)];
    return lo !== null && hi !== null && Math.abs(lo) < SEAT_TOLERANCE && Math.abs(hi - gapHeight(g, a)) < SEAT_TOLERANCE;
  };
  const edge = (sign: 1 | -1) => {
    let a = ac;
    while (Math.abs(a - ac) < d && on(a + sign * 0.5)) a += sign * 0.5;
    return a - sign * 0.5;
  };
  const [from, to] = [edge(-1), edge(1)];
  const depth = Math.min(d, to - from);
  if (depth < d * 0.5) return [ac, d];
  return [Math.min(to - depth / 2, Math.max(from + depth / 2, ac)), depth];
}

/** 種類ごとのケージ・人工椎間板の部品 (局所座標)。halfWidth は椎体の半幅。 */
export function discImplantParts(type: CageType, g: DiscGap, halfWidth: number, side: Side = "L", clear?: DiscClearance): DiscImplantPart[] {
  const W = halfWidth * 2;
  const depth = g.depth;
  const s = side === "R" ? -1 : 1;
  const solid = (corners: Vec3[], radius: number): DiscImplantPart => ({ kind: "solid", corners, radius });
  switch (type) {
    case "PLIF": {
      const d = Math.min(26, depth * 0.75);
      return [solid(prism(g, clear, 9, -1, 10, d), 3.5), solid(prism(g, clear, -9, -1, 10, d), 3.5)];
    }
    case "TLIF":
      // 進入側の後ろから反対側の前へ向ける
      return [solid(prism(g, clear, 0, 2, 11, Math.min(32, depth * 0.9), -s * ((50 * Math.PI) / 180)), 5)];
    case "LLIF":
    case "OLIF":
      return [solid(prism(g, clear, 0, 1, W * 0.9, Math.min(20, depth * 0.55)), 5)];
    case "ALIF":
      return [solid(prism(g, clear, 0, 0.5, W * 0.75, depth * 0.78), 9)];
    case "ACDF": {
      const [ac, d] = seat(g, clear, 0.5, Math.min(13, depth * 0.8));
      return [solid(prism(g, clear, 0, ac, Math.min(15, W * 0.7), d), 3.5)];
    }
    case "TDR": {
      // 上下の金属板はそれぞれの終板に平行に接し、そのあいだに可動の芯
      // 頸椎用は 16 × 14 mm まで。腰椎用は終板の広い範囲に乗る大きさ (割合は推定)
      const lumbar = depth > 25;
      const w = lumbar ? W * 0.8 : Math.min(16, W * 0.75);
      const [ac, d] = seat(g, clear, 0.5, lumbar ? depth * 0.78 : Math.min(14, depth * 0.85));
      // 終板の輪郭に合わせて、角を大きく丸める
      const radius = d * 0.42;
      // 金属板は 1.6 mm。すき間が狭いときは空きの 1/3 まで薄くして、上下の板と芯がぶつからないようにする
      const thick = (f: { bottom: number; top: (a: number) => number }) => Math.min(1.6, Math.max(0.5, (Math.min(f.top(ac - d / 2), f.top(ac + d / 2)) - f.bottom) / 3));
      let fit = { bottom: ENDPLATE_GAP, top: (a: number) => gapHeight(g, a) - ENDPLATE_GAP };
      let T = 1.6;
      const lower = prism(g, clear, 0, ac, w, d, 0, (f) => {
        fit = f;
        T = thick(f);
        return { bottom: () => f.bottom, top: () => f.bottom + T };
      });
      const upper = prism(g, clear, 0, ac, w, d, 0, (f) => ({ bottom: (a) => f.top(a) - thick(f), top: f.top }));
      const lo = fit.bottom + T;
      const hi = fit.top(ac) - T;
      return [
        { kind: "plate", corners: lower, radius },
        { kind: "plate", corners: upper, radius },
        { kind: "core", center: [0, (lo + hi) / 2, ac], radii: [w * 0.35, Math.max(0.4, (hi - lo) / 2), d * 0.35], tilt: Math.atan(g.slope) / 2 },
      ];
    }
  }
}

/** 六面体 (DiscImplantPart の corners の順) の三角形 */
export const HEX_FACES: [number, number, number][] = [
  [0, 2, 1], [0, 3, 2], [4, 5, 6], [4, 6, 7], [0, 1, 5], [0, 5, 4],
  [3, 7, 6], [3, 6, 2], [1, 2, 6], [1, 6, 5], [0, 4, 7], [0, 7, 3],
];

/**
 * 椎間板を切除してインプラントに置き換えた椎間 (上位椎 ID)。
 * ケージ・人工椎間板の椎間と、椎体置換ケージが挟む椎間 (切除した椎体の上下)。
 */
export function replacedDiscs(spec: Pick<SceneSpec, "implants">): string[] {
  const out = new Set<string>();
  for (const im of spec.implants ?? []) {
    if (im.kind === "cage") out.add(im.joint);
    if (im.kind === "corpectomyCage") for (const v of vertebraRange(im.above, im.below).slice(0, -1)) out.add(v);
  }
  return [...out];
}
