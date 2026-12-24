import type { Vec3 } from "./types";

/**
 * 副神経麻痺 (僧帽筋) の翼状肩甲と、Eden-Lange 変法。左の atlas 座標 (mm)。
 * 僧帽筋は元データに形がないので、棘突起・後頭骨から鎖骨・肩峰・肩甲棘への線維を並べた膜で描く (推定)。
 */
export const TRAPEZIUS: { from: Vec3; mid: Vec3; to: Vec3; on: "clavicle" | "scapula" }[] = [
  { from: [14, 668, -60], mid: [42, 600, -42], to: [100, 545, -6], on: "clavicle" },
  { from: [2, 632, -56], mid: [46, 586, -50], to: [124, 549, -13], on: "clavicle" },
  { from: [1, 600, -56], mid: [50, 570, -58], to: [152, 534, -34], on: "scapula" },
  { from: [1, 576, -62], mid: [54, 550, -67], to: [142, 529, -53], on: "scapula" },
  { from: [1, 558, -68], mid: [58, 530, -76], to: [122, 519, -64], on: "scapula" },
  { from: [1, 541, -73], mid: [56, 512, -82], to: [105, 505, -73], on: "scapula" },
  { from: [1, 494, -88], mid: [48, 490, -89], to: [91, 497, -78], on: "scapula" },
  { from: [1, 431, -90], mid: [42, 455, -93], to: [77, 494, -77], on: "scapula" },
  { from: [1, 377, -89], mid: [36, 422, -95], to: [67, 489, -77], on: "scapula" },
  { from: [1, 323, -84], mid: [30, 392, -95], to: [61, 480, -78], on: "scapula" },
  { from: [1, 248, -67], mid: [22, 352, -92], to: [58, 473, -78], on: "scapula" },
];

export type MovedMuscle = "levator_L" | "rhomboid_minor_L" | "rhomboid_major_L";
const mix = (a: Vec3, b: Vec3, t: number): Vec3 => a.map((x, i) => x + (b[i] - x) * t) as Vec3;
const clamp = (x: number) => Math.min(1, Math.max(0, x));

/** 肩甲骨に付く所の線 [下 (か内側) の端, 上 (か外側) の端]。home: もとの付着、spine: 移したあとの肩甲棘の上 (肩峰の角から約 5 cm 内側より内側) */
export const INSERTIONS: Record<MovedMuscle, { home: [Vec3, Vec3]; spine: [Vec3, Vec3] }> = {
  levator_L: { home: [[60, 500, -65], [78, 525, -50]], spine: [[104, 505, -75], [118, 514, -69]] },
  rhomboid_minor_L: { home: [[60, 472, -70], [57, 500, -66]], spine: [[82, 495, -78], [97, 501, -77]] },
  rhomboid_major_L: { home: [[89, 378, -81], [57, 474, -75]], spine: [[60, 477, -79], [77, 495, -78]] },
};

/** 線維の上の位置。t: 背骨の側 0 → 肩甲骨の側 1、v: 付着の線の下 (内側) の端 0 → 上 (外側) の端 1 */
export function alongMuscle(id: MovedMuscle, [x, y]: Vec3): { t: number; v: number } {
  if (id === "levator_L") return { t: clamp((650 - y) / 130), v: clamp((x - 60) / 18) };
  const [low, high] = id === "rhomboid_minor_L" ? [550 - 1.3 * x, 577 - 1.3 * x] : [465 - 0.98 * x, 550 - 1.28 * x];
  const v = clamp((y - low) / (high - low));
  const [a, b] = INSERTIONS[id].home;
  return { t: clamp(x / (a[0] + (b[0] - a[0]) * v)), v };
}

/** 付着を肩甲棘へ移すときに、付着の点が動く量 */
export function insertionShift(id: MovedMuscle, v: number): Vec3 {
  const { home, spine } = INSERTIONS[id];
  const [p, q] = [mix(home[0], home[1], v), mix(spine[0], spine[1], v)];
  return [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
}
