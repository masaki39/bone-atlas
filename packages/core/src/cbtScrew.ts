import type { Landmark, Side, Vec3 } from "./types";

/*
 * CBT (皮質骨軌道) スクリューの派生ランドマーク (L4・L5)。
 * 向きは文献の平均 (外側 8–9°、頭側 25–26°) に合わせて外側 8.5°・頭側 25.5°、長さ 32 mm。
 * 刺入点は椎弓根の下内側で、この向きの軸が骨の中にいちばん収まる所を選んだ (test/cbtScrew.test.ts が確かめる)。
 */

const point = (bone: string, side: Side, end: "entry" | "tip", position: Vec3): Landmark => ({
  id: `${bone}_cbt_${end}_${side}`,
  bone,
  name_en: `${bone} cortical bone trajectory screw ${end}, ${side === "L" ? "left" : "right"}`,
  name_ja: `${bone} CBTスクリュー${end === "entry" ? "刺入点" : "先端"}(${side === "L" ? "左" : "右"})`,
  position,
  method: "auto",
});

export const CBT_SCREW_LANDMARKS: Landmark[] = [
  point("L4", "L", "entry", [13.8, 151.8, -22.1]),
  point("L4", "L", "tip", [18.1, 156.4, 9.3]),
  point("L4", "R", "entry", [-15.1, 152.0, -22.1]),
  point("L4", "R", "tip", [-19.4, 156.7, 9.3]),
  point("L5", "L", "entry", [15.9, 122.0, -33.5]),
  point("L5", "L", "tip", [20.2, 126.5, -2.1]),
  point("L5", "R", "entry", [-17.7, 121.5, -33.7]),
  point("L5", "R", "tip", [-22.0, 126.0, -2.3]),
];
