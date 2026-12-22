import { fromLocal, toLocal, type Local, type VertebraFrame } from "./anatomy";
import type { CutSpec, MorphSpec } from "./scene";
import type { Vec3 } from "./types";

/*
 * 骨の変形 (骨折) と切除 (骨切り・除圧) を、椎骨の局所座標 (l: 左, u: 上, a: 前) で定義する。
 * three.js に依存しない純関数。頂点・ランドマークに同じ関数を当てるので、計測値も形と一致する。
 */

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

// ------------------------------------------------------------ 変形

/** 変形後の点 (atlas 座標)。 */
export function morphPoint(spec: MorphSpec, f: VertebraFrame, p: Vec3): Vec3 {
  const [l, u, a] = toLocal(f, p);
  const inBody = a > f.aPost - 1;
  const h = f.height;
  const uMid = (f.uSup + f.uInf) / 2;
  let nl = l;
  let nu = u;
  let na = a;
  switch (spec.kind) {
    case "wedge": {
      // 前方ほど潰れる。後壁と椎弓は保たれる。
      if (inBody) {
        const t = clamp01((a - f.aPost) / (f.aAnt - f.aPost));
        nu = f.uInf + (u - f.uInf) * (1 - spec.amount * t);
      }
      break;
    }
    case "biconcave": {
      // 終板中央が陥凹する (魚椎)。
      if (inBody) {
        const r = Math.hypot(l / f.halfWidth, (a - (f.aAnt + f.aPost) / 2) / (f.depth / 2));
        const s = 1 - spec.amount * (1 - clamp01(r) ** 2);
        nu = uMid + (u - uMid) * s;
      }
      break;
    }
    case "erosion": {
      // 終板がでこぼこに壊れる。後壁と椎弓根は保たれ、前方ほど深い。
      if (!inBody) break;
      const inf = spec.endplate === "inf";
      const toward = clamp01(inf ? (uMid - u) / (uMid - f.uInf) : (u - uMid) / (f.uSup - uMid));
      const front = clamp01((a - f.aPost) / (0.45 * (f.aAnt - f.aPost)));
      // 決まった凹凸 (0.55–1)。乱数は使わない
      const rough = 0.775 + 0.225 * Math.sin(l * 0.55 + 1.3) * Math.cos(a * 0.6 + l * 0.2);
      const d = spec.amount * h * toward * front * rough;
      nu = inf ? u + d : u - d;
      break;
    }
    case "crush":
    case "burst": {
      const s = inBody ? 1 - spec.amount : 1 - spec.amount * 0.5;
      nu = f.uInf + (u - f.uInf) * s;
      if (spec.kind === "burst" && inBody) {
        // 椎体は横に広がり、後壁の骨片が脊柱管へ突出する
        nl = l * (1 + 0.12 * spec.amount);
        const back = clamp01(1 - (a - f.aPost) / 9);
        const lat = clamp01(1 - Math.abs(l) / (f.halfWidth * 0.55));
        const vert = Math.exp(-(((u - (uMid + 0.15 * h)) / (0.3 * h)) ** 2));
        na = a - (spec.retropulsion ?? 4) * back * lat * vert;
      }
      break;
    }
  }
  return fromLocal(f, [nl, nu, na]);
}

/** 変形によって、その椎骨より上が受ける動き (上位の脊柱は潰れた上終板に乗る)。 */
export function morphUpperMotion(spec: MorphSpec, f: VertebraFrame): { hinge: Vec3; flexion: number; drop: number } {
  const h = f.height;
  switch (spec.kind) {
    case "wedge":
      return { hinge: fromLocal(f, [0, f.uSup, f.aPost]), flexion: (Math.atan2(spec.amount * h, f.depth) * 180) / Math.PI, drop: 0 };
    case "crush":
      return { hinge: fromLocal(f, [0, f.uSup, f.aPost]), flexion: 0, drop: spec.amount * h };
    case "burst":
      return { hinge: fromLocal(f, [0, f.uSup, f.aPost]), flexion: 6 * spec.amount, drop: spec.amount * h };
    default:
      return { hinge: f.origin, flexion: 0, drop: 0 };
  }
}

// ------------------------------------------------------------ 切除

/**
 * 切除後に点が属する部分。
 * - keep: その椎骨に残る
 * - removed: 切除される
 * - upper: 骨切り線より上 (PSO / Chance で上位と一緒に動く)
 * - lowerSeg: 下位椎と一緒に動く (分離すべり症で取り残される椎弓)
 * - flapL / flapR: 椎弓形成で開く椎弓
 */
export type PieceLabel = "keep" | "removed" | "upper" | "lowerSeg" | "flapL" | "flapR";

/** 分離部 (parsDefect) の裂け目の幅 (mm)。 */
export const PARS_GAP = 1.5;
/** 棘突起縦割 (laminoplastyFrench) の正中の割れ目の幅 (mm) */
export const SPLIT_GAP = 1;
/** 棘突起縦割のヒンジに掘る溝の、外側・内側の壁の傾き (度、真後ろから) と深さの上限 (mm)。傾きは合わせて開大角より大きくし、開いたあとも溝が見えるようにする。 */
export const GROOVE = { lateral: 28, medial: 20, depth: 9 };

/** keyhole 椎間孔拡大術の窓: 半径と、椎間の高さからの上下のずれ (mm)。推定 (見て合わせた値) */
export const FORAMINOTOMY = { radius: 5, rise: -2 };

/** 局所座標の平面: l·x + u·y + a·z < k の側が below。 */
export interface CutPlane {
  n: Local;
  k: number;
}
/** 平面で順に分けていく木。葉がその部分のラベル。 */
export type CutTree = PieceLabel | { plane: CutPlane; below: CutTree; above: CutTree };

/** 椎弓形成のヒンジ (左側) の位置: 椎弓と外側塊の境目で、脊柱管側の皮質のすぐ後ろ。 */
function frenchHinge(f: VertebraFrame): { l: number; a: number } {
  return { l: f.laminaHalf * 0.8, a: f.aPost - 0.52 * f.depth };
}

/**
 * 切り口が平面になる切除を、平面の木で表す (三角形の途中で切って、断面にふたができる)。
 * ここにない切除は null で、三角形ごとに classifyPoint で分ける。
 */
export function cutTree(cut: CutSpec, f: VertebraFrame): CutTree | null {
  if (cut.kind === "parsDefect") {
    // 椎弓・棘突起・下関節突起をひとかたまりで分ける。裂け目は関節突起間部のくびれを通り、
    // 正中へ向かって椎弓の上縁より上へ抜ける (外へ・前へ行くほど低い)。
    const slope = 0.5;
    const tilt = 0.4;
    const span = f.aPost - f.aCanalPost;
    const u0 = f.uInf + 0.42 * f.height + slope * f.laminaHalf + tilt * (f.aCanalPost + 0.36 * span);
    const width = PARS_GAP * Math.hypot(slope, 1, tilt);
    const plane = (s: number, shift: number): CutPlane => ({ n: [s * slope, 1, tilt], k: u0 + shift });
    const cleft: CutTree = {
      plane: plane(1, width),
      below: { plane: plane(-1, width), below: "removed", above: "keep" },
      above: "keep",
    };
    return {
      plane: { n: [0, 0, 1], k: f.aCanalPost + 0.75 * span },
      below: { plane: plane(1, 0), below: { plane: plane(-1, 0), below: "lowerSeg", above: cleft }, above: cleft },
      above: "keep",
    };
  }
  if (cut.kind === "foraminotomy") {
    // 椎間関節の内側に、後ろから椎間孔へ向かう丸い窓 (八角柱。椎間の高さ、椎弓と外側塊の境目)
    const s = cut.side === "R" ? -1 : 1;
    const lc = s * f.laminaHalf * 0.8;
    const uc = (cut.part === "superior" ? f.uSup : f.uInf - 2) + FORAMINOTOMY.rise;
    let tree: CutTree = "removed";
    for (let i = 0; i < 8; i++) {
      const [c, d] = [Math.cos((i * Math.PI) / 4), Math.sin((i * Math.PI) / 4)];
      tree = { plane: { n: [c, d, 0], k: c * lc + d * uc + FORAMINOTOMY.radius }, below: tree, above: "keep" };
    }
    return { plane: { n: [0, 0, 1], k: f.aPost - 1 }, below: tree, above: "keep" };
  }
  if (cut.kind === "laminoplastyFrench") {
    const h = frenchHinge(f);
    const [out, inn] = [GROOVE.lateral, GROOVE.medial].map((d) => Math.tan((d * Math.PI) / 180));
    // 片側: 外側塊 | 溝 (後ろに開いた V 字。先端がヒンジ) | 椎弓
    const half = (s: number, label: PieceLabel): CutTree => ({
      // 溝は椎弓の厚みまで。棘突起の先は削らない
      plane: { n: [0, 0, 1], k: h.a - GROOVE.depth },
      below: label,
      above: {
        plane: { n: [s, 0, out], k: h.l + out * h.a },
        below: { plane: { n: [s, 0, -inn], k: h.l - inn * h.a }, below: label, above: "removed" },
        above: "keep",
      },
    });
    return {
      plane: { n: [0, 0, 1], k: h.a + 1.5 },
      below: {
        plane: { n: [1, 0, 0], k: -SPLIT_GAP / 2 },
        below: half(-1, "flapR"),
        above: { plane: { n: [1, 0, 0], k: SPLIT_GAP / 2 }, below: "removed", above: half(1, "flapL") },
      },
      above: "keep",
    };
  }
  return null;
}

function labelInTree(tree: CutTree, [l, u, a]: Local): PieceLabel {
  let t = tree;
  while (typeof t !== "string") t = t.plane.n[0] * l + t.plane.n[1] * u + t.plane.n[2] * a < t.plane.k ? t.below : t.above;
  return t;
}

export function classifyPoint(cut: CutSpec, f: VertebraFrame, p: Vec3): PieceLabel {
  const local = toLocal(f, p);
  const tree = cutTree(cut, f);
  if (tree) return labelInTree(tree, local);
  const [l, u, a] = local;
  const h = f.height;
  const s = cut.side === "R" ? -1 : 1;
  const lamina = a < f.aCanalPost + 3 && Math.abs(l) < f.laminaHalf;
  const arch = a < f.aPost - 1;

  switch (cut.kind) {
    case "laminectomy":
      return lamina ? "removed" : "keep";
    case "hemilaminectomy":
      return a < f.aCanalPost + 3 && a > f.aCanalPost - 11 && s * l > -1 && s * l < f.laminaHalf ? "removed" : "keep";
    case "laminotomy": {
      const zone = a < f.aCanalPost + 3 && a > f.aCanalPost - 13 && s * l > -1 && s * l < f.laminaHalf * 1.05;
      const level = cut.part === "superior" ? u > f.uSup - 0.25 * h : u < f.uInf + 0.4 * h;
      return zone && level ? "removed" : "keep";
    }
    case "facetectomy": {
      const zone = arch && s * l > f.laminaHalf * 0.55 && s * l < f.laminaHalf * 2.0;
      const level = cut.part === "superior" ? u > f.uSup - 0.3 * h : u < f.uInf + 0.35 * h;
      return zone && level ? "removed" : "keep";
    }
    case "ponte": {
      const level = cut.part === "superior" ? u > f.uSup - 0.25 * h : u < f.uInf + 0.4 * h;
      return arch && level ? "removed" : "keep";
    }
    case "pso": {
      if (arch) return "removed";
      const half = ((cut.angle ?? 30) / 2) * (Math.PI / 180);
      const uc = (f.uSup + f.uInf) / 2 + 0.1 * h;
      const phi = Math.atan2(u - uc, f.aAnt + 1 - a);
      return Math.abs(phi) < half ? "removed" : phi > 0 ? "upper" : "keep";
    }
    case "chance":
      return u > (f.uSup + f.uInf) / 2 + 0.05 * h ? "upper" : "keep";
    case "corpectomy":
      return a > f.aPost - 1 && Math.abs(l) < f.halfWidth * 1.3 ? "removed" : "keep";
    case "vcr":
      return "removed";
    case "laminoplastyOpen": {
      if (!lamina) return "keep";
      // 開く側の溝は切り離す。反対側 (ヒンジ) は残す。
      if (s * l > f.laminaHalf - 2.2) return "removed";
      return s > 0 ? "flapL" : "flapR";
    }
    default:
      return "keep";
  }
}

/** 複数の切除をまとめる: removed が最優先、次に移動する部分。 */
export function classifyPointAll(cuts: CutSpec[], frames: (bone: string) => VertebraFrame | null, bone: string, p: Vec3): PieceLabel {
  let out: PieceLabel = "keep";
  for (const c of cuts) {
    if (c.bone !== bone) continue;
    const f = frames(bone);
    if (!f) continue;
    const label = classifyPoint(c, f, p);
    if (label === "removed") return "removed";
    if (label !== "keep") out = label;
  }
  return out;
}

/** 骨切り (PSO / Chance) で上の部分が回る軸。angle は屈曲が正 (PSO は負)。 */
export function osteotomyHinge(cut: CutSpec, f: VertebraFrame): { hinge: Vec3; flexion: number } | null {
  if (cut.kind === "pso") return { hinge: fromLocal(f, [0, (f.uSup + f.uInf) / 2 + 0.1 * f.height, f.aAnt + 1]), flexion: -(cut.angle ?? 30) };
  if (cut.kind === "chance") return { hinge: fromLocal(f, [0, (f.uSup + f.uInf) / 2, f.aAnt]), flexion: cut.angle ?? 15 };
  return null;
}

/** 椎弓形成で開く椎弓のヒンジ。回転は frame.up まわり、angle の符号つき。 */
export function laminoplastyHinges(cut: CutSpec, f: VertebraFrame): { label: "flapL" | "flapR"; hinge: Vec3; rotation: number }[] {
  const ang = cut.angle ?? 35;
  const a = f.aCanalPost - 3;
  if (cut.kind === "laminoplastyOpen") {
    const s = cut.side === "R" ? -1 : 1;
    // 開く側の反対にヒンジ。開く側の縁が後方へ回る。
    return [{ label: s > 0 ? "flapL" : "flapR", hinge: fromLocal(f, [-s * f.laminaHalf, 0, a]), rotation: s * ang }];
  }
  if (cut.kind === "laminoplastyFrench") {
    const h = frenchHinge(f);
    return [
      { label: "flapL", hinge: fromLocal(f, [h.l, 0, h.a]), rotation: -ang },
      { label: "flapR", hinge: fromLocal(f, [-h.l, 0, h.a]), rotation: ang },
    ];
  }
  return [];
}

/** 局所座標の点を、up 軸まわりに hinge 中心で回す (椎弓形成のスペーサー位置などに使う)。 */
export function rotateAboutUp(f: VertebraFrame, hinge: Vec3, deg: number, p: Vec3): Vec3 {
  const [hl, , ha] = toLocal(f, hinge);
  const [l, u, a] = toLocal(f, p);
  const t = (deg * Math.PI) / 180;
  const dl = l - hl;
  const da = a - ha;
  // up まわりの回転 (左 → 後方 が正)
  const rl = dl * Math.cos(t) + da * Math.sin(t);
  const ra = -dl * Math.sin(t) + da * Math.cos(t);
  return fromLocal(f, [hl + rl, u, ha + ra] as Local);
}
