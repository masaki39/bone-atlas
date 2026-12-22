"use client";

import { useState } from "react";
import { casePath } from "@/lib/caseUrl";
import type { CommentContext, ReviewComment } from "@/lib/comments";
import { useLocale } from "@/lib/i18n";
import type { CommentStore } from "@/lib/useComments";

/**
 * レビューコメント欄。page と target (シナリオ ID など) ごとに投稿・一覧・対応済み化ができる。
 * 保存先は /api/comments → 公開版は GitHub の Issue (合言葉が要る)、開発サーバーは review-comments.json。
 * context は投稿したときに見えていたもの。コメントに添えて保存し、あとで同じ画面を開けるようにする。
 */
export function Comments({ page, target = "", context, comments, placeholder }: { page: string; target?: string; context?: () => CommentContext; comments: CommentStore; placeholder?: string }) {
  const { t, locale } = useLocale();
  const { all, busy, error, locked, send } = comments;
  const [text, setText] = useState("");

  const mine = (all ?? []).filter((c) => c.page === page && c.target === target);
  const open = mine.filter((c) => !c.done);
  const done = mine.filter((c) => c.done);

  const ask = t("Passphrase for saving", "保存用の合言葉");

  const submit = async () => {
    if (!text.trim()) return;
    if (await send({ add: { page, target, body: text, ...context?.() } }, ask)) setText("");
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
      {c.label && (
        <a className="small" href={`${casePath(c.target)}?${new URLSearchParams({ phase: c.phase ?? "", view: c.view ?? "" })}`}>
          {c.label}
        </a>
      )}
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
        aria-label={t("Review comment", "レビューコメント")}
        placeholder={placeholder ?? t("What should be fixed here?", "直してほしい点を書く")}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== "Enter" || !(e.metaKey || e.ctrlKey) || e.nativeEvent.isComposing) return;
          e.preventDefault();
          if (!busy) submit();
        }}
      />
      <div className="row">
        <button onClick={submit} className="primary" disabled={busy || !text.trim()}>
          {t("Post as an issue", "Issue として投稿")}
        </button>
        <span className="muted small">⌘ / Ctrl + Enter</span>
      </div>
      {context && <div className="muted small">{t("The step and view on screen are saved with it.", "いま見えている段階と視点も一緒に保存されます。")}</div>}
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
          <details className="done-list">
            <summary className="muted small">{t(`Done (${done.length})`, `対応済み (${done.length})`)}</summary>
            <ul>{done.map(item)}</ul>
          </details>
        </>
      )}
    </details>
  );
}
