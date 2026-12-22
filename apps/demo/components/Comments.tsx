"use client";

import { useCallback, useEffect, useState } from "react";
import { callApi } from "@/lib/api";
import type { ReviewComment } from "@/lib/comments";
import { useLocale } from "@/lib/i18n";

/**
 * レビューコメント欄。page と target (シナリオ ID など) ごとに投稿・一覧・対応済み化ができる。
 * 保存先は /api/comments → 公開版は GitHub の Issue (合言葉が要る)、開発サーバーは review-comments.json。
 */
export function Comments({ page, target = "" }: { page: string; target?: string }) {
  const { t, locale } = useLocale();
  const [all, setAll] = useState<ReviewComment[] | null>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [locked, setLocked] = useState(false);

  const send = useCallback(async (payload: object | null, ask?: string) => {
    setBusy(true);
    setError(null);
    try {
      const r = await callApi("/api/comments", payload, ask);
      setLocked(r.status === 401);
      if (r.status === 401 && !ask) return false;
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

  const ask = t("Passphrase for saving", "保存用の合言葉");

  const submit = async () => {
    if (!text.trim()) return;
    if (await send({ add: { page, target, body: text } }, ask)) setText("");
  };

  const item = (c: ReviewComment) => (
    <li key={c.id} className={c.done ? "done" : ""}>
      <label>
        <input type="checkbox" checked={c.done} disabled={busy} onChange={(e) => send({ done: { id: c.id, done: e.target.checked } }, ask)} />
        <span className="muted small">
          #{c.id} · {new Date(c.createdAt).toLocaleString(locale === "ja" ? "ja-JP" : "en-US")}
        </span>
      </label>
      <div className="body">{c.body}</div>
    </li>
  );

  if (locked) {
    return (
      <details className="comments" open>
        <summary>{t("Review comments", "レビューコメント")}</summary>
        <div className="row">
          <button disabled={busy} onClick={() => send(null, ask)}>{t("Enter passphrase", "合言葉を入力")}</button>
        </div>
        {error && <div className="error small">{error}</div>}
      </details>
    );
  }

  return (
    <details className="comments" open>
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
          if (e.key !== "Enter" || !(e.metaKey || e.ctrlKey) || e.nativeEvent.isComposing) return;
          e.preventDefault();
          if (!busy) submit();
        }}
      />
      <div className="row">
        <button onClick={submit} disabled={busy || !text.trim()}>
          {t("Post", "投稿")}
        </button>
        <span className="muted small">⌘ / Ctrl + Enter</span>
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
