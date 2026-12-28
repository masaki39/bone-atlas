import { catonDeschamps, insallSalvati, PATELLA_HEIGHT_REQUIRES } from "./patellaHeight";
import type { Locale } from "./i18n";
import { below, endplateKey, toLocal, VERTEBRAE, type Axes } from "./anatomy";
import type { PointLookup, Side, Vec3 } from "./types";
import { add, angleBetween, coronalAngle, cross, distance, dot, length, midpoint, normalize, RAD, sagittalAngle, scale, sub } from "./vec";

/*
 * 角度はすべて atlas 座標系 (+X 左, +Y 上, +Z 前) の矢状面 / 冠状面へ射影して求める。
 * 体幹が回旋していない (矢状面が Y-Z 平面に一致する) 前提。
 * 計測関数は PointLookup (ランドマーク ID → 現在の座標) を受け取る純関数。
 */

const sag = (v: Vec3): Vec3 => [0, v[1], v[2]];

/** 終板などの線分 (前端 → 後端) の矢状面上の傾き (度)。前端が高いほど正。 */
export function endplateAngle(get: PointLookup, ant: string, post: string): number {
  return sagittalAngle(sub(get(ant), get(post)));
}

/** 終板の冠状面上の傾き (度)。左端が高いほど正。prefix は "L1_sup" など。 */
export function endplateTilt(get: PointLookup, prefix: string): number {
  return coronalAngle(sub(get(`${prefix}_L`), get(`${prefix}_R`)));
}

// ------------------------------------------------------------ 派生点

export const derivedPoints = {
  /** 股関節軸の中心 (左右大腿骨頭中心の中点) */
  hipAxisCenter: (get: PointLookup): Vec3 => midpoint(get("femoral_head_center_R"), get("femoral_head_center_L")),
  /** S1 上終板の中点 */
  s1Mid: (get: PointLookup): Vec3 => midpoint(get("S1_sup_ant"), get("S1_sup_post")),
  /** 両 ASIS の中点 */
  asisMid: (get: PointLookup): Vec3 => midpoint(get("ASIS_R"), get("ASIS_L")),
  /** 両恥骨結節の中点 */
  pubicMid: (get: PointLookup): Vec3 => midpoint(get("pubic_tubercle_R"), get("pubic_tubercle_L")),
  /** 脊柱管の中心 */
  canalCenter: (get: PointLookup, v: string): Vec3 => midpoint(get(`${v}_canal_ant`), get(`${v}_canal_post`)),
};

// ------------------------------------------------------------ 脊柱骨盤パラメータ

/** 仙骨傾斜角 SS: S1 上終板と水平線のなす角。 */
export function sacralSlope(get: PointLookup): number {
  return -endplateAngle(get, "S1_sup_ant", "S1_sup_post");
}

/** 骨盤傾斜角 PT: 股関節軸中心と S1 終板中点を結ぶ線と鉛直線のなす角。S1 が後方にあるとき正。 */
export function pelvicTilt(get: PointLookup): number {
  const h = derivedPoints.hipAxisCenter(get);
  const s = derivedPoints.s1Mid(get);
  return Math.atan2(h[2] - s[2], s[1] - h[1]) * RAD;
}

/** 骨盤形態角 PI: S1 終板の垂線と、S1 終板中点から股関節軸中心への線のなす角。姿勢に依存しない。 */
export function pelvicIncidence(get: PointLookup): number {
  const e = sag(sub(get("S1_sup_ant"), get("S1_sup_post")));
  const toHip = sag(sub(derivedPoints.hipAxisCenter(get), derivedPoints.s1Mid(get)));
  let n: Vec3 = [0, -e[2], e[1]];
  if (n[1] * toHip[1] + n[2] * toHip[2] < 0) n = [0, e[2], -e[1]];
  return angleBetween(n, toHip);
}

/**
 * 矢状面 Cobb 角: 上位終板と下位終板のなす角。前弯 (lordosis) を正とする。
 * 例: 腰椎前弯 LL = sagittalCobb(get, "L1_sup", "S1_sup")
 */
export function sagittalCobb(get: PointLookup, upper: string, lower: string): number {
  return endplateAngle(get, `${upper}_ant`, `${upper}_post`) - endplateAngle(get, `${lower}_ant`, `${lower}_post`);
}

/** 腰椎前弯角 LL (L1 上縁 – S1 上縁)。 */
export const lumbarLordosis = (get: PointLookup) => sagittalCobb(get, "L1_sup", "S1_sup");
/** 胸椎後弯角 TK (T4 上縁 – T12 下縁)。後弯を正とする。 */
export const thoracicKyphosis = (get: PointLookup) => -sagittalCobb(get, "T4_sup", "T12_inf");
/** 頸椎前弯角 CL (C2 下縁 – C7 下縁)。 */
export const cervicalLordosis = (get: PointLookup) => sagittalCobb(get, "C2_inf", "C7_inf");
/** 胸腰椎移行部後弯 TLK (T10 上縁 – L2 下縁)。後弯を正とする。 */
export const thoracolumbarKyphosis = (get: PointLookup) => -sagittalCobb(get, "T10_sup", "L2_inf");
/** PI − LL ミスマッチ。 */
export const piMinusLl = (get: PointLookup) => pelvicIncidence(get) - lumbarLordosis(get);

/** SVA: C7 椎体中心からの垂線と S1 後上縁の水平距離 (mm)。前方が正。 */
export const sva = (get: PointLookup) => get("C7_body_center")[2] - get("S1_sup_post")[2];
/** 頸椎 SVA (C2–C7): C2 椎体中心と C7 後上縁の水平距離 (mm)。 */
export const cervicalSva = (get: PointLookup) => get("C2_body_center")[2] - get("C7_sup_post")[2];
/** T1 slope: T1 上終板と水平線のなす角 (前方が低いとき正)。 */
export const t1Slope = (get: PointLookup) => -endplateAngle(get, "T1_sup_ant", "T1_sup_post");

/** 矢状面で、a → b の線が鉛直から前方へ傾く角 (度)。b が前にあるとき正。 */
const forwardLean = (a: Vec3, b: Vec3): number => Math.atan2(b[2] - a[2], b[1] - a[1]) * RAD;

/**
 * 椎体骨盤角: 股関節軸中心から椎体中心への線と、S1 終板中点への線のなす角 (T1PA, T4PA, L1PA)。
 * 椎体が S1 への線より前にあるとき正 (後ろに反ると負になる)。= PT + 椎体の spinopelvic inclination。
 * どちらの線も骨盤と一緒に回るので、骨盤の後傾 (代償) では変わらない。
 */
export function vertebralPelvicAngle(get: PointLookup, v: string): number {
  return forwardLean(derivedPoints.hipAxisCenter(get), get(`${v}_body_center`)) + pelvicTilt(get);
}
/** T1 pelvic angle (TPA)。 */
export const t1PelvicAngle = (get: PointLookup) => vertebralPelvicAngle(get, "T1");
/** T4 pelvic angle (T4PA)。 */
export const t4PelvicAngle = (get: PointLookup) => vertebralPelvicAngle(get, "T4");
/** L1 pelvic angle (L1PA)。前弯の大きさと配分をまとめて表す。 */
export const l1PelvicAngle = (get: PointLookup) => vertebralPelvicAngle(get, "L1");

/** 下位腰椎前弯 (L4 上縁 – S1 上縁)。 */
export const lowerLumbarLordosis = (get: PointLookup) => sagittalCobb(get, "L4_sup", "S1_sup");
/** 前弯配分指数 LDI (%): L4–S1 前弯 / L1–S1 前弯。L1–S1 が前弯でない (0 以下) ときは意味を持たないので NaN。 */
export function lordosisDistributionIndex(get: PointLookup): number {
  const ll = lumbarLordosis(get);
  return ll > 0 ? (lowerLumbarLordosis(get) / ll) * 100 : Number.NaN;
}
/** T1 slope − 頸椎前弯 (T1S−CL)。 */
export const t1SlopeMinusCl = (get: PointLookup) => t1Slope(get) - cervicalLordosis(get);
/** Global tilt (GT): C7 椎体中心 – S1 終板中点の線と、S1 終板中点 – 股関節軸中心の線のなす角。= PT + C7 の前方への傾き。 */
export const globalTilt = (get: PointLookup) => pelvicTilt(get) + forwardLean(derivedPoints.s1Mid(get), get("C7_body_center"));
/** 脊椎仙骨角 SSA: C7 椎体中心 – S1 終板中点の線と、S1 終板のなす角。= 90° + SS − C7 の前方への傾き。 */
export const spinosacralAngle = (get: PointLookup) => 90 + sacralSlope(get) - forwardLean(derivedPoints.s1Mid(get), get("C7_body_center"));

// ------------------------------------------------------------ 冠状面

/** 冠状面 Cobb 角: 上位椎の上終板と下位椎の下終板の傾きの差 (度, 絶対値)。 */
export function coronalCobb(get: PointLookup, upper: string, lower: string): number {
  return Math.abs(endplateTilt(get, `${upper}_sup`) - endplateTilt(get, `${lower}_inf`));
}

export interface CobbResult {
  upper: string;
  lower: string;
  angle: number;
}

/** 範囲内で最大の冠状面 Cobb 角 (終椎を自動で選ぶ)。 */
export function maxCoronalCobb(get: PointLookup, from = "T1", to = "L5"): CobbResult {
  const ids = VERTEBRAE.slice(VERTEBRAE.indexOf(from as never), VERTEBRAE.indexOf(to as never) + 1);
  const sup = ids.map((v) => endplateTilt(get, `${v}_sup`));
  const inf = ids.map((v) => endplateTilt(get, `${v}_inf`));
  let best: CobbResult = { upper: ids[0], lower: ids[0], angle: 0 };
  for (let i = 0; i < ids.length; i++) {
    for (let j = i + 1; j < ids.length; j++) {
      const a = Math.abs(sup[i] - inf[j]);
      if (a > best.angle) best = { upper: ids[i], lower: ids[j], angle: a };
    }
  }
  return best;
}

export interface CoronalCurve extends CobbResult {
  /** 頂椎: 傾きが両端の椎骨の中間になる椎骨 */
  apex: string;
}

/** 傾きの向きが変わる点 (変曲椎) で脊柱を分けたときの各カーブ。minAngle 度未満の揺れはカーブの切れ目にしない (5° は推定)。 */
export function coronalCurves(get: PointLookup, minAngle = 5): CoronalCurve[] {
  const ids = VERTEBRAE.slice(VERTEBRAE.indexOf("T1"), VERTEBRAE.indexOf("L5") + 1) as string[];
  const tilt = ids.map((v) => (endplateTilt(get, `${v}_sup`) + endplateTilt(get, `${v}_inf`)) / 2);
  // 傾きの極大・極小を交互にたどる
  let lo = 0;
  let hi = 0;
  let dir = 0;
  const ends: number[] = [];
  for (let i = 1; i < ids.length; i++) {
    if (tilt[i] > tilt[hi]) hi = i;
    if (tilt[i] < tilt[lo]) lo = i;
    if (dir >= 0 && tilt[hi] - tilt[i] >= minAngle) {
      ends.push(hi);
      dir = -1;
      lo = i;
    } else if (dir <= 0 && tilt[i] - tilt[lo] >= minAngle) {
      ends.push(lo);
      dir = 1;
      hi = i;
    }
  }
  if (dir === 0) return [];
  ends.push(dir > 0 ? hi : lo);
  return ends.slice(1).map((b, k) => {
    const a = ends[k];
    const mid = (tilt[a] + tilt[b]) / 2;
    let apex = a;
    for (let i = a; i <= b; i++) if (Math.abs(tilt[i] - mid) < Math.abs(tilt[apex] - mid)) apex = i;
    return { upper: ids[a], lower: ids[b], apex: ids[apex], angle: coronalCobb(get, ids[a], ids[b]) };
  });
}

/** C7 椎体中心と正中仙骨線 (CSVL) の距離 (mm)。患者の左が正。 */
export const c7Csvl = (get: PointLookup) => get("C7_body_center")[0] - derivedPoints.s1Mid(get)[0];

// ------------------------------------------------------------ 骨盤

/** 前骨盤平面 (APP) の傾き: ASIS 中点が恥骨結節中点より前にあるとき正 (前傾)。 */
export function appTilt(get: PointLookup): number {
  const a = derivedPoints.asisMid(get);
  const p = derivedPoints.pubicMid(get);
  return Math.atan2(a[2] - p[2], a[1] - p[1]) * RAD;
}

/** 骨盤の側方傾斜: 左右 ASIS を結ぶ線と水平線のなす角。左 ASIS が高いとき正。 */
export function pelvicObliquity(get: PointLookup): number {
  return coronalAngle(sub(get("ASIS_L"), get("ASIS_R")));
}

// ------------------------------------------------------------ 椎間・椎体 (高位ごと)

/** 椎間板角 (上位椎下終板と下位椎上終板のなす角)。前弯を正。joint は上位椎 ("L4" = L4/5)。 */
export function segmentalLordosis(get: PointLookup, joint: string): number {
  return sagittalCobb(get, `${joint}_inf`, `${endplateKey(below(joint)!)}_sup`);
}

/** 局所後弯角: above の上終板と belowV の下終板のなす角。後弯を正 (骨折の評価など)。 */
export function localKyphosis(get: PointLookup, aboveV: string, belowV: string): number {
  return -sagittalCobb(get, `${aboveV}_sup`, `${endplateKey(belowV)}_inf`);
}

/** すべり率 (%): 上位椎の後下縁が、下位椎上終板の後縁から前方へずれた距離 / 下位終板の前後径。 */
export function slipPercent(get: PointLookup, joint: string): number {
  const lk = endplateKey(below(joint)!);
  const lp = get(`${lk}_sup_post`);
  const la = get(`${lk}_sup_ant`);
  const dir = normalize(sag(sub(la, lp)));
  const shift = dot(sag(sub(get(`${joint}_inf_post`), lp)), dir);
  return (shift / distance(sag(la), sag(lp))) * 100;
}

/** これ未満のずれはすべりとみなさない (%)。推定: Meyerding 分類の I 度は 0% からで、下限の定めはない。 */
export const SLIP_NOISE = 5;

/** Meyerding 分類 (すべり率から)。I: 0–25%, II: 25–50%, III: 50–75%, IV: 75–100%, V: 100% 超 (脱落)。 */
export function meyerdingGrade(percent: number, locale: Locale = "ja"): string {
  const ja = locale === "ja";
  if (Math.abs(percent) < SLIP_NOISE) return ja ? "なし" : "None";
  if (percent < 0) return ja ? "後方すべり" : "Retrolisthesis";
  if (percent > 100) return ja ? "V 度 (脱落)" : "Grade V (spondyloptosis)";
  const g = percent < 25 ? "I" : percent < 50 ? "II" : percent < 75 ? "III" : "IV";
  return ja ? `${g} 度` : `Grade ${g}`;
}

/** 椎体前壁高 / 後壁高 (%)。圧迫骨折の楔状化の指標。 */
export function anteriorHeightRatio(get: PointLookup, v: string): number {
  return (distance(get(`${v}_sup_ant`), get(`${v}_inf_ant`)) / distance(get(`${v}_sup_post`), get(`${v}_inf_post`))) * 100;
}

/** 椎体高 (mm): 前壁高と後壁高の平均。破裂骨折や扁平椎のように全体が潰れると、前壁高比は変わらずにこちらが下がる。 */
export function vertebralBodyHeight(get: PointLookup, v: string): number {
  return (distance(get(`${v}_sup_ant`), get(`${v}_inf_ant`)) + distance(get(`${v}_sup_post`), get(`${v}_inf_post`))) / 2;
}

/** 脊柱管前後径 (mm)。 */
export function canalDiameter(get: PointLookup, v: string): number {
  return distance(get(`${v}_canal_ant`), get(`${v}_canal_post`));
}

/** 椎間板高 (mm): 上位椎の下縁の前端・後端から、下位椎の上終板 (の延長線) までの垂直距離の平均。すべりの影響を受けない。 */
export function discHeightMm(get: PointLookup, joint: string): number {
  const lk = endplateKey(below(joint)!);
  const la = get(`${lk}_sup_ant`);
  const lp = get(`${lk}_sup_post`);
  const e = normalize(sub(la, lp));
  const perp = (q: Vec3) => {
    const d = sub(q, lp);
    return length(sub(d, scale(e, dot(d, e))));
  };
  return (perp(get(`${joint}_inf_ant`)) + perp(get(`${joint}_inf_post`))) / 2;
}

// ------------------------------------------------------------ 分類

export type SchwabModifier = "0" | "+" | "++";

/** SRS-Schwab 成人脊柱変形分類の矢状面モディファイア。 */
export function schwabModifiers(get: PointLookup): { piLl: SchwabModifier; sva: SchwabModifier; pt: SchwabModifier } {
  const m = piMinusLl(get);
  const s = sva(get);
  const p = pelvicTilt(get);
  return {
    piLl: m < 10 ? "0" : m <= 20 ? "+" : "++",
    sva: s < 40 ? "0" : s <= 95 ? "+" : "++",
    pt: p < 20 ? "0" : p <= 30 ? "+" : "++",
  };
}

/**
 * SRS-Schwab のカーブタイプ。30° を超えるカーブを頂椎の高さで分ける: 頂椎が T9 以上なら胸椎 (T)、T10 以下なら胸腰椎・腰椎 (L)、
 * 両方あれば D、どちらもなければ N。
 */
export function schwabCurveType(get: PointLookup): "T" | "L" | "D" | "N" {
  const major = coronalCurves(get).filter((c) => c.angle > 30);
  const high = (c: CoronalCurve) => VERTEBRAE.indexOf(c.apex as never) <= VERTEBRAE.indexOf("T9");
  const t = major.some(high);
  const l = major.some((c) => !high(c));
  return t && l ? "D" : t ? "T" : l ? "L" : "N";
}

/** Roussouly 分類 (SS による簡易判定。Type 1 と 2 は前弯の頂点で分けるため、ここでは区別しない)。 */
export function roussoulyType(get: PointLookup): string {
  const ss = sacralSlope(get);
  return ss < 35 ? "Type 1/2" : ss <= 45 ? "Type 3" : "Type 4";
}

// ------------------------------------------------------------ 一覧

/** ratio: 単位のない比 (小数 2 桁で出す) */
export type MeasureUnit = "°" | "mm" | "%" | "ratio";

// ------------------------------------------------------------ 上位頸椎 (upperCervical.ts の派生ランドマーク)

/** 歯突起の前後方向 (後面 → 前面、単位ベクトル) */
const densAxis = (get: PointLookup): Vec3 => normalize(sub(get("C2_dens_ant"), get("C1_canal_ant")));

/** 環椎歯突起間距離 ADI (mm): 正中での C1 前弓後面と歯突起前面の間隔。歯突起の前後方向に測る。 */
export const atlantodentalInterval = (get: PointLookup): number => dot(sub(get("C1_arch_post"), get("C2_dens_ant")), densAxis(get));

/** 後方の環椎歯突起間距離 PADI (mm): 歯突起後面と C1 後弓前面の間隔 (脊髄の入る余地)。 */
export const posteriorAtlantodentalInterval = (get: PointLookup): number => dot(sub(get("C1_canal_ant"), get("C1_canal_post")), densAxis(get));

/** 歯突起の先端と McRae 線 (大後頭孔の前縁と後縁を結ぶ線) の距離 (mm)。先端が線より上 (頭蓋の中) のとき正。 */
export const densAboveMcRae = (get: PointLookup): number => {
  const [a, b, tip] = [get("basion"), get("opisthion"), get("C2_dens_tip")];
  const line = normalize(sub(a, b));
  const up = sub([0, 1, 0], scale(line, line[1]));
  return dot(sub(tip, b), normalize(up));
};

/** 歯突起骨折の転位 (mm): 骨折線の上と下の後面のずれ。C2 椎体の前後方向に測り、前方が正。 */
export const densDisplacement = (get: PointLookup): number =>
  dot(sub(get("C2_dens_base_post"), get("C2_neck_post")), normalize(sub(get("C2_body_center"), get("C2_canal_ant"))));

/** C1 外側塊が C2 上関節面の外へはみ出す量の左右の合計 (mm)。開口位正面像の計測にあたる。 */
export function lateralMassOverhang(get: PointLookup): number {
  const c2 = sub(get("C2_facet_lat_L"), get("C2_facet_lat_R"));
  return dot(sub(get("C1_facet_lat_L"), get("C1_facet_lat_R")), normalize(c2)) - length(c2);
}

export interface MeasureDef {
  id: string;
  abbr: string;
  /** Japanese abbreviation when it differs from `abbr` */
  abbr_ja?: string;
  name_ja: string;
  name_en: string;
  unit: MeasureUnit;
  requires: string[];
  compute: (get: PointLookup) => number;
  /** 正常値の目安 (表示用) */
  normal?: string;
  /** 定義・目安の出典 */
  source?: string;
}

/** 大腿骨の頸体角 (度)。頸部の軸と骨幹の軸のなす角。 */
export function neckShaftAngle(get: PointLookup, side: Side): number {
  const p = (x: string) => get(`femoral_${x}_${side}`);
  return angleBetween(sub(p("head_center"), p("neck_center")), sub(p("shaft_dist"), p("shaft_prox")));
}

/** 正面から見た (x: 外側, y: 上) 座標 */
const frontal = (p: Vec3, side: Side): [number, number] => [side === "L" ? p[0] : -p[0], p[1]];

/** 股・膝・足関節の中心のなす角 (正面、度)。180° がまっすぐで、小さいと内反、大きいと外反。 */
export function hipKneeAnkle(get: PointLookup, side: Side): number {
  const [h, n, a] = ["femoral_head_center", "knee_center", "ankle_center"].map((x) => frontal(get(`${x}_${side}`), side));
  const thigh = Math.atan2(n[0] - h[0], h[1] - n[1]);
  const shank = Math.atan2(a[0] - n[0], n[1] - a[1]);
  return 180 + ((shank - thigh) * 180) / Math.PI;
}

/** 荷重線 (骨頭の中心と足関節の中心を結ぶ線) が脛骨の関節面を通る点 (正面)。 */
export function weightBearingPoint(get: PointLookup, side: Side): Vec3 {
  const [h, a, m, l] = ["femoral_head_center", "ankle_center", "tibial_plateau_medial", "tibial_plateau_lateral"].map((x) => get(`${x}_${side}`));
  const [dx, dy, ex, ey] = [a[0] - h[0], a[1] - h[1], l[0] - m[0], l[1] - m[1]];
  const s = ((m[0] - h[0]) * dy - (m[1] - h[1]) * dx) / (ey * dx - ex * dy);
  return [m[0] + ex * s, m[1] + ey * s, m[2] + (l[2] - m[2]) * s];
}

/** その点の位置 (内側縁 0%、外側縁 100%)。 */
export function weightBearingRatio(get: PointLookup, side: Side): number {
  const [m, l] = [get(`tibial_plateau_medial_${side}`), get(`tibial_plateau_lateral_${side}`)];
  return (100 * (weightBearingPoint(get, side)[0] - m[0])) / (l[0] - m[0]);
}

/** 上腕骨の頸体角 (度): 骨幹の軸と、骨頭の中心から頂点へ向かう向きのなす角。 */
export function humeralNeckShaftAngle(get: PointLookup, side: Side): number {
  const [head, apex, prox, dist] = ["head_center", "head_apex", "shaft_prox", "shaft_dist"].map((x) => get(`humeral_${x}_${side}`));
  return angleBetween(sub(apex, head), sub(dist, prox));
}

/** 肘の外反角 (度。負なら内反): 肘を伸ばしたとき、上腕と前腕の軸を前額面で比べる。前額面は上腕の軸と内外の上顆を結ぶ線で決める。 */
export function carryingAngle(get: PointLookup, side: Side): number {
  const mid = (a: string, b: string) => scale(add(get(`${a}_${side}`), get(`${b}_${side}`)), 0.5);
  const elbow = mid("humeral_epicondyle_medial", "humeral_epicondyle_lateral");
  const arm = normalize(sub(get(`humeral_shaft_dist_${side}`), get(`humeral_shaft_prox_${side}`)));
  const w = sub(get(`humeral_epicondyle_lateral_${side}`), get(`humeral_epicondyle_medial_${side}`));
  const out = normalize(sub(w, scale(arm, dot(w, arm))));
  const forearm = sub(mid("radial_styloid", "ulnar_styloid"), elbow);
  return (Math.atan2(dot(forearm, out), dot(forearm, arm)) * 180) / Math.PI;
}

/** Böhler 角: 側面で、前方突起と後距踵関節面の最高点を結ぶ線と、関節面と踵骨隆起の最高点を結ぶ線の角度 (度。関節面が沈むと小さくなり、負にもなる)。 */
export function boehlerAngle(get: PointLookup, side: Side): number {
  const [ant, facet, tub, knee, ankle] = ["calcaneal_ant_process", "calcaneal_facet", "calcaneal_tuberosity", "knee_center", "ankle_center"].map((x) => get(`${x}_${side}`));
  const up = normalize(sub(knee, ankle));
  const w = sub(ant, tub);
  const fwd = normalize(sub(w, scale(up, dot(w, up))));
  const fall = (a: Vec3, b: Vec3) => Math.atan2(dot(sub(a, b), up), Math.abs(dot(sub(a, b), fwd)));
  return (fall(facet, ant) + fall(facet, tub)) * (180 / Math.PI);
}

/** 肩峰と上腕骨頭の間の距離: 肩峰の下面から骨頭の面まで (mm)。 */
export function acromiohumeralDistance(get: PointLookup, side: Side): number {
  const c = get(`humeral_head_center_${side}`);
  return distance(get(`acromion_inferior_${side}`), c) - distance(get(`humeral_head_apex_${side}`), c);
}

/** 烏口鎖骨間距離: 烏口突起の付け根の上面から、鎖骨の下面まで (mm)。 */
export const coracoclavicularDistance = (get: PointLookup, side: Side): number => distance(get(`cc_coracoid_top_${side}`), get(`cc_clavicle_under_${side}`));

/** 足を上から見た (足底に平行な面での) 角度。hva: 第 1 中足骨と母趾の基節骨、ima: 第 1・第 2 中足骨の軸 (度)。 */
export function halluxAngles(get: PointLookup, side: Side): { hva: number; ima: number } {
  const p = (id: string) => get(`${id}_${side}`);
  const up = normalize(sub(p("knee_center"), p("ankle_center")));
  const flat = (a: string, b: string) => {
    const w = sub(p(b), p(a));
    return sub(w, scale(up, dot(w, up)));
  };
  const first = flat("metatarsal1_base", "metatarsal1_head");
  return { hva: angleBetween(first, flat("hallux_base", "hallux_neck")), ima: angleBetween(first, flat("metatarsal2_base", "metatarsal2_head")) };
}

/** 前腕の局所座標系 (l: 外側, u: 近位, a: 掌側)。橈骨の骨幹で決めるので、遠位端の骨折では動かない。 */
export function forearmAxes(get: PointLookup, side: Side): Axes {
  const [prox, origin, lateral] = ["prox", "dist", "lateral"].map((x) => get(`radial_shaft_${x}_${side}`));
  const up = normalize(sub(prox, origin));
  const w = sub(lateral, origin);
  const left = normalize(sub(w, scale(up, dot(w, up))));
  return { origin, left, up, ant: scale(cross(left, up), side === "R" ? -1 : 1) };
}

/** 橈骨遠位の関節面の向きと、尺骨との長さの差。inclination: 尺側への傾き、tilt: 掌側への傾き (度。背側に傾くと負)、variance: 尺骨が長いと正 (mm)。 */
export function distalRadius(get: PointLookup, side: Side): { inclination: number; tilt: number; variance: number } {
  const f = forearmAxes(get, side);
  const p = (id: string) => toLocal(f, get(`${id}_${side}`));
  const [styloid, corner, volar, dorsal, ulna] = ["radial_styloid", "radial_ulnar_corner", "radial_volar_rim", "radial_dorsal_rim", "ulnar_head"].map(p);
  return {
    inclination: Math.atan2(corner[1] - styloid[1], styloid[0] - corner[0]) * RAD,
    tilt: Math.atan2(volar[1] - dorsal[1], volar[2] - dorsal[2]) * RAD,
    variance: corner[1] - ulna[1],
  };
}

/** 舟状月状骨角: 横から見た (橈尺の向きをつぶした) 舟状骨の長軸と月状骨の軸の角度 (度)。舟状骨が掌側へ倒れるほど大きい。gap: 2 つの骨のすき間 (mm)。 */
export function scapholunate(get: PointLookup, side: Side): { angle: number; gap: number } {
  const f = forearmAxes(get, side);
  const p = (id: string) => toLocal(f, get(`${id}_${side}`));
  const volar = (bone: string) => {
    const w = sub(p(`${bone}_axis_dist`), p(`${bone}_axis_prox`));
    return Math.atan2(w[2], -w[1]) * RAD;
  };
  return { angle: volar("scaphoid") - volar("lunate"), gap: distance(p("sl_gap_scaphoid"), p("sl_gap_lunate")) };
}

/** LCE 角: 骨頭の中心から、左右の骨頭を結ぶ線に垂直に上げた線と、寛骨臼の外側縁へ引いた線の角度 (度。前額面)。 */
export function lateralCenterEdge(get: PointLookup, side: Side): number {
  const [c, e, r, l] = [get(`femoral_head_center_${side}`), get(`acetabular_edge_${side}`), get("femoral_head_center_R"), get("femoral_head_center_L")];
  const tilt = Math.atan2(l[1] - r[1], l[0] - r[0]);
  const s = side === "R" ? -1 : 1;
  return (Math.atan2(s * (e[0] - c[0]), e[1] - c[1]) + s * tilt) * (180 / Math.PI);
}

/** 骨頭と頸部の上の輪郭の点の数と、頸部の軸からの角度 (pipeline/fai.py の CONTOUR) */
const CONTOUR = Array.from({ length: 27 }, (_, i) => 40 + 3 * i);
/** 輪郭が骨頭の円から外れたとみなす距離 (mm) */
const OFF_ROUND = 0.6;

/** α 角: 頸部の軸と、骨頭の輪郭が円から外れはじめる点へ引いた線の角度 (度。正面から見た面で測る)。 */
export function alphaAngle(get: PointLookup, side: Side): number {
  const c = get(`femoral_head_center_${side}`);
  const r = CONTOUR.map((_, i) => distance(get(`femoral_contour${i + 1}_${side}`), c));
  const round = r.slice(-8).sort((a, b) => a - b)[4] + OFF_ROUND;
  let i = r.length - 1;
  while (i > 0 && r[i] <= round) i--;
  const next = Math.min(i + 1, r.length - 1);
  const k = r[i] > r[next] ? Math.max(0, Math.min(1, (r[i] - round) / (r[i] - r[next]))) : 0;
  return CONTOUR[i] + 3 * k;
}

const S1 = ["S1_sup_ant", "S1_sup_post"];
const HIPS = ["femoral_head_center_R", "femoral_head_center_L"];
const ep = (p: string) => [`${p}_ant`, `${p}_post`];
/** T1–L5 の終板の左右端 (冠状面の Cobb 角に使う) */
const CORONAL = VERTEBRAE.slice(VERTEBRAE.indexOf("T1"), VERTEBRAE.indexOf("L5") + 1).flatMap((v) => [`${v}_sup_L`, `${v}_sup_R`, `${v}_inf_L`, `${v}_inf_R`]);
/*
 * 出典。検索で著者・誌名・年を確かめたものだけを書く。目安の多くは立位 X 線のもので、
 * このモデル (臥位の 1 体) の値とそのまま比べることはできない。
 */
const SRC = {
  schwab: "Schwab F, et al. Spine 2012 (SRS-Schwab classification)",
  tpa: "Protopsaltis T, et al. J Bone Joint Surg Am 2014",
  gap: "Yilgor C, et al. J Bone Joint Surg Am 2017 (GAP score)",
  hills: "Hills J, et al. Spine 2022 (T4-L1-Hip axis)",
  gt: "Obeid I, et al. Eur Spine J 2016;25:3644-3649",
  ames: "Ames CP, et al. J Neurosurg Spine 2015",
};

const neckShaft = (side: Side): MeasureDef => ({
  id: `NSA-${side}`, abbr: "Neck–shaft angle", abbr_ja: "頸体角", name_ja: `大腿骨頸体角 (${side === "L" ? "左" : "右"})`, name_en: `Femoral neck–shaft angle (${side === "L" ? "left" : "right"})`, unit: "°",
  requires: ["head_center", "neck_center", "shaft_prox", "shaft_dist"].map((x) => `femoral_${x}_${side}`),
  compute: (g) => neckShaftAngle(g, side), normal: "≈ 127°", source: "Suzuki M, et al. J Orthop Surg Res 2022 (127.3 ± 5.4°, CT)",
});

const legSide = (side: Side) => ({ ja: side === "L" ? "左" : "右", en: side === "L" ? "left" : "right" });
/** 大腿骨の前捻角 (度)。骨幹の軸に沿って見た、頸部の軸と、内外の上顆を結ぶ線のなす角。頸部が前を向くと正 */
export function femoralAnteversion(get: PointLookup, side: Side): number {
  const [head, neck, prox, dist, lat, med] = ["femoral_head_center", "femoral_neck_center", "femoral_shaft_prox", "femoral_shaft_dist", "lateral_epicondyle", "medial_epicondyle"].map((x) => get(`${x}_${side}`));
  const up = normalize(sub(prox, dist));
  const flat = (v: Vec3) => normalize(sub(v, scale(up, dot(v, up))));
  const [n, c] = [flat(sub(neck, head)), flat(sub(lat, med))];
  return (Math.atan2(dot(cross(n, up), c) * (side === "R" ? -1 : 1), dot(n, c)) * 180) / Math.PI;
}

const femurTorsion = (side: Side): MeasureDef => ({
  id: `FAV-${side}`, abbr: "Femoral anteversion", abbr_ja: "大腿骨の前捻角", name_ja: `大腿骨の前捻角 (${legSide(side).ja}。頸部の軸と、内外の上顆を結ぶ線のなす角)`, name_en: `Femoral anteversion (${legSide(side).en}; femoral neck axis against the epicondylar line)`, unit: "°",
  requires: ["femoral_head_center", "femoral_neck_center", "femoral_shaft_prox", "femoral_shaft_dist", "lateral_epicondyle", "medial_epicondyle"].map((x) => `${x}_${side}`),
  compute: (g) => femoralAnteversion(g, side), normal: "5–20°", source: "PMC13186616 (measured on CT against the posterior condyles)",
});

const legAxis = (side: Side): MeasureDef[] => [
  {
    id: `HKA-${side}`, abbr: "HKA", name_ja: `股関節・膝・足関節のなす角 (${legSide(side).ja}。180° 未満が内反)`, name_en: `Hip–knee–ankle angle (${legSide(side).en}; below 180° is varus)`, unit: "°",
    requires: ["femoral_head_center", "knee_center", "ankle_center"].map((x) => `${x}_${side}`),
    compute: (g) => hipKneeAnkle(g, side), normal: "≈ 179°", source: "Nam D, et al. J Arthroplasty 2014 (men 178.5 ± 2.9°, women 180.1 ± 2.3°, standing)",
  },
  {
    id: `WBL-${side}`, abbr: "Weight-bearing line", abbr_ja: "荷重線の位置", name_ja: `荷重線が脛骨の関節面を通る位置 (${legSide(side).ja}。内側縁 0%、外側縁 100%)`, name_en: `Where the weight-bearing line crosses the tibial plateau (${legSide(side).en}; medial edge 0%, lateral edge 100%)`, unit: "%",
    requires: ["femoral_head_center", "ankle_center", "tibial_plateau_medial", "tibial_plateau_lateral"].map((x) => `${x}_${side}`),
    compute: (g) => weightBearingRatio(g, side),
  },
];

const WRIST = ["radial_shaft_prox", "radial_shaft_dist", "radial_shaft_lateral", "radial_styloid", "radial_ulnar_corner", "radial_volar_rim", "radial_dorsal_rim", "ulnar_head"];
const wrist = (side: Side): MeasureDef[] => {
  const base = { requires: WRIST.map((x) => `${x}_${side}`), source: "Ghafoor H, et al. J Wrist Surg 2022" };
  return [
    { ...base, id: `RI-${side}`, abbr: "Radial inclination", abbr_ja: "橈骨の尺側傾斜", name_ja: `橈骨遠位関節面の尺側への傾き (${legSide(side).ja})`, name_en: `Radial inclination of the distal radius (${legSide(side).en})`, unit: "°", compute: (g) => distalRadius(g, side).inclination, normal: "22 ± 3°" },
    { ...base, id: `VT-${side}`, abbr: "Volar tilt", abbr_ja: "掌側傾斜", name_ja: `橈骨遠位関節面の掌側への傾き (${legSide(side).ja}。背側に傾くと負)`, name_en: `Volar tilt of the distal radius (${legSide(side).en}; negative: dorsal)`, unit: "°", compute: (g) => distalRadius(g, side).tilt, normal: "11 ± 5°" },
    { ...base, id: `UV-${side}`, abbr: "Ulnar variance", abbr_ja: "尺骨の長さの差", name_ja: `尺骨頭と橈骨の長さの差 (${legSide(side).ja}。尺骨が長いと正)`, name_en: `Ulnar variance (${legSide(side).en}; positive: ulna longer)`, unit: "mm", compute: (g) => distalRadius(g, side).variance, normal: "0.7 ± 1.5 mm" },
  ];
};

const SCAPHOLUNATE = ["radial_shaft_prox", "radial_shaft_dist", "radial_shaft_lateral", "scaphoid_axis_prox", "scaphoid_axis_dist", "lunate_axis_prox", "lunate_axis_dist", "sl_gap_scaphoid", "sl_gap_lunate"];
const carpal = (side: Side): MeasureDef[] => {
  const base = { requires: SCAPHOLUNATE.map((x) => `${x}_${side}`) };
  return [
    { ...base, id: `SLA-${side}`, abbr: "SL angle", abbr_ja: "舟状月状骨角", name_ja: `舟状骨と月状骨の軸の角度 (${legSide(side).ja}、横から見て)`, name_en: `Scapholunate angle (${legSide(side).en}, seen from the side)`, unit: "°", compute: (g) => scapholunate(g, side).angle, normal: "30–60°", source: "Andersson JK. EFORT Open Rev 2017 (> 60°: abnormal)" },
    { ...base, id: `SLG-${side}`, abbr: "SL gap", abbr_ja: "舟状月状骨のすき間", name_ja: `舟状骨と月状骨のすき間 (${legSide(side).ja})`, name_en: `Scapholunate gap (${legSide(side).en})`, unit: "mm", compute: (g) => scapholunate(g, side).gap, normal: "≤ 3 mm", source: "Andersson JK. EFORT Open Rev 2017" },
  ];
};

export const MEASURES: MeasureDef[] = [
  { id: "PSD", abbr: "Symphysis gap", abbr_ja: "恥骨結合の幅", name_ja: "恥骨結合の幅 (左右の上縁の距離)", name_en: "Width of the pubic symphysis (between the superior margins)", unit: "mm", requires: ["symphysis_sup_L", "symphysis_sup_R"], compute: (g) => distance(g("symphysis_sup_L"), g("symphysis_sup_R")) },
  { id: "LLD", abbr: "Leg shortening (left)", abbr_ja: "左の短縮", name_ja: "大腿骨の高さの左右差 (外側上顆。左が短いと正)", name_en: "Side difference in the height of the lateral epicondyles (positive: left shorter)", unit: "mm", requires: ["lateral_epicondyle_L", "lateral_epicondyle_R"], compute: (g) => g("lateral_epicondyle_L")[1] - g("lateral_epicondyle_R")[1] },
  neckShaft("L"),
  neckShaft("R"),
  ...carpal("L"),
  ...carpal("R"),
  ...(["L", "R"] as const).map((side): MeasureDef => ({
    id: `LCE-${side}`, abbr: "LCE angle", abbr_ja: "LCE 角", name_ja: `寛骨臼の外側の被覆 (${legSide(side).ja}、LCE 角)`, name_en: `Lateral center–edge angle (${legSide(side).en}): lateral coverage of the femoral head`, unit: "°",
    requires: [...HIPS, `acetabular_edge_${side}`],
    compute: (g) => lateralCenterEdge(g, side), normal: "25–40°", source: "Zhang D, et al. BMC Musculoskelet Disord 2020",
  })),
  ...(["L", "R"] as const).map((side): MeasureDef => ({
    id: `ALPHA-${side}`, abbr: "α angle", abbr_ja: "α 角", name_ja: `大腿骨頭と頸部の境の丸み (${legSide(side).ja}、α 角)`, name_en: `Alpha angle (${legSide(side).en}): roundness of the femoral head–neck junction`, unit: "°",
    requires: [`femoral_head_center_${side}`, ...CONTOUR.map((_, i) => `femoral_contour${i + 1}_${side}`)],
    compute: (g) => alphaAngle(g, side), normal: "< 55°", source: "Welton KL, et al. Arthrosc Tech 2017",
  })),
  ...(["L", "R"] as const).map((side): MeasureDef => ({
    id: `AHD-${side}`, abbr: "AHD", name_ja: `肩峰骨頭間距離 (${legSide(side).ja})`, name_en: `Acromiohumeral distance (${legSide(side).en})`, unit: "mm",
    requires: [`humeral_head_center_${side}`, `humeral_head_apex_${side}`, `acromion_inferior_${side}`],
    compute: (g) => acromiohumeralDistance(g, side), normal: "≥ 6 mm", source: "Brolin TJ et al. Clin Orthop Relat Res 2017",
  })),
  ...(["L", "R"] as const).map((side): MeasureDef => ({
    id: `CCD-${side}`, abbr: "CC distance", abbr_ja: "烏口鎖骨間距離", name_ja: `烏口鎖骨間距離 (${legSide(side).ja})`, name_en: `Coracoclavicular distance (${legSide(side).en})`, unit: "mm",
    requires: [`cc_coracoid_top_${side}`, `cc_clavicle_under_${side}`],
    compute: (g) => coracoclavicularDistance(g, side),
  })),
  ...(["L", "R"] as const).map((side): MeasureDef => ({
    id: `HNSA-${side}`, abbr: "Neck–shaft angle (humerus)", abbr_ja: "上腕骨の頸体角", name_ja: `上腕骨頸体角 (${legSide(side).ja})`, name_en: `Humeral neck–shaft angle (${legSide(side).en})`, unit: "°",
    requires: ["head_center", "head_apex", "shaft_prox", "shaft_dist"].map((x) => `humeral_${x}_${side}`),
    compute: (g) => humeralNeckShaftAngle(g, side),
  })),
  ...(["L", "R"] as const).map((side): MeasureDef => ({
    id: `CA-${side}`, abbr: "Carrying angle", abbr_ja: "肘の外反角", name_ja: `肘の外反角 (${legSide(side).ja}、負は内反)`, name_en: `Carrying angle of the elbow (${legSide(side).en}, negative = varus)`, unit: "°",
    requires: ["humeral_shaft_prox", "humeral_shaft_dist", "humeral_epicondyle_medial", "humeral_epicondyle_lateral", "radial_styloid", "ulnar_styloid"].map((x) => `${x}_${side}`),
    compute: (g) => carryingAngle(g, side),
  })),
  ...(["L", "R"] as const).map((side): MeasureDef => ({
    id: `BA-${side}`, abbr: "Böhler angle", abbr_ja: "Böhler 角", name_ja: `踵骨の Böhler 角 (${legSide(side).ja})`, name_en: `Böhler angle of the calcaneus (${legSide(side).en})`, unit: "°",
    requires: ["calcaneal_ant_process", "calcaneal_facet", "calcaneal_tuberosity", "knee_center", "ankle_center"].map((x) => `${x}_${side}`),
    compute: (g) => boehlerAngle(g, side), normal: "25–40°", source: "Intra-articular Calcaneus Fractures: Current Concepts Review. Foot Ankle Orthop 2020",
  })),
  {
    id: "ISI-L", abbr: "Insall–Salvati", abbr_ja: "Insall–Salvati 比", name_ja: "Insall–Salvati 比 (左。膝蓋腱の長さ / 膝蓋骨の長さ)", name_en: "Insall–Salvati ratio (left; patellar tendon length over patellar length)", unit: "ratio",
    requires: PATELLA_HEIGHT_REQUIRES, compute: insallSalvati, normal: "0.8–1.2", source: "Patellar height changes after treatment of tibia plateau fractures. PMC10043896",
  },
  {
    id: "CDI-L", abbr: "Caton–Deschamps", abbr_ja: "Caton–Deschamps 比", name_ja: "Caton–Deschamps 比 (左。関節面の下端から脛骨の前上縁 / 関節面の長さ)", name_en: "Caton–Deschamps index (left; lower articular edge to the tibial plateau over the length of the articular surface)", unit: "ratio",
    requires: PATELLA_HEIGHT_REQUIRES, compute: catonDeschamps, normal: "0.6–1.3", source: "Patellar height changes after treatment of tibia plateau fractures. PMC10043896",
  },
  ...(["L", "R"] as const).flatMap((side): MeasureDef[] => {
    const requires = ["knee_center", "ankle_center", "metatarsal1_base", "metatarsal1_head", "metatarsal2_base", "metatarsal2_head", "hallux_base", "hallux_neck"].map((x) => `${x}_${side}`);
    const source = "Hallux Valgus. Foot Ankle Orthop 2021";
    return [
      { id: `HVA-${side}`, abbr: "HVA", name_ja: `外反母趾角 (${legSide(side).ja})`, name_en: `Hallux valgus angle (${legSide(side).en})`, unit: "°", requires, compute: (g) => halluxAngles(g, side).hva, normal: "< 15°", source },
      { id: `IMA-${side}`, abbr: "IMA", name_ja: `第1・第2中足骨間角 (${legSide(side).ja})`, name_en: `First–second intermetatarsal angle (${legSide(side).en})`, unit: "°", requires, compute: (g) => halluxAngles(g, side).ima, normal: "< 9°", source },
    ];
  }),
  ...wrist("L"),
  ...wrist("R"),
  ...legAxis("L"), femurTorsion("L"),
  ...legAxis("R"), femurTorsion("R"),
  { id: "PI", abbr: "PI", name_ja: "骨盤形態角", name_en: "Pelvic incidence", unit: "°", requires: [...S1, ...HIPS], compute: pelvicIncidence },
  { id: "PT", abbr: "PT", name_ja: "骨盤傾斜角", name_en: "Pelvic tilt", unit: "°", requires: [...S1, ...HIPS], compute: pelvicTilt, normal: "< 20°", source: SRC.schwab },
  { id: "SS", abbr: "SS", name_ja: "仙骨傾斜角", name_en: "Sacral slope", unit: "°", requires: S1, compute: sacralSlope },
  { id: "LL", abbr: "LL", name_ja: "腰椎前弯角", name_en: "Lumbar lordosis (L1–S1)", unit: "°", requires: [...ep("L1_sup"), ...S1], compute: lumbarLordosis },
  { id: "PI-LL", abbr: "PI−LL", name_ja: "PI−LL ミスマッチ", name_en: "PI minus LL", unit: "°", requires: [...S1, ...HIPS, ...ep("L1_sup")], compute: piMinusLl, normal: "< 10°", source: SRC.schwab },
  { id: "TK", abbr: "TK", name_ja: "胸椎後弯角", name_en: "Thoracic kyphosis (T4–T12)", unit: "°", requires: [...ep("T4_sup"), ...ep("T12_inf")], compute: thoracicKyphosis },
  { id: "TLK", abbr: "TLK", name_ja: "胸腰椎移行部後弯", name_en: "Thoracolumbar kyphosis (T10–L2)", unit: "°", requires: [...ep("T10_sup"), ...ep("L2_inf")], compute: thoracolumbarKyphosis },
  { id: "CL", abbr: "CL", name_ja: "頸椎前弯角", name_en: "Cervical lordosis (C2–C7)", unit: "°", requires: [...ep("C2_inf"), ...ep("C7_inf")], compute: cervicalLordosis },
  { id: "SVA", abbr: "SVA", name_ja: "矢状面バランス", name_en: "Sagittal vertical axis (C7–S1)", unit: "mm", requires: ["C7_body_center", "S1_sup_post"], compute: sva, normal: "< 40 mm", source: SRC.schwab },
  { id: "TPA", abbr: "TPA", name_ja: "T1 骨盤角", name_en: "T1 pelvic angle", unit: "°", requires: ["T1_body_center", ...S1, ...HIPS], compute: t1PelvicAngle, normal: "< 14°", source: SRC.tpa },
  { id: "T1S", abbr: "T1S", name_ja: "T1 slope", name_en: "T1 slope", unit: "°", requires: ep("T1_sup"), compute: t1Slope },
  { id: "cSVA", abbr: "cSVA", name_ja: "頸椎 SVA (C2–C7)", name_en: "Cervical SVA", unit: "mm", requires: ["C2_body_center", "C7_sup_post"], compute: cervicalSva, normal: "< 40 mm", source: SRC.ames },
  { id: "L4-S1", abbr: "L4–S1", name_ja: "下位腰椎前弯角 (L4–S1)", name_en: "Lower lumbar lordosis (L4–S1)", unit: "°", requires: [...ep("L4_sup"), ...S1], compute: lowerLumbarLordosis },
  { id: "LDI", abbr: "LDI", name_ja: "前弯配分指数 (L4–S1 / L1–S1)", name_en: "Lordosis distribution index (L4–S1 / L1–S1)", unit: "%", requires: [...ep("L1_sup"), ...ep("L4_sup"), ...S1], compute: lordosisDistributionIndex, normal: "50–80%", source: SRC.gap },
  { id: "L1PA", abbr: "L1PA", name_ja: "L1 骨盤角", name_en: "L1 pelvic angle", unit: "°", requires: ["L1_body_center", ...S1, ...HIPS], compute: l1PelvicAngle, normal: "0.5 × PI − 21°", source: SRC.hills },
  { id: "T4PA", abbr: "T4PA", name_ja: "T4 骨盤角", name_en: "T4 pelvic angle", unit: "°", requires: ["T4_body_center", ...S1, ...HIPS], compute: t4PelvicAngle, normal: "L1PA ± 4°", source: SRC.hills },
  { id: "GT", abbr: "GT", name_ja: "グローバルティルト", name_en: "Global tilt", unit: "°", requires: ["C7_body_center", ...S1, ...HIPS], compute: globalTilt, normal: "0.48 × PI − 15°", source: `${SRC.gt}; ${SRC.gap}` },
  // 健常者の平均は 135 ± 8° とする文献と 130.4 ± 8.1° (Mac-Thiong ら 2010 を引く総説) とする文献がある
  { id: "SSA", abbr: "SSA", name_ja: "脊椎仙骨角", name_en: "Spinosacral angle", unit: "°", requires: ["C7_body_center", ...S1], compute: spinosacralAngle, normal: "≈ 130–135°", source: "Mac-Thiong JM, et al. Spine 2010 (cited in reviews)" },
  { id: "T1S-CL", abbr: "T1S−CL", name_ja: "T1 slope − 頸椎前弯", name_en: "T1 slope minus cervical lordosis", unit: "°", requires: [...ep("T1_sup"), ...ep("C2_inf"), ...ep("C7_inf")], compute: t1SlopeMinusCl, normal: "< 15°", source: SRC.ames },
  { id: "ADI", abbr: "ADI", name_ja: "環椎歯突起間距離", name_en: "Atlantodental interval", unit: "mm", requires: ["C1_arch_post", "C2_dens_ant", "C1_canal_ant"], compute: atlantodentalInterval, normal: "≤ 3 mm" },
  { id: "PADI", abbr: "PADI", name_ja: "後方環椎歯突起間距離", name_en: "Posterior atlantodental interval", unit: "mm", requires: ["C1_canal_ant", "C1_canal_post", "C2_dens_ant"], compute: posteriorAtlantodentalInterval, normal: "> 14 mm" },
  { id: "McRae", abbr: "Dens to McRae line", abbr_ja: "歯突起と McRae 線", name_ja: "歯突起の先端の、McRae 線からの高さ (上が正)", name_en: "Height of the dens tip above the McRae line (positive = inside the skull)", unit: "mm", requires: ["basion", "opisthion", "C2_dens_tip"], compute: densAboveMcRae, normal: "< 0 mm" },
  { id: "DensDisp", abbr: "Dens displacement", abbr_ja: "歯突起の転位", name_ja: "歯突起骨折の転位 (前方が正)", name_en: "Displacement of the dens (anterior positive)", unit: "mm", requires: ["C2_dens_base_post", "C2_neck_post", "C2_body_center", "C2_canal_ant"], compute: densDisplacement },
  { id: "LMO", abbr: "C1 overhang", abbr_ja: "C1 外側塊のはみ出し", name_ja: "C1 外側塊のはみ出し (左右の合計)", name_en: "C1 lateral mass overhang on C2 (sum of both sides)", unit: "mm", requires: ["C1_facet_lat_L", "C1_facet_lat_R", "C2_facet_lat_L", "C2_facet_lat_R"], compute: lateralMassOverhang },
  { id: "Cobb", abbr: "Cobb", name_ja: "最大 Cobb 角 (冠状面)", name_en: "Max coronal Cobb angle", unit: "°", requires: CORONAL, compute: (g) => maxCoronalCobb(g).angle, normal: "< 10°" },
  { id: "C7-CSVL", abbr: "C7–CSVL", name_ja: "冠状面バランス", name_en: "C7 to CSVL", unit: "mm", requires: ["C7_body_center", ...S1], compute: c7Csvl },
  { id: "APP", abbr: "APP", name_ja: "前骨盤平面傾斜", name_en: "Anterior pelvic plane tilt", unit: "°", requires: ["ASIS_R", "ASIS_L", "pubic_tubercle_R", "pubic_tubercle_L"], compute: appTilt },
  { id: "OBL", abbr: "Obliquity", name_ja: "骨盤側方傾斜", name_en: "Pelvic obliquity", unit: "°", requires: ["ASIS_R", "ASIS_L"], compute: pelvicObliquity },
];

export const MEASURE_BY_ID: Record<string, MeasureDef> = Object.fromEntries(MEASURES.map((m) => [m.id, m]));

// ------------------------------------------------------------ 高位ごとの計測を作る

const lk = (j: string) => endplateKey(below(j)!);

export const levelMeasures = {
  segmentalLordosis: (joint: string): MeasureDef => ({
    id: `SL-${joint}`, abbr: `${joint}/${lk(joint)} angle`, abbr_ja: `${joint}/${lk(joint)} 角`, name_ja: `椎間板角 ${joint}/${lk(joint)}`, name_en: `Segmental lordosis ${joint}/${lk(joint)}`,
    unit: "°", requires: [...ep(`${joint}_inf`), ...ep(`${lk(joint)}_sup`)], compute: (g) => segmentalLordosis(g, joint),
  }),
  slip: (joint: string): MeasureDef => ({
    id: `slip-${joint}`, abbr: `${joint} slip`, abbr_ja: `${joint} すべり`, name_ja: `すべり率 ${joint}/${lk(joint)}`, name_en: `Slip ${joint}/${lk(joint)}`,
    unit: "%", requires: [...ep(`${lk(joint)}_sup`), `${joint}_inf_post`], compute: (g) => slipPercent(g, joint),
  }),
  discHeight: (joint: string): MeasureDef => ({
    id: `DH-${joint}`, abbr: `${joint}/${lk(joint)} disc height`, abbr_ja: `${joint}/${lk(joint)} 椎間板高`, name_ja: `椎間板高 ${joint}/${lk(joint)}`, name_en: `Disc height ${joint}/${lk(joint)}`,
    unit: "mm", requires: [...ep(`${joint}_inf`), ...ep(`${lk(joint)}_sup`)], compute: (g) => discHeightMm(g, joint),
  }),
  localKyphosis: (aboveV: string, belowV: string): MeasureDef => ({
    id: `LK-${aboveV}-${belowV}`, abbr: `Local kyphosis ${aboveV}–${belowV}`, abbr_ja: `局所後弯 ${aboveV}–${belowV}`, name_ja: `局所後弯角 ${aboveV}–${belowV}`, name_en: `Local kyphosis ${aboveV}–${belowV}`,
    unit: "°", requires: [...ep(`${aboveV}_sup`), ...ep(`${endplateKey(belowV)}_inf`)], compute: (g) => localKyphosis(g, aboveV, belowV),
  }),
  anteriorHeight: (v: string): MeasureDef => ({
    id: `AH-${v}`, abbr: `${v} ant/post height`, abbr_ja: `${v} 前壁高比`, name_ja: `${v} 前壁高 / 後壁高`, name_en: `${v} anterior/posterior height`,
    unit: "%", requires: [...ep(`${v}_sup`), ...ep(`${v}_inf`)], compute: (g) => anteriorHeightRatio(g, v),
  }),
  bodyHeight: (v: string): MeasureDef => ({
    id: `BH-${v}`, abbr: `${v} body height`, abbr_ja: `${v} 椎体高`, name_ja: `${v} 椎体高 (前壁と後壁の平均)`, name_en: `${v} vertebral body height (mean of anterior and posterior)`,
    unit: "mm", requires: [...ep(`${v}_sup`), ...ep(`${v}_inf`)], compute: (g) => vertebralBodyHeight(g, v),
  }),
  canal: (v: string): MeasureDef => ({
    id: `canal-${v}`, abbr: `${v} canal`, abbr_ja: `${v} 脊柱管径`, name_ja: `${v} 脊柱管前後径`, name_en: `${v} canal AP diameter`,
    unit: "mm", requires: [`${v}_canal_ant`, `${v}_canal_post`], compute: (g) => canalDiameter(g, v),
  }),
  coronalCobb: (upper: string, lower: string): MeasureDef => ({
    id: `cobb-${upper}-${lower}`, abbr: `Cobb ${upper}–${lower}`, name_ja: `Cobb 角 ${upper}–${lower}`, name_en: `Cobb ${upper}–${lower}`,
    unit: "°", requires: [`${upper}_sup_L`, `${upper}_sup_R`, `${lower}_inf_L`, `${lower}_inf_R`], compute: (g) => coronalCobb(g, upper, lower),
  }),
};

/** Short label of a measurement in a language. */
export const measureLabel = (m: MeasureDef, locale: "en" | "ja" = "en"): string => (locale === "ja" ? (m.abbr_ja ?? m.abbr) : m.abbr);

/** Full name of a measurement in a language. */
export const measureName = (m: MeasureDef, locale: "en" | "ja" = "en"): string => (locale === "ja" ? m.name_ja : m.name_en);

/** 計測値を単位つきの文字列にする。 */
export function formatMeasure(m: MeasureDef, v: number): string {
  if (!Number.isFinite(v)) return "–";
  if (m.unit === "ratio") return v.toFixed(2);
  return m.unit === "°" ? `${v.toFixed(1)}°` : m.unit === "mm" ? `${v.toFixed(0)} mm` : `${v.toFixed(0)}%`;
}
