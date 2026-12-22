import { cervicalSva, globalTilt, lordosisDistributionIndex, lumbarLordosis, pelvicIncidence, pelvicTilt, sacralSlope, t1SlopeMinusCl } from "./measures";
import type { PointLookup } from "./types";
import { RAD } from "./vec";

/*
 * 矢状面アライメントの分類と目標値。
 * どれも立位 X 線から作られたもの。このライブラリの骨格 (臥位の 1 体) に当てた結果は、分類の仕組みを見るためのもので、評価ではない。
 */

/** PI から決まる理想値 (度)。 */
export interface IdealAlignment {
  /** 仙骨傾斜角 0.59 PI + 9 */
  ss: number;
  /** 腰椎前弯 0.62 PI + 29 */
  ll: number;
  /** global tilt 0.48 PI − 15 */
  gt: number;
  /** L1 骨盤角 0.5 PI − 21 */
  l1pa: number;
}

/** PI に見合う理想値。ss / ll / gt: Yilgor ら J Bone Joint Surg Am 2017、l1pa: Hills ら Spine 2022。 */
export const idealAlignment = (pi: number): IdealAlignment => ({ ss: 0.59 * pi + 9, ll: 0.62 * pi + 29, gt: 0.48 * pi - 15, l1pa: 0.5 * pi - 21 });

// ------------------------------------------------------------ GAP スコア

export type GapCategory = "proportioned" | "moderately-disproportioned" | "severely-disproportioned";

/** スコアの 1 項目。value は実測 − 理想 (度)、LDI だけは %。 */
export interface GapComponent {
  value: number;
  points: number;
  grade: string;
}

export interface GapScore {
  /** relative pelvic version: SS − 理想 SS */
  rpv: GapComponent;
  /** relative lumbar lordosis: LL − 理想 LL */
  rll: GapComponent;
  /** lordosis distribution index: L4–S1 / L1–S1 (%) */
  ldi: GapComponent;
  /** relative spinopelvic alignment: GT − 理想 GT */
  rsa: GapComponent;
  /** 60 歳以上で 1 点 */
  agePoints: number;
  /** 合計 0–13 */
  total: number;
  category: GapCategory;
}

// 文献の区切りは −7.1 / −7 のように 0.1° 刻みなので、その桁に丸めてから分ける
const tenth = (v: number) => Math.round(v * 10) / 10;

export function gapCategory(total: number): GapCategory {
  return total <= 2 ? "proportioned" : total <= 6 ? "moderately-disproportioned" : "severely-disproportioned";
}

/** LDI の区分と点。 */
export function ldiGrade(ldi: number): GapComponent {
  // 40–49% / 50–80% と 1% 刻みで書かれている
  const [points, grade] = ldi < 40 ? [2, "severe-hypolordotic"] : ldi < 50 ? [1, "moderate-hypolordotic"] : ldi <= 80 ? [0, "aligned"] : [3, "hyperlordotic"];
  return { value: ldi, points: points as number, grade: grade as string };
}

/**
 * GAP スコア (Global Alignment and Proportion)。Yilgor C, et al. J Bone Joint Surg Am 2017。
 * 本来は成人脊柱変形の手術後の立位 X 線で、機械的合併症を予測するためのもの。
 * LL が 0 以下のときは LDI が定義できないので null を返す。
 */
export function gapScore(get: PointLookup, age: number): GapScore | null {
  const ldi = lordosisDistributionIndex(get);
  if (!Number.isFinite(ldi)) return null;
  const ideal = idealAlignment(pelvicIncidence(get));
  const rel = (value: number, f: (v: number) => [number, string]): GapComponent => {
    const [points, grade] = f(tenth(value));
    return { value, points, grade };
  };
  const rpv = rel(sacralSlope(get) - ideal.ss, (v) => (v < -15 ? [3, "severe-retroversion"] : v < -7 ? [2, "moderate-retroversion"] : v <= 5 ? [0, "aligned"] : [1, "anteversion"]));
  const rll = rel(lumbarLordosis(get) - ideal.ll, (v) => (v < -25 ? [3, "severe-hypolordosis"] : v < -14 ? [2, "moderate-hypolordosis"] : v <= 11 ? [0, "aligned"] : [3, "hyperlordosis"]));
  const rsa = rel(globalTilt(get) - ideal.gt, (v) => (v > 18 ? [3, "severe-positive"] : v > 10 ? [1, "moderate-positive"] : v >= -7 ? [0, "aligned"] : [1, "negative"]));
  const l = ldiGrade(ldi);
  const agePoints = age >= 60 ? 1 : 0;
  const total = rpv.points + rll.points + l.points + rsa.points + agePoints;
  return { rpv, rll, ldi: l, rsa, agePoints, total, category: gapCategory(total) };
}

// ------------------------------------------------------------ 頸椎・年齢

/**
 * 頸椎変形の分類 (Ames CP, et al. J Neurosurg Spine 2015) のうち、X 線で決まる 2 つの修飾因子。
 * cSVA: 0 < 40 mm, 1 = 40–80 mm, 2 > 80 mm。T1S−CL: 0 < 15°, 1 = 15–20°, 2 > 20°。
 */
export function cervicalModifiers(get: PointLookup): { csva: 0 | 1 | 2; t1sCl: 0 | 1 | 2 } {
  const s = cervicalSva(get);
  const m = t1SlopeMinusCl(get);
  return { csva: s < 40 ? 0 : s <= 80 ? 1 : 2, t1sCl: m < 15 ? 0 : m <= 20 ? 1 : 2 };
}

/**
 * 年齢で調整した矢状面の目標値。考え方は Lafage R, et al. Spine 2016 (doi:10.1097/BRS.0000000000001171)、
 * 式は後続の論文・総説に載っているもの (Asian Spine J, doi:10.31616/asj.2025.0661 など)。
 * PT の式は文献によって (年齢 − 50) と (年齢 − 55) に分かれていて原著を確かめられないため、入れていない。
 */
export function ageAdjustedTargets(age: number): { piLl: number; sva: number; tpa: number } {
  return { piLl: (age - 55) / 2 + 3, sva: 2 * (age - 55) + 25, tpa: (age - 55) / 2 + 16 };
}

// ------------------------------------------------------------ 骨盤後傾による代償

/** 立位の代償で使える骨盤後傾の上限 (度)。推定: 股関節の伸展の余裕には個人差があり、決まった値はない。 */
export const MAX_RETROVERSION = 25;

/**
 * 骨盤を後傾させて SVA を target (mm) まで戻すのに要る角度 (度, 0–max)。
 * 脊柱の形は変えず、骨盤から上を股関節軸まわりに一体で回す。すでに target 以下なら 0。
 * max で頭打ちになったときは SVA が target に届かない (代償しきれない状態)。Pose には { pelvicTilt: -角度 } で渡す。
 */
export function compensatoryRetroversion(get: PointLookup, target: number, max = MAX_RETROVERSION): number {
  const c7 = get("C7_body_center");
  const s1 = get("S1_sup_post");
  const y = c7[1] - s1[1];
  const z = c7[2] - s1[2];
  if (z <= target) return 0;
  // 後傾 θ のあとの SVA = z cosθ − y sinθ = r cos(θ + φ)
  const r = Math.hypot(y, z);
  const theta = (Math.acos(Math.max(-1, Math.min(1, target / r))) - Math.atan2(y, z)) * RAD;
  // S1 終板が水平 (SS = 0, PT = PI) になるところより先へは回さない
  return Math.max(0, Math.min(theta, max, pelvicIncidence(get) - pelvicTilt(get)));
}
