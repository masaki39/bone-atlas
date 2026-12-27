import type { SceneSpec } from "../scene";

/** 溶け込みに使う割合 (始めと終わりのそれぞれ) */
export const DISSOLVE = 0.24;

export const easeInOut = (k: number) => (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2);

/**
 * 始めと終わりの溶け込みに使う割合。骨の姿勢だけが違うなら、溶け込ませるものがないので 0。
 * slides: 外から入ってくるインプラントがあるか。骨も軟部組織も動かず、入ってくるものもないなら、半分ずつ溶け込みに使う (中ほどで止まって見えないように)。取り除いた骨が消えるときは、動きの間に薄れさせるので、動くものとして数える。
 */
export function dissolveSpan(from: SceneSpec, to: SceneSpec, slides: boolean): number {
  const same = (pick: (s: SceneSpec) => unknown) => JSON.stringify(pick(from)) === JSON.stringify(pick(to));
  if (same(({ pose: _, ...x }) => x)) return 0;
  const still = same((s) => [s.pose ?? {}, s.morphs ?? [], s.cuts ?? [], s.fractures ?? [], s.tint ?? {}, s.soft ?? {}, s.showResected ?? true]);
  return still && !slides ? 0.5 : DISSOLVE;
}

/**
 * 移行の時刻 t (0–1) に何を見せるか。
 * start: from の画面から、動かす準備をした画面へ溶け込む。move: 骨や部品が動く。end: 動き終えた画面から to の画面へ溶け込む。
 * 溶け込みの間は何も動かないので、二重に見えない。at は move では動きの割合、ほかでは新しい画面の濃さ。動きはゆっくり始まりゆっくり終わり、溶け込みは一定の速さで進む。
 */
export function timeline(t: number, d: number): { part: "start" | "move" | "end"; at: number } {
  if (t < d) return { part: "start", at: t / d };
  if (t > 1 - d) return { part: "end", at: (t - 1 + d) / d };
  return { part: "move", at: d < 0.5 ? easeInOut((t - d) / (1 - 2 * d)) : 1 };
}
