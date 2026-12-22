import type { ViewName } from "bone-atlas/three";

/** /cases の URL パラメータ。 */
export interface CaseUrl {
  id: string | null;
  /** 開いたときに見せる位置 (0 = 前、1 = 後)。null なら前から再生する */
  phase: number | null;
  view: ViewName | null;
  loop: boolean;
  embed: boolean;
}

const VIEW_NAMES: readonly ViewName[] = ["anterior", "posterior", "right", "left", "superior", "inferior"];

export function readCaseUrl(params: { get(name: string): string | null }): CaseUrl {
  const view = params.get("view");
  return {
    id: params.get("id"),
    phase: parsePhase(params.get("phase")),
    view: VIEW_NAMES.find((v) => v === view) ?? null,
    loop: params.get("loop") === "1",
    embed: params.get("embed") === "1",
  };
}

function parsePhase(p: string | null): number | null {
  if (p === "before") return 0;
  if (p === "after") return 1;
  if (!p || !/^\d+(\.\d+)?$/.test(p)) return null;
  return Math.min(100, Number(p)) / 100;
}

/** 位置 0–1 を phase の値 (before / after / 百分率) にする。 */
export function formatPhase(pos: number): string {
  // 手順の区切り (1/3 など) に戻れるように 0.1% まで残す
  const pct = Math.round(pos * 1000) / 10;
  return pos <= 0 ? "before" : pos >= 1 ? "after" : String(Math.min(99, Math.max(1, pct)));
}

type Patch = Record<string, string | null>;

function patched(patch: Patch): URL {
  const url = new URL(window.location.href);
  for (const [k, v] of Object.entries(patch)) {
    if (v === null) url.searchParams.delete(k);
    else url.searchParams.set(k, v);
  }
  return url;
}

/** アドレスバーを書き換える。push は履歴を増やす (症例の切り替え)。Next の useSearchParams も追従する。 */
export function writeCaseUrl(patch: Patch, mode: "push" | "replace" = "replace"): void {
  const url = patched(patch);
  if (url.href === window.location.href) return;
  if (mode === "push") window.history.pushState(null, "", url);
  else window.history.replaceState(null, "", url);
}

/** 人に渡す URL。言語も入れる。 */
export const shareUrl = (patch: Patch): string => patched(patch).href;

export function embedCode(url: string, title: string): string {
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  return `<iframe src="${esc(url)}" title="${esc(title)}" width="960" height="540" style="border:0;max-width:100%" allow="fullscreen; clipboard-write"></iframe>`;
}
