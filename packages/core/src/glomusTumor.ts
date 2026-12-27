import type { Local } from "./anatomy";
import type { Landmark } from "./types";
import { fingerAt, skinBuilder, type SkinKind, type SkinMesh } from "./syndactyly";

/**
 * 環指の爪の下のグロムス腫瘍。座標は syndactyly.ts と同じ。爪と爪床の形、腫瘍の位置、切る長さは推定。
 * normal: 正常、tumor: 腫瘍、exposed: 爪を外した、opened: 爪床を縦に切り開いた、excised: 腫瘍を取った、repaired: 爪床を縫って爪を戻した
 */
export type GlomusStage = "normal" | "tumor" | "exposed" | "opened" | "excised" | "repaired";

/** 環指の指先 (皮膚の先。骨の先より数 mm 遠位)。atlas 座標 */
export const FINGERTIP_LANDMARKS: Landmark[] = [
  { id: "finger4_tip_L", bone: "finger4_L", name_en: "Tip of the ring finger, left", name_ja: "環指の指先(左)", position: [250.5, -147.7, 113.8], method: "auto" },
  { id: "finger4_tip_R", bone: "finger4_R", name_en: "Tip of the ring finger, right", name_ja: "環指の指先(右)", position: [-249, -148.2, 113.4], method: "auto" },
];

/** 爪の範囲 (指の中心線の割合と、背側の真ん中からの角度) */
const NAIL = { from: 0.84, to: 0.965, half: 0.95 };
/** 爪床を切り開く範囲。width は開いたときの半分の幅 (角度) */
const SLIT = { from: 0.832, to: 0.925, width: 0.3 };
/** 腫瘍の直径の平均は 3.8〜6.1 mm と報告されている */
const TUMOR = { t: 0.872, radius: 2.3, rise: 1 };
/** 外した爪を置く位置 (橈側と遠位へ) */
const ASIDE = { side: 21, along: 6 };

const point = (t: number, q: number, off: number): Local => {
  const f = fingerAt(1, t);
  return f.c.map((v, k) => v + (f.r + off) * (Math.sin(q) * f.radial[k] + 0.94 * Math.cos(q) * f.dorsal[k])) as Local;
};

/** 環指の皮膚 (中節から先) と爪床。q: 0 が背側の真ん中、+ が橈側 */
export function glomusSkin(stage: GlomusStage): SkinMesh {
  const { out, grid } = skinBuilder();
  const [rows, cols] = [420, 420];
  const open = stage === "opened" || stage === "excised";
  grid(rows, cols, (i, j) => {
    const t = 0.42 + (0.58 * i) / (rows - 1);
    // 縦に切った所は、両わきへ開いて底が見える
    const k = (t - SLIT.from) / (SLIT.to - SLIT.from);
    const half = open && k > 0 && k < 1 ? SLIT.width * Math.sin(Math.PI * k) ** 0.8 : 0;
    // 真ん中の列を傷の縁に沿わせて、縁をぎざぎざにしない
    const u = ((j - cols / 2) * 2 * Math.PI) / cols;
    const m = open ? Math.max(half, 0.004) : SLIT.width;
    const q = Math.abs(u) < SLIT.width ? (u * m) / SLIT.width : Math.abs(u) < 0.75 ? Math.sign(u) * (0.75 - ((0.75 - Math.abs(u)) * (0.75 - m)) / (0.75 - SLIT.width)) : u;
    const bed = t > NAIL.from && t < NAIL.to && Math.abs(q) < NAIL.half;
    const inSlit = Math.abs(q) < half - 1e-6;
    let kind: SkinKind = "skin";
    if (bed) kind = "bed";
    if (inSlit) kind = "raw";
    return { p: point(t, q, inSlit ? -4.2 * Math.sqrt(1 - (q / half) ** 2) : bed ? -0.4 : 0), kind };
  }, true);
  return out;
}

/** 爪の板。[行][列] の点。aside: 外して、わきに置いた位置 */
export function nailPlate(aside: boolean): Local[][] {
  const f = fingerAt(1, 0.86);
  const along = [0, 1, 2].map((k) => fingerAt(1, 0.9).c[k] - fingerAt(1, 0.82).c[k]);
  const n = Math.hypot(...along);
  return Array.from({ length: 25 }, (_, i) => Array.from({ length: 25 }, (_, j) => {
    const v = i / 24;
    const p = point(NAIL.from + (NAIL.to - 0.01 - NAIL.from) * v, NAIL.half * 0.97 * ((2 * j) / 24 - 1), 0.5);
    return aside ? (p.map((x, k) => x + ASIDE.side * f.radial[k] + (ASIDE.along * along[k]) / n) as Local) : p;
  }));
}

export function glomusTumor(): { center: Local; radius: number } {
  return { center: point(TUMOR.t, 0, -TUMOR.radius - TUMOR.rise), radius: TUMOR.radius };
}

/** 爪床を縫った縦の線と、横の糸 */
export function bedSuture(): Local[][] {
  const at = (k: number) => SLIT.from + (SLIT.to - SLIT.from) * k;
  return [Array.from({ length: 15 }, (_, i) => point(at(i / 14), 0, -0.3)), ...[0.12, 0.31, 0.5, 0.69, 0.88].map((k) => [-0.16, -0.08, 0, 0.08, 0.16].map((q) => point(at(k), q, 0)))];
}
