import type { Local } from "./anatomy";
import type { FractureSpec } from "./scene";
import type { Side } from "./types";
import { betweenPoint, fingerAt, skinBuilder, type SkinKind, type SkinMesh, webSheet } from "./syndactyly";

/**
 * 絞扼輪症候群の、中指と環指の皮膚。座標は syndactyly.ts と同じ。輪の位置と深さ、むくみの太さ、切る幅、縫う線の形は推定。
 * Patterson 分類: ring (輪だけ)、edema (先のむくみ)、fused (先の癒合)、amputated (切断)。
 * 手術: marked (切る線)、opened (橈側の半周を切り取る)、first (橈側を縫う)、closed (残りの半周も縫う)
 */
export type ConstrictionStage = "normal" | "ring" | "edema" | "fused" | "amputated" | "marked" | "opened" | "first" | "closed";

/** 輪の位置 (指の中心線の割合。中節骨の中ほど) と、切り取る幅の半分 */
export const RING_AT = 0.67;
const HALF_BAND = 0.032;
/** 切断の型で、骨と皮膚が終わる位置 */
const STUMP = { bone: 0.65, skin: 0.72 };
/** 先の癒合の型で、2 本の指がつながる範囲。付け根の側にはすき間が残る */
export const FUSED: [number, number] = [0.77, 0.975];

const SWELLING: Partial<Record<ConstrictionStage, number>> = { edema: 0.34, marked: 0.34, opened: 0.34, first: 0.22, closed: 0.08 };
const DEPTH: Partial<Record<ConstrictionStage, number>> = { ring: 0.24, edema: 0.3, fused: 0.2, marked: 0.3, opened: 0.3, first: 0.3 };

const smooth = (a: number, b: number, x: number) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

/** 正常の皮膚の半径に掛ける割合。q: 0 が橈側、90° が背側 */
export function girth(stage: ConstrictionStage, finger: 0 | 1, t: number, q: number): number {
  if (finger === 0 && stage !== "fused") return 1;
  const d = t - RING_AT;
  const radial = smooth(-0.15, 0.15, Math.cos(q));
  const depth = (DEPTH[stage] ?? 0) * (stage === "first" ? 1 - radial : 1);
  const groove = depth * Math.exp(-((d / 0.017) ** 2));
  const cut = stage === "opened" && Math.abs(d) < HALF_BAND ? 0.24 * radial : 0;
  return (1 + (SWELLING[stage] ?? 0) * smooth(0.004, 0.07, d) * (1 - 0.45 * smooth(0.8, 0.98, t))) * (1 - Math.max(groove, cut));
}

const surface = (stage: ConstrictionStage, finger: 0 | 1, t: number, q: number, off = 0): Local => {
  const f = fingerAt(finger, t);
  let r = f.r * girth(stage, finger, t, q);
  // 断端は丸く閉じる
  if (stage === "amputated" && finger === 1) r *= Math.sqrt(Math.max(0, 1 - Math.max(0, (t - STUMP.skin + 0.07) / 0.07) ** 2));
  return f.c.map((v, k) => v + (r + off) * (Math.cos(q) * f.radial[k] + 0.94 * Math.sin(q) * f.dorsal[k])) as Local;
};

export function constrictionSkin(stage: ConstrictionStage): SkinMesh {
  const { out, grid } = skinBuilder();
  const [rows, cols] = [300, 120];
  for (const finger of [0, 1] as const) grid(rows, cols, (i, j) => {
    const cutOff = stage === "amputated" && finger === 1;
    const t = (i / (rows - 1)) * (cutOff ? STUMP.skin : 1);
    const q = (j * 2 * Math.PI) / cols;
    let kind: SkinKind = Math.sin(q) > 0.62 && t > 0.8 && t < 0.95 ? "nail" : "skin";
    if (stage === "opened" && finger === 1 && Math.abs(t - RING_AT) < HALF_BAND && Math.cos(q) > 0) kind = "raw";
    return { p: surface(stage, finger, t, q), kind };
  }, true);
  webSheet(grid, 0.3);
  if (stage === "fused") for (const up of [1, -1] as const) grid(80, 25, (i, j) => {
    const [x, v] = [j / 24, i / 79];
    const t = FUSED[0] + v * (FUSED[1] - FUSED[0]) + 0.03 * Math.sin(Math.PI * x) * (1 - v);
    // 両端の縁を丸く閉じる
    const thin = Math.sqrt(Math.max(0, 1 - Math.max(0, Math.abs(2 * v - 1) * 1.12 - 0.12) ** 2));
    const [s, other] = [betweenPoint(x, t, up, -0.5), betweenPoint(x, t, up === 1 ? -1 : 1, -0.5)];
    return { p: s.map((w, k) => (w + other[k]) / 2 + ((w - other[k]) / 2) * thin) as Local, kind: "skin" };
  }, false);
  return out;
}

/** 皮膚に描く線。marked: 輪の両わきの切る線、first・closed: 縫った線 (指の横は Z 形成術でジグザグ) */
export function constrictionLines(stage: ConstrictionStage): Local[][] {
  const around = (at: (q: number) => number, from: number, to: number) => Array.from({ length: 97 }, (_, i) => {
    const q = from + ((to - from) * i) / 96;
    return surface(stage, 1, at(q), q, 0.25);
  });
  if (stage === "marked") return [-1, 1].map((s) => around(() => RING_AT + s * HALF_BAND, 0, 2 * Math.PI));
  if (stage !== "first" && stage !== "closed") return [];
  // 指の横 (橈側・尺側) を中心に、三角の皮弁を入れ替えた跡
  const zigzag = (q: number) => {
    const side = Math.min(Math.abs(Math.atan2(Math.sin(q), Math.cos(q))), Math.abs(Math.atan2(Math.sin(q - Math.PI), Math.cos(q - Math.PI))));
    const k = side / (Math.PI / 3);
    if (k > 1) return RING_AT;
    const signed = Math.sin(q) * Math.cos(q) > 0 ? k : -k;
    const wave = Math.abs((((signed * 1.5 + 0.25) % 1) + 1) % 1 * 2 - 1) * 2 - 1;
    return RING_AT + 0.045 * wave * Math.min(1, (1 - k) * 4);
  };
  return [around(zigzag, -Math.PI / 2, stage === "first" ? Math.PI / 2 : 1.5 * Math.PI)];
}

/** 切断の型の、中節骨の途中から先がない環指の骨 */
export function amputatedRing(side: Side): FractureSpec {
  const [a, b] = [fingerAt(1, STUMP.bone - 0.02).c, fingerAt(1, STUMP.bone + 0.02).c];
  const d = Math.hypot(...b.map((x, k) => x - a[k]));
  const n = b.map((x, k) => (x - a[k]) / d) as Local;
  const c = fingerAt(1, STUMP.bone).c;
  return { bone: `finger4_${side}`, frame: `metacarpal4_${side}`, osteotomy: true, fragments: [{ planes: [{ n, k: n[0] * c[0] + n[1] * c[1] + n[2] * c[2] }], removed: true }, { planes: [] }] };
}
