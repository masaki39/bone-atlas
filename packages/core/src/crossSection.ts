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
