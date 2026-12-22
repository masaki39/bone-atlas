import type { Landmark, Side, Vec3 } from "./types";

/*
 * 分離部修復術 (Buck 法) のスクリューの派生ランドマーク。
 * 椎弓の下縁から分離部を貫いて椎弓根の基部へ向かう軸。頭側 45°・外側 20° で、文献の向き (外側 30°) を
 * 目安に、このモデルの L5 の骨に収まるように選んだ推定 (test/parsScrew.test.ts が骨の中にあることを確かめる)。
 */

const point = (side: Side, end: "entry" | "tip", position: Vec3): Landmark => ({
  id: `L5_pars_screw_${end}_${side}`,
  bone: "L5",
  name_en: `L5 pars screw ${end}, ${side === "L" ? "left" : "right"}`,
  name_ja: `L5分離部スクリュー${end === "entry" ? "刺入点" : "先端"}(${side === "L" ? "左" : "右"})`,
  position,
  method: "auto",
});

export const PARS_SCREW_LANDMARKS: Landmark[] = [
  point("L", "entry", [12.5, 114.5, -41]),
  point("L", "tip", [20.2, 129.4, -14.2]),
  point("R", "entry", [-13.9, 115.2, -41.1]),
  point("R", "tip", [-21.3, 129.6, -15.2]),
];
