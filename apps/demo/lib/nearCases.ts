import { SCENARIOS, searchScenarios, type Scenario } from "bone-atlas";

/** ID に多い語 (type・repair など) だけが重なる症例を上に出さないための、語ごとの珍しさ */
const count = (word: string) => SCENARIOS.filter((s) => s.id.split("-").includes(word)).length;

/**
 * まちがった症例 ID に近い症例。AI エージェントは ID を推測で書くことがあり (`plif-l45` など)、そのまま行き止まりにしない。
 * ID の語が重なるものを、珍しい語が重なる順に並べる。1 つも重ならなければ、症例の検索 (略語・俗称も分かる) で探す。
 */
export function nearCases(id: string, limit = 6): Scenario[] {
  const words = [...new Set(id.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean))].map((w) => ({ w, n: count(w) }));
  const known = words.filter(({ n }) => n > 0);
  const scored = SCENARIOS.map((s) => {
    const own = s.id.split("-");
    const hit = known.filter(({ w }) => own.includes(w));
    return { s, score: hit.reduce((x, { n }) => x + Math.log(SCENARIOS.length / n), 0) - 0.1 * (own.length - hit.length) };
  }).filter(({ score }) => score > 1);
  const list = scored.sort((a, b) => b.score - a.score).map(({ s }) => s);
  if (!list.length) for (const { w } of words) if (w.length > 1) list.push(...searchScenarios(w).named);
  return [...new Set(list)].slice(0, limit);
}
