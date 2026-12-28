import type { Landmark, PointLookup, Vec3 } from "./types";

/**
 * 膝蓋骨の高さ。側面で見た距離の比で表す。
 * Insall–Salvati 比は、膝蓋腱の長さ / 膝蓋骨の長さ。脛骨粗面を下げる手術のあとも変わらない。
 * Caton–Deschamps 比は、膝蓋骨の関節面の下端から脛骨の前上縁 / 関節面の長さ。手術のあとは、これが下がる。
 */
const p = (id: string, bone: string, name_en: string, name_ja: string, position: Vec3): Landmark => ({ id, bone, name_en, name_ja, position, method: "auto" });

/** 左の膝の、骨のメッシュから引いた点 (mm、atlas 座標) */
export const PATELLA_HEIGHT_LANDMARKS: Landmark[] = [
  p("patella_pole_sup_L", "patella_L", "Superior pole of the patella", "膝蓋骨の上端", [81, -410.8, 33.4]),
  p("patella_pole_inf_L", "patella_L", "Inferior pole of the patella", "膝蓋骨の下端", [82, -449.1, 31.7]),
  p("patella_articular_sup_L", "patella_L", "Upper edge of the patellar articular surface", "膝蓋骨の関節面の上端", [79.8, -414.1, 29]),
  p("patella_articular_inf_L", "patella_L", "Lower edge of the patellar articular surface", "膝蓋骨の関節面の下端", [79.3, -439.6, 22.3]),
  p("tibial_plateau_front_L", "tibia_L", "Anterosuperior corner of the tibial plateau", "脛骨の関節面の前上縁", [77.5, -444.3, 26.7]),
];
export const PATELLA_HEIGHT_REQUIRES = [...PATELLA_HEIGHT_LANDMARKS.map((l) => l.id), "tibial_tuberosity_L"];

/** 側面 (矢状面) に写した距離 */
const sagittal = (a: Vec3, b: Vec3) => Math.hypot(a[1] - b[1], a[2] - b[2]);

export function insallSalvati(get: PointLookup): number {
  const low = get("patella_pole_inf_L");
  return sagittal(low, get("tibial_tuberosity_L")) / sagittal(low, get("patella_pole_sup_L"));
}
export function catonDeschamps(get: PointLookup): number {
  const low = get("patella_articular_inf_L");
  return sagittal(low, get("tibial_plateau_front_L")) / sagittal(low, get("patella_articular_sup_L"));
}

/** 図での膝蓋骨の高さ (もとの骨の位置から上げる量、mm)。もとの骨は低めなので、正常も上げて描く (推定) */
export const PATELLA_LIFT = { baja: 0, normal: 14, alta: 32 };
/** 脛骨粗面を下げる量 (mm)。推定 */
export const DISTALIZATION = 14;
