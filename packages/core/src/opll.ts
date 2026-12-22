import type { OpllType } from "./scene";

/*
 * 後縦靱帯骨化 (OPLL) の形。椎体と椎間板の後面に沿う隆起で、正中が最も厚く、左右と上下の端へなめらかに薄くなる。
 * 寸法 (幅・裾の長さ・高位ごとの厚みの配分) は図示のための推定で、文献値ではない。
 */

/** 後面に沿う経路の点。at: 椎体後面の上縁・中央・下縁 (extend は椎体の内側へ寄せる量 mm)。 */
export interface OpllStation {
  bone: string;
  at: "sup" | "mid" | "inf";
  /** 上縁・下縁から椎体の中央へ寄せる量 (mm) */
  inset?: number;
  /** 正中の厚み (mm、端の裾を引く前) */
  thickness: number;
}

/** ひと続きの骨化巣。 */
export interface OpllMass {
  stations: OpllStation[];
  /** 上下の裾の長さ (全長に対する割合、0–0.5) */
  taper: number;
}

/** 骨化巣の幅の半分 (mm)。推定: 脊柱管の幅の半分ほどを正中に置く。 */
export const OPLL_HALF_WIDTH = 6;

/** 型ごとの骨化巣。verts は上から下へ並んだ椎骨。 */
export function opllMasses(type: OpllType, verts: string[], thickness: number): OpllMass[] {
  const n = verts.length;
  if (!n) return [];
  // 中央の高位ほど厚い
  const level = (i: number) => thickness * (0.65 + 0.35 * Math.sin((Math.PI * (i + 0.5)) / n));
  const body = (i: number): OpllStation[] => [
    { bone: verts[i], at: "sup", thickness: level(i) },
    { bone: verts[i], at: "mid", thickness: level(i) * 0.88 },
    { bone: verts[i], at: "inf", thickness: level(i) },
  ];
  const span = (from: number, to: number): OpllMass => {
    const stations: OpllStation[] = [];
    for (let i = from; i <= to; i++) stations.push(...body(i));
    return { stations, taper: 0.5 / (to - from + 1.5) };
  };
  switch (type) {
    case "continuous":
      return [span(0, n - 1)];
    case "segmental":
      return verts.map((_, i) => span(i, i));
    case "mixed": {
      // 上位は連続型、下位の 1–2 椎体は分節型
      const cut = Math.max(0, n - 1 - Math.min(2, Math.floor(n / 2)));
      return [span(0, cut), ...verts.slice(cut + 1).map((_, k) => span(cut + 1 + k, cut + 1 + k))];
    }
    case "circumscribed": {
      const i = Math.min(Math.floor((n - 1) / 2), n - 2);
      if (i < 0) return [span(0, 0)];
      return [
        {
          stations: [
            { bone: verts[i], at: "inf", inset: 5, thickness },
            { bone: verts[i], at: "inf", thickness },
            { bone: verts[i + 1], at: "sup", thickness },
            { bone: verts[i + 1], at: "sup", inset: 5, thickness },
          ],
          taper: 0.5,
        },
      ];
    }
  }
}

/** 硬膜外の血腫・膿瘍の幅の半分 (mm)。推定 */
export const EPIDURAL_HALF_WIDTH = { cervical: 8, other: 9 };

/** 後方の硬膜外に縦に広がる血腫・膿瘍の、高位ごとの厚み。中央が最も厚い (推定) */
export function epiduralMass(verts: string[], thickness: number): { bone: string; thickness: number }[] {
  const n = verts.length;
  return verts.map((bone, i) => ({ bone, thickness: thickness * (0.55 + 0.45 * Math.sin((Math.PI * (i + 0.5)) / n)) }));
}

/** 上下の裾: 端 (k = 0, 1) で 0、裾の内側で 1。 */
export function opllTaper(k: number, taper: number): number {
  const x = Math.min(1, Math.min(k, 1 - k) / Math.max(taper, 1e-6));
  return Math.sin((Math.PI / 2) * Math.max(0, x));
}

/** 横断面: 正中 (x = 0) で 1、縁 (x = ±1) で 0 のドーム形。 */
export const opllSection = (x: number): number => Math.max(0, Math.cos((Math.PI / 2) * x)) ** 1.3;
