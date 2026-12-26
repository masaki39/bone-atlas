import { cortexBand } from "./campanacci";
import type { Point2 } from "./crossSection";
import { ennekingSection } from "./ennekingMargin";

/**
 * 骨の肉腫の病期の Enneking 分類。切除縁の図 (ennekingMargin.ts) と同じ断面で、
 * 腫瘍の広がり (A 骨の中だけ / B 骨の外まで) を形で、悪性度 (I 低い / II 高い) を色と縁の荒さで見せる。形と大きさは推定
 */
export type EnnekingStage = "normal" | "IA" | "IB" | "IIA" | "IIB" | "III";
export interface EnnekingStageSection { muscle: Point2[][]; cortex: Point2[][]; tumor: Point2[]; high: boolean; spread: Point2[]; }

export function ennekingStageSection(stage: EnnekingStage): EnnekingStageSection {
  const { muscle, tumor: out } = ennekingSection("none");
  const base = { muscle, cortex: [cortexBand()], tumor: [] as Point2[], high: false, spread: [] as Point2[] };
  if (stage === "normal") return base;
  const high = stage !== "IA" && stage !== "IB";
  const within = stage === "IA" || stage === "IIA";
  const [cx, cy]: Point2 = within ? [77, -389] : [68, -379];
  const smooth = within
    ? out.map((_, i): Point2 => { const q = (i / out.length) * 2 * Math.PI; const r = 14.5 * (1 + 0.05 * Math.sin(3 * q + 0.4)); return [cx + 1.12 * r * Math.cos(q), cy + r * Math.sin(q)]; })
    : out;
  // 悪性度の高いものは境目が荒い
  const tumor = !high ? smooth : smooth.map(([x, y], i): Point2 => {
    const q = (i / smooth.length) * 2 * Math.PI;
    const k = 1 + 0.035 * Math.sin(11 * q) + 0.025 * Math.sin(19 * q + 1);
    return [cx + (x - cx) * k, cy + (y - cy) * k];
  });
  // III: 離れた所への転移。図の外 (おもに肺) へ向かう矢印で示す
  const spread: Point2[] = stage === "III" ? [[54, -354], [54, -328], [48.5, -328], [57, -314], [65.5, -328], [60, -328], [60, -354]] : [];
  return { ...base, tumor, high, spread };
}
