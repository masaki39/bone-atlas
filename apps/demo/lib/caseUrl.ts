import type { ViewName } from "bone-atlas/three";

/** 症例の画面 (/cases/<id>?phase=&view=) の URL。 */
export interface CaseUrl {
  id: string | null;
  /** 開いたときに見せる位置 (0 = 前、1 = 後)。null なら前から再生する */
  phase: number | null;
  view: ViewName | null;
}

const VIEW_NAMES: readonly ViewName[] = ["anterior", "posterior", "right", "left", "superior", "inferior"];

export const casePath = (id: string) => `/cases/${id}`;

/** プログラム向けのデータ (中身は caseData.ts) */
/** 症例の一覧を開いた画面。選んだ症例のページの「保存」で、PowerPoint・画像・動画を取れる (古い /slides はここへ転送する。next.config.ts) */
export const CASE_LIST = "/cases?list=1";
/** JSON の説明と、症例ごとの JSON へのリンクのページ */
export const DATA_PAGE = "/data";
export const DATA_INDEX = "/data/cases.json";
export const DATA_SEARCH = "/data/search";
export const dataPath = (id: string) => `/data/cases/${id}.json`;

/** 古い形の /cases?id=<id> も読む。 */
export function readCaseUrl(pathname: string, params: { get(name: string): string | null }): CaseUrl {
  const view = params.get("view");
  return {
    id: /^\/cases\/([\w-]+)\/?$/.exec(pathname)?.[1] ?? params.get("id"),
    phase: parsePhase(params.get("phase")),
    view: VIEW_NAMES.find((v) => v === view) ?? null,
  };
}

export const readLocation = () => readCaseUrl(window.location.pathname, new URLSearchParams(window.location.search));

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
    if (k === "id" && v !== null) {
      url.pathname = casePath(v);
      url.searchParams.delete(k);
      continue;
    }
    if (v === null) url.searchParams.delete(k);
    else url.searchParams.set(k, v);
  }
  return url;
}

/** アドレスバーを書き換える。push は履歴を増やす (症例の切り替え)。Next の usePathname と useSearchParams も追従する。 */
export function writeCaseUrl(patch: Patch, mode: "push" | "replace" = "replace"): void {
  const url = patched(patch);
  if (url.href === window.location.href) return;
  if (mode === "push") window.history.pushState(null, "", url);
  else window.history.replaceState(null, "", url);
}
