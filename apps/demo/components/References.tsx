"use client";

import { useState } from "react";
import { dataPath } from "@/lib/caseUrl";
import { useLocale } from "@/lib/i18n";
import type { Reference, ReferenceStatus } from "@/lib/references";

const STATUS: Record<ReferenceStatus, [en: string, ja: string]> = {
  "full-text": ["Full text", "全文で確認"],
  partly: ["Partly checked", "一部だけ確認"],
  excerpt: ["Excerpt only", "抜粋だけ"],
  unverified: ["Not checked", "未照合"],
  estimate: ["Estimate", "推定"],
};

/** 文献と照らした記録。開いたときに症例の JSON から読む (症例ごとに key を付けて使う) */
export function References({ id }: { id: string }) {
  const { t, locale } = useLocale();
  const [rows, setRows] = useState<Reference[] | "loading" | "failed">();
  const load = async () => {
    if (rows && rows !== "failed") return;
    setRows("loading");
    try {
      const res = await fetch(dataPath(id));
      if (!res.ok) throw new Error(String(res.status));
      setRows(((await res.json()) as { references: Reference[] }).references);
    } catch {
      setRows("failed");
    }
  };
  return (
    <details className="references" onToggle={(e) => e.currentTarget.open && void load()}>
      <summary>{t("Sources and how each was checked", "出典と確かめ方")}</summary>
      {rows === "loading" && <p className="muted small">{t("Loading…", "読み込み中…")}</p>}
      {rows === "failed" && <p className="muted small">{t("Could not load. Close and open to try again.", "読み込めませんでした。閉じて開くとやり直します。")}</p>}
      {Array.isArray(rows) && (
        <>
          <p className="muted small">{t("What an AI found when it checked each statement against the literature.", "AI が文献と照らした記録です。")}</p>
          <ul>
            {rows.map((r) => ({ ...r, text: (locale === "en" && r.en) || r })).map(({ text, ...r }) => (
              <li key={r.item + r.value} lang={text === r.en ? "en" : "ja"}>
                <span className={`status ${r.status}`}>{t(...STATUS[r.status])}</span> <b>{text.item}</b>
                {text.value && <>: {text.value}</>}
                <div className="muted small">
                  {text.note}
                  {r.sources.map((x) => (
                    <a key={x.url} href={x.url} target="_blank" rel="noreferrer" lang="en">{x.citation ?? x.title}</a>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </details>
  );
}
