import { dirFromLocal, fromLocal, regionOf, toLocal, type Local, type VertebraFrame } from "./anatomy";
import type { CutSpec, MorphSpec } from "./scene";
import type { Vec3 } from "./types";

/*
 * 骨の変形 (骨折) と切除 (骨切り・除圧) を、椎骨の局所座標 (l: 左, u: 上, a: 前) で定義する。
 * three.js に依存しない純関数。頂点・ランドマークに同じ関数を当てるので、計測値も形と一致する。
 */

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

// ------------------------------------------------------------ 変形

/** burst の骨片の幅: 突出が最大のままの範囲と、0 になる所 (椎体の半幅に対する割合)。推定 */
const FRAGMENT = { full: 0.3, edge: 0.55 };

/** 変形を当てる前に面を細かく割っておく範囲 (椎体) と、辺の長さの上限 (mm)。wedge / crush は一様な縮みなので要らない */
export function morphRefinement(spec: MorphSpec, f: VertebraFrame): { inside: (p: Vec3) => boolean; maxEdge: number } | null {
  if (spec.kind === "wedge" || spec.kind === "crush") return null;
  if (spec.kind === "hemivertebra") return { inside: () => true, maxEdge: 3 };
  if (spec.kind === "narrowCanal") return { inside: (p) => toLocal(f, p)[2] < f.aPost + 4, maxEdge: 3 };
  return { inside: (p) => toLocal(f, p)[2] > f.aPost - 4, maxEdge: 2.5 };
}

/** 半椎体: 無い側の骨を寄せる位置 (正中から反対側へ mm) と、寄せたあとに残す幅の割合。推定 (見て合わせた形) */
export const HEMIVERTEBRA = { edge: 2, rest: 0.12 };

/** narrowCanal: 縮める椎弓根の長さと、内側の壁の動きが外へ及ぶ幅 (mm)。推定 */
const PEDICLE_LENGTH = 9;
const PEDICLE_REACH = 14;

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
    case "hemivertebra": {
      // 凸側の高さは保たれ、反対側の縁で 0 になる楔。反対側の半分は正中のすぐ横へ寄せて無くす
      const c = spec.side === "L" ? 1 : -1;
      const x = l * c;
      const far = -HEMIVERTEBRA.edge;
      if (x < far) nl = c * (x + (far + (x - far) * HEMIVERTEBRA.rest - x) * spec.amount);
      const lost = spec.amount * clamp01((f.halfWidth - (nl * c)) / (2 * f.halfWidth));
      // 椎弓は縮めずに、上下の椎骨の間の中ほどへ下げる
      const t = clamp01((a - f.aPost + 8) / 7);
      nu = t * (f.uInf + (u - f.uInf) * (1 - lost)) + (1 - t) * (u - 0.5 * lost * h);
      break;
    }
    case "narrowCanal": {
      // 椎弓根の長さの範囲で縮め、それより後ろの椎弓は形のまま前へ寄せる
      const back = clamp01((f.aPost - a) / PEDICLE_LENGTH);
      na = a + spec.amount * (f.aPost - f.aCanalPost) * back;
      // 椎弓根の内側の壁を正中へ寄せる。外へ行くほど寄せる量を減らし、椎体と棘突起は動かさない
      const shift = Math.max(0, f.laminaHalf - (spec.halfWidth ?? f.laminaHalf));
      const x = Math.abs(l);
      const w = x < f.laminaHalf ? clamp01((x - 4) / (f.laminaHalf - 4)) : clamp01(1 - (x - f.laminaHalf) / (PEDICLE_REACH + shift));
      nl = l - Math.sign(l) * shift * w * clamp01((f.aPost + 2 - a) / 4);
      break;
    }
    case "crush":
    case "burst": {
      // 椎弓側は半分だけ下がる。椎弓根の付け根で段にならないように、なだらかにつなぐ
      const s = 1 - spec.amount * (0.5 + 0.5 * clamp01((a - f.aPost + 8) / 7));
      nu = f.uInf + (u - f.uInf) * s;
      // 後壁は正中で凹んでいるので、骨片の範囲では正中の後壁より少し後ろまで含める
      if (spec.kind === "burst" && a > f.aPost - 4) {
        // 椎体は横に広がり、後壁の骨片が脊柱管へ突出する
        nl = l * (1 + 0.12 * spec.amount * clamp01((a - f.aPost + 4) / 3));
        const back = clamp01(1 - (a - f.aPost) / 9);
        const x = clamp01((FRAGMENT.edge - Math.abs(l) / f.halfWidth) / (FRAGMENT.edge - FRAGMENT.full));
        const lat = x * x * (3 - 2 * x);
        const vert = Math.exp(-(((u - (uMid + 0.15 * h)) / (0.3 * h)) ** 2));
        na = a - (spec.retropulsion ?? 4) * back * lat * vert;
      }
      break;
    }
  }
  return fromLocal(f, [nl, nu, na]);
}

/** 1 つの椎骨に重ねた変形 (つぶれと終板の破壊など) を順に当てる。終板の破壊はもとの形での深さなので先に当てる。 */
export function morphPointAll(specs: MorphSpec[], f: VertebraFrame, p: Vec3): Vec3 {
  if (specs.length === 1) return morphPoint(specs[0], f, p);
  for (const erosion of [true, false]) for (const s of specs) if ((s.kind === "erosion") === erosion) p = morphPoint(s, f, p);
  return p;
}

/** 椎骨ごとに、当てる変形をまとめる */
export function morphsByBone(morphs: MorphSpec[] = []): Map<string, MorphSpec[]> {
  const by = new Map<string, MorphSpec[]>();
  for (const m of morphs) by.set(m.bone, [...(by.get(m.bone) ?? []), m]);
  return by;
}

/** 変形によって、その椎骨より上が受ける動き (上位の脊柱は潰れた上終板に乗る)。 */
export function morphUpperMotion(spec: MorphSpec, f: VertebraFrame): { hinge: Vec3; flexion: number; drop: number; /** 前後の軸まわりの傾き (度)。+: 右が下がる */ lateral?: number } {
  const h = f.height;
  switch (spec.kind) {
    case "wedge":
      return { hinge: fromLocal(f, [0, f.uSup, f.aPost]), flexion: (Math.atan2(spec.amount * h, f.depth) * 180) / Math.PI, drop: 0 };
    case "hemivertebra": {
      const c = spec.side === "L" ? 1 : -1;
      const closed = spec.closed ?? 0;
      return { hinge: fromLocal(f, [c * f.halfWidth, f.uSup, 0]), flexion: 0, drop: closed * h, lateral: ((c * Math.atan2(spec.amount * h, 2 * f.halfWidth) * 180) / Math.PI) * (1 - closed) };
    }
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
 * - frag0, frag1, …: 四肢の骨折の骨片 (fracture.ts)
 * - flapL / flapR: 椎弓形成で開く椎弓 / 縦割した棘突起 / Jefferson 骨折で開く外側塊
 */
export type PieceLabel = "keep" | "removed" | "upper" | "lowerSeg" | "flapL" | "flapR" | `frag${number}`;

/**
 * 開窓の寸法 (mm)。keep: 椎弓の外側に残す幅 (レビューで指定された推奨値)。
 * isthmus: 椎弓の最も細い所の正中からの幅 (この骨の L3–L5 で 14–16 mm)、medial: 棘突起の付け根として残す幅、
 * flare: 奥へ 1 mm 進むごとに広がる量。keep 以外は形を見て決めた推定。
 */
export const LAMINOTOMY = { keep: 5, isthmus: 14.5, medial: 3, flare: 0.45 };

/** 棘突起縦割で棘突起を椎弓から離す位置: 脊柱管の後壁からの深さと、正中からの幅 (mm)。この骨の L4 の椎弓の厚みに合わせた推定 */
export const SPINOUS_BASE = { depth: 8, half: 8 };

/** 片側進入両側除圧 (laminotomy の overTheTop) で反対側の椎弓の内側を削る量: 正中での深さ・外側の限界 (mm) と、外へ 1 mm につき前へ寄る量 (椎弓の内面の傾き)。推定 */
export const OVER_THE_TOP = { depth: 5, lateral: 13, slope: 0.55 };

/** Ponte 骨切りの V 字: 上位椎の縁 (下終板から下へ)・下位椎の縁 (上終板から下へ) の正中での高さ (椎体高に対する割合) と、外へ 1 mm につき上がる量。推定 (見て合わせた形) */
export const PONTE = { lower: 0.1, upper: 0.1, slope: 0.5 };

/** C1 の後弓を切除する、正中からの幅 (mm)。推定 */
const C1_ARCH_HALF = 12;
/** 椎弓の下部だけを切除するとき (laminectomy の part: "inferior") の上の縁: 下終板からの高さ (椎体高に対する割合)。頭側の椎弓は左右がつながったまま残る。推定 */
export const LAMINA_BRIDGE = 0.28;

/** 分離部 (parsDefect) の裂け目の幅 (mm)。見やすさのための推定 */
export const PARS_GAP = 2;
/** 上位頸椎の骨折 (dens / hangman / jefferson) の骨折線の幅 (mm)。見やすさのための推定 */
export const FRACTURE_GAP = 0.8;
/** 歯突起骨折 (II 型) の高さ: C2 の局所座標 u。歯突起と椎体の境目で、上関節面の内側縁より上 */
const DENS_U = 11.2;
/** 棘突起縦割 (laminoplastyFrench) の正中の割れ目の幅 (mm) */
export const SPLIT_GAP = 1;
/** 棘突起縦割のヒンジに掘る溝の、外側・内側の壁の傾き (度、真後ろから) と深さの上限 (mm)。傾きは合わせて開大角より大きくし、開いたあとも溝が見えるようにする。 */
export const GROOVE = { lateral: 28, medial: 20, depth: 9 };
/** 片開き式で、開く側を全層で切り離す幅 (mm)。推定 */
export const DOOR_GAP = 2.2;
/** 側方からの椎体亜全摘 (corpectomy の side) で残す、前方の殻と反対側の壁の厚み (mm)。推定 */
export const CORPECTOMY_SHELL = { front: 4, far: 6 };

/** 椎弓間の円筒レトラクター: 狙う点 (椎間の高さで、正中からの距離・脊柱管後壁からの前後) と、外へ出ていく向き (左側)。推定 */
export const TUBE = { lateral: 8, back: 2, dir: [0.2, 0.15, -1] as Local };

/** keyhole 椎間孔拡大術の窓: 半径と、椎間の高さからの上下のずれ (mm)。推定 (見て合わせた値) */
export const FORAMINOTOMY = { radius: 5, rise: -2 };

/** tubular: 椎間板の高さ (mm) の目安。円筒の中心は椎間板の中央の高さにある */
const TUBULAR_DISC = 8;

/** 局所座標の平面: l·x + u·y + a·z < k の側が below。 */
export interface CutPlane {
  n: Local;
  k: number;
}
/** 平面で順に分けていく木。葉がその部分のラベル。 */
export type CutTree = PieceLabel | { plane: CutPlane; below: CutTree; above: CutTree };

/** 椎弓形成のヒンジ (左側。片開き式の開く側もここで切る) の位置: 椎弓と外側塊の境目で、脊柱管側の皮質のすぐ後ろ。 */
export function laminaHinge(f: VertebraFrame): { l: number; a: number } {
  return { l: f.laminaHalf * 0.8, a: f.aPost - 0.52 * f.depth };
}

/**
 * 切除を平面の木で表す (three/solid.ts が三角形の途中で切って、断面にふたをする)。
 * 三角形ごとに残す / 除くを選ぶと断面がギザギザになるので、新しい切除も必ずここに平面で書く。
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
  if (cut.kind === "tubular") {
    // 円筒レトラクターをそのまま奥へ延ばした円柱 (十六角柱) の中の骨だけを削る
    const s = cut.side === "R" ? -1 : 1;
    const axis: Local = [s * TUBE.dir[0], TUBE.dir[1], TUBE.dir[2]];
    const disc = cut.part === "superior" ? f.uSup + TUBULAR_DISC / 2 : f.uInf - TUBULAR_DISC / 2;
    const at: Local = [s * TUBE.lateral, disc, f.aCanalPost - TUBE.back];
    const len = Math.hypot(...axis);
    // 軸に直交する 2 方向
    const e1: Local = [axis[2] / Math.hypot(axis[0], axis[2]), 0, -axis[0] / Math.hypot(axis[0], axis[2])];
    const e2: Local = [(axis[1] * e1[2]) / len, (axis[2] * e1[0] - axis[0] * e1[2]) / len, (-axis[1] * e1[0]) / len];
    const planes = Array.from({ length: 16 }, (_, i): CutPlane => {
      const [c, d] = [Math.cos((i * Math.PI) / 8), Math.sin((i * Math.PI) / 8)];
      const n: Local = [c * e1[0] + d * e2[0], c * e1[1] + d * e2[1], c * e1[2] + d * e2[2]];
      return { n, k: n[0] * at[0] + n[1] * at[1] + n[2] * at[2] + (cut.diameter ?? 16) / 2 };
    });
    return region([{ n: [0, 0, 1], k: f.aCanalPost + 3 }, ...planes]);
  }
  if (cut.kind === "dens") {
    // 歯突起だけ (|l| < 6)。両わきの上関節面は残す
    const slab: CutTree = {
      plane: { n: [0, 1, 0], k: DENS_U },
      below: "keep",
      above: { plane: { n: [0, 1, 0], k: DENS_U + FRACTURE_GAP }, below: "removed", above: "upper" },
    };
    return {
      plane: { n: [1, 0, 0], k: -6 },
      below: "keep",
      above: { plane: { n: [1, 0, 0], k: 6 }, below: slab, above: "keep" },
    };
  }
  if (cut.kind === "hangman") {
    // 上関節突起と下関節突起のあいだ (関節突起間部) を、その軸に直角に切る。椎弓と下関節突起は C3 の上に残る
    const n: Local = [0, 0.6, 0.8];
    const at = 0.6 * 0.2 - 0.8 * 11;
    return {
      plane: { n: [0, 0, 1], k: f.aPost - 1 },
      below: { plane: { n, k: at }, below: "lowerSeg", above: { plane: { n, k: at + FRACTURE_GAP }, below: "removed", above: "keep" } },
      above: "keep",
    };
  }
  if (cut.kind === "jefferson") {
    // 前弓は外側塊の付け根、後弓は椎骨動脈溝で折れる。前弓・後弓の正中部は残り、外側塊が外へ動く
    // 折れ口は弓の走る向きに直角に近い斜めの面 (外へ動くと隙間が開く)
    const mass = (s: number, label: PieceLabel, slope: number, k: number, medial: CutTree): CutTree => ({
      plane: { n: [s, 0, slope], k },
      below: medial,
      above: { plane: { n: [s, 0, slope], k: k + FRACTURE_GAP * Math.hypot(1, slope) }, below: "removed", above: label },
    });
    const both = (slope: number, k: number) => mass(1, "flapL", slope, k, mass(-1, "flapR", slope, k, "keep"));
    return { plane: { n: [0, 0, 1], k: -9 }, below: both(0.6, 8.6), above: both(-0.4, 4.2) };
  }
  if (cut.kind === "spinousSplit") {
    return region([{ n: [0, 0, 1], k: f.aCanalPost - SPINOUS_BASE.depth }, { n: [1, 0, 0], k: SPINOUS_BASE.half }, { n: [-1, 0, 0], k: SPINOUS_BASE.half }], {
      plane: { n: [1, 0, 0], k: 0 },
      below: "flapR",
      above: "flapL",
    });
  }
  if (cut.kind === "laminoplastyFrench" || cut.kind === "laminoplastyOpen") {
    const h = laminaHinge(f);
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
    if (cut.kind === "laminoplastyOpen") {
      // 開く側は境目を全層で切り離し、反対側の溝をヒンジにして椎弓を 1 枚で開く
      const s = cut.side === "R" ? -1 : 1;
      const flap: PieceLabel = s > 0 ? "flapL" : "flapR";
      const opening: CutTree = {
        plane: { n: [s, 0, 0], k: h.l - DOOR_GAP },
        below: flap,
        above: { plane: { n: [s, 0, 0], k: h.l }, below: "removed", above: "keep" },
      };
      return { plane: { n: [0, 0, 1], k: h.a + 1.5 }, below: { plane: { n: [s, 0, 0], k: 0 }, below: half(-s, flap), above: opening }, above: "keep" };
    }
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
  const h = f.height;
  const s = cut.side === "R" ? -1 : 1;
  // 椎弓の後ろの面から脊柱管の中まで (脊柱管の前半分・椎体には届かない)
  const behind: CutPlane = { n: [0, 0, 1], k: f.aCanalPost + 3 };
  const arch: CutPlane = { n: [0, 0, 1], k: f.aPost - 1 };
  /** 椎骨の下部 (inferior) か上部 (superior) を、u の深さ d (椎体高に対する割合) まで */
  const level = (inf: number, sup: number): { plane: CutPlane; edge: number; dir: number } =>
    cut.part === "superior"
      ? { plane: { n: [0, -1, 0], k: -(f.uSup - sup * h) }, edge: f.uSup - sup * h, dir: -1 }
      : { plane: { n: [0, 1, 0], k: f.uInf + inf * h }, edge: f.uInf + inf * h, dir: 1 };
  /** 内側 l0 から外側 l1 までの窓。骨に残る側の角を斜めに落として、縁をなだらかなアーチにする (推定: 見て合わせた形) */
  const window = (l0: number, l1: number, lv: ReturnType<typeof level>, round = 0.32): CutPlane[] => {
    const r = Math.min(round * (l1 - l0), 0.3 * h);
    const corner = (l: number, out: number): CutPlane[] =>
      [22.5, 45, 67.5].map((deg) => {
        const [c, d] = [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
        // 角の内側に中心を置いた半径 r の円に接する平面
        const [cl, cu] = [l - out * r, lv.edge - lv.dir * r];
        return { n: [s * out * c, lv.dir * d, 0], k: out * c * cl + lv.dir * d * cu + r };
      });
    return [lv.plane, { n: [-s, 0, 0], k: -l0 }, { n: [s, 0, 0], k: l1 }, ...corner(l0, -1), ...corner(l1, 1)];
  };

  /** 椎弓の後面での縁を保ったまま、前 (奥) へ行くほど外へ広がる面にする */
  const flare = ({ n, k }: CutPlane): CutPlane => ({ n: [n[0], n[1], -LAMINOTOMY.flare], k: k - LAMINOTOMY.flare * (f.aCanalPost - 5) });

  /** 椎弓のいちばん細い所 (関節突起間部) の外縁から 5 mm を残す、切除の外側の縁 */
  const lateralLimit = Math.min(f.laminaHalf, LAMINOTOMY.isthmus) - LAMINOTOMY.keep;

  switch (cut.kind) {
    case "laminectomy": {
      // 腰椎は開窓と同じく関節突起間部の外側を残し、奥 (脊柱管側) ほど広くする
      const spineRegion = regionOf(f.bone);
      // C1 は後弓だけを取る。椎骨動脈が乗る溝 (正中から 15 mm あまり) の手前まで
      if (f.bone === "C1") return region([{ n: [0, 0, 1], k: f.aCanalPost + 9 }, { n: [1, 0, 0], k: cut.halfWidth ?? C1_ARCH_HALF }, { n: [-1, 0, 0], k: cut.halfWidth ?? C1_ARCH_HALF }]);
      const lumbar = spineRegion === "lumbar" && cut.halfWidth === undefined;
      // 頸椎は椎弓形成と同じく、椎弓と外側塊の境目で切る (外側塊はスクリューのために残す)
      const half = cut.halfWidth ?? (lumbar ? lateralLimit : spineRegion === "cervical" ? laminaHinge(f).l : f.laminaHalf);
      const sides: CutPlane[] = [{ n: [1, 0, 0], k: half }, { n: [-1, 0, 0], k: half }];
      // 頸椎の椎弓は外側ほど前にあるので、境目の深さまで取らないと切り残しが脊柱管に残る
      if (spineRegion === "cervical") return region([{ n: [0, 0, 1], k: laminaHinge(f).a + 1.5 }, ...sides]);
      if (!lumbar) return region([behind, ...sides]);
      // 椎弓の後面より後ろ (棘突起) は幅を変えずに丸ごと取り、そこから奥へ広げる
      const lower = cut.part === "inferior" ? [level(LAMINA_BRIDGE, 0).plane] : [];
      return { plane: { n: [0, 0, 1], k: f.aCanalPost - 5 }, below: region([...lower, ...sides]), above: region([behind, ...lower, ...sides.map(flare)]) };
    }
    case "hemilaminectomy":
      return region([behind, { n: [0, 0, -1], k: -(f.aCanalPost - 11) }, { n: [-s, 0, 0], k: 1 }, { n: [s, 0, 0], k: f.laminaHalf }]);
    case "laminotomy":
      // 棘突起は残す
      // 外側は、椎弓のいちばん細い所 (関節突起間部) の外縁から 5 mm を残す。奥 (脊柱管側) ほど広いトランペット形
      if (cut.midline) {
        // 左右をつないだ 1 つの窓。縦割した棘突起は、切り離した面のすぐ後ろから残す (面を重ねると切り口が乱れるので少しずらす)
        const lateral = window(LAMINOTOMY.medial, lateralLimit, level(0.33, 0.2), 0.45).filter((p) => p.n[0] * s >= 0).map(flare);
        const mirrored = lateral.filter((p) => p.n[0] !== 0).map((p): CutPlane => ({ n: [-p.n[0], p.n[1], p.n[2]], k: p.k }));
        return region([behind, { n: [0, 0, -1], k: -(f.aCanalPost - SPINOUS_BASE.depth - 0.3) }, ...lateral, ...mirrored]);
      }
      if (cut.overTheTop) {
        // 進入側は全層の窓。正中から反対側は、棘突起の付け根をくぐって椎弓の内側 (脊柱管側) だけを削り、後面は残す
        const { slope, depth, lateral } = OVER_THE_TOP;
        const near = window(LAMINOTOMY.medial, lateralLimit, level(0.33, 0.2), 0.45).filter((p) => p.n[0] * s > 0 || p.n[0] === 0).map(flare);
        return {
          plane: { n: [s, 0, 0], k: LAMINOTOMY.medial },
          below: region([
            // 椎弓の内面は外へ行くほど前にあるので、前後の面とも外へ slope だけ前へ傾ける
            { n: [s * slope, 0, 1], k: f.aCanalPost + 3 },
            { n: [-s * slope, 0, -1], k: -(f.aCanalPost - depth) },
            level(0.33, 0.2).plane,
            { n: [-s, 0, 0], k: lateral },
          ]),
          above: region([behind, { n: [0, 0, -1], k: -(f.aCanalPost - 13) }, ...near]),
        };
      }
      return region([behind, { n: [0, 0, -1], k: -(f.aCanalPost - 13) }, ...window(LAMINOTOMY.medial, lateralLimit, level(0.33, 0.2), 0.45).map(flare)]);
    case "facetectomy":
      // 下位椎では上関節突起の先 (終板より上) だけ。椎弓根の上縁・スクリューの刺入部・横突起は残す
      return region([arch, ...window(f.laminaHalf * 0.55, cut.part === "superior" ? f.laminaHalf + 8 : f.laminaHalf * 2, level(0.35, -0.04))]);
    case "ponte": {
      // 後ろから見て V 字 (正中がいちばん尾側で、外側の椎間孔へ向かって上がる)。椎弓根と横突起は残す
      const up = cut.part !== "superior";
      const edge = up ? f.uInf - PONTE.lower * h : f.uSup - PONTE.upper * h;
      const half = (t: number): CutTree => region([{ n: up ? [-t * PONTE.slope, 1, 0] : [t * PONTE.slope, -1, 0], k: up ? edge : -edge }, { n: [t, 0, 0], k: f.laminaHalf + 9 }]);
      return region([arch], { plane: { n: [1, 0, 0], k: 0 }, below: half(-1), above: half(1) });
    }
    case "pso": {
      // 前縁を頂点にした楔と、椎弓根より後ろ
      const slope = Math.tan((((cut.angle ?? 30) / 2) * Math.PI) / 180);
      const uc = (f.uSup + f.uInf) / 2 + 0.1 * h;
      const lip = slope * (f.aAnt + 1);
      return {
        plane: arch,
        below: "removed",
        above: {
          plane: { n: [0, 1, slope], k: uc + lip },
          below: { plane: { n: [0, -1, slope], k: -uc + lip }, below: "removed", above: "keep" },
          above: "upper",
        },
      };
    }
    case "chance":
      return { plane: { n: [0, 1, 0], k: (f.uSup + f.uInf) / 2 + 0.05 * h }, below: "keep", above: "upper" };
    case "corpectomy": {
      if (cut.side) {
        // 側方から: 進入側の壁ごと中を切除し、前方の殻と反対側の壁を残す
        return region([{ n: [0, 0, -1], k: -(f.aPost - 1) }, { n: [0, 0, 1], k: f.aAnt - CORPECTOMY_SHELL.front }, { n: [-s, 0, 0], k: f.halfWidth - CORPECTOMY_SHELL.far }]);
      }
      const half = cut.halfWidth ?? f.halfWidth * 1.3;
      return region([{ n: [0, 0, -1], k: -(f.aPost - 1) }, { n: [1, 0, 0], k: half }, { n: [-1, 0, 0], k: half }]);
    }
    case "vcr":
      return "removed";
    default:
      return null;
  }
}

/** すべての平面の below 側 (凸の領域) を inside、ほかを残す木。 */
function region(planes: CutPlane[], inside: CutTree = "removed"): CutTree {
  return planes.reduceRight<CutTree>((tree, plane) => ({ plane, below: tree, above: "keep" }), inside);
}

function labelInTree(tree: CutTree, [l, u, a]: Local): PieceLabel {
  let t = tree;
  while (typeof t !== "string") t = t.plane.n[0] * l + t.plane.n[1] * u + t.plane.n[2] * a < t.plane.k ? t.below : t.above;
  return t;
}

export function classifyPoint(cut: CutSpec, f: VertebraFrame, p: Vec3): PieceLabel {
  const tree = cutTree(cut, f);
  return tree ? labelInTree(tree, toLocal(f, p)) : "keep";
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

/** 骨切り (PSO / Chance)・歯突起骨折で上の部分が回る軸とずれ。angle は屈曲が正 (PSO は負)。 */
export function osteotomyHinge(cut: CutSpec, f: VertebraFrame): { hinge: Vec3; flexion: number; shift?: Vec3 } | null {
  if (cut.kind === "pso") return { hinge: fromLocal(f, [0, (f.uSup + f.uInf) / 2 + 0.1 * f.height, f.aAnt + 1]), flexion: -(cut.angle ?? 30) };
  if (cut.kind === "chance") return { hinge: fromLocal(f, [0, (f.uSup + f.uInf) / 2, f.aAnt]), flexion: cut.angle ?? 15 };
  if (cut.kind === "dens") return { hinge: fromLocal(f, [0, DENS_U + FRACTURE_GAP, -1.5]), flexion: cut.angle ?? 0, shift: dirFromLocal(f, [0, 0, cut.displacement ?? 0]) };
  return null;
}

/** 椎弓形成で開く椎弓のヒンジ。回転は frame.up まわり、angle の符号つき。Jefferson 骨折の外側塊は回さずに shift だけ動かす。 */
export function laminoplastyHinges(cut: CutSpec, f: VertebraFrame): { label: "flapL" | "flapR"; hinge: Vec3; rotation: number; shift?: Vec3 }[] {
  const ang = cut.angle ?? 35;
  if (cut.kind === "laminoplastyOpen") {
    const s = cut.side === "R" ? -1 : 1;
    const h = laminaHinge(f);
    // 開く側の反対にヒンジ。開く側の縁が後方へ回る。
    return [{ label: s > 0 ? "flapL" : "flapR", hinge: fromLocal(f, [-s * h.l, 0, h.a]), rotation: s * ang }];
  }
  if (cut.kind === "spinousSplit") {
    // 付け根を中心に、先が外を向くように倒しながら外へよける
    return ([["flapL", 1], ["flapR", -1]] as const).map(([label, s]) => ({
      label,
      hinge: fromLocal(f, [0, 0, f.aCanalPost - SPINOUS_BASE.depth]),
      rotation: -s * (cut.angle ?? 0),
      shift: dirFromLocal(f, [s * (cut.displacement ?? 0), 0, 0]),
    }));
  }
  if (cut.kind === "jefferson") {
    return ([["flapL", 1], ["flapR", -1]] as const).map(([label, s]) => ({
      label,
      hinge: fromLocal(f, [s * 17, 0, 5]),
      rotation: 0,
      shift: dirFromLocal(f, [s * (cut.displacement ?? 0), 0, 0]),
    }));
  }
  if (cut.kind === "laminoplastyFrench") {
    const h = laminaHinge(f);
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
