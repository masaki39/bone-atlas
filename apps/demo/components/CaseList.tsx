"use client";

import { memo, useEffect, useMemo, useRef, useState, type MouseEvent, type RefObject } from "react";
import { CATEGORY_NAME, REGION_NAME, SCENARIOS, scenarioText } from "bone-atlas";
import { ALL_CASE_IDS, orderOf, REGIONS, searchCases, type Region } from "@/lib/caseSearch";
import { useLocale } from "@/lib/i18n";

export interface CaseListProps {
  selected: string;
  hrefFor: (id: string) => string;
  onSelect: (id: string) => void;
  /** いま並んでいる順の ID を書き込む (前後の症例へ移るとき用) */
  orderRef: RefObject<string[]>;
  searchRef: RefObject<HTMLInputElement | null>;
  /** シナリオ ID → 未対応コメントの数 */
  open: ReadonlyMap<string, number>;
}

/** 疾患・術式の一覧。検索と部位での絞り込みつき。スマホ幅では見出しのボタンで開閉する。 */
export const CaseList = memo(function CaseList({ selected, hrefFor, onSelect, orderRef, searchRef, open: comments }: CaseListProps) {
  const { locale, t } = useLocale();
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState<Region | null>(null);
  const [open, setOpen] = useState(false);
  const [onlyOpen, setOnlyOpen] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const openCount = [...comments.values()].reduce((n, k) => n + k, 0);
  const filterOpen = onlyOpen && openCount > 0;
  const groups = useMemo(() => {
    const found = searchCases(query, region);
    return filterOpen ? found.map(([c, list]) => [c, list.filter((s) => comments.has(s.id))] as (typeof found)[number]).filter(([, list]) => list.length) : found;
  }, [query, region, filterOpen, comments]);
  const count = groups.reduce((n, [, list]) => n + list.length, 0);

  useEffect(() => {
    orderRef.current = count ? orderOf(groups) : ALL_CASE_IDS;
  }, [groups, count, orderRef]);

  // 選択中の項目を見える位置へ。scrollIntoView はページごと動かすので、一覧の中だけを動かす
  useEffect(() => {
    const box = scroller.current;
    const item = box?.querySelector<HTMLElement>("[aria-current]");
    if (!box || !item) return;
    const b = box.getBoundingClientRect();
    const r = item.getBoundingClientRect();
    const heading = 30;
    if (r.top < b.top + heading || r.bottom > b.bottom) box.scrollTop += r.top - b.top - (b.height - r.height) / 2;
  }, [selected, groups, open, locale]);

  const choose = (e: MouseEvent, id: string) => {
    // 新しいタブで開く操作はブラウザに任せる
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    setOpen(false);
    onSelect(id);
  };

  const reset = () => {
    setQuery("");
    setRegion(null);
    setOnlyOpen(false);
    searchRef.current?.focus();
  };

  return (
    <nav className={open ? "case-list open" : "case-list"} aria-label={t("Diseases and operations", "疾患・術式")}>
      <button className="case-list-toggle" aria-expanded={open} aria-controls="case-list-body" onClick={() => setOpen(!open)}>
        {open ? t("Close the list", "一覧を閉じる") : t(`Choose from ${SCENARIOS.length} cases`, `${SCENARIOS.length} 件から選ぶ`)}
      </button>
      <div className="case-list-body" id="case-list-body">
        <div className="case-filter">
          <input
            ref={searchRef}
            type="search"
            value={query}
            placeholder={t("Search (English or 日本語)", "検索 (日本語・English)")}
            aria-label={t("Search cases", "症例を検索")}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="chips" role="group" aria-label={t("Region", "部位")}>
            {[null, ...REGIONS].map((r) => (
              <button key={r ?? "all"} className={r === region ? "active" : ""} aria-pressed={r === region} onClick={() => setRegion(r)}>
                {r ? REGION_NAME[locale][r] : t("All", "すべて")}
              </button>
            ))}
          </div>
          {openCount > 0 && (
            <button className={filterOpen ? "active" : ""} aria-pressed={filterOpen} onClick={() => setOnlyOpen(!filterOpen)}>
              {t(`Open comments only (${openCount})`, `未対応コメントのある症例 (${openCount} 件)`)}
            </button>
          )}
          <div className="muted small" role="status">
            {t(`${count} of ${SCENARIOS.length}`, `${SCENARIOS.length} 件中 ${count} 件`)}
          </div>
        </div>
        <div className="case-scroll" ref={scroller}>
          {groups.map(([cat, list]) => (
            <section key={cat}>
              <h2>{CATEGORY_NAME[locale][cat]}</h2>
              <ul>
                {list.map((sc) => (
                  <li key={sc.id}>
                    <a href={hrefFor(sc.id)} aria-current={sc.id === selected ? "page" : undefined} onClick={(e) => choose(e, sc.id)}>
                      <span>
                        {scenarioText(sc, locale).name}
                        {comments.has(sc.id) && <b className="badge" title={t("Open comments", "未対応コメント")}>{comments.get(sc.id)}</b>}
                      </span>
                      <span className="tag">{REGION_NAME[locale][sc.region]}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          {count === 0 && (
            <div className="case-empty">
              <p>
                {query.trim()
                  ? t(`No case matches “${query.trim()}”${region ? ` in ${REGION_NAME.en[region]}` : ""}.`, `「${query.trim()}」に合う症例は${region ? `${REGION_NAME.ja[region]}に` : ""}ありません。`)
                  : t("No case in this region.", "この部位の症例はありません。")}
              </p>
              <button onClick={reset}>{t("Clear search and filter", "検索と絞り込みを解除")}</button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
});
