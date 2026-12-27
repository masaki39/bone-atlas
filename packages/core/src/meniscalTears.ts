/**
 * 半月板の裂け方の型 (ISAKOS 分類の 6 つ)。内側半月板を、外縁に沿う番号 t・幅の割合 f (0 外縁〜1 内縁)・厚みの割合 level で分けた部分にする。
 * 裂ける位置・長さ・開き・ずれの量は推定
 */
export type MeniscalTear = "none" | "longitudinal" | "horizontal" | "radial" | "verticalFlap" | "horizontalFlap" | "complex" | /** 弁だけを切り取った (縁に段が残る) */ "flapRemoved" | /** 段をならした */ "contoured";
/** f は 0〜1。inward: 関節の中央へずれた量、lift: 浮いた量 (mm) */
export interface TearPoint { t: number; f: number; inward: number; lift: number; }
/** rows[弧に沿う番号][幅の番号]。low・high は厚みのどこからどこまでか */
export interface TearPiece { rows: TearPoint[][]; low: number; high: number; red: boolean; /** となりの部分とつながる側 (s・e: 弧の初めと終わり、o・i: 外縁と内縁の側)。面を張らないので継ぎ目の線が出ない */ joined: string; }

const LAST = 10;
const [ALONG, ACROSS] = [36, 8];
/** つながっている部分どうしは少し重ねて、すき間が出ないようにする */
const LAP = 0.04;
const smooth = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
const hump = (t: number, a: number, b: number) => (t <= a || t >= b ? 0 : Math.sin((Math.PI * (t - a)) / (b - a)));
type Edge = number | ((x: number) => number);
const val = (e: Edge, x: number) => (typeof e === "number" ? e : e(x));

interface PieceOptions { low?: number; high?: number; red?: boolean; joined?: string; move?: (t: number, f: number) => { inward?: number; lift?: number }; }
/** t0・t1 が f の関数なら放射状の縁、f0・f1 が t の関数なら縦の縁になる */
function piece(t0: Edge, t1: Edge, f0: Edge, f1: Edge, { low = 0, high = 1, red = false, joined = "", move }: PieceOptions = {}): TearPiece {
  const rows = Array.from({ length: ALONG + 1 }, (_, i) => Array.from({ length: ACROSS + 1 }, (_, j): TearPoint => {
    const [u, v] = [i / ALONG, j / ACROSS];
    // 縁の片方だけが関数になる使い方なので、先に決まる方から求める
    const byWidth = typeof t0 === "function" || typeof t1 === "function";
    const f = byWidth ? val(f0, 0) + (val(f1, 0) - val(f0, 0)) * v : 0;
    const t = val(t0, f) + (val(t1, f) - val(t0, f)) * u;
    const g = byWidth ? f : val(f0, t) + (val(f1, t) - val(f0, t)) * v;
    const m = move?.(t, g);
    return { t, f: g, inward: m?.inward ?? 0, lift: m?.lift ?? 0 };
  }));
  return { rows, low, high, red, joined };
}

/** 放射状の裂け目の片側の縁 (内縁へ向かって開く) */
const notch = (center: number, depth: number, half: number, sign: number, extra = 0) => (f: number) => center + sign * Math.max(0, (f - depth) / (1 - depth)) * (half + extra);

export function meniscalTearPieces(tear: MeniscalTear): TearPiece[] {
  if (tear === "none") return [piece(0, LAST, 0, 1)];
  if (tear === "longitudinal") {
    const [a, b, mid] = [4.6, 9.4, 0.48];
    const at = (k: number) => (t: number) => mid + k * hump(t, a, b);
    return [piece(0, a + LAP, 0, 1, { joined: "e" }), piece(b - LAP, LAST, 0, 1, { joined: "s" }), piece(a, b, 0, at(-0.16), { joined: "sei" }), piece(a, b, at(-0.16), at(-0.08), { red: true, joined: "seo" }), piece(a, b, at(0.08), at(0.16), { red: true, joined: "sei" }), piece(a, b, at(0.16), 1, { joined: "seo" })];
  }
  if (tear === "radial") {
    const e = (sign: number, extra = 0) => notch(6.9, 0.2, 0.42, sign, extra);
    return [piece(0, e(-1, 0.16), 0, 1, { joined: "e" }), piece(e(-1, 0.16), e(-1), 0, 1, { red: true }), piece(e(1), e(1, 0.16), 0, 1, { red: true }), piece(e(1, 0.16), LAST, 0, 1, { joined: "s" })];
  }
  if (tear === "verticalFlap") {
    const [a, b] = [5.9, 8.4];
    const cut = (t: number) => 0.42 + 0.58 * (1 - smooth((t - a) / (b - a) + 0.02)) ** 1.6;
    const move = (t: number) => ({ inward: 4.5 * (1 - smooth((t - a) / (b - a))), lift: 1.2 * (1 - smooth((t - a) / (b - a))) });
    return [piece(0, a + LAP, 0, 1, { joined: "e" }), piece(a, b, 0, (t) => cut(t) - 0.07, { joined: "sei" }), piece(a, b, (t) => cut(t) - 0.07, cut, { red: true, joined: "seo" }), piece(b, LAST, 0, 1, { joined: "s" }), piece(a, b, cut, 1, { red: true, joined: "e", move })];
  }
  if (tear === "flapRemoved") {
    const [a, b] = [5.9, 8.4];
    const cut = (t: number) => 0.42 + 0.58 * (1 - smooth((t - a) / (b - a) + 0.02)) ** 1.6;
    // 弁の付け根 (うしろの端) まで取ると段が残る
    return [piece(0, a + LAP, 0, 1, { joined: "e" }), piece(a, b, 0, (t) => cut(t) - 0.07, { joined: "sei" }), piece(a, b, (t) => cut(t) - 0.07, cut, { red: true, joined: "seo" }), piece(b, b + 0.1, 0.35, 1, { red: true, joined: "e" }), piece(b - LAP, LAST, 0, 1, { joined: "s" })];
  }
  if (tear === "contoured") {
    // 裂けた範囲より広く、内縁をゆるい弧にする。外縁の 4 割の幅は残る
    const [a, b, c] = [3.4, 9.6, 7.9];
    const edge = (t: number) => 1 - 0.6 * smooth((t - a) / (c - a)) * smooth((b - t) / (b - c));
    return [piece(0, a + LAP, 0, 1, { joined: "e" }), piece(a, b, 0, edge, { joined: "se" }), piece(b - LAP, LAST, 0, 1, { joined: "s" })];
  }
  const [a, b, hinge] = [4.6, 9.4, 0.25];
  /** 上の層が、内縁へ向かって口を開くように浮く */
  const open = (t: number, f: number) => ({ lift: 4 * Math.max(0, (f - hinge) / (1 - hinge)) * Math.min(1, 1.5 * hump(t, a, b)) });
  const frame = [piece(0, a + LAP, 0, 1, { joined: "e" }), piece(b - LAP, LAST, 0, 1, { joined: "s" }), piece(a, b, 0, hinge + LAP, { joined: "sei" })];
  if (tear === "horizontal") return [...frame, piece(a, b, hinge, 1, { high: 0.4 }), piece(a, b, hinge, 1, { low: 0.4, high: 0.5, red: true }), piece(a, b, hinge, 1, { low: 0.5, joined: "seo", move: open })];
  if (tear === "horizontalFlap") {
    const [c, d] = [5.7, 8.3];
    // 上の層の一部が前の端で切れ、うしろの端でつながったまま関節の中央へめくれる
    const move = (t: number, f: number) => { const k = 1 - smooth((t - c) / (d - c)); return { inward: 6.5 * k, lift: 0.6 + 1.6 * k + 0.8 * f * k }; };
    return [piece(0, c, 0, 1), piece(d, LAST, 0, 1), piece(c, d, 0, hinge), piece(c, d, hinge, 1, { high: 0.4 }), piece(c, d, hinge, 1, { low: 0.4, high: 0.5, red: true }), piece(c, d, hinge, 1, { low: 0.5, red: true, move })];
  }
  // 複合: 水平に裂けた所に、放射状の裂け目が重なる
  const e = (sign: number) => notch(6.9, hinge, 0.5, sign);
  const sides: [Edge, Edge][] = [[a, e(-1)], [e(1), b]];
  return [...frame, ...sides.flatMap(([p, q]) => [
    piece(p, q, hinge, 1, { high: 0.4 }), piece(p, q, hinge, 1, { low: 0.4, high: 0.5, red: true }), piece(p, q, hinge, 1, { low: 0.5, joined: q === b ? "eo" : "so", move: open }),
  ])];
}
