import {
  changeKyphosis, changeLordosis, compensatoryRetroversion, MAX_RETROVERSION, mergePoses, sva,
  type Atlas, type CutSpec, type OverlayKind, type Pose, type SceneSpec, type Shape,
} from "bone-atlas";
import { posedLookup } from "bone-atlas/three";

/** スライダーの状態。角度はモデルの初期姿勢からの変化 (度)。 */
export interface Lab {
  /** 腰椎前弯の変化 (＋で前弯が増える) */
  ll: number;
  /** その変化を腰椎のどこに多く配るか */
  shape: Shape;
  /** 胸椎後弯の変化 (＋で後弯が増える) */
  tk: number;
  /** 頸椎前弯の変化 (＋で前弯が増える) */
  cl: number;
  /** 骨盤の後傾 (＋で PT が増える)。comp のときは使わない */
  pt: number;
  /** 骨盤の後傾で SVA を戻す */
  comp: boolean;
  /** 1 高位の矯正: なし / 椎間板 / PSO */
  kind: "none" | "disc" | "pso";
  level: string;
  /** その高位に足す前弯 (度) */
  corr: number;
  age: number;
}

/** 推定: スライダーの範囲は、骨どうしが大きく重ならず図として読める範囲で決めたもの。可動域の実測値ではない。 */
export const RANGE = {
  ll: [-35, 20],
  tk: [-20, 30],
  cl: [-25, 25],
  pt: [-15, MAX_RETROVERSION],
  disc: [-15, 20],
  pso: [0, 40],
  age: [20, 90],
} as const;

export const SHAPES: Shape[] = ["caudal", "uniform", "cranial"];
export const LEVELS = ["L1", "L2", "L3", "L4", "L5"];

export const NEUTRAL: Lab = { ll: 0, shape: "caudal", tk: 0, cl: 0, pt: 0, comp: false, kind: "none", level: "L3", corr: 0, age: 50 };

/** 推定: 典型像の角度は、分類の違いが見えるように選んだもの。患者の平均値ではない。 */
export const PRESETS: { id: string; en: string; ja: string; set: Partial<Lab> }[] = [
  { id: "neutral", en: "Neutral", ja: "初期姿勢", set: {} },
  { id: "flatback", en: "Flat back", ja: "フラットバック", set: { ll: -25, tk: -15 } },
  { id: "compensated", en: "Compensated", ja: "代償あり", set: { ll: -25, tk: -15, comp: true } },
  { id: "decompensated", en: "Decompensated", ja: "非代償", set: { ll: -35, tk: 10, comp: true } },
  { id: "pso", en: "Decompensated + PSO", ja: "非代償 + PSO", set: { ll: -35, tk: 10, comp: true, kind: "pso", level: "L3", corr: 30 } },
];

/** 年齢はプリセットで変えない */
export const presetLab = (set: Partial<Lab>, age: number): Lab => ({ ...NEUTRAL, ...set, age });
export const samePosture = (a: Lab, b: Lab): boolean => toQuery({ ...a, age: 50 }) === toQuery({ ...b, age: 50 });

// ------------------------------------------------------------ URL

const clamp = (v: number, [lo, hi]: readonly [number, number]) => Math.min(hi, Math.max(lo, v));

/** 初期値と違うものだけを並べる。 */
export function toQuery(s: Lab): string {
  const q = new URLSearchParams();
  if (s.ll) q.set("ll", String(s.ll));
  if (s.ll && s.shape !== NEUTRAL.shape) q.set("shape", s.shape);
  if (s.tk) q.set("tk", String(s.tk));
  if (s.cl) q.set("cl", String(s.cl));
  if (s.comp) q.set("comp", "1");
  else if (s.pt) q.set("pt", String(s.pt));
  if (s.kind !== "none") q.set(s.kind, `${s.level}:${s.corr}`);
  if (s.age !== NEUTRAL.age) q.set("age", String(s.age));
  return q.toString();
}

export function fromQuery(q: { get(name: string): string | null }): Lab {
  const num = (k: "ll" | "tk" | "cl" | "pt" | "age") => {
    const raw = q.get(k);
    const v = Math.round(Number(raw));
    return raw && Number.isFinite(v) ? clamp(v, RANGE[k]) : NEUTRAL[k];
  };
  const s: Lab = { ...NEUTRAL, ll: num("ll"), tk: num("tk"), cl: num("cl"), pt: num("pt"), age: num("age"), comp: q.get("comp") === "1" };
  const shape = SHAPES.find((x) => x === q.get("shape"));
  if (shape) s.shape = shape;
  for (const kind of ["disc", "pso"] as const) {
    const [level, deg] = (q.get(kind) ?? "").split(":");
    const v = Math.round(Number(deg));
    if (LEVELS.includes(level) && Number.isFinite(v)) Object.assign(s, { kind, level, corr: clamp(v, RANGE[kind]) });
  }
  return s;
}

// ------------------------------------------------------------ 姿勢

export interface Posture {
  pose: Pose;
  cuts: CutSpec[];
  /** 骨盤の後傾 (度) */
  retroversion: number;
  /** 代償が上限に当たって SVA が戻りきらない */
  exhausted: boolean;
}

export function posture(atlas: Atlas, s: Lab): Posture {
  const spine = mergePoses(
    changeLordosis(s.ll, "L1", "sacrum", s.shape),
    changeKyphosis(s.tk),
    changeLordosis(s.cl, "C2", "C7", "uniform"),
    s.kind === "disc" ? { joints: { [s.level]: { flexion: -s.corr } } } : undefined,
  );
  const cuts: CutSpec[] = s.kind === "pso" && s.corr > 0 ? [{ bone: s.level, kind: "pso", angle: s.corr }] : [];
  let retroversion = s.pt;
  let exhausted = false;
  if (s.comp) {
    // 目標は初期姿勢の SVA
    const target = sva(posedLookup(atlas, {}));
    const g = posedLookup(atlas, spine, cuts);
    retroversion = compensatoryRetroversion(g, target);
    exhausted = compensatoryRetroversion(g, target, 90) > retroversion + 0.1;
  }
  return { pose: mergePoses(spine, { pelvicTilt: -retroversion }), cuts, retroversion, exhausted };
}

export const sceneOf = (p: Posture, overlays: OverlayKind[]): SceneSpec => ({ pose: p.pose, cuts: p.cuts, overlays, ghost: ["hip_R", "hip_L"], showResected: false });
