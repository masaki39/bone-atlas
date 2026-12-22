"use client";

import { useCallback, useEffect, useState } from "react";
import type { ReviewComment } from "@/lib/comments";
import { useLocale } from "@/lib/i18n";

/**
 * レビューコメント欄 (開発サーバー用)。page と target (シナリオ ID など) ごとに投稿・一覧・対応済み化ができる。
 * 保存先は /api/comments → review-comments.json。
 */
export function Comments({ page, target = "" }: { page: string; target?: string }) {
  const { t, locale } = useLocale();
  const [all, setAll] = useState<ReviewComment[] | null>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const send = useCallback(async (payload: object | null) => {
    setBusy(true);
    setError(null);
    try {
      const r = await fetch("/api/comments", payload ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) } : { cache: "no-store" });
      if (!r.ok) throw new Error(`${r.status} ${await r.text()}`);
      setAll((await r.json()) as ReviewComment[]);
      return true;
    } catch (e) {
      setError(String(e instanceof Error ? e.message : e));
      return false;
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    send(null);
  }, [send]);

  const mine = (all ?? []).filter((c) => c.page === page && c.target === target);
  const open = mine.filter((c) => !c.done);
  const done = mine.filter((c) => c.done);

  const submit = async () => {
    if (!text.trim()) return;
    if (await send({ add: { page, target, body: text } })) setText("");
  };

  const item = (c: ReviewComment) => (
    <li key={c.id} className={c.done ? "done" : ""}>
      <label>
        <input type="checkbox" checked={c.done} disabled={busy} onChange={(e) => send({ done: { id: c.id, done: e.target.checked } })} />
        <span className="muted small">
          #{c.id} · {new Date(c.createdAt).toLocaleString(locale === "ja" ? "ja-JP" : "en-US")}
        </span>
      </label>
      <div className="body">{c.body}</div>
    </li>
  );

  return (
    <details className="comments" open={open.length > 0 || undefined}>
      <summary>
        {t("Review comments", "レビューコメント")}{" "}
        <span className="muted small">
          {t(`${open.length} open · ${done.length} done`, `未対応 ${open.length} · 対応済み ${done.length}`)}
        </span>
      </summary>
      <textarea
        value={text}
        rows={3}
        placeholder={t("What should be fixed here?", "直してほしい点を書く")}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit();
        }}
      />
      <div className="row">
        <button onClick={submit} disabled={busy || !text.trim()}>
          {t("Post", "投稿")}
        </button>
        <span className="muted small">{t("Saved to review-comments.json (dev server only)", "review-comments.json に保存 (開発サーバーのみ)")}</span>
      </div>
      {error && <div className="error small">{error}</div>}
      {all === null && !error && <div className="muted small">{t("Loading…", "読み込み中…")}</div>}
      {open.length > 0 && (
        <>
          <h4>{t("Open", "未対応")}</h4>
          <ul>{open.map(item)}</ul>
        </>
      )}
      {done.length > 0 && (
        <>
          <h4>{t("Done", "対応済み")}</h4>
          <ul>{done.map(item)}</ul>
        </>
      )}
    </details>
  );
}
