"use client";

import { memo, useEffect, useMemo, useRef, useState, type MouseEvent, type RefObject } from "react";
import { CATEGORY_NAME, groupScenarios, REGION_NAME, SCENARIOS, scenarioText, TOPIC_NAME } from "bone-atlas";
import { ALL_CASE_IDS, CATEGORIES, orderOf, REGIONS, searchCases, type Category, type Region } from "@/lib/caseSearch";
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

/** 疾患・術式の一覧。検索と、種類・部位での絞り込みつき。スマホ幅では見出しのボタンで開閉する。 */
export const CaseList = memo(function CaseList({ selected, hrefFor, onSelect, orderRef, searchRef, open: comments }: CaseListProps) {
  const { locale, t } = useLocale();
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState<Region | null>(null);
  const [category, setCategory] = useState<Category | null>(null);
  const [open, setOpen] = useState(false);
  const [onlyOpen, setOnlyOpen] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const openCount = [...comments.values()].reduce((n, k) => n + k, 0);
  const filterOpen = onlyOpen && openCount > 0;
  const { groups, count, perRegion, perCategory } = useMemo(() => {
    const found = searchCases(query).filter((s) => !filterOpen || comments.has(s.id));
    const inRegion = found.filter((s) => !region || s.region === region);
    const inCategory = found.filter((s) => !category || s.category === category);
    const shown = inRegion.filter((s) => !category || s.category === category);
    // ボタンの件数は、もう一方の絞り込みをかけたあとの数
    return {
      groups: groupScenarios(shown),
      count: shown.length,
      perRegion: (r: Region | null) => (r ? inCategory.filter((s) => s.region === r) : inCategory).length,
      perCategory: (c: Category | null) => (c ? inRegion.filter((s) => s.category === c) : inRegion).length,
    };
  }, [query, region, category, filterOpen, comments]);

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
    setCategory(null);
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
          <div className="chips" role="group" aria-label={t("Type", "種類")}>
            {[null, ...CATEGORIES].map((c) => (
              <button key={c ?? "all"} className={c === category ? "active" : ""} aria-pressed={c === category} disabled={c !== category && !perCategory(c)} onClick={() => setCategory(c)}>
                {c ? CATEGORY_NAME[locale][c] : t("All types", "すべての種類")} <small>{perCategory(c)}</small>
              </button>
            ))}
          </div>
          <div className="chips" role="group" aria-label={t("Region", "部位")}>
            {[null, ...REGIONS].map((r) => (
              <button key={r ?? "all"} className={r === region ? "active" : ""} aria-pressed={r === region} disabled={r !== region && !perRegion(r)} onClick={() => setRegion(r)}>
                {r ? REGION_NAME[locale][r] : t("All regions", "すべての部位")} <small>{perRegion(r)}</small>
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
          {groups.map(({ category: cat, topic, scenarios }) => (
            <section key={`${cat}-${topic}`}>
              <h2>
                {CATEGORY_NAME[locale][cat]}
                {topic && <> · {TOPIC_NAME[locale][topic]}</>} <small>{scenarios.length}</small>
              </h2>
              <ul>
                {scenarios.map((sc) => (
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
                  ? t(`No case matches “${query.trim()}” with these filters.`, `いまの絞り込みで「${query.trim()}」に合う症例はありません。`)
                  : t("No case matches these filters.", "この絞り込みに合う症例はありません。")}
              </p>
              <button onClick={reset}>{t("Clear search and filter", "検索と絞り込みを解除")}</button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
});
