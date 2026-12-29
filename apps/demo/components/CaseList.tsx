"use client";

import { memo, useEffect, useMemo, useRef, useState, type MouseEvent, type RefObject } from "react";
import { CATEGORY_NAME, groupByRegion, REGION_NAME, SCENARIO_BY_ID, SCENARIOS, scenarioText, searchScenarios, TOPIC_NAME, type Scenario } from "bone-atlas";
import { ALL_CASE_IDS, CATEGORIES, orderOf, type Category, type Region } from "@/lib/caseSearch";
import { CaseFiles } from "@/components/CaseFiles";
import { Icon } from "@/components/Icon";
import { writeCaseUrl } from "@/lib/caseUrl";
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
  /** 一覧を開いて見せる (上の「スライド素材」から来たとき)。query は、はじめから入れておく検索の語 */
  asked: boolean;
  query: string | null;
}

/** 疾患・術式の一覧。部位ごとに開閉し、検索と種類での絞り込みができる。検索中はすべて開いて見せる。スマホ幅では見出しのボタンで一覧ごと開閉する。 */
export const CaseList = memo(function CaseList({ selected, hrefFor, onSelect, orderRef, searchRef, open: comments, asked, query: askedQuery }: CaseListProps) {
  const { locale, t } = useLocale();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category | null>(null);
  const [onlyTypes, setOnlyTypes] = useState(false);
  const [open, setOpen] = useState(false);
  const [onlyOpen, setOnlyOpen] = useState(false);
  /** 「保存」を開いている症例 */
  const [saving, setSaving] = useState<string | null>(null);
  const selectedRegion = SCENARIO_BY_ID[selected]?.region;
  const [regions, setRegions] = useState<ReadonlySet<Region>>(() => new Set(selectedRegion ? [selectedRegion] : []));
  const scroller = useRef<HTMLDivElement>(null);
  const openCount = [...comments.values()].reduce((n, k) => n + k, 0);
  const filterOpen = onlyOpen && openCount > 0;
  const searching = query.trim() !== "" || filterOpen || onlyTypes;
  const { groups, close, mentioned, count, perCategory, types } = useMemo(() => {
    const commented = (s: Scenario) => !filterOpen || comments.has(s.id);
    const inCategory = (s: Scenario) => (!category || s.category === category) && (!onlyTypes || s.classification);
    const found = searchScenarios(query);
    const named = found.named.filter(commented);
    const near = found.close.filter(commented);
    const others = found.mentioned.filter((s) => commented(s) && !near.includes(s));
    const [shown, alike, also] = [named, near, others].map((x) => x.filter(inCategory));
    const matched = [...named, ...near, ...others];
    const all = matched.filter((s) => !onlyTypes || s.classification);
    return {
      groups: groupByRegion(shown),
      // 名前にすべての語が合うものがないときの、近いもの (近い順)
      close: alike,
      // 名前にはないが、説明の文に出てくるもの
      mentioned: groupByRegion(also),
      count: shown.length + alike.length + also.length,
      perCategory: (c: Category | null) => (c ? all.filter((s) => s.category === c) : all).length,
      types: matched.filter((s) => s.classification && (!category || s.category === category)).length,
    };
  }, [query, category, onlyTypes, filterOpen, comments]);

  useEffect(() => {
    orderRef.current = count ? [...orderOf(groups), ...close.map((s) => s.id), ...orderOf(mentioned)] : ALL_CASE_IDS;
  }, [groups, close, mentioned, count, orderRef]);

  // 前後の症例へ移って部位が変わったら、その部位も開く
  useEffect(() => {
    if (selectedRegion) setRegions((now) => (now.has(selectedRegion) ? now : new Set([...now, selectedRegion])));
  }, [selectedRegion, selected]);

  // 選択中の項目を見える位置へ。scrollIntoView はページごと動かすので、一覧の中だけを動かす
  useEffect(() => {
    const box = scroller.current;
    const item = box?.querySelector<HTMLElement>("[aria-current]");
    if (!box || !item) return;
    const b = box.getBoundingClientRect();
    const r = item.getBoundingClientRect();
    const heading = 36;
    if (r.top < b.top + heading || r.bottom > b.bottom) box.scrollTop += r.top - b.top - (b.height - r.height) / 2;
  }, [selected, groups, open, locale]);

  // 開いた「保存」が一覧の下に隠れるときは、見える所まで送る (行の見出しは隠さない)
  useEffect(() => {
    const box = scroller.current;
    const files = saving && box?.querySelector<HTMLElement>(".case-files");
    if (!box || !files) return;
    const b = box.getBoundingClientRect();
    const hidden = files.getBoundingClientRect().bottom - b.bottom;
    const room = files.parentElement!.getBoundingClientRect().top - b.top - 36;
    if (hidden > 0) box.scrollTop += Math.min(hidden + 8, room);
  }, [saving]);

  // URL の ?list と ?q は一度だけ使い、消しておく (もう一度押したときにも効くように)
  useEffect(() => {
    if (!asked && askedQuery === null) return;
    if (askedQuery !== null) setQuery(askedQuery);
    setOpen(true);
    // スマホ幅ではキーボードが出て一覧が隠れるので、入力欄へは移らない
    if (matchMedia("(min-width: 761px)").matches) searchRef.current?.focus();
    writeCaseUrl({ list: null, q: null });
  }, [asked, askedQuery, searchRef]);

  const toggle = (r: Region) =>
    setRegions((now) => {
      const next = new Set(now);
      if (!next.delete(r)) next.add(r);
      return next;
    });

  const choose = (e: MouseEvent, id: string) => {
    // 新しいタブで開く操作はブラウザに任せる
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    setOpen(false);
    onSelect(id);
  };

  const reset = () => {
    setQuery("");
    setCategory(null);
    setOnlyTypes(false);
    setOnlyOpen(false);
    searchRef.current?.focus();
  };

  const items = (list: Scenario[]) => (
    <ul>
      {list.map((sc) => (
        <li key={sc.id}>
          <a href={hrefFor(sc.id)} aria-current={sc.id === selected ? "page" : undefined} onClick={(e) => choose(e, sc.id)}>
            <span>
              {scenarioText(sc, locale).name}
              {sc.classification && <b className="mark">{t("Types", "分類")}</b>}
              {comments.has(sc.id) && <b className="badge" title={t("Open comments", "未対応コメント")}>{comments.get(sc.id)}</b>}
            </span>
          </a>
          <button
            className="row-save"
            aria-expanded={saving === sc.id}
            aria-controls={`files-${sc.id}`}
            aria-label={t(`Save: ${scenarioText(sc, locale).name}`, `保存: ${scenarioText(sc, locale).name}`)}
            title={t("Save slides, pictures or a video", "スライド・画像・動画を保存")}
            onClick={() => setSaving(saving === sc.id ? null : sc.id)}
          >
            <Icon name="save" />
          </button>
          {saving === sc.id && <CaseFiles s={sc} id={`files-${sc.id}`} />}
        </li>
      ))}
    </ul>
  );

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
            placeholder={t("Search: name, TKA, 五十肩…", "検索: 病名・TKA・五十肩 など")}
            aria-label={t("Search cases", "症例を検索")}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="chips" role="group" aria-label={t("Type", "種類")}>
            {[null, ...CATEGORIES].map((c) => (
              <button key={c ?? "all"} className={c === category ? "active" : ""} aria-pressed={c === category} disabled={c !== category && !perCategory(c)} onClick={() => setCategory(c)}>
                {c ? CATEGORY_NAME[locale][c] : t("All types", "すべての種類")} <small>{perCategory(c)}</small>
              </button>
            ))}
            <button className={onlyTypes ? "active" : ""} aria-pressed={onlyTypes} disabled={!onlyTypes && !types} onClick={() => setOnlyTypes(!onlyTypes)} title={t("Fracture and disease classifications, type by type", "骨折・疾患の分類を型ごとに見せる図")}>
              {t("Classifications", "分類")} <small>{types}</small>
            </button>
          </div>
          {openCount > 0 && (
            <button className={filterOpen ? "active" : ""} aria-pressed={filterOpen} onClick={() => setOnlyOpen(!filterOpen)}>
              {t(`Open comments only (${openCount})`, `未対応コメントのある症例 (${openCount} 件)`)}
            </button>
          )}
          <div className="muted small" role="status">
            {t(`${count} of ${SCENARIOS.length}`, `${SCENARIOS.length} 件中 ${count} 件`)}
          </div>
          <p className="muted small save-hint"><Icon name="save" /> {t("Save slides, pictures or a video", "スライド・画像・動画を保存")}</p>
        </div>
        <div className="case-scroll" ref={scroller}>
          {groups.map(({ region, groups: topics, count: n }) => {
            const expanded = searching || regions.has(region);
            const title = <>{REGION_NAME[locale][region]} <small>{n}</small></>;
            return (
              <section key={region}>
                <h2>
                  {searching ? <span>{title}</span> : (
                    <button aria-expanded={expanded} onClick={() => toggle(region)}>{title}</button>
                  )}
                </h2>
                {expanded && topics.map(({ category: cat, topic, scenarios }) => (
                  <div key={`${cat}-${topic}`}>
                    <h3>
                      {CATEGORY_NAME[locale][cat]}
                      {topic && cat !== "trauma" && <> · {TOPIC_NAME[locale][topic]}</>}
                    </h3>
                    {items(scenarios)}
                  </div>
                ))}
              </section>
            );
          })}
          {close.length > 0 && (
            <section>
              <h2><span>{t("Closest cases", "近い症例")}</span></h2>
              {items(close)}
            </section>
          )}
          {mentioned.length > 0 && (
            <section>
              <h2><span>{t("Mentioned in the text", "説明の中に出てくる症例")}</span></h2>
              {mentioned.map(({ region, groups: topics }) => (
                <div key={region}>
                  <h3>{REGION_NAME[locale][region]}</h3>
                  {items(topics.flatMap((g) => g.scenarios))}
                </div>
              ))}
            </section>
          )}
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
