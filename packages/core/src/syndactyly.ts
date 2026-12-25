import type { Local } from "./anatomy";

/**
 * 中指と環指の合指症の皮膚。座標は前腕の座標系 (l: 橈側, u: 近位, a: 掌側) で、皮膚の厚み・指間の深さ・皮弁の形は推定。
 * normal: 正常の指間、incomplete: 途中まで、complete: 指の先まで皮膚でつながる、complex: 末節骨もつながる、
 * marked: 切る線を描いた、separated: 切り離して皮弁を起こした、closed: 皮弁と植皮で覆った
 */
export type SyndactylyStage = "normal" | "incomplete" | "complete" | "complex" | "marked" | "separated" | "closed";
export type SkinKind = "skin" | "nail" | "raw" | "flap" | "graft" | /** 爪の下の爪床 */ "bed";
export interface SkinMesh {
  positions: Local[];
  kinds: SkinKind[];
  index: number[];
}

/** 指の骨の中心 (近位から指先へ)。左手の骨のメッシュから読んだ */
const MIDDLE: Local[] = [[-12.5, -118, 9], [-12.8, -130, 12], [-13, -142, 15], [-13.2, -152, 18], [-13.2, -162, 21.5], [-13, -172, 26.5], [-13, -180, 30], [-13, -190, 34.5], [-13, -198, 42], [-13, -206, 48], [-13, -214, 54], [-13, -217.5, 57]];
const RING: Local[] = [[-30.5, -114, 10], [-31.5, -124, 12.5], [-32.3, -134, 15.5], [-33.5, -143, 17.5], [-35, -151, 20.5], [-36, -159, 26], [-36.3, -167, 29.5], [-36.8, -175, 33], [-37.6, -183, 40], [-37.8, -191, 47], [-38, -199, 54], [-38, -202, 56.5]];
const FINGERS = [MIDDLE, RING];

const sub = (a: Local, b: Local): Local => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const unit = (v: Local): Local => {
  const n = Math.hypot(...v);
  return [v[0] / n, v[1] / n, v[2] / n];
};
const cross = (a: Local, b: Local): Local => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** 指の中心線の、割合 t (0: 近位、1: 指先) の位置・橈側の向き・背側の向き・皮膚の半径 */
export function fingerAt(finger: 0 | 1, t: number): { c: Local; radial: Local; dorsal: Local; r: number } {
  const q = FINGERS[finger];
  const at = (x: number): Local => {
    const k = Math.min(q.length - 1.0001, Math.max(0, x * (q.length - 1)));
    const [i, f] = [Math.floor(k), k % 1];
    const [p0, p1, p2, p3] = [q[Math.max(0, i - 1)], q[i], q[i + 1], q[Math.min(q.length - 1, i + 2)]];
    return [0, 1, 2].map((j) => p1[j] + 0.5 * f * (p2[j] - p0[j] + f * (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j] + f * (3 * (p1[j] - p2[j]) + p3[j] - p0[j])))) as Local;
  };
  const along = unit(sub(at(Math.min(1, t + 0.02)), at(Math.max(0, t - 0.02))));
  const dorsal = unit(cross(along, [1, 0, 0]));
  const radial = unit(cross(dorsal, along));
  const tip = Math.max(0, (t - 0.88) / 0.12);
  const r = (10.4 - 1.9 * Math.min(1, t / 0.5) - 0.3 * t) * Math.sqrt(Math.max(0, 1 - tip * tip));
  const c = at(t);
  return { c, radial, dorsal: dorsal[2] < 0 ? dorsal : (dorsal.map((x) => -x) as Local), r };
}

/** 指間 (皮膚のつながり) の先の位置 (割合 t)。正常は基節骨の中ほど */
export const WEB_LEVEL: Record<SyndactylyStage, number> = { normal: 0.3, incomplete: 0.6, complete: 0.985, complex: 0.985, marked: 0.985, separated: 0.2, closed: 0.27 };

/** 2 本の指の間の、背側 (up: 1) か掌側 (up: -1) の皮膚の面の点。x: 0 が中指の中心、1 が環指の中心 */
export function betweenPoint(x: number, t: number, up: 1 | -1, off = 0): Local {
  const [a, b] = [fingerAt(0, t), fingerAt(1, t)];
  const mix = (p: Local, q: Local) => p.map((v, i) => v * (1 - x) + q[i] * x) as Local;
  const c = mix(a.c, b.c);
  const d = unit(mix(a.dorsal, b.dorsal));
  const r = a.r * (1 - x) + b.r * x;
  const gap = Math.hypot(...sub(a.c, b.c)) * Math.min(x, 1 - x);
  const h = Math.max(0.74 * r, Math.sqrt(Math.max(0, r * r - gap * gap))) + off;
  return c.map((v, i) => v + d[i] * h * up) as Local;
}

/** 背側の四角い皮弁: 左右の縁の位置 (2 本の指の中心の間を 0〜1 とする) と、付け根の高さ */
const FLAP = { x: 0.22, t: 0.06 };

/** 指の向かい合う面のうち、のこぎりの歯の形に入れ替わる皮弁 (もとの皮膚) か、植皮か */
const sutured = (t: number, side: number): SkinKind => {
  const k = (t - 0.27) / 0.17;
  const tooth = Math.abs((((k % 1) + 1) % 1) * 2 - 1);
  return side > tooth ? "graft" : "skin";
};

type Grid = (rows: number, cols: number, at: (i: number, j: number) => { p: Local; kind: SkinKind }, closed: boolean) => void;

/** 格子の面を足していく入れ物。closed: 列の端どうしをつなぐ (筒) */
export function skinBuilder(): { out: SkinMesh; grid: Grid } {
  const out: SkinMesh = { positions: [], kinds: [], index: [] };
  const grid: Grid = (rows, cols, at, closed) => {
    const base = out.positions.length;
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
      const { p, kind } = at(i, j);
      out.positions.push(p);
      out.kinds.push(kind);
    }
    for (let i = 0; i + 1 < rows; i++) for (let j = 0; j < (closed ? cols : cols - 1); j++) {
      const [a, b, c, d] = [i * cols + j, i * cols + ((j + 1) % cols), (i + 1) * cols + j, (i + 1) * cols + ((j + 1) % cols)].map((x) => x + base);
      out.index.push(a, c, b, b, c, d);
    }
  };
  return { out, grid };
}

/** 2 本の指の間の、割合 web までの皮膚のつながり。先の縁は U 字にへこむ */
export function webSheet(grid: Grid, web: number, kindAt: (x: number, t: number, up: 1 | -1) => SkinKind = () => "skin"): void {
  const [along, across] = [120, 24];
  for (const up of [1, -1] as const) grid(along, across + 1, (i, j) => {
    const x = j / across;
    const end = web - (web > 0.9 ? 0 : 0.05 * Math.sin(Math.PI * x));
    const v = i / (along - 1);
    const t = v * end;
    const thin = Math.sqrt(Math.max(0, 1 - Math.max(0, (v - 0.9) / 0.1) ** 2));
    // 指の筒と重なる所は、わずかに内側へ置いて筒の面を見せる
    const [s, mid] = [betweenPoint(x, t, up, -0.5), betweenPoint(x, t, up === 1 ? -1 : 1, -0.5)];
    return { p: s.map((w, k) => (w + mid[k]) / 2 + ((w - mid[k]) / 2) * thin) as Local, kind: kindAt(x, t, up) };
  }, false);
}

/** 皮膚の面。2 本の指の筒と、その間のつながり */
export function syndactylySkin(stage: SyndactylyStage): SkinMesh {
  const { out, grid } = skinBuilder();
  const [rows, cols] = [260, 120];
  const web = WEB_LEVEL[stage];
  for (const finger of [0, 1] as const) grid(rows, cols, (i, j) => {
    const t = i / (rows - 1);
    const f = fingerAt(finger, t);
    const q = (j * 2 * Math.PI) / cols;
    // q = 0 が橈側、90° が背側
    const p = f.c.map((v, k) => v + f.r * (Math.cos(q) * f.radial[k] + 0.94 * Math.sin(q) * f.dorsal[k])) as Local;
    const facing = finger === 0 ? -Math.cos(q) : Math.cos(q);
    let kind: SkinKind = Math.sin(q) > 0.62 && t > 0.8 && t < 0.95 ? "nail" : "skin";
    // 背側の四角い皮弁の範囲 (2 本の指の中心の間を 0〜1 として測る)
    const x = (facing * f.r) / Math.hypot(...sub(fingerAt(0, t).c, fingerAt(1, t).c));
    const inFlap = Math.sin(q) > 0 && x > FLAP.x && t > FLAP.t;
    if ((stage === "separated" || stage === "closed") && t > web && t < 0.95 && facing > 0.3) kind = stage === "separated" ? "raw" : sutured(t, (facing - 0.3) / 0.7);
    if (stage === "closed" && inFlap && t < web) kind = "flap";
    if (stage === "separated" && inFlap && t <= web) kind = "raw";
    return { p, kind };
  }, true);
  webSheet(grid, web, (x, t, up) => (stage === "closed" && up === 1 && x > FLAP.x && x < 1 - FLAP.x && t > FLAP.t ? "flap" : stage === "separated" && t > FLAP.t ? "raw" : "skin"));
  return out;
}

/** 背側の切る線: 指間を作る四角い皮弁と、そこから指先までのジグザグ */
export function incisionLines(): Local[][] {
  const on = (x: number, t: number) => betweenPoint(x, t, 1, 0.4);
  const line = (a: [number, number], b: [number, number]) => Array.from({ length: 13 }, (_, i) => on(a[0] + ((b[0] - a[0]) * i) / 12, a[1] + ((b[1] - a[1]) * i) / 12));
  const corners: [number, number][] = [[FLAP.x, FLAP.t], [FLAP.x, 0.3], [1 - FLAP.x, 0.3], [1 - FLAP.x, FLAP.t]];
  const zigzag: [number, number][] = [[0.5, 0.3], [0.05, 0.42], [0.95, 0.54], [0.05, 0.66], [0.95, 0.78], [0.5, 0.86], [0.5, 0.97]];
  return [corners, zigzag].map((q) => q.slice(1).flatMap((b, i) => line(q[i], b).slice(i ? 1 : 0)));
}

/** 起こした四角い皮弁 (付け根は近位)。[行][列] の点 */
export function raisedFlap(): Local[][] {
  return Array.from({ length: 14 }, (_, i) => Array.from({ length: 11 }, (_, j) => {
    const x = FLAP.x + ((1 - 2 * FLAP.x) * j) / 10;
    const v = i / 13;
    // 付け根から先へ、背側へ反り上がる
    const base = betweenPoint(x, FLAP.t + 0.1 * v, 1, 0.3);
    const d = fingerAt(0, FLAP.t).dorsal;
    return base.map((w, k) => w + d[k] * 17 * v ** 1.4) as Local;
  }));
}

/** 骨もつながる型で、2 本の末節骨をつなぐ骨の両端と太さ */
export const BONE_BRIDGE: { from: Local; to: Local; radius: number } = { from: [-13, -205, 48], to: [-37.8, -192, 48], radius: 3.4 };
