import type { Vec3 } from "./types";

export const RAD = 180 / Math.PI;

export const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scale = (a: Vec3, s: number): Vec3 => [a[0] * s, a[1] * s, a[2] * s];
export const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const length = (a: Vec3): number => Math.hypot(a[0], a[1], a[2]);
export const normalize = (a: Vec3): Vec3 => scale(a, 1 / length(a));
export const midpoint = (a: Vec3, b: Vec3): Vec3 => scale(add(a, b), 0.5);
export const distance = (a: Vec3, b: Vec3): number => length(sub(a, b));

/** 2 ベクトルのなす角 (度, 0–180)。 */
export function angleBetween(a: Vec3, b: Vec3): number {
  const c = dot(a, b) / (length(a) * length(b));
  return Math.acos(Math.min(1, Math.max(-1, c))) * RAD;
}

/** 平面 (法線 n) へ射影したベクトル。 */
export function projectOnPlane(v: Vec3, n: Vec3): Vec3 {
  const u = normalize(n);
  return sub(v, scale(u, dot(v, u)));
}

/**
 * 矢状面 (Y-Z 平面) 上での向き (度)。
 * 前方 (+Z) を 0°、上方 (+Y) を +90° とする。
 */
export function sagittalAngle(v: Vec3): number {
  return Math.atan2(v[1], v[2]) * RAD;
}

/**
 * 冠状面 (X-Y 平面) 上での向き (度)。
 * 患者の左 (+X) を 0°、上方 (+Y) を +90° とする。
 */
export function coronalAngle(v: Vec3): number {
  return Math.atan2(v[1], v[0]) * RAD;
}
