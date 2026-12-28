"use client";

import { useEffect, useMemo, useState } from "react";
import { CATEGORY_NAME, groupByRegion, REGION_NAME, scenarioRecord, SCENARIOS, scenarioText, searchScenarios, type Scenario } from "bone-atlas";
import { Icon } from "@/components/Icon";
import type { Region } from "@/lib/caseSearch";
import { casePath } from "@/lib/caseUrl";
import { useLocale } from "@/lib/i18n";
import { slidesFile } from "@/lib/media";

const PAGE = 20;
const REGIONS = groupByRegion();
/** 一覧の順 (部位、種類、小分類) */
const ORDERED = REGIONS.flatMap((g) => g.groups.flatMap((x) => x.scenarios));

/** スライド用の素材の一覧。検索と部位で絞り、症例ごとに PowerPoint・画像・動画を取れる */
export function Materials() {
  const { locale, t } = useLocale();
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState<Region | null>(null);
  const [shown, setShown] = useState(PAGE);
  // 静的な HTML と合わせるため、URL の ?q= は表示したあとに読む
  useEffect(() => setQuery(new URLSearchParams(location.search).get("q") ?? ""), []);
  const found = useMemo(() => {
    if (!query.trim()) return ORDERED;
    const { named, close, mentioned } = searchScenarios(query);
    return [...named, ...close, ...mentioned.filter((s) => !close.includes(s))];
  }, [query]);
  const list = region ? found.filter((s) => s.region === region) : found;
  const narrow = (f: () => void) => {
    setShown(PAGE);
    f();
  };
  return (
    <>
      <div className="materials-filter">
        <input type="search" value={query} placeholder={t("Search: name, TKA, 五十肩…", "検索: 病名・TKA・五十肩 など")} aria-label={t("Search cases", "症例を検索")} onChange={(e) => narrow(() => setQuery(e.target.value))} />
        <div className="chips" role="group" aria-label={t("Region", "部位")}>
          {[null, ...REGIONS.map((g) => g.region)].map((r) => {
            const n = r ? found.filter((s) => s.region === r).length : found.length;
            return (
              <button key={r ?? "all"} className={r === region ? "active" : ""} aria-pressed={r === region} disabled={r !== region && !n} onClick={() => narrow(() => setRegion(r))}>
                {r ? REGION_NAME[locale][r] : t("All regions", "すべての部位")} <small>{n}</small>
              </button>
            );
          })}
        </div>
        <div className="muted small" role="status">{t(`${list.length} of ${SCENARIOS.length} cases`, `${SCENARIOS.length} 件中 ${list.length} 件`)}</div>
      </div>
      <ul className="materials">
        {list.slice(0, shown).map((s) => <Material key={s.id} s={s} />)}
      </ul>
      {list.length === 0 && <p>{t("No case matches.", "合う症例はありません。")}</p>}
      {list.length > shown && (
        <p><button onClick={() => setShown(shown + PAGE)}>{t(`Show more (${list.length - shown} left)`, `もっと見る (残り ${list.length - shown} 件)`)}</button></p>
      )}
    </>
  );
}

function Material({ s }: { s: Scenario }) {
  const { locale, t } = useLocale();
  const { name } = scenarioText(s, locale);
  const { stages } = scenarioRecord(s);
  const base = `/media/${s.id}`;
  const ja = locale === "ja" ? ".ja" : "";
  const save = (file: string) => ({ href: `${base}/${file}`, download: `${s.id}-${file}` });
  return (
    <li>
      <a href={casePath(s.id)} tabIndex={-1} aria-hidden="true"><img src={`/og/${s.id}.jpg`} alt="" width={1200} height={630} loading="lazy" /></a>
      <div>
        <h2><a href={casePath(s.id)}>{name}</a> <small className="muted">{REGION_NAME[locale][s.region]} · {CATEGORY_NAME[locale][s.category]}</small></h2>
        <div className="files">
          <a className="primary" href={`${base}/${slidesFile(locale)}`} download aria-label={`PowerPoint: ${name}`}><Icon name="slides" /> PowerPoint</a>
          <a {...save(`all${ja}.png`)}><Icon name="sheet" /> {t("All stages in one picture", "全段階を 1 枚に")}</a>
          <a {...save(`animation${ja}.mp4`)}><Icon name="video" /> {t("Video", "動画")}</a>
        </div>
        <details>
          <summary>{t(`Pictures of each stage (${stages.length})`, `段階ごとの画像 (${stages.length})`)}</summary>
          <ol>
            {stages.map((x) => (
              <li key={x.phase}>
                {(x.step ?? x.label)[locale]}{": "}
                <a {...save(`${x.phase}${ja}.png`)}>{t("dark background", "黒い背景")}</a>{" · "}
                <a {...save(`${x.phase}-clear${ja}.png`)}>{t("transparent", "背景なし")}</a>
              </li>
            ))}
          </ol>
        </details>
      </div>
    </li>
  );
}
