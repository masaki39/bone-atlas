import { catonDeschamps, insallSalvati } from "../patellaHeight";
import { ddhLines, hPoint } from "../ddhGrades";
import { acromiohumeralDistance, atlantodentalInterval, densAboveMcRae, boehlerAngle, carryingAngle, cervicalLordosis, cervicalSva, coracoclavicularDistance, derivedPoints, distalRadius, endplateTilt, femoralAnteversion, forearmAxes, halluxAngles, hipKneeAnkle, humeralNeckShaftAngle, alphaAngle, lateralCenterEdge, localKyphosis, lumbarLordosis, maxCoronalCobb, neckShaftAngle, pelvicIncidence, pelvicTilt, posteriorAtlantodentalInterval, sacralSlope, sva, thoracicKyphosis, weightBearingPoint, weightBearingRatio, meyerdingGrade, slipPercent, SLIP_NOISE } from "../measures";
import { endplateKey, fromLocal } from "../anatomy";
import { ao31AFracture, FEMORAL_LEAN, LATERAL_WALL, lateralWallEnd, lateralWallThickness, limbAxes, PAUWELS_ANGLES, PAUWELS_CENTER, tipApexDistance, type PauwelsType } from "../fracture";
import type { PointLookup, Side, Vec3 } from "../types";
import { add, distance, dot, length, midpoint, normalize, scale, sub } from "../vec";
import type { AtlasViewer } from "./viewer";

export const COLORS = {
  PI: 0xffa940,
  PT: 0x73d13d,
  SS: 0x40c4ff,
  LL: 0xf759ab,
  ref: 0x8c8c8c,
};

const fmt = (v: number) => `${v.toFixed(1)}°`;

/** 線分 a→b を前後に延ばす。 */
function extend(a: Vec3, b: Vec3, before: number, after: number): Vec3[] {
  const d = normalize(sub(b, a));
  return [sub(a, scale(d, before)), add(b, scale(d, after))];
}

/**
 * 脊柱骨盤パラメータ (PI / PT / SS) の作図を追加する。戻り値で削除。
 * 矢状面 (右側面 or 左側面) から見ると分かりやすい。
 */
export function addPelvicParameterOverlays(viewer: AtlasViewer, opts: { labels?: boolean } = {}): () => void {
  const ids: string[] = [];
  const line = (id: string, pts: (g: PointLookup) => Vec3[], color: number, dashed = false) => {
    viewer.addOverlay(id, pts, { color, dashed });
    ids.push(id);
  };
  const hip = derivedPoints.hipAxisCenter;
  const s1 = derivedPoints.s1Mid;

  // 股関節軸と S1 終板
  line("hip-axis", (g) => [g("femoral_head_center_R"), g("femoral_head_center_L")], COLORS.ref, true);
  line("s1-endplate", (g) => extend(g("S1_sup_post"), g("S1_sup_ant"), 15, 25), COLORS.SS);
  // SS: S1 中点を通る水平線
  line("ss-horizontal", (g) => [add(s1(g), [0, 0, -40]), add(s1(g), [0, 0, 45])], COLORS.SS, true);
  // PI: S1 終板の垂線と、S1 中点 → 股関節軸中心
  line("pi-perpendicular", (g) => {
    const e = sub(g("S1_sup_ant"), g("S1_sup_post"));
    const toHip = sub(hip(g), s1(g));
    let n: Vec3 = normalize([0, -e[2], e[1]]);
    if (n[1] * toHip[1] + n[2] * toHip[2] < 0) n = scale(n, -1);
    return [s1(g), add(s1(g), scale(n, length(toHip)))];
  }, COLORS.PI, true);
  line("s1-to-hip", (g) => [s1(g), hip(g)], COLORS.PI);
  // PT: 股関節軸中心からの鉛直線
  line("pt-vertical", (g) => [hip(g), add(hip(g), [0, s1(g)[1] - hip(g)[1], 0])], COLORS.PT, true);

  if (opts.labels !== false) {
    const lbl = (id: string, at: (g: PointLookup) => Vec3, text: (g: PointLookup) => string) => {
      viewer.addLabel(id, at, text);
      ids.push(`label:${id}`);
    };
    lbl("PI", (g) => add(s1(g), scale(sub(hip(g), s1(g)), 0.45)), (g) => `PI ${fmt(pelvicIncidence(g))}`);
    lbl("SS", (g) => add(g("S1_sup_ant"), [0, 0, 35]), (g) => `SS ${fmt(sacralSlope(g))}`);
    lbl("PT", (g) => add(hip(g), [0, -18, 0]), (g) => `PT ${fmt(pelvicTilt(g))}`);
  }

  return () => {
    for (const id of ids) {
      if (id.startsWith("label:")) viewer.removeLabel(id.slice(6));
      else viewer.removeOverlay(id);
    }
  };
}

/** 腰椎前弯 (L1 上縁 – S1 上縁) の作図を追加する。 */
export function addLumbarLordosisOverlays(viewer: AtlasViewer): () => void {
  viewer.addOverlay("ll-l1", (g) => extend(g("L1_sup_post"), g("L1_sup_ant"), 30, 40), { color: COLORS.LL });
  viewer.addOverlay("ll-s1", (g) => extend(g("S1_sup_post"), g("S1_sup_ant"), 30, 40), { color: COLORS.LL });
  viewer.addLabel("LL", (g) => add(g("L3_sup_ant"), [0, 0, 60]), (g) => `LL ${fmt(lumbarLordosis(g))}`, undefined, (g) => g("L3_sup_ant"));
  return () => {
    viewer.removeOverlay("ll-l1");
    viewer.removeOverlay("ll-s1");
    viewer.removeLabel("LL");
  };
}

/** SVA (C7 垂線と S1 後上縁の水平距離) の作図。 */
export function addSvaOverlays(viewer: AtlasViewer): () => void {
  const c = 0xffd666;
  viewer.addOverlay("sva-plumb", (g) => [g("C7_body_center"), [g("C7_body_center")[0], g("S1_sup_post")[1] - 10, g("C7_body_center")[2]]], { color: c, dashed: true });
  viewer.addOverlay("sva-s1", (g) => [add(g("S1_sup_post"), [0, 25, 0]), add(g("S1_sup_post"), [0, -25, 0])], { color: c });
  viewer.addOverlay("sva-dist", (g) => {
    const y = g("S1_sup_post")[1] - 6;
    return [[0, y, g("S1_sup_post")[2]], [0, y, g("C7_body_center")[2]]];
  }, { color: c });
  // 垂線が腰椎に重なる (SVA が小さい) ときも、文字は椎体の前に出す
  const front = (g: PointLookup) => Math.max(g("C7_body_center")[2], ...["T12_inf_ant", "L1_sup_ant", "L2_sup_ant"].map((id) => g(id)[2]));
  const height = (g: PointLookup) => (g("S1_sup_post")[1] * 2 + g("C7_body_center")[1]) / 3;
  viewer.addLabel("SVA", (g) => [0, height(g), front(g) + 18], (g) => `SVA ${sva(g).toFixed(0)} mm`, undefined, (g) => [0, height(g), front(g) - 30]);
  return () => {
    for (const id of ["sva-plumb", "sva-s1", "sva-dist"]) viewer.removeOverlay(id);
    viewer.removeLabel("SVA");
  };
}

/** 冠状面の最大 Cobb 角の作図 (終椎を毎フレーム選び直す)。 */
export function addCoronalCobbOverlays(viewer: AtlasViewer, range: [string, string] = ["T1", "L5"], /** 角度が最大の高位を探さず、range の上端と下端で測る */ fixed = false): () => void {
  const c = 0x36cfc9;
  const cobb = (g: PointLookup) => (fixed ? { upper: range[0], lower: range[1], angle: Math.abs(endplateTilt(g, `${range[0]}_sup`) - endplateTilt(g, `${range[1]}_inf`)) } : maxCoronalCobb(g, ...range));
  const line = (g: PointLookup, prefix: string): Vec3[] => {
    const l = g(`${prefix}_L`);
    const r = g(`${prefix}_R`);
    const d = normalize(sub(l, r));
    return [sub(r, scale(d, 35)), add(l, scale(d, 35))];
  };
  viewer.addOverlay("cobb-upper", (g) => line(g, `${cobb(g).upper}_sup`), { color: c });
  viewer.addOverlay("cobb-lower", (g) => line(g, `${cobb(g).lower}_inf`), { color: c });
  viewer.addLabel("Cobb", (g) => {
    const m = cobb(g);
    const a = g(`${m.upper}_sup_L`);
    const b = g(`${m.lower}_inf_L`);
    return [Math.max(a[0], b[0]) + 45, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  }, (g) => {
    const m = cobb(g);
    return `Cobb ${m.angle.toFixed(1)}° (${m.upper}–${m.lower})`;
  }, undefined, (g) => {
    const m = cobb(g);
    return midpoint(g(`${m.upper}_sup_L`), g(`${m.lower}_inf_L`));
  });
  return () => {
    viewer.removeOverlay("cobb-upper");
    viewer.removeOverlay("cobb-lower");
    viewer.removeLabel("Cobb");
  };
}

/** 終板 2 本で矢状面 Cobb 角を作図する汎用版。 */
export function addSagittalCobbOverlays(viewer: AtlasViewer, id: string, upper: string, lower: string, label: (g: PointLookup) => string, color = 0x73d13d): () => void {
  viewer.addOverlay(`${id}-u`, (g) => extend(g(`${upper}_post`), g(`${upper}_ant`), 30, 40), { color });
  viewer.addOverlay(`${id}-l`, (g) => extend(g(`${lower}_post`), g(`${lower}_ant`), 30, 40), { color });
  const front = (g: PointLookup) => midpoint(g(`${upper}_ant`), g(`${lower}_ant`));
  viewer.addLabel(id, (g) => add(front(g), [0, 0, 70]), label, undefined, front);
  return () => {
    viewer.removeOverlay(`${id}-u`);
    viewer.removeOverlay(`${id}-l`);
    viewer.removeLabel(id);
  };
}

/** 胸椎後弯 (T4–T12)。 */
export const addKyphosisOverlays = (viewer: AtlasViewer) =>
  addSagittalCobbOverlays(viewer, "TK", "T4_sup", "T12_inf", (g) => `TK ${thoracicKyphosis(g).toFixed(1)}°`, 0x73d13d);

/** 局所後弯 (上の椎体の上面と、下の椎体の下面)。負は前弯 */
export const addLocalKyphosisOverlays = (viewer: AtlasViewer, upper: string, lower: string) =>
  addSagittalCobbOverlays(viewer, "LK", `${upper}_sup`, `${endplateKey(lower)}_inf`, (g) => {
    const v = localKyphosis(g, upper, lower);
    const ja = viewer.locale === "ja";
    return `${Math.abs(v) < 0.5 ? (ja ? "角度" : "Angle") : v < 0 ? (ja ? "前弯" : "Lordosis") : ja ? "後弯" : "Kyphosis"} ${Math.abs(v).toFixed(0)}° (${upper}–${lower})`;
  }, 0x73d13d);

/** 頸椎前弯 (C2–C7) と cSVA。 */
export function addCervicalOverlays(viewer: AtlasViewer): () => void {
  const off = addSagittalCobbOverlays(viewer, "CL", "C2_inf", "C7_inf", (g) => `CL ${cervicalLordosis(g).toFixed(1)}°`, 0x9254de);
  viewer.addOverlay("csva", (g) => [g("C2_body_center"), [g("C2_body_center")[0], g("C7_sup_post")[1], g("C2_body_center")[2]]], { color: 0xffd666, dashed: true });
  viewer.addLabel("cSVA", (g) => add(g("C7_sup_post"), [0, -12, -25]), (g) => `cSVA ${cervicalSva(g).toFixed(0)} mm`);
  return () => {
    off();
    viewer.removeOverlay("csva");
    viewer.removeLabel("cSVA");
  };
}

/** 2 点の間の幅。線の両端に短い縦の印を付ける。tick: 印の向き */
function addWidthOverlay(viewer: AtlasViewer, id: string, ends: (g: PointLookup) => [Vec3, Vec3], tick: (g: PointLookup) => Vec3, label: (g: PointLookup) => string, at: (g: PointLookup) => Vec3): () => void {
  viewer.addOverlay(`${id}-width`, (g) => ends(g), { color: 0xffa940 });
  for (const i of [0, 1] as const) viewer.addOverlay(`${id}-end${i}`, (g) => [sub(ends(g)[i], tick(g)), add(ends(g)[i], tick(g))], { color: 0xffa940 });
  viewer.addLabel(id, at, label, undefined, (g) => midpoint(...ends(g)));
  return () => {
    for (const x of ["width", "end0", "end1"]) viewer.removeOverlay(`${id}-${x}`);
    viewer.removeLabel(id);
  };
}

/** 恥骨結合の幅 (左右の上縁の間)。 */
export const addSymphysisOverlays = (viewer: AtlasViewer) =>
  addWidthOverlay(viewer, "PSD", (g) => [g("symphysis_sup_R"), g("symphysis_sup_L")], () => [0, 8, 0],
    (g) => {
      // 目印どうしの距離なので、このモデルでは正常でも広めに出る。図だけを見た人が誤解しないように、もとの値を添える
      const [now, normal] = [distance(g("symphysis_sup_L"), g("symphysis_sup_R")), distance(...(["L", "R"].map((x) => viewer.atlas!.landmark(`symphysis_sup_${x}`).position) as [Vec3, Vec3]))].map(Math.round);
      const ja = viewer.locale === "ja";
      const note = now === normal ? (ja ? "開きなし" : "no widening") : ja ? `受傷前 ${normal} mm` : `${normal} before injury`;
      return `${ja ? "恥骨結合の幅" : "Symphysis"} ${now} mm (${note})`;
    },
    (g) => add(midpoint(g("symphysis_sup_R"), g("symphysis_sup_L")), [0, -40, 20]));

/** 尺骨の長さの差: 橈骨の尺側の角の高さと尺骨頭の高さを、前腕の軸に直角の 2 本の線で比べる。 */
export function addUlnarVarianceOverlays(viewer: AtlasViewer, side: Side): () => void {
  const level = (g: PointLookup, id: string, from: number, to: number): Vec3[] => {
    const f = forearmAxes(g, side);
    const o = g(`radial_ulnar_corner_${side}`);
    const h = dot(sub(g(`${id}_${side}`), o), f.up);
    return [from, to].map((l) => add(add(o, scale(f.up, h)), scale(f.left, l)));
  };
  viewer.addOverlay("uv-radius", (g) => level(g, "radial_ulnar_corner", -32, 32), { color: 0xffa940 });
  viewer.addOverlay("uv-ulna", (g) => level(g, "ulnar_head", -32, 6), { color: 0x40c4ff });
  viewer.addLabel("UV", (g) => level(g, "radial_ulnar_corner", -48, 0)[0], (g) => {
    const v = distalRadius(g, side).variance;
    return `${viewer.locale === "ja" ? "尺骨の長さの差" : "Ulnar variance"} ${Math.abs(v) < 0.05 ? "" : v < 0 ? "−" : "+"}${Math.abs(v).toFixed(1)} mm`;
  }, undefined, (g) => g(`ulnar_head_${side}`));
  return () => {
    for (const id of ["uv-radius", "uv-ulna"]) viewer.removeOverlay(id);
    viewer.removeLabel("UV");
  };
}

/** 大腿骨の前捻角: 頸部の軸と膝の横軸。膝の横軸は、上から見て角度が読めるように、骨頭の中心にも写す (破線)。 */
export function addFemoralVersionOverlays(viewer: AtlasViewer, side: Side): () => void {
  const p = (g: PointLookup, x: string) => g(`${x}_${side}`);
  const knee = (g: PointLookup) => normalize(sub(p(g, "lateral_epicondyle"), p(g, "medial_epicondyle")));
  viewer.addOverlay("fav-neck", (g) => extend(p(g, "femoral_head_center"), p(g, "femoral_neck_center"), 25, 70), { color: 0xffa940 });
  viewer.addOverlay("fav-knee", (g) => extend(p(g, "medial_epicondyle"), p(g, "lateral_epicondyle"), 25, 25), { color: 0x40c4ff });
  viewer.addOverlay("fav-knee-at-hip", (g) => extend(p(g, "femoral_head_center"), add(p(g, "femoral_head_center"), knee(g)), 25, 115), { color: 0x40c4ff, dashed: true });
  viewer.addLabel("FAV", (g) => add(p(g, "femoral_neck_center"), scale(knee(g), 105)), (g) => `${viewer.locale === "ja" ? "前捻角" : "Anteversion"} ${femoralAnteversion(g, side).toFixed(0)}°`);
  return () => {
    for (const id of ["fav-neck", "fav-knee", "fav-knee-at-hip"]) viewer.removeOverlay(id);
    viewer.removeLabel("FAV");
  };
}

/** 大腿骨の頸体角 (頸部の軸と骨幹の軸)。 */
export function addNeckShaftOverlays(viewer: AtlasViewer, side: Side): () => void {
  const p = (g: PointLookup, x: string) => g(`femoral_${x}_${side}`);
  viewer.addOverlay("nsa-neck", (g) => extend(p(g, "head_center"), p(g, "neck_center"), 30, 30), { color: 0xffa940 });
  viewer.addOverlay("nsa-shaft", (g) => extend(p(g, "shaft_prox"), p(g, "shaft_dist"), 85, 0), { color: 0x40c4ff });
  const out = side === "L" ? 1 : -1;
  viewer.addLabel("NSA", (g) => add(p(g, "shaft_prox"), [out * 32, 50, 0]), (g) => `${viewer.locale === "ja" ? "頸体角" : "Neck–shaft"} ${neckShaftAngle(g, side).toFixed(0)}°`, undefined, (g) => p(g, "shaft_prox"));
  return () => {
    for (const id of ["nsa-neck", "nsa-shaft"]) viewer.removeOverlay(id);
    viewer.removeLabel("NSA");
  };
}

/**
 * Pauwels 分類: 水平線・骨折線とその角、真下に向かう荷重 (白) を骨折面に沿う力 (赤) と押し付ける力 (緑) に分けた線。
 * 荷重は真下に単純化した (推定)
 */
export function addPauwelsOverlays(viewer: AtlasViewer, side: Side, type: PauwelsType): () => void {
  const f = viewer.atlas && limbAxes(viewer.atlas, `femur_${side}`);
  if (!f) return () => {};
  const r = (PAUWELS_ANGLES[type] * Math.PI) / 180;
  const [cl, cu] = PAUWELS_CENTER;
  const [c, s] = [Math.cos((FEMORAL_LEAN * Math.PI) / 180), Math.sin((FEMORAL_LEAN * Math.PI) / 180)];
  /** 骨折線の中央から、水平 (外側) に l、上に u 進んだ点 */
  const at = (l: number, u: number): Vec3 => fromLocal(f, [cl + l * c - u * s, cu + l * s + u * c, 32]);
  const load = 46;
  const shear: [number, number] = [-Math.cos(r) * Math.sin(r) * load, -Math.sin(r) * Math.sin(r) * load];
  const lines: [string, Vec3[], number][] = [
    ["horizontal", [at(-34, 0), at(48, 0)], 0x40c4ff],
    ["line", [at(-34 * Math.cos(r), -34 * Math.sin(r)), at(48 * Math.cos(r), 48 * Math.sin(r))], 0xffa940],
    ["load", [at(0, 0), at(0, -load)], 0xffffff],
    ["shear", [at(0, 0), at(...shear)], 0xff4d4f],
    ["press", [at(...shear), at(0, -load)], 0x73d13d],
  ];
  for (const [id, points, color] of lines) viewer.addOverlay(`pauwels-${id}`, () => points, { color, width: id === "shear" || id === "press" ? 4 : 2.5 });
  const ja = () => viewer.locale === "ja";
  viewer.addLabel("pauwels-angle", () => at(58, 24), () => (ja() ? `骨折線の傾き ${PAUWELS_ANGLES[type]}°` : `Fracture angle ${PAUWELS_ANGLES[type]}°`), undefined, () => at(30 * Math.cos(r / 2), 30 * Math.sin(r / 2)));
  viewer.addLabel("pauwels-shear", () => at(shear[0] / 2 - 34, shear[1] / 2 - 10), () => (ja() ? "ずらす力" : "Shear"), undefined, () => at(shear[0] / 2, shear[1] / 2));
  return () => {
    for (const [id] of lines) viewer.removeOverlay(`pauwels-${id}`);
    for (const id of ["angle", "shear"]) viewer.removeLabel(`pauwels-${id}`);
  };
}

/** 転子部骨折の外側壁の厚さ: 大転子の外側の隆起の 3 cm 下から、135° の向きに骨折線まで */
export function addLateralWallOverlays(viewer: AtlasViewer, side: Side, type: "A1" | "A2"): () => void {
  const f = viewer.atlas && limbAxes(viewer.atlas, `femur_${side}`);
  if (!f) return () => {};
  const shaft = ao31AFracture(side, type).fragments.at(-1)!.shift ?? [0, 0, 0];
  const at = ([l, u]: readonly number[], dl = 0, du = 0): Vec3 => fromLocal(f, [l + shaft[0] + dl, u + shaft[1] + du, 30]);
  const [from, to] = [LATERAL_WALL, lateralWallEnd(type)];
  viewer.addOverlay("lateral-wall", () => [at(from), at(to)], { color: 0x40c4ff, width: 5 });
  viewer.addOverlay("lateral-wall-3cm", () => [at(from, 8, 30), at(from, 8, 0), at(from)], { color: 0xffffff });
  viewer.addLabel("lateral-wall", () => at(from, 50, 10), () => `${viewer.locale === "ja" ? "外側壁の厚さ" : "Lateral wall"} ${lateralWallThickness(type).toFixed(0)} mm`, undefined, () => at([(from[0] + to[0]) / 2, (from[1] + to[1]) / 2]));
  viewer.addLabel("lateral-wall-3cm", () => at(from, 50, 38), () => "3 cm", undefined, () => at(from, 8, 22));
  return () => {
    for (const id of ["lateral-wall", "lateral-wall-3cm"]) {
      viewer.removeOverlay(id);
      viewer.removeLabel(id);
    }
  };
}

/** 下肢の荷重線 (骨頭の中心から足関節の中心) と、脛骨の関節面を通る位置。 */
export function addLegAxisOverlays(viewer: AtlasViewer, side: Side): () => void {
  const p = (g: PointLookup, x: string) => g(`${x}_${side}`);
  const out = side === "L" ? 1 : -1;
  viewer.addOverlay("leg-axis", (g) => [p(g, "femoral_head_center"), p(g, "ankle_center")], { color: 0xffa940 });
  viewer.addOverlay("leg-plateau", (g) => [p(g, "tibial_plateau_medial"), p(g, "tibial_plateau_lateral")], { color: 0x40c4ff });
  viewer.addLabel("WBL", (g) => add(p(g, "tibial_plateau_lateral"), [out * 45, 25, 0]), (g) => `${viewer.locale === "ja" ? "荷重線" : "Weight-bearing line"} ${weightBearingRatio(g, side).toFixed(0)}%`, undefined, (g) => weightBearingPoint(g, side));
  viewer.addLabel("HKA", (g) => add(p(g, "tibial_plateau_lateral"), [out * 45, -45, 0]), (g) => `HKA ${hipKneeAnkle(g, side).toFixed(0)}°`, undefined, (g) => p(g, "knee_center"));
  return () => {
    for (const id of ["leg-axis", "leg-plateau"]) viewer.removeOverlay(id);
    for (const id of ["WBL", "HKA"]) viewer.removeLabel(id);
  };
}

/** 左右の脚の長さ (骨頭の中心から足関節の中心) と、その差 */
export function addLegLengthOverlays(viewer: AtlasViewer): () => void {
  const line = (g: PointLookup, s: Side) => [g(`femoral_head_center_${s}`), g(`ankle_center_${s}`)] as const;
  for (const s of ["L", "R"] as const) viewer.addOverlay(`leg-length-${s}`, (g) => [...line(g, s)], { color: 0xffa940 });
  viewer.addLabel(
    "leg-length",
    (g) => [0, (g("knee_center_L")[1] + g("knee_center_R")[1]) / 2 - 60, 60],
    (g) => {
      const [l, r] = (["L", "R"] as const).map((s) => distance(...line(g, s)));
      return `${viewer.locale === "ja" ? "脚の長さの差" : "Length difference"} ${Math.abs(l - r).toFixed(0)} mm`;
    },
  );
  return () => {
    for (const s of ["L", "R"]) viewer.removeOverlay(`leg-length-${s}`);
    viewer.removeLabel("leg-length");
  };
}

/** 肘の外反角: 上腕の軸を肘の先まで延ばした線と、前腕の軸。 */
export function addCarryingOverlays(viewer: AtlasViewer, side: Side): () => void {
  const p = (g: PointLookup, x: string) => g(`${x}_${side}`);
  const mid = (g: PointLookup, a: string, b: string) => scale(add(p(g, a), p(g, b)), 0.5);
  const elbow = (g: PointLookup) => mid(g, "humeral_epicondyle_medial", "humeral_epicondyle_lateral");
  const out = side === "L" ? 1 : -1;
  viewer.addOverlay("carrying-arm", (g) => extend(p(g, "humeral_shaft_prox"), p(g, "humeral_shaft_dist"), 0, 190), { color: 0x40c4ff });
  viewer.addOverlay("carrying-forearm", (g) => [elbow(g), mid(g, "radial_styloid", "ulnar_styloid")], { color: 0xffa940 });
  viewer.addLabel("CA", (g) => add(elbow(g), [out * 75, 10, 0]), (g) => {
    const a = carryingAngle(g, side);
    const [ja, en] = a < 0 ? ["内反", "Varus"] : ["外反", "Valgus"];
    return `${viewer.locale === "ja" ? ja : en} ${Math.abs(a).toFixed(0)}°`;
  }, undefined, elbow);
  return () => {
    for (const id of ["carrying-arm", "carrying-forearm"]) viewer.removeOverlay(id);
    viewer.removeLabel("CA");
  };
}

/** 上腕骨の頸体角: 骨幹の軸と骨頭の軸。 */
export function addHumeralNeckOverlays(viewer: AtlasViewer, side: Side): () => void {
  const p = (g: PointLookup, x: string) => g(`humeral_${x}_${side}`);
  const out = side === "L" ? 1 : -1;
  viewer.addOverlay("humeral-shaft", (g) => extend(p(g, "shaft_dist"), p(g, "shaft_prox"), 0, 75), { color: 0x40c4ff });
  viewer.addOverlay("humeral-head", (g) => extend(p(g, "head_center"), p(g, "head_apex"), 28, 12), { color: 0xffa940 });
  viewer.addLabel("HNSA", (g) => add(p(g, "head_center"), [out * 75, -25, 0]), (g) => `${viewer.locale === "ja" ? "頸体角" : "Neck–shaft angle"} ${humeralNeckShaftAngle(g, side).toFixed(0)}°`, undefined, (g) => p(g, "head_center"));
  return () => {
    for (const id of ["humeral-shaft", "humeral-head"]) viewer.removeOverlay(id);
    viewer.removeLabel("HNSA");
  };
}

/** Böhler 角の 2 本の線。 */
export function addBoehlerOverlays(viewer: AtlasViewer, side: Side): () => void {
  const p = (g: PointLookup, x: string) => g(`calcaneal_${x}_${side}`);
  viewer.addOverlay("boehler-ant", (g) => extend(p(g, "ant_process"), p(g, "facet"), 8, 38), { color: 0xffa940 });
  viewer.addOverlay("boehler-tub", (g) => extend(p(g, "tuberosity"), p(g, "facet"), 10, 8), { color: 0x40c4ff });
  viewer.addLabel("BA", (g) => add(p(g, "tuberosity"), [0, 32, -14]), (g) => `${viewer.locale === "ja" ? "Böhler 角" : "Böhler angle"} ${boehlerAngle(g, side).toFixed(0)}°`, undefined, (g) => p(g, "facet"));
  return () => {
    for (const id of ["boehler-ant", "boehler-tub"]) viewer.removeOverlay(id);
    viewer.removeLabel("BA");
  };
}

/** 膝蓋骨の高さ: Insall–Salvati 比 (膝蓋骨の長さと腱の長さ) と Caton–Deschamps 比 (関節面の長さと脛骨までの距離)。 */
export function addPatellaHeightOverlays(viewer: AtlasViewer): () => void {
  const lines: [string, string, string, number][] = [
    ["patella-length", "patella_pole_sup_L", "patella_pole_inf_L", 0x40c4ff],
    ["tendon-length", "patella_pole_inf_L", "tibial_tuberosity_L", 0xffa940],
    ["articular-length", "patella_articular_sup_L", "patella_articular_inf_L", 0x73d13d],
    ["articular-to-tibia", "patella_articular_inf_L", "tibial_plateau_front_L", 0xf759ab],
  ];
  for (const [id, a, b, color] of lines) viewer.addOverlay(id, (g) => [g(a), g(b)], { color });
  viewer.addLabel("ISI", (g) => add(midpoint(g("patella_pole_inf_L"), g("tibial_tuberosity_L")), [0, 0, 24]), (g) => `${viewer.locale === "ja" ? "Insall–Salvati 比" : "Insall–Salvati"} ${insallSalvati(g).toFixed(2)}`, undefined, (g) => midpoint(g("patella_pole_inf_L"), g("tibial_tuberosity_L")));
  viewer.addLabel("CDI", (g) => add(g("tibial_plateau_front_L"), [0, 2, -44]), (g) => `${viewer.locale === "ja" ? "Caton–Deschamps 比" : "Caton–Deschamps"} ${catonDeschamps(g).toFixed(2)}`, undefined, (g) => midpoint(g("patella_articular_inf_L"), g("tibial_plateau_front_L")));
  return () => {
    for (const [id] of lines) viewer.removeOverlay(id);
    for (const id of ["ISI", "CDI"]) viewer.removeLabel(id);
  };
}

/** 肩峰骨頭間距離: 肩峰の下面から骨頭の面までの線。 */
export function addAcromiohumeralOverlay(viewer: AtlasViewer, side: Side): () => void {
  const ends = (g: PointLookup): [Vec3, Vec3] => {
    const [a, c] = [g(`acromion_inferior_${side}`), g(`humeral_head_center_${side}`)];
    return [a, add(a, scale(normalize(sub(c, a)), acromiohumeralDistance(g, side)))];
  };
  viewer.addOverlay("ahd", ends, { color: 0xffa940 });
  viewer.addLabel("ahd", (g) => add(ends(g)[0], [side === "L" ? 34 : -34, 12, 0]), (g) => `AHD ${acromiohumeralDistance(g, side).toFixed(0)} mm`, undefined, (g) => ends(g)[0]);
  return () => {
    viewer.removeOverlay("ahd");
    viewer.removeLabel("ahd");
  };
}

/** 烏口鎖骨間距離: 烏口突起の付け根から鎖骨の下面までの線。 */
export function addCoracoclavicularOverlay(viewer: AtlasViewer, side: Side): () => void {
  const ends = (g: PointLookup): [Vec3, Vec3] => [g(`cc_coracoid_top_${side}`), g(`cc_clavicle_under_${side}`)];
  viewer.addOverlay("ccd", ends, { color: 0xffa940 });
  viewer.addLabel("ccd", (g) => add(midpoint(...ends(g)), [side === "L" ? -30 : 30, 6, 0]), (g) => (viewer.locale === "ja" ? `烏口鎖骨間 ${coracoclavicularDistance(g, side).toFixed(0)} mm` : `CC distance ${coracoclavicularDistance(g, side).toFixed(0)} mm`), undefined, (g) => midpoint(...ends(g)));
  return () => {
    viewer.removeOverlay("ccd");
    viewer.removeLabel("ccd");
  };
}

/** 肩の回転中心の移動: もとの骨頭の中心から、グレノスフィアの中心へ。 */
export function addShoulderCenterOverlay(viewer: AtlasViewer, side: Side): () => void {
  const [from, to] = [`shoulder_center_${side}`, `glenosphere_center_${side}`];
  viewer.addOverlay("shoulder-center", (g) => [g(from), g(to)], { color: 0x40c4ff });
  const shift = (g: PointLookup) => distance(g(from), g(to)).toFixed(0);
  viewer.addLabel("shoulder-center", (g) => add(g(from), [side === "L" ? 40 : -40, 22, 0]), (g) => (viewer.locale === "ja" ? `回転中心 ${shift(g)} mm 内側へ` : `Center of rotation ${shift(g)} mm medial`), undefined, (g) => g(from));
  return () => {
    viewer.removeOverlay("shoulder-center");
    viewer.removeLabel("shoulder-center");
  };
}

/** 外反母趾角と第 1・2 中足骨間角の軸。 */
export function addHalluxOverlays(viewer: AtlasViewer, side: Side): () => void {
  const p = (g: PointLookup, x: string) => g(`${x}_${side}`);
  const out = side === "L" ? 1 : -1;
  viewer.addOverlay("mt1-axis", (g) => extend(p(g, "metatarsal1_base"), p(g, "metatarsal1_head"), 14, 45), { color: 0xffa940 });
  viewer.addOverlay("mt2-axis", (g) => extend(p(g, "metatarsal2_base"), p(g, "metatarsal2_head"), 14, 25), { color: 0x40c4ff });
  viewer.addOverlay("hallux-axis", (g) => extend(p(g, "hallux_base"), p(g, "hallux_neck"), 14, 40), { color: 0xffa940, dashed: true });
  viewer.addLabel("HVA", (g) => add(p(g, "metatarsal1_head"), [-out * 32, 0, 8]), (g) => `HVA ${halluxAngles(g, side).hva.toFixed(0)}°`, undefined, (g) => p(g, "metatarsal1_head"));
  viewer.addLabel("IMA", (g) => add(p(g, "metatarsal1_base"), [-out * 32, 0, 14]), (g) => `IMA ${halluxAngles(g, side).ima.toFixed(0)}°`, undefined, (g) => p(g, "metatarsal1_base"));
  return () => {
    for (const id of ["mt1-axis", "mt2-axis", "hallux-axis"]) viewer.removeOverlay(id);
    for (const id of ["HVA", "IMA"]) viewer.removeLabel(id);
  };
}

/** 橈骨遠位の関節面の傾き。側面で掌側傾斜、正面で尺側傾斜が読める。破線は骨幹に直角の線。 */
export function addWristOverlays(viewer: AtlasViewer, side: Side): () => void {
  const p = (g: PointLookup, x: string) => g(`${x}_${side}`);
  const line = (g: PointLookup, a: string, b: string, k: number) => extend(p(g, a), p(g, b), k, k);
  viewer.addOverlay("wrist-tilt", (g) => line(g, "radial_dorsal_rim", "radial_volar_rim", 14), { color: 0xffa940 });
  viewer.addOverlay("wrist-tilt-ref", (g) => {
    const [o, a] = [p(g, "radial_dorsal_rim"), forearmAxes(g, side).ant];
    return [sub(o, scale(a, 14)), add(o, scale(a, 30))];
  }, { color: 0xffa940, dashed: true });
  viewer.addOverlay("wrist-inclination", (g) => line(g, "radial_ulnar_corner", "radial_styloid", 10), { color: 0x40c4ff });
  viewer.addOverlay("wrist-inclination-ref", (g) => {
    const [o, l] = [p(g, "radial_ulnar_corner"), forearmAxes(g, side).left];
    return [sub(o, scale(l, 10)), add(o, scale(l, 38))];
  }, { color: 0x40c4ff, dashed: true });
  const at = (g: PointLookup, u: number): Vec3 => {
    const f = forearmAxes(g, side);
    return add(add(add(f.origin, scale(f.left, 30)), scale(f.up, u)), scale(f.ant, 34));
  };
  const ja = () => viewer.locale === "ja";
  viewer.addLabel("VT", (g) => at(g, -22), (g) => {
    const v = distalRadius(g, side).tilt;
    return ja() ? `${v < 0 ? "背側" : "掌側"}傾斜 ${Math.abs(v).toFixed(0)}°` : `${v < 0 ? "Dorsal" : "Volar"} tilt ${Math.abs(v).toFixed(0)}°`;
  }, undefined, (g) => p(g, "radial_volar_rim"));
  viewer.addLabel("RI", (g) => at(g, -2), (g) => `${ja() ? "尺側傾斜" : "Radial inclination"} ${distalRadius(g, side).inclination.toFixed(0)}°`, undefined, (g) => p(g, "radial_styloid"));
  return () => {
    for (const id of ["wrist-tilt", "wrist-tilt-ref", "wrist-inclination", "wrist-inclination-ref"]) viewer.removeOverlay(id);
    for (const id of ["VT", "RI"]) viewer.removeLabel(id);
  };
}

/** LCE 角: 骨頭の中心から、垂線と寛骨臼の外側縁へ引いた線。 */
export function addCenterEdgeOverlays(viewer: AtlasViewer, side: Side): () => void {
  const [center, edge] = [`femoral_head_center_${side}`, `acetabular_edge_${side}`];
  const out = side === "L" ? 1 : -1;
  // 骨頭に隠れないよう、前へずらして描く
  const front = (p: Vec3): Vec3 => add(p, [0, 0, 32]);
  const beyond = (g: PointLookup, k: number): Vec3 => add(g(center), scale(sub(g(edge), g(center)), k));
  viewer.addOverlay("lce-vertical", (g) => {
    const w = normalize(sub(g("femoral_head_center_L"), g("femoral_head_center_R")));
    return [front(g(center)), front(add(g(center), scale([-w[1], w[0], 0], 55)))];
  }, { color: 0x40c4ff });
  viewer.addOverlay("lce-edge", (g) => [front(g(center)), front(beyond(g, 1.7))], { color: 0xffa940 });
  viewer.addLabel("LCE", (g) => add(g(center), [out * 62, 62, 32]), (g) => `LCE ${lateralCenterEdge(g, side).toFixed(0)}°`, undefined, (g) => front(beyond(g, 1.7)));
  return () => {
    for (const id of ["lce-vertical", "lce-edge"]) viewer.removeOverlay(id);
    viewer.removeLabel("LCE");
  };
}

/** α 角: 骨頭の円、頸部の軸、輪郭が円から外れはじめる点への線。骨頭に隠れないよう、前へずらして描く。 */
export function addAlphaOverlay(viewer: AtlasViewer, side: Side): () => void {
  const c = (g: PointLookup) => g(`femoral_head_center_${side}`);
  const front = (p: Vec3): Vec3 => add(p, [0, 0, 32]);
  /** 頸部の軸から上へ deg 回した向き (正面の面) */
  const ray = (g: PointLookup, deg: number, r: number): Vec3 => {
    const w = sub(g(`femoral_neck_center_${side}`), c(g));
    const [x, t] = [normalize([w[0], w[1], 0]), (deg * Math.PI) / 180];
    const up: Vec3 = side === "L" ? [-x[1], x[0], 0] : [x[1], -x[0], 0];
    return front(add(c(g), add(scale(x, r * Math.cos(t)), scale(up, r * Math.sin(t)))));
  };
  const R = (g: PointLookup) => Math.hypot(...sub(g(`femoral_contour24_${side}`), c(g)));
  viewer.addOverlay("alpha-circle", (g) => Array.from({ length: 61 }, (_, i) => ray(g, i * 6, R(g))), { color: 0xffd666 });
  viewer.addOverlay("alpha-axis", (g) => [ray(g, 0, 0), ray(g, 0, 46)], { color: 0x40c4ff });
  viewer.addOverlay("alpha-edge", (g) => [ray(g, 0, 0), ray(g, alphaAngle(g, side), 40)], { color: 0xffa940 });
  viewer.addLabel("Alpha", (g) => ray(g, alphaAngle(g, side) - 4, 66), (g) => `α ${alphaAngle(g, side).toFixed(0)}°`, undefined, (g) => ray(g, alphaAngle(g, side), 40));
  return () => {
    for (const id of ["alpha-circle", "alpha-axis", "alpha-edge"]) viewer.removeOverlay(id);
    viewer.removeLabel("Alpha");
  };
}

/** broken: 寛骨臼の内側の壁が壊れて、その高さで線が途切れた状態。
 * 腸骨坐骨線 (Köhler 線): 腸骨の弓状線のうしろから坐骨の内側の縁へ。骨頭の中心からの位置は、寛骨のメッシュの内側の縁から取った */
export function addIlioischialOverlay(viewer: AtlasViewer, side: Side, broken = false): () => void {
  const k = side === "L" ? 1 : -1;
  const at = (g: PointLookup, p: Vec3): Vec3 => {
    // 骨頭は動くので、寛骨の点 (上前腸骨棘) からの位置で書く
    const rest = sub(viewer.atlas!.landmark(`femoral_head_center_${side}`).position, viewer.atlas!.landmark(`ASIS_${side}`).position);
    return add(g(`ASIS_${side}`), add(rest, [p[0] * k, p[1], p[2]]));
  };
  if (broken) {
    viewer.addOverlay("ilioischial", (g) => [at(g, [-43, 58, -47]), at(g, [-42.5, 34, -44.5])], { color: 0x40c4ff });
    viewer.addOverlay("ilioischial-low", (g) => [at(g, [-41.5, -14, -31]), at(g, [-41, -36, -20])], { color: 0x40c4ff });
  } else viewer.addOverlay("ilioischial", (g) => [at(g, [-43, 58, -47]), at(g, [-42, 10, -42]), at(g, [-41, -36, -20])], { color: 0x40c4ff });
  viewer.addLabel("Ilioischial", (g) => at(g, [-60, 66, -47]), () => (viewer.locale === "ja" ? "腸骨坐骨線" : "Ilioischial line"), undefined, (g) => at(g, [-43, 58, -47]));
  return () => {
    for (const id of ["ilioischial", "ilioischial-low"]) viewer.removeOverlay(id);
    viewer.removeLabel("Ilioischial");
  };
}

/** Klein 線: 頸部の上縁に沿う線を、骨頭のほうへ延ばす。 */
export function addKleinOverlay(viewer: AtlasViewer, side: Side): () => void {
  const front = (p: Vec3): Vec3 => add(p, [0, 0, 34]);
  const at = (g: PointLookup, d: number): Vec3 => {
    const [a, b] = [g(`klein1_${side}`), g(`klein2_${side}`)];
    return front(add(a, scale(normalize(sub(a, b)), d)));
  };
  viewer.addOverlay("klein", (g) => [at(g, -26), at(g, 48)], { color: 0x40c4ff });
  viewer.addLabel("Klein", (g) => add(at(g, 52), [0, 10, 0]), () => (viewer.locale === "ja" ? "Klein 線" : "Klein line"), undefined, (g) => at(g, 52));
  return () => {
    viewer.removeOverlay("klein");
    viewer.removeLabel("Klein");
  };
}

/**
 * Crowe 分類の目盛り。反対側 (正常) の骨頭と頸部の境の高さを 0 とし、骨頭の直径の 50・75・100% の線と、ずれた側の境の高さを描く。
 * 実際の分類は両側の涙痕を結ぶ線を基準にする。
 */
export function addCroweOverlay(viewer: AtlasViewer, side: Side): () => void {
  const other = side === "L" ? "R" : "L";
  const s = side === "L" ? 1 : -1;
  const radius = (g: PointLookup) => distance(g(`femoral_head_center_${other}`), g(`femoral_head_apex_${other}`));
  /** 骨頭と頸部の境の下の縁の高さ (骨頭の中心から半径の 0.8 倍下。推定) */
  const level = (g: PointLookup, x: Side) => g(`femoral_head_center_${x}`)[1] - 0.8 * radius(g);
  const at = (g: PointLookup, x: number, y: number): Vec3 => [s * x, y, g(`femoral_head_center_${other}`)[2] + 60];
  const migration = (g: PointLookup) => (100 * (level(g, side) - level(g, other))) / (2 * radius(g));
  const marks = [0, 50, 75, 100];
  /** 線の間が狭いので、数字が重ならず自分の線の端に付くように、上の線ほど長くする */
  const end = (q: number) => 150 + Math.max(0, q - 50) * 0.9;
  for (const q of marks) viewer.addOverlay(`crowe-${q}`, (g) => [at(g, q ? 20 : -95, level(g, other) + (q / 50) * radius(g)), at(g, end(q), level(g, other) + (q / 50) * radius(g))], { color: 0x40c4ff, dashed: q > 0 });
  for (const q of marks.slice(1)) viewer.addLabel(`Crowe ${q}`, (g) => at(g, end(q) + 12, level(g, other) + (q / 50) * radius(g)), () => `${q}%`);
  viewer.addOverlay("crowe-now", (g) => [at(g, 60, level(g, side)), at(g, 128, level(g, side))], { color: 0xffd666, width: 4 });
  viewer.addLabel("Crowe", (g) => at(g, 20, level(g, other) - 22), (g) => `${viewer.locale === "ja" ? "上へのずれ" : "Upward shift"} ${Math.max(0, migration(g)).toFixed(0)}%`);
  return () => {
    for (const q of marks) viewer.removeOverlay(`crowe-${q}`);
    for (const q of marks.slice(1)) viewer.removeLabel(`Crowe ${q}`);
    viewer.removeOverlay("crowe-now");
    viewer.removeLabel("Crowe");
  };
}

/** 発育性股関節形成不全の IHDI 分類・Tönnis 分類の線。青は骨盤の線、黄色の印は位置を読む点 (H 点か骨端核) */
export function addDdhOverlay(viewer: AtlasViewer, side: Side, kind: "ihdi" | "tonnis"): () => void {
  const s = side === "L" ? 1 : -1;
  const front = (x: number, y: number): Vec3 => [s * x, y, 0];
  const lines: Record<string, (g: PointLookup) => [Vec3, Vec3]> = {
    P: (g) => { const { p } = ddhLines(g, side); return [front(p, 72), front(p, -48)]; },
    ...(kind === "ihdi"
      ? {
          H: (g: PointLookup) => { const { h } = ddhLines(g, side); return [front(-110, h), front(165, h)]; },
          D: (g: PointLookup) => { const { h, p } = ddhLines(g, side); return [front(p, h), front(p + 52, h - 52)]; },
        }
      : { SMA: (g: PointLookup) => { const { rim } = ddhLines(g, side); return [front(60, rim), front(165, rim)]; } }),
  };
  const ids = Object.keys(lines);
  for (const id of ids) {
    viewer.addOverlay(`ddh-${id}`, lines[id], { color: 0x7fb4ff, width: 3 });
    viewer.addLabel(`DDH ${id}`, (g) => { const [a, b] = lines[id](g); return id === "P" ? [a[0], a[1] + 6, a[2]] : [b[0] + s * 8, b[1], b[2]]; }, () => (viewer.locale === "ja" ? `${id} 線` : `${id}-line`));
  }
  const point = (g: PointLookup) => (kind === "ihdi" ? hPoint(g, side) : g(`femoral_head_center_${side}`));
  const r = 4;
  viewer.addOverlay("ddh-point", (g) => {
    const [x, y] = point(g);
    return Array.from({ length: 13 }, (_, i): Vec3 => [x + r * Math.cos((i * Math.PI) / 6), y + r * Math.sin((i * Math.PI) / 6), 0]);
  }, { color: 0xffd666, width: 5 });
  viewer.addLabel("DDH point", (g) => { const [x, y] = point(g); return [x + s * 34, y + 20, 0]; }, () => (kind === "ihdi" ? (viewer.locale === "ja" ? "H 点" : "H-point") : viewer.locale === "ja" ? "骨端核" : "Ossific nucleus"));
  return () => {
    for (const id of ids) {
      viewer.removeOverlay(`ddh-${id}`);
      viewer.removeLabel(`DDH ${id}`);
    }
    viewer.removeOverlay("ddh-point");
    viewer.removeLabel("DDH point");
  };
}

/** Meyerding 分類の目盛り。S1 の上面を前後に 4 等分した線と、L5 の下面のうしろの角から S1 の上面へ下ろした線。すべり率も書く。正中の断面の上に描く。 */
export function addMeyerdingOverlay(viewer: AtlasViewer): () => void {
  const x = viewer.lookup("S1_sup_ant")[0] - 0.4;
  const out = (p: Vec3): Vec3 => [x, p[1], p[2]];
  const along = (g: PointLookup, t: number): Vec3 => add(g("S1_sup_post"), scale(sub(g("S1_sup_ant"), g("S1_sup_post")), t));
  /** 上面に垂直で下向き */
  const down = (g: PointLookup): Vec3 => {
    const e = normalize(sub(g("S1_sup_ant"), g("S1_sup_post")));
    return normalize([0, -e[2], e[1]]);
  };
  const at = (g: PointLookup, t: number, d: number): Vec3 => out(add(along(g, t), scale(down(g), d)));
  const ids: string[] = [];
  const line = (id: string, pts: (g: PointLookup) => Vec3[], opts: { color: number; width?: number }) => {
    viewer.addOverlay(id, pts, opts);
    ids.push(id);
  };
  line("meyerding-base", (g) => [at(g, 0, 0), at(g, 1.3, 0)], { color: COLORS.SS });
  for (const q of [0, 1, 2, 3, 4]) line(`meyerding-${q}`, (g) => [at(g, q / 4, 0), at(g, q / 4, 7)], { color: COLORS.SS });
  line("meyerding-slip", (g) => {
    const [s, l, n] = [g("S1_sup_post"), g("L5_inf_post"), down(g)];
    const v = sub(l, s);
    return [out(l), out(sub(l, scale(n, v[0] * n[0] + v[1] * n[1] + v[2] * n[2])))];
  }, { color: 0xffd666, width: 4 });
  viewer.addLabel("Meyerding", (g) => at(g, 1.4, 34), (g) => {
    const slip = slipPercent(g, "L5");
    const ja = viewer.locale === "ja";
    return slip < SLIP_NOISE ? (ja ? "すべりなし" : "No slip") : `${meyerdingGrade(slip, viewer.locale)} (${slip.toFixed(0)}%)`;
  }, undefined, (g) => at(g, 1, 0));
  return () => {
    for (const x of ids) viewer.removeOverlay(x);
    viewer.removeLabel("Meyerding");
  };
}

/** 橈骨頸部の軸を上へ延ばした線 (正常なら上腕骨小頭の中心を通る) と、小頭の中心。骨の外側に描く。 */
export function addRadiocapitellarOverlay(viewer: AtlasViewer, side: Side): () => void {
  const out = (p: Vec3): Vec3 => add(p, [side === "L" ? 26 : -26, 0, 0]);
  const at = (g: PointLookup, d: number): Vec3 => {
    const [head, neck] = [g(`radial_head_center_${side}`), g(`radial_neck_axis_${side}`)];
    return out(add(head, scale(normalize(sub(head, neck)), d)));
  };
  const center = (g: PointLookup): Vec3 => out(g(`capitellum_center_${side}`));
  viewer.addOverlay("radiocapitellar", (g) => [at(g, -60), at(g, 32)], { color: 0x40c4ff });
  viewer.addOverlay("capitellum", (g) => Array.from({ length: 25 }, (_, i) => add(center(g), [0, 3 * Math.sin((i * Math.PI) / 12), 3 * Math.cos((i * Math.PI) / 12)])), { color: 0xffd666, width: 4 });
  viewer.addLabel("Radiocapitellar", (g) => add(at(g, 32), [0, 4, 26]), () => (viewer.locale === "ja" ? "橈骨頸部の軸" : "Radial neck axis"), undefined, (g) => at(g, 32));
  viewer.addLabel("Capitellum", (g) => add(center(g), [0, 4, -34]), () => (viewer.locale === "ja" ? "小頭の中心" : "Capitellum center"), undefined, center);
  return () => {
    for (const x of ["radiocapitellar", "capitellum"]) viewer.removeOverlay(x);
    for (const x of ["Radiocapitellar", "Capitellum"]) viewer.removeLabel(x);
  };
}

/** 上腕骨の前面に沿った線 (anterior humeral line。正常なら小頭のまん中 1/3 を通る) と、小頭の中心。骨の外側に描く。 */
export function addHumeralLineOverlay(viewer: AtlasViewer, side: Side): () => void {
  const out = (p: Vec3): Vec3 => add(p, [side === "L" ? 34 : -34, 0, 0]);
  const at = (g: PointLookup, d: number): Vec3 => {
    const [top, low] = [g(`humeral_front1_${side}`), g(`humeral_front2_${side}`)];
    return out(add(low, scale(normalize(sub(low, top)), d)));
  };
  const center = (g: PointLookup): Vec3 => out(g(`capitellum_center_${side}`));
  viewer.addOverlay("humeralLine", (g) => [at(g, -42), at(g, 72)], { color: 0x40c4ff });
  viewer.addOverlay("capitellum", (g) => Array.from({ length: 25 }, (_, i) => add(center(g), [0, 3 * Math.sin((i * Math.PI) / 12), 3 * Math.cos((i * Math.PI) / 12)])), { color: 0xffd666, width: 4 });
  viewer.addLabel("HumeralLine", (g) => add(at(g, -30), [0, 0, 26]), () => (viewer.locale === "ja" ? "上腕骨前縁の線" : "Anterior humeral line"), undefined, (g) => at(g, -30));
  viewer.addLabel("Capitellum", (g) => add(center(g), [0, -6, -36]), () => (viewer.locale === "ja" ? "小頭の中心" : "Capitellum center"), undefined, center);
  return () => {
    for (const x of ["humeralLine", "capitellum"]) viewer.removeOverlay(x);
    for (const x of ["HumeralLine", "Capitellum"]) viewer.removeLabel(x);
  };
}

/** ラグスクリューの先端から骨頭の頂点まで (TAD)。 */
export function addTipApexOverlays(viewer: AtlasViewer, side: Side): () => void {
  const [tip, apex] = [`femoral_lag_tip_${side}`, `femoral_head_apex_${side}`];
  viewer.addOverlay("tad", (g) => [g(tip), g(apex)], { color: 0xff7875, width: 5 });
  viewer.addLabel("TAD", (g) => add(g(apex), [side === "L" ? -14 : 14, 16, 0]), (g) => `TAD ${tipApexDistance(g, side).toFixed(0)} mm`, undefined, (g) => g(tip));
  return () => {
    viewer.removeOverlay("tad");
    viewer.removeLabel("TAD");
  };
}

/** 環軸椎の前後の間隔: ADI (前弓後面 – 歯突起前面) と PADI (歯突起後面 – 後弓前面)。 */
export function addAtlantoaxialOverlays(viewer: AtlasViewer): () => void {
  viewer.addOverlay("adi", (g) => [g("C2_dens_ant"), g("C1_arch_post")], { color: 0xff7875, width: 5 });
  viewer.addOverlay("padi", (g) => [g("C1_canal_ant"), g("C1_canal_post")], { color: 0x40c4ff });
  viewer.addLabel("ADI", (g) => add(g("C1_arch_post"), [0, 12, 6]), (g) => `ADI ${atlantodentalInterval(g).toFixed(1)} mm`);
  viewer.addLabel("PADI", (g) => add(g("C1_canal_post"), [0, 16, 0]), (g) => `PADI ${posteriorAtlantodentalInterval(g).toFixed(1)} mm`);
  return () => {
    for (const id of ["adi", "padi"]) viewer.removeOverlay(id);
    for (const id of ["ADI", "PADI"]) viewer.removeLabel(id);
  };
}

/** McRae 線 (大後頭孔の前縁と後縁) と、歯突起の先端の高さ。 */
export function addMcRaeOverlays(viewer: AtlasViewer): () => void {
  viewer.addOverlay("mcrae", (g) => [g("basion"), g("opisthion")], { color: 0x40c4ff });
  viewer.addLabel("McRae", (g) => add(g("basion"), [0, 14, 10]), (g) => {
    const h = densAboveMcRae(g);
    const mm = Math.abs(h).toFixed(1);
    return viewer.locale === "ja" ? `McRae 線の${h > 0 ? "上" : "下"} ${mm} mm` : `Dens ${mm} mm ${h > 0 ? "above" : "below"} McRae line`;
  });
  return () => {
    viewer.removeOverlay("mcrae");
    viewer.removeLabel("McRae");
  };
}
