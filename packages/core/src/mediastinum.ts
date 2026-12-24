import { limbAxes } from "./fracture";
import { fromLocal, type Local } from "./anatomy";
import type { Atlas } from "./atlas";
import type { Side, Vec3 } from "./types";

/**
 * 胸鎖関節のまわり。胸骨・第1肋骨・大血管 (`soft.structures`) は動かない骨として扱い、鎖骨だけが動く。
 * 点は左の atlas 座標 (mm)。骨の面から引いた値で、靱帯の幅と範囲、移植腱の孔の位置は推定。右は x を反転する。
 */
export const STERNOCLAVICULAR_BANDS: { name: string; to: "sternum" | "rib"; front: Vec3[]; back: Vec3[] }[] = [
  { name: "anterior", to: "sternum", front: [[27, 518, 67.5], [20, 516, 68], [13.5, 511, 69.5], [8, 505, 77.5]], back: [[28, 509, 69], [21, 505, 71], [17, 500, 77.5], [12, 494, 84.5]] },
  { name: "posterior", to: "sternum", front: [[28, 518, 50.5], [20, 516, 49], [13, 512, 48], [7, 509, 53.5]], back: [[24, 509, 50], [18, 503, 50], [13, 499, 50.5], [9, 494, 52.5]] },
  { name: "costoclavicular", to: "rib", front: [[38, 511, 62], [37.5, 505.5, 61.5], [37, 499.5, 60]], back: [[47, 511.5, 53], [47, 508, 51], [46.5, 504, 50]] },
];

/** 8 の字に通す移植腱。鎖骨と胸骨柄に前後の孔を 2 つずつ開け、後ろは平行に、前は交差させて通す */
export const FIGURE_OF_EIGHT: Vec3[] = [
  [24, 518, 68], [24, 518, 58], [23.5, 517.5, 48.5], [18, 512, 47.5], [12.5, 506.5, 50], [12, 506, 62], [12.5, 506, 74.5], [18, 508, 72],
  [24, 510.5, 69.5], [24.5, 510, 60], [24, 509, 49.5], [18.5, 503, 48.5], [13.5, 497.5, 50], [13, 497, 64], [13.5, 497.5, 80.5], [18.5, 507.5, 77], [23.5, 516, 70.5],
];

export const sideOf = (side: Side, p: Vec3): Vec3 => (side === "L" ? p : [-p[0], p[1], p[2]]);

/** 鎖骨の芯 (鎖骨の座標系、内側端から中央の外側まで) と、芯から後ろの面までの太さ */
const AXIS: Local[] = [[-73, -1.5, -6], [-46, 1, 6], [-24, -1, 7.5], [0, -1.5, -1], [20, 1.5, -11]];
const RADIUS = 10;
/** 血管の前後の厚みを、つぶれたときにこの幅へ縮める (推定) */
const FLAT = 5;
const DEPTH = 30;

/** 鎖骨の芯の点。back は初期の位置から後ろへ動いた量 (mm) */
export interface ClaviclePoint {
  p: Vec3;
  back: number;
}

export function clavicleAxis(atlas: Atlas, side: Side): Vec3[] {
  const f = limbAxes(atlas, `clavicle_${side}`);
  return f ? AXIS.map((p) => fromLocal(f, p)) : [];
}

/** 後ろへ動いた鎖骨に押された血管の点。押す面より前にあった点は面のうしろへ、前後の順を保ったまま薄く集める。 */
export function pressedBehindClavicle([x, y, z]: Vec3, axis: ClaviclePoint[]): Vec3 {
  let out = z;
  for (let i = 1; i < axis.length; i++) {
    const [{ p: a, back: ba }, { p: b, back: bb }] = [axis[i - 1], axis[i]];
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
    const t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)));
    const w = Math.min(1, Math.max(0, (ba + t * (bb - ba)) / 8));
    if (!w) continue;
    const d = Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy);
    const face = a[2] + t * (b[2] - a[2]) - RADIUS + (d * d) / (2 * RADIUS);
    const e = z - face;
    if (e <= -FLAT) continue;
    const pressed = face - FLAT + (FLAT * (e + FLAT)) / (DEPTH + FLAT);
    out = Math.min(out, z + w * (Math.min(z, pressed) - z));
  }
  return [x, y, out];
}
