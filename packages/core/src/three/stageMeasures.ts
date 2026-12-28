import type { Atlas } from "../atlas";
import { type Scenario, scenarioStages } from "../scenarios";
import { posedLookup } from "./rig";

/**
 * 症例の計測値を、画面なしで段階ごとに出す (JSON 用)。鍵は計測の ID、並びは `scenarioRecord` の `stages` と同じ。
 * 桁は症例ページの表示 (`formatMeasure`) に合わせる。
 */
export function stageMeasures(atlas: Atlas, s: Scenario): Record<string, number[]> {
  if (!s.measures.length) return {};
  const at = scenarioStages(s).map((x) => posedLookup(atlas, x.pose ?? {}, x.cuts, x.fractures, x.morphs));
  return Object.fromEntries(s.measures.map((m) => [m.id, at.map((get) => Number(m.compute(get).toFixed(m.unit === "ratio" ? 2 : m.unit === "°" ? 1 : 0)) + 0)]));
}
