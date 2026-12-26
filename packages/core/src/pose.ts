import { JOINTS, VERTEBRAE, vertebraRange } from "./anatomy";

/**
 * 椎間関節 1 つの動き。角度は度、移動は mm または割合。
 * 回転は椎間板中心まわり、軸は椎骨の局所座標系 (左・上・前)。
 */
export interface JointPose {
  /** 屈曲 (+) / 伸展 (−)。上位椎が前方へ傾く向きが正。 */
  flexion?: number;
  /** 側屈。上位椎が患者の左へ傾く向きが正。 */
  lateralBend?: number;
  /** 回旋。上位椎の前面が患者の左を向く向きが正。 */
  axialRotation?: number;
  /** すべり: 下位終板前後径に対する前方移動の割合 (0.25 = 25%、負で後方すべり)。 */
  slip?: number;
  /** 側方すべり (mm)。患者の左が正。 */
  lateralShift?: number;
  /** 前方への移動 (mm)、下位椎の前方向。椎間板のない環軸関節 (C1/2) のずれに使う (ほかの高位は slip)。 */
  anteriorShift?: number;
  /** 上への移動 (mm)、下位椎の上方向。環軸関節 (C1/2) が潰れて環椎が沈むとき (負) に使う。 */
  cranialShift?: number;
  /** 椎間板高の変化の割合 (−0.5 = 50% 減少、+0.2 = 20% 増加)。 */
  discHeight?: number;
}

export interface Pose {
  /** 骨盤の前傾 (+) / 後傾 (−)。股関節軸まわり、度。 */
  pelvicTilt?: number;
  /** 骨盤の形 (PI) の変化、度。寛骨に対して仙骨を、S1 上終板の中央まわりに回す (+ で仙骨が水平に近づき、PI が大きくなる)。背骨も一緒に回る。 */
  pelvicIncidence?: number;
  joints?: Partial<Record<string, JointPose>>;
}

const JOINT_KEYS: (keyof JointPose)[] = ["flexion", "lateralBend", "axialRotation", "slip", "lateralShift", "anteriorShift", "cranialShift", "discHeight"];

/** 複数のポーズを足し合わせる。 */
export function mergePoses(...poses: (Pose | undefined)[]): Pose {
  const out: Pose = { pelvicTilt: 0, joints: {} };
  for (const p of poses) {
    if (!p) continue;
    out.pelvicTilt! += p.pelvicTilt ?? 0;
    if (p.pelvicIncidence) out.pelvicIncidence = (out.pelvicIncidence ?? 0) + p.pelvicIncidence;
    for (const [id, j] of Object.entries(p.joints ?? {})) {
      if (!j) continue;
      const cur = (out.joints![id] ??= {});
      for (const k of JOINT_KEYS) if (j[k] !== undefined) cur[k] = (cur[k] ?? 0) + j[k]!;
    }
  }
  return out;
}

/** a → b を t (0–1) で補間する。 */
export function lerpPose(a: Pose, b: Pose, t: number): Pose {
  const ids = new Set([...Object.keys(a.joints ?? {}), ...Object.keys(b.joints ?? {})]);
  const joints: Record<string, JointPose> = {};
  for (const id of ids) {
    const ja = a.joints?.[id] ?? {};
    const jb = b.joints?.[id] ?? {};
    const j: JointPose = {};
    for (const k of JOINT_KEYS) {
      const va = ja[k] ?? 0;
      const vb = jb[k] ?? 0;
      if (va !== 0 || vb !== 0) j[k] = va + (vb - va) * t;
    }
    joints[id] = j;
  }
  const pa = a.pelvicTilt ?? 0;
  const [ia, ib] = [a.pelvicIncidence ?? 0, b.pelvicIncidence ?? 0];
  return { pelvicTilt: pa + ((b.pelvicTilt ?? 0) - pa) * t, ...((ia || ib) && { pelvicIncidence: ia + (ib - ia) * t }), joints };
}

// ------------------------------------------------------------ 分配

export type Shape = "uniform" | "sine" | "caudal" | "cranial";

/** total をいくつかの関節に分ける。sine は中央 (頂椎) に多く、caudal は尾側に多く。 */
export function distribute(total: number, joints: string[], shape: Shape = "uniform"): Record<string, number> {
  const n = joints.length;
  if (n === 0) return {};
  const w = joints.map((_, i) => {
    const x = (i + 0.5) / n;
    switch (shape) {
      case "sine":
        return Math.sin(Math.PI * x);
      case "caudal":
        return 0.4 + x * x * 1.6;
      case "cranial":
        return 0.4 + (1 - x) * (1 - x) * 1.6;
      default:
        return 1;
    }
  });
  const sum = w.reduce((s, v) => s + v, 0);
  return Object.fromEntries(joints.map((j, i) => [j, (total * w[i]) / sum]));
}

/** upper から lower までの椎骨の間にある関節 (上位椎 ID)。lower には "sacrum" も可。 */
export function jointsBetween(upper: string, lower: string): string[] {
  const ids = [...VERTEBRAE, "sacrum"];
  const a = ids.indexOf(upper);
  const b = ids.indexOf(lower);
  if (a < 0 || b < 0) throw new Error(`unknown level: ${upper}..${lower}`);
  return ids.slice(Math.min(a, b), Math.max(a, b)) as string[];
}

function withField(values: Record<string, number>, field: keyof JointPose): Pose {
  return { joints: Object.fromEntries(Object.entries(values).map(([j, v]) => [j, { [field]: v }])) };
}

// ------------------------------------------------------------ 矢状面

/**
 * 前弯を変える。deg > 0 で前弯が増え (伸展)、deg < 0 で減る (後弯化)。
 * 既定では L1–S1、尾側 (L4–S1) に多く配分する (前弯の 2/3 は L4–S1 にある)。
 */
export function changeLordosis(deg: number, from = "L1", to = "sacrum", shape: Shape = "caudal"): Pose {
  return withField(distribute(-deg, jointsBetween(from, to), shape), "flexion");
}

/**
 * 骨盤を傾け、腰椎を連動させる (度、前傾が正)。後傾すると腰椎は同じ角度だけ前弯を失い (後弯方向)、前傾すると前弯が増える。
 * L1 より上の傾きは変わらない。1:1 の配分は推定 (体幹を起こしたまま骨盤を傾けたとき)。
 */
export function tiltPelvis(deg: number): Pose {
  return mergePoses({ pelvicTilt: deg }, changeLordosis(deg));
}

/** 後弯を変える。deg > 0 で後弯が増える (屈曲)。 */
export function changeKyphosis(deg: number, from = "T4", to = "T12", shape: Shape = "sine"): Pose {
  return withField(distribute(deg, jointsBetween(from, to), shape), "flexion");
}

/** 椎間板の高さを変える (変性による狭小化など)。 */
export function discHeight(joints: string[] | string, change: number): Pose {
  const list = Array.isArray(joints) ? joints : [joints];
  return withField(Object.fromEntries(list.map((j) => [j, change])), "discHeight");
}

/** 前方すべり (Meyerding: I 度 < 25%, II 度 25–50%, III 度 50–75%, IV 度 75–100%, V 度 = 脱落)。 */
export function spondylolisthesis(joint: string, percent: number): Pose {
  return { joints: { [joint]: { slip: percent / 100 } } };
}

export type RoussoulyType = 1 | 2 | 3 | 4;
/**
 * 型ごとの、骨盤の形 (incidence)・骨盤の傾き (tilt)・椎間の屈曲 (+) 伸展 (−)、T4〜 の後弯の変化。前弯の頂点の高さと仙骨傾斜が型に合い、C7 が仙骨の上に戻るように決めた (推定)。
 * 骨盤の 2 つは、健康な若年成人 128 人の型ごとの平均 (PI 37・43・53・58°、PT 12・12・14・12°。PMC9344504) になる量 (もとのモデルは PI 41.5°、PT 6.6°)
 */
const ROUSSOULY: Record<RoussoulyType, { incidence: number; tilt: number; flex: Record<string, number>; kyphosis: number; to?: string }> = {
  1: { incidence: -4.2, tilt: -5, flex: { L5: -11.8, L4: -3, L3: 8, L2: 10, L1: 8, T12: 3, T11: 3, T10: 3 }, kyphosis: -4, to: "T10" },
  2: { incidence: 1.1, tilt: -5, flex: { L5: -8.1, L4: -8.3, L3: 11.3, L2: 11.5, L1: 4.3 }, kyphosis: -7 },
  3: { incidence: 11.9, tilt: -7.4, flex: { L5: -5.5, L4: -16.3, L3: 6.3, L2: 8.5, L1: 2.3, T12: 0.7, T11: 0.7, T10: 0.7 }, kyphosis: 1.8 },
  4: { incidence: 16.5, tilt: -5.2, flex: { L5: 1.7, L4: -16.3, L3: -3.7, L2: 2.5, L1: -1.7 }, kyphosis: 13.8 },
};
/** 立位の矢状面の形 (Roussouly 分類)。骨盤の形 (PI) と傾き (PT) も型ごとに変える */
export function roussoulyPose(type: RoussoulyType): Pose {
  const { incidence, tilt, flex, kyphosis, to } = ROUSSOULY[type];
  return mergePoses(withField(flex, "flexion"), changeKyphosis(kyphosis, "T4", to ?? "T12"), { pelvicIncidence: incidence, pelvicTilt: tilt });
}

// ------------------------------------------------------------ 冠状面 (側弯)

export interface CurveSpec {
  /** 上位終椎 */
  upper: string;
  /** 下位終椎 */
  lower: string;
  /** Cobb 角 (度) */
  cobb: number;
  /** 凸側 */
  convex: "R" | "L";
  /** 頂椎の回旋 (度)。既定は Cobb 角の 0.4 倍。 */
  apicalRotation?: number;
  /** 代償のうちカーブの下 (尾側) が受け持つ割合 0–1。既定 0.5。残りは頭側。 */
  lowerShare?: number;
}

/**
 * 側弯を作る。カーブ内の関節は凸側と逆向きに少しずつ側屈し (合計 = Cobb 角)、
 * カーブの外側は代償カーブとして反対向きに曲がって、頭部が骨盤の上に戻る。
 * 椎体はカーブの凸側へ回旋する。
 */
export function scoliosis(curves: CurveSpec[], opts: { thoracicHypokyphosis?: number } = {}): Pose {
  const all = [...JOINTS] as string[];
  const bend: Record<string, number> = Object.fromEntries(all.map((j) => [j, 0]));
  const rot: Record<string, number> = Object.fromEntries([...VERTEBRAE, "sacrum"].map((v) => [v, 0]));
  const inCurve = new Set<string>();

  for (const c of curves) {
    // 右凸 = 上へ行くほど左へ曲がる (左側屈が正)
    const sign = c.convex === "R" ? 1 : -1;
    const js = jointsBetween(c.upper, c.lower);
    for (const [j, v] of Object.entries(distribute(c.cobb * sign, js, "sine"))) bend[j] += v;
    js.forEach((j) => inCurve.add(j));
    // 凸側への回旋: 右凸なら椎体前面が右を向く (負)
    const verts = vertebraRange(c.upper, c.lower);
    const peak = c.apicalRotation ?? c.cobb * 0.4;
    verts.forEach((v, i) => {
      rot[v] += -sign * peak * Math.sin((Math.PI * (i + 0.5)) / verts.length);
    });
  }

  // 代償: カーブの上下に隣接する領域へ、半分ずつ逆向きに配分
  const regions: string[][] = [];
  let cur: string[] = [];
  for (const j of all) {
    if (inCurve.has(j)) {
      if (cur.length) regions.push(cur);
      cur = [];
    } else cur.push(j);
  }
  if (cur.length) regions.push(cur);
  const regionOf = (j: string) => regions.find((r) => r.includes(j));
  for (const c of curves) {
    const sign = c.convex === "R" ? 1 : -1;
    const js = jointsBetween(c.upper, c.lower);
    const prev = all[all.indexOf(js[0]) - 1];
    const next = all[all.indexOf(js[js.length - 1]) + 1];
    const lowerShare = c.lowerShare ?? 0.5;
    for (const nb of [prev, next]) {
      const r = nb ? regionOf(nb) : undefined;
      if (!r) continue;
      const share = nb === next ? lowerShare : 1 - lowerShare;
      // 代償カーブはカーブのすぐ隣に置く。隣の領域がカーブの 2 倍より長いときは、カーブと同じ長さに縮める
      // (腰椎カーブの代償を胸椎・頸椎全体に広げると、体幹が横へずれ続ける)
      const k = r.length > 2 * js.length ? js.length : r.length;
      const near = nb === prev ? r.slice(-k) : r.slice(0, k);
      for (const [j, v] of Object.entries(distribute(-c.cobb * sign * share, near, "sine"))) bend[j] += v;
    }
  }
  // 頭部が骨盤の上に来るよう、残りを最上位の領域で打ち消す
  const residual = all.reduce((s, j) => s + bend[j], 0);
  const top = regions[0] ?? all;
  for (const [j, v] of Object.entries(distribute(-residual, top, "uniform"))) bend[j] += v;

  const joints: Record<string, JointPose> = {};
  const order = [...VERTEBRAE, "sacrum"];
  for (const j of all) {
    const lower = order[order.indexOf(j) + 1];
    const jp: JointPose = {};
    if (Math.abs(bend[j]) > 1e-6) jp.lateralBend = bend[j];
    const dr = rot[j] - rot[lower];
    if (Math.abs(dr) > 1e-6) jp.axialRotation = dr;
    if (Object.keys(jp).length) joints[j] = jp;
  }
  let pose: Pose = { joints };
  if (opts.thoracicHypokyphosis) pose = mergePoses(pose, changeKyphosis(-opts.thoracicHypokyphosis, "T4", "T12"));
  return pose;
}

export type LenkeType = 1 | 2 | 3 | 4 | 5 | 6;
/** 型ごとの Cobb 角 [上位胸椎 (左凸), 主胸椎 (右凸), 胸腰椎・腰椎 (左凸)]。大きさは推定 */
export const LENKE_CURVES: Record<LenkeType, [number, number, number]> = { 1: [0, 50, 0], 2: [35, 55, 0], 3: [0, 57, 32], 4: [35, 60, 34], 5: [0, 0, 45], 6: [0, 42, 55] };
const LENKE_LEVELS = [["T1", "T5", "L"], ["T5", "T11", "R"], ["T11", "L4", "L"]] as const;
/** 特発性側弯症の Lenke 分類の型。構築性のカーブだけを置き、ほかは代償にまかせる */
export function lenkePose(type: LenkeType): Pose {
  const curves = LENKE_CURVES[type].flatMap((cobb, i): CurveSpec[] => (cobb ? [{ upper: LENKE_LEVELS[i][0], lower: LENKE_LEVELS[i][1], cobb, convex: LENKE_LEVELS[i][2], ...(type === 5 && { lowerShare: 0.7 }) }] : []));
  return scoliosis(curves);
}
/** 構築性のカーブの頂椎のまわり 3 椎の色 */
export const LENKE_TINTS = ["#7fb069", "#e9b949", "#5b9bd5"] as const;
const LENKE_APEX = [["T2", "T3", "T4"], ["T7", "T8", "T9"], ["L1", "L2", "L3"]];
export const lenkeTint = (type: LenkeType): Record<string, string> => Object.fromEntries(LENKE_CURVES[type].flatMap((cobb, i) => (cobb ? LENKE_APEX[i].map((v) => [v, LENKE_TINTS[i]]) : [])));
