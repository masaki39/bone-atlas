/** 3 次元ベクトル (atlas 座標系, mm)。 */
export type Vec3 = [number, number, number];

/**
 * atlas 座標系 (右手系, mm)
 * - +X: 患者の左
 * - +Y: 上 (頭側)
 * - +Z: 前
 * - 原点: 左右大腿骨頭中心の中点
 */
export interface CoordinateSystem {
  x: string;
  y: string;
  z: string;
  origin: string;
}

export type Side = "R" | "L";

export interface BoneInfo {
  id: string;
  name_en: string;
  name_ja: string;
  group: string;
  side: Side | null;
  fma: string;
  /** manifest からの相対パス (.glb) */
  file: string;
  vertices: number;
}

/** 骨のまわりの構造 (筋・血管)。シナリオの `soft.structures` で描く。 */
export interface StructureInfo {
  id: string;
  name_en: string;
  name_ja: string;
  kind: "muscle" | "artery" | "vein" | "bone" | "airway";
  side: Side | null;
  fma: string;
  file: string;
  vertices: number;
}

export interface Landmark {
  id: string;
  /** このランドマークが乗っている骨の ID */
  bone: string;
  name_en: string;
  name_ja: string;
  /** 骨のローカル座標 (= 初期姿勢の atlas 座標)。 */
  position: Vec3;
  method: "auto" | "manual";
  meta?: Record<string, number>;
}

export interface GroupInfo {
  id: string;
  name_en: string;
  name_ja: string;
}

export interface Manifest {
  version: number;
  units: "mm";
  coordinateSystem: CoordinateSystem;
  attribution: string;
  groups: GroupInfo[];
  bones: BoneInfo[];
  /** 骨のまわりの構造 (大腰筋・大血管) */
  structures?: StructureInfo[];
  landmarks: Landmark[];
  /** 椎間関節 (上位椎 ID ごと)。pivot は回転中心 (椎間板中心)。 */
  joints?: JointInfo[];
}

export interface JointInfo {
  /** 上位の椎骨 ID (例: "L4" = L4/5) */
  id: string;
  upper: string;
  lower: string;
  pivot: Vec3;
}

/** 手動で修正したランドマーク (assets/landmarks.manual.json)。 */
export type LandmarkOverrides = Record<string, { bone?: string; position: Vec3; meta?: Record<string, number> }>;

/** ランドマーク ID から (現在の姿勢での) 座標を引く関数。 */
export type PointLookup = (id: string) => Vec3;
