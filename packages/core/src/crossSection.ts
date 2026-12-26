/**
 * 輪切りの上に描く軟部組織の図の純関数。腰部脊柱管狭窄の Schizas 分類 (L4/5 の硬膜管) と、
 * 腱板の筋の脂肪変性の Goutallier 分類 (棘上筋)。形はモデルの骨の隙間に合わせて決めた (推定)
 */
export type Point2 = [number, number];
export type SchizasGrade = "A" | "B" | "C" | "D";
export type GoutallierStage = 0 | 1 | 2 | 3 | 4;

export const polygonArea = (p: Point2[]): number => Math.abs(p.reduce((s, [x, y], i) => { const [a, b] = p[(i + 1) % p.length]; return s + x * b - a * y; }, 0)) / 2;
const centroid = (p: Point2[]): Point2 => {
  let [a, x, y] = [0, 0, 0];
  p.forEach(([x0, y0], i) => {
    const [x1, y1] = p[(i + 1) % p.length];
    const c = x0 * y1 - x1 * y0;
    a += c; x += (x0 + x1) * c; y += (y0 + y1) * c;
  });
  return [x / (3 * a), y / (3 * a)];
};
/** 角を丸める (Chaikin) */
const round = (p: Point2[], times: number, cut = 0.25): Point2[] =>
  times ? round(p.flatMap(([x, y], i): Point2[] => { const [a, b] = p[(i + 1) % p.length]; return [[x + (a - x) * cut, y + (b - y) * cut], [a - (a - x) * cut, b - (b - y) * cut]]; }), times - 1, cut) : p;
export const inside = ([x, y]: Point2, p: Point2[]): boolean =>
  p.reduce((hit, [x0, y0], i) => { const [x1, y1] = p[(i + p.length - 1) % p.length]; return y0 > y !== y1 > y && x < ((x1 - x0) * (y - y0)) / (y1 - y0) + x0 ? !hit : hit; }, false);
/** 凸の多角形を、n·p <= k の側だけ残す */
const clip = (p: Point2[], [nx, ny]: Point2, k: number): Point2[] =>
  p.flatMap((a, i): Point2[] => {
    const b = p[(i + 1) % p.length];
    const [da, db] = [a[0] * nx + a[1] * ny - k, b[0] * nx + b[1] * ny - k];
    const cross: Point2[] = da < 0 !== db < 0 ? [[a[0] + ((b[0] - a[0]) * da) / (da - db), a[1] + ((b[1] - a[1]) * da) / (da - db)]] : [];
    return da < 0 ? [a, ...cross] : cross;
  });

// ------------------------------------------------------------ Schizas
/** 座標は atlas の x (左) と z (前)。脊柱管の中央は x = -0.5 */
const MID = -0.5;
const mirror = (half: Point2[]): Point2[] => [...half, ...half.slice(1, -1).reverse().map(([x, z]): Point2 => [-x, z])].map(([x, z]) => [x + MID, z]);
/** 骨と椎間板に囲まれた範囲 (骨の下へすこし入れる) */
const CANAL: Point2[] = [[0, -8], [13, -8], [15, -14], [15.5, -21], [15.5, -28], [10, -29], [9, -31], [4, -37], [0, -37]];
/** 黄色靱帯の外側の縁と、厚くなる割合。外側ほど薄い */
const FLAVUM: [number, number, number][] = [[15, -20, 0.35], [14.5, -26.5, 0.55], [10, -27.5, 0.9], [8, -31, 1], [3.5, -36, 1], [0, -36.5, 1]];
const STAGE: Record<SchizasGrade, { sac: Point2[]; flavum: number; disc: number }> = {
  A: { sac: [[0, -12], [5.5, -12.3], [8.6, -15.5], [8.2, -20.5], [4.6, -25], [0, -26.6]], flavum: 2.4, disc: -10.6 },
  B: { sac: [[0, -13.6], [5, -13.8], [7.8, -16.6], [6.4, -20.8], [3.2, -24.4], [0, -25.8]], flavum: 4, disc: -12.4 },
  C: { sac: [[0, -15.2], [4.6, -15.3], [6.6, -17.4], [4.8, -20.6], [2.3, -23.6], [0, -24.6]], flavum: 5.6, disc: -14 },
  D: { sac: [[0, -16.8], [4.2, -16.8], [5.8, -18.2], [3.6, -20.4], [1.6, -21.9], [0, -22.4]], flavum: 14.6, disc: -15.7 },
};
export interface CanalSection { canal: Point2[]; disc: Point2[]; flavum: Point2[]; sac: Point2[]; rootlets: Point2[]; }

export function canalSection(grade: SchizasGrade): CanalSection {
  const { sac, flavum, disc } = STAGE[grade];
  const outer = FLAVUM.map(([x, z]): Point2 => [x, z]);
  const inner = FLAVUM.map(([x, z, w]): Point2 => {
    const [dx, dz] = [-x, -19 - z];
    const d = Math.hypot(dx, dz);
    return [Math.max(0, x + (dx / d) * flavum * w), z + (dz / d) * flavum * w];
  });
  const left = [...outer, ...inner.reverse()];
  const shape = round(mirror(sac), 2);
  const rootlets: Point2[] = [];
  if (grade === "A" || grade === "B") {
    // 仰向けの MRI では根が後ろへ沈む。A は後ろに集まり、B は全体を埋める
    const step = grade === "A" ? 1.75 : 1.95;
    const room = shape.map(([x, z]): Point2 => [MID + (x - MID) * 0.86, -19.6 + (z + 19.6) * 0.86]);
    for (let r = 0; r < 14; r++) for (let c = -8; c <= 8; c++) {
      const p: Point2 = [MID + (c + (r % 2) / 2) * step, -27 + r * step * 0.87];
      if (inside(p, room) && (grade === "B" || p[1] < -19.6)) rootlets.push(p);
    }
  }
  return {
    canal: mirror(CANAL),
    disc: mirror([[0, -7], [13.5, -7], [13.5, -9], [9, disc], [0, disc - 0.4]]),
    // 左右の靱帯を中央でつないだ 1 つの形
    flavum: round([...left.slice(0, FLAVUM.length), ...left.slice(0, FLAVUM.length - 1).reverse().map(([x, z]): Point2 => [-x, z]), ...left.slice(FLAVUM.length).reverse().slice(0, -1).map(([x, z]): Point2 => [-x, z]), ...left.slice(FLAVUM.length)].map(([x, z]): Point2 => [x + MID, z]), 2),
    sac: shape,
    rootlets,
  };
}

// ------------------------------------------------------------ Goutallier
/** 断面で脂肪が占める割合。1 は線状に入るだけ、2 は筋より少なく、3 は同じくらい、4 は筋より多い (数字は図のために決めた例) */
export const GOUTALLIER_FAT: Record<GoutallierStage, number> = { 0: 0, 1: 0.1, 2: 0.3, 3: 0.5, 4: 0.7 };
/** 肩甲骨が Y の字に見える面 (左の肩甲骨、x = 117) での棘上筋の輪郭。座標は atlas の z (前) と y (上)。底は骨の下へすこし入れる */
export const SUPRASPINATUS_X = 117;
const SUPRASPINATUS: Point2[] = [[-55, 514], [-48, 507.5], [-41, 501.8], [-34, 500], [-27, 501], [-20, 506], [-16.5, 513], [-19, 521], [-27, 527], [-38, 529], [-49, 525]];

export function supraspinatusSection(stage: GoutallierStage): { fat: Point2[]; muscle: Point2[][] } {
  const outline = round(SUPRASPINATUS, 2);
  const fat = GOUTALLIER_FAT[stage];
  if (!fat) return { fat: outline, muscle: [outline] };
  // 筋を束に分け (ボロノイ分割)、束を縮めたすき間を脂肪とみなす
  const seeds: Point2[] = [];
  for (let r = 0; r < 7; r++) for (let c = 0; c < 9; c++) {
    const p: Point2 = [-55 + (c + (r % 2) / 2) * 5.2 + Math.sin(r * 7.1 + c * 3.7) * 1.2, 502 + r * 4.6 + Math.cos(r * 2.9 + c * 5.3) * 1.1];
    if (inside(p, outline)) seeds.push(p);
  }
  const cells = seeds.map((s) => round(seeds.reduce((poly, o) => (o === s ? poly : clip(poly, [o[0] - s[0], o[1] - s[1]], (o[0] ** 2 + o[1] ** 2 - s[0] ** 2 - s[1] ** 2) / 2)), outline), 2, 0.12));
  const k = Math.sqrt(((1 - fat) * polygonArea(outline)) / cells.reduce((a, c) => a + polygonArea(c), 0));
  return { fat: outline, muscle: cells.map((cell) => { const [x, y] = centroid(cell); return cell.map(([a, b]): Point2 => [x + (a - x) * k, y + (b - y) * k]); }) };
}

// ------------------------------------------------------------ Lee (椎間孔)
export type LeeGrade = 0 | 1 | 2 | 3;
/** 左の L4/5 椎間孔を通る縦の面 (x)。座標は atlas の z (前) と y (上) */
export const FORAMEN_X = 16;
/** 骨と椎間板に囲まれた範囲 (骨の下へすこし入れる) */
const FORAMEN: Point2[] = [[-20.5, 146], [-16, 149.8], [-12, 151.8], [-6, 151.8], [-3.4, 147], [-6, 140], [-9.8, 132.3], [-17, 130.8], [-18.5, 134], [-22.2, 141.5]];
/** 椎間板の膨らみ (前と下) と黄色靱帯・関節包 (後ろと上) の境目の線 */
const FORAMEN_SPLIT = { n: [-0.949, 0.316] as Point2, k: 0.949 * 9.8 + 0.316 * 146 };
const PERINEURAL: Record<LeeGrade, Point2[]> = {
  0: [[-19.4, 145.4], [-16, 148.4], [-12, 150.6], [-7, 150.8], [-5, 147], [-7.2, 141], [-11.4, 133.6], [-16, 132], [-17.6, 135], [-20.6, 141]],
  1: [[-14.4, 148.6], [-12.4, 150.7], [-9.2, 150.7], [-7.7, 148], [-7.7, 144], [-9.4, 139], [-12.4, 134], [-15.4, 132.8], [-16, 136], [-14.4, 143]],
  2: [[-12.6, 138.6], [-15.4, 138], [-16, 134], [-12.6, 134]],
  3: [[-13, 136.6], [-15, 136.2], [-15.6, 133.6], [-13, 133.6]],
};
/** 根の断面の半径 (前後、上下)、中心、傾き */
const ROOT: Record<LeeGrade, { r: Point2; at: Point2; tilt: number }> = {
  0: { r: [3.2, 3.6], at: [-11, 146], tilt: 0 },
  1: { r: [3.2, 3.6], at: [-11, 146], tilt: 0 },
  2: { r: [3.1, 3.5], at: [-11, 146], tilt: 0 },
  3: { r: [1.5, 3.7], at: [-11, 146], tilt: -0.35 },
};
const ellipse = ([x, y]: Point2, [a, b]: Point2, tilt = 0, n = 40): Point2[] =>
  Array.from({ length: n }, (_, i) => {
    const t = (i / n) * Math.PI * 2;
    const [p, q] = [a * Math.cos(t), b * Math.sin(t)];
    return [x + p * Math.cos(tilt) - q * Math.sin(tilt), y + p * Math.sin(tilt) + q * Math.cos(tilt)];
  });
export function foramenSection(grade: LeeGrade): { disc: Point2[]; flavum: Point2[]; fat: Point2[]; root: Point2[] } {
  const { r, at, tilt } = ROOT[grade];
  return { disc: clip(FORAMEN, FORAMEN_SPLIT.n, FORAMEN_SPLIT.k), flavum: FORAMEN, fat: round(PERINEURAL[grade], 2), root: ellipse(at, r, tilt) };
}

// ------------------------------------------------------------ Ellman (腱板の部分断裂)
/** A: 関節面側、B: 滑液包側、C: 腱の内部。数字は深さのグレード */
export type EllmanType = "A1" | "A2" | "A3" | "B2" | "C2";
/** 裂け目の深さ (mm)。1 は 3 mm 未満、2 は 3〜6 mm、3 は 6 mm を超える */
export const ELLMAN_DEPTH: Record<EllmanType, number> = { A1: 2, A2: 4.5, A3: 7.5, B2: 4.5, C2: 4 };
/** 腱を通る前額断の面 (z)。座標は atlas の x (左) と y (上) */
export const CUFF_Z = 1;
export const CUFF_THICKNESS = 10;
const CUFF: Point2[] = round([[187.4, 517], [186.8, 521], [184, 527], [179, 531.4], [172, 533.8], [164, 534.8], [154, 533.8], [143, 530.6], [131, 527], [131, 517.5], [140, 519.2], [147, 519.6], [153, 520.6], [160, 521.8], [170, 521.6], [180, 519.6], [185, 516]], 2);
const TEAR_X = 171;
export function ellmanSection(type?: EllmanType): { tendon: Point2[]; tear: Point2[] } {
  if (!type) return { tendon: CUFF, tear: [] };
  const d = ELLMAN_DEPTH[type];
  // 骨の面 (y = 524) と腱の上の面 (y = 534) から測る
  const tear = type[0] === "A" ? ellipse([TEAR_X, 523.6], [4 + d / 2, d + 0.4], 0.02) : type[0] === "B" ? ellipse([TEAR_X, 534.5], [6.2, d + 0.5], -0.15) : ellipse([TEAR_X, 529], [8, d / 2], -0.08);
  if (type[0] !== "B") return { tendon: CUFF, tear };
  // 滑液包側は、腱の上の面に沿って切り取る
  const byX = (p: Point2[]) => [...p].sort((a, b) => a[0] - b[0]);
  return { tendon: CUFF, tear: [...byX(tear.filter((p) => inside(p, CUFF))), ...byX(CUFF.filter((p) => p[1] > 528 && inside(p, tear))).reverse()] };
}

// ------------------------------------------------------------ Bilsky (硬膜外の腫瘍による脊髄圧迫)
export type BilskyGrade = "0" | "1a" | "1b" | "1c" | "2" | "3";
/** T10 の輪切りの面。T10_canal_ant からの高さ。ここでは骨の輪が閉じている。座標は atlas の x (左) と z (前) */
export const BILSKY_OFFSET = -4;
const T10_MID = -0.7;
/** 骨の輪の内側 (骨の下へすこし入れる) */
const T10_CANAL: Point2[] = [[-1, -29.2], [2, -29.4], [6, -32.4], [9.3, -36], [11, -39], [9.5, -42.6], [5, -47], [-0.7, -49], [-6, -47], [-10.8, -43.6], [-12.2, -39], [-10, -35.4], [-7, -32.6]];
/** 椎体の後ろの面 */
const bodyWall = (x: number): number => -29.9 - 0.06 * (x + 1) ** 2;
/** 腫瘍の後ろの縁の z と、横の広がり。脊髄の前の面は -36、硬膜管の前の面は -33.3 */
const BILSKY: Record<BilskyGrade, { front: number; half: number } | null> = {
  "0": null,
  "1a": { front: -32.5, half: 6 },
  "1b": { front: -34.7, half: 6.8 },
  "1c": { front: -36, half: 7.4 },
  "2": { front: -38.4, half: 8.6 },
  "3": { front: -40.6, half: 14 },
};
/** inBone: 椎体の中の腫瘍、tumor: 硬膜の外の腫瘍 */
export interface BilskySection { canal: Point2[]; inBone: Point2[]; tumor: Point2[]; dura: Point2[]; csf: Point2[]; cord: Point2[]; }

export function bilskySection(grade: BilskyGrade): BilskySection {
  const t = BILSKY[grade];
  /** 腫瘍の後ろの縁。真ん中が平らで、両わきで骨へ戻る */
  const edge = (x: number): number => (t ? Math.min(-28, -28 + (t.front + 28) * Math.exp(-(((x - T10_MID) / t.half) ** 4))) : 0);
  const behind = (p: Point2[], gap: number): Point2[] => p.map(([x, z]) => [x, Math.min(z, edge(x) - gap)]);
  // 椎体の中の腫瘍。グレード 0 では骨の後ろの面を越えず、1a からは破って外の腫瘍につながる
  const inBone = round([[-7, -31], [-9.5, -24], [-6, -16.5], [1, -13.5], [8, -17], [9.5, -24], [6, -31]], 3).map(([x, z]): Point2 => [x, Math.max(z, bodyWall(x) + (t ? -0.9 : 0.7))]);
  const xs = Array.from({ length: 41 }, (_, i) => -12 + i * 0.56);
  const outside: Point2[] = t ? [...xs.map((x): Point2 => [x, edge(x)]).filter(([x, z]) => z < bodyWall(x) + 0.6), ...[...xs].reverse().filter((x) => edge(x) < bodyWall(x) + 0.6).map((x): Point2 => [x, bodyWall(x) + 0.6])] : [];
  if (grade === "3") {
    // 腫瘍が脊柱管を埋め、脊髄をまわりから締める。脳脊髄液は残らない
    const cord = ellipse([T10_MID, -41.6], [5, 2.5]);
    return { canal: T10_CANAL, inBone, tumor: T10_CANAL, dura: ellipse([T10_MID, -41.6], [5.5, 3]), csf: [], cord };
  }
  // 押された脊髄は、つぶれながらすこし後ろへ下がる
  const cord = behind(ellipse([T10_MID, grade === "2" ? -40.1 : -39.4], [grade === "2" ? 4.6 : 4.2, 3.4], 0, 80), 0.35);
  const sac = ellipse([T10_MID, -39.2], [6.8, 5.9], 0, 80);
  return { canal: T10_CANAL, inBone, tumor: outside, dura: behind(ellipse([T10_MID, -39.2], [7.3, 6.4], 0, 80), 0), csf: behind(sac, 0.35), cord };
}

// ------------------------------------------------------------ 椎間板ヘルニアの形 (L4/5 の正中の縦断)
export type DiscShape = "normal" | "bulge" | "protrusion" | "extrusion" | "sequestration";
/** 椎間板の後ろの縁の中央 (z, y)。s: 縁に沿って下へ、d: 脊柱管の側へ */
const DISC_REAR: Point2 = [-12.6, 136.2];
const DOWN: Point2 = [-0.61, -0.793];
const BACK: Point2 = [-0.793, 0.61];
const fromRear = ([s, d]: Point2): Point2 => [DISC_REAR[0] + s * DOWN[0] + d * BACK[0], DISC_REAR[1] + s * DOWN[1] + d * BACK[1]];
export const toRear = ([z, y]: Point2): Point2 => { const [a, b] = [z - DISC_REAR[0], y - DISC_REAR[1]]; return [a * DOWN[0] + b * DOWN[1], a * BACK[0] + b * BACK[1]]; };
/** 椎間板の前から後ろの縁まで (骨の下へすこし入れる) */
const DISC_UPPER: Point2[] = [[24, 128.5], [16, 133.4], [9, 138.2], [0, 139.2], [-6, 140]];
const DISC_LOWER: Point2[] = [[-13.6, 131.6], [-5, 128.2], [4, 125.6], [12, 123.2], [20, 119.6]];
/** 後ろの縁の形 (上の椎体から下の椎体へ)。線維輪が保たれる膨隆と突出は、外側の線維ごとふくらむ */
const REAR: Record<DiscShape, Point2[]> = {
  normal: [[-5.4, -0.8], [0, -0.6], [5.4, -0.8]],
  bulge: [[-5.6, -0.6], [-5, 2], [-2.6, 3.2], [0, 3.4], [2.6, 3.2], [5, 2], [5.6, -0.6]],
  protrusion: [[-5.6, -0.6], [-4.4, 1.2], [-3, 4.6], [-1.2, 6.4], [1.2, 6.4], [3, 4.6], [4.4, 1.2], [5.6, -0.6]],
  extrusion: [[-5.4, -0.8], [-3, 0.2], [0, 0.4], [3, 0.2], [5.4, -0.8]],
  sequestration: [[-5.4, -0.8], [-3, 0.2], [0, 0.4], [3, 0.2], [5.4, -0.8]],
};
/** 線維輪の外へ出た髄核。extrusion は根もとが細くて先が太く、sequestration は椎間板から離れて下がる */
const ESCAPED: Partial<Record<DiscShape, Point2[]>> = {
  extrusion: [[-1.6, -4], [-1.7, 0.6], [-3.4, 2], [-4.6, 4.4], [-3.2, 7], [0, 8], [4, 7.6], [6.6, 5.6], [6.4, 3], [3.6, 1.6], [1.5, 0.6], [1.6, -4]],
  sequestration: [[10, 0.2], [9.6, 3], [11.4, 5.8], [14.6, 6.6], [18, 5.2], [19.4, 2.4], [18, -0.6], [14, -1.4]],
};
const NUCLEUS: Point2[] = [[-4, 135], [-1, 136.8], [4, 136.6], [8, 134.6], [9.6, 131.4], [7.6, 128.6], [3, 128.4], [-2, 129.6], [-5.6, 131.8]];
/** 髄核が後ろの縁へ伸びる先の深さ */
const REACH: Partial<Record<DiscShape, number>> = { protrusion: 4, extrusion: 0.5 };
/** 硬膜管の前と後ろの縁 (z, y)。下の端は仙骨の切り口の下へ入れて隠す (元のモデルの仙骨には管がない) */
const SAC_FRONT: Point2[] = [[0, 216], [-0.2, 202], [-0.8, 188], [-2.6, 174], [-5.6, 163], [-9, 152], [-13, 143], [-17, 135.5], [-21.4, 127], [-26, 114], [-30.5, 101], [-34, 90]];
const SAC_BACK: Point2[] = [[-12, 216], [-12.6, 202], [-13.4, 188], [-15, 174], [-18.6, 163], [-22.4, 152], [-26.4, 143], [-30.2, 135.5], [-33.6, 127], [-37, 114], [-39.8, 101], [-42, 90]];
const along = (line: Point2[], u: number): Point2 => {
  const k = Math.min(line.length - 2, Math.floor(u * (line.length - 1)));
  const t = u * (line.length - 1) - k;
  return [line[k][0] + (line[k + 1][0] - line[k][0]) * t, line[k][1] + (line[k + 1][1] - line[k][1]) * t];
};
export interface DiscSection { annulus: Point2[]; nucleus: Point2[]; escaped: Point2[]; sac: Point2[]; roots: Point2[][]; }

export function discSection(shape: DiscShape): DiscSection {
  const rear = REAR[shape];
  const escaped = round(ESCAPED[shape] ?? [], 2);
  // 硬膜管は、出ているものの縁から 0.7 mm 離れるまで後ろへ下がる。まわりへなだらかに戻る
  const lump = [...round([...rear, [0, -3]], 2), ...escaped];
  const pushed = (p: Point2, other: Point2): Point2 => {
    const at = (t: number): Point2 => [p[0] + (other[0] - p[0]) * t, p[1] + (other[1] - p[1]) * t];
    // 後ろへ動くと高さも変わるので、動いた先で確かめながら進める
    for (let t = 0; t < 0.85; t += 0.01) {
      const [s, d] = toRear(at(t));
      if (lump.every(([a, b]) => d >= b + 0.7 - Math.max(0, Math.abs(s - a) - 0.6) * 0.8)) return at(t);
    }
    return at(0.85);
  };
  const N = 120;
  const rows = Array.from({ length: N + 1 }, (_, i) => { const b = along(SAC_BACK, i / N); return { a: pushed(along(SAC_FRONT, i / N), b), b }; });
  const at = (i: number, f: number): Point2 => [rows[i].a[0] + (rows[i].b[0] - rows[i].a[0]) * f, rows[i].a[1] + (rows[i].b[1] - rows[i].a[1]) * f];
  const strip = (f: number): Point2[] => [...rows.map((_, i) => at(i, f - 0.035)), ...rows.map((_, i) => at(N - i, f + 0.035))];
  const reach = REACH[shape];
  const nucleus = reach === undefined ? NUCLEUS : [...NUCLEUS, ...([[2.4, -3], [1.6, reach - 0.6], [0, reach], [-1.6, reach - 0.6], [-2.4, -3]] as Point2[]).map(fromRear)];
  return {
    annulus: [...DISC_UPPER, ...round(rear, 0).map(fromRear), ...DISC_LOWER],
    nucleus: round(nucleus, 2),
    escaped: escaped.map(fromRear),
    sac: [...rows.map((r) => r.a), ...rows.map((r) => r.b).reverse()],
    roots: [0.2, 0.36, 0.52, 0.68, 0.84].map(strip),
  };
}
