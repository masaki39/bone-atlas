"use client";

import { useState } from "react";
import { casePath } from "@/lib/caseUrl";
import { commentForm } from "@/lib/communityComment";
import type { CommentContext, ReviewComment } from "@/lib/comments";
import { useLocale } from "@/lib/i18n";
import { REPO_URL } from "@/lib/site";
import type { CommentStore } from "@/lib/useComments";

/**
 * レビューコメント欄。page と target (シナリオ ID など) ごとに投稿・一覧ができる。
 * 作者 (合言葉を入れた端末) は /api/comments からそのまま投稿し、対応済みにもできる。ほかの人は GitHub のフォームを開いて投稿する。
 * どちらも公開版では GitHub の Issue になる (開発サーバーは review-comments.json)。
 * context は投稿したときに見えていたもの。コメントに添えて保存し、あとで同じ画面を開けるようにする。
 */
export function Comments({ page, target = "", context, comments, placeholder }: { page: string; target?: string; context?: () => CommentContext; comments: CommentStore; placeholder?: string }) {
  const { t, locale } = useLocale();
  const { all, busy, error, owner, send } = comments;
  const [text, setText] = useState("");
  const [pasted, setPasted] = useState(false);

  const mine = (all ?? []).filter((c) => c.page === page && c.target === target);
  const open = mine.filter((c) => !c.done);
  const done = mine.filter((c) => c.done);

  const ask = t("Passphrase for saving", "保存用の合言葉");

  /** 作者として、この画面から投稿する */
  const submit = async () => {
    if (!text.trim()) return;
    if (await send({ add: { page, target, body: text, ...context?.() } }, ask)) setText("");
  };

  /** GitHub のフォームを、本文と見えている画面を入れて開く */
  const openForm = () => {
    if (!text.trim()) return;
    const { url, paste } = commentForm(window.location.origin, { page, target, body: text.trim(), ...context?.() });
    if (paste) navigator.clipboard?.writeText(text.trim()).catch(() => {});
    setPasted(paste);
    window.open(url, "_blank", "noopener");
  };
  const post = owner ? submit : openForm;

  const item = (c: ReviewComment) => (
    <li key={c.id} className={c.done ? "done" : ""}>
      <label>
        {owner && <input type="checkbox" aria-label={t("Done", "対応済み")} checked={c.done} disabled={busy} onChange={(e) => send({ done: { id: c.id, done: e.target.checked } }, ask)} />}
        <span className="muted small">
          {c.author ? <a href={`${REPO_URL}/issues/${c.id}`}>#{c.id}</a> : `#${c.id}`} {c.author}
          {c.owner && <b className="author">{t("Author", "作者")}</b>} · {new Date(c.createdAt).toLocaleString(locale === "ja" ? "ja-JP" : "en-US")}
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

  return (
    <details className="comments" open>
      <summary>
        {t("Comments", "コメント")}{" "}
        <span className="muted small">
          {t(`${open.length} open · ${done.length} done`, `未対応 ${open.length} · 対応済み ${done.length}`)}
        </span>
      </summary>
      <textarea
        value={text}
        rows={3}
        aria-label={t("Comment", "コメント")}
        placeholder={placeholder ?? t("What should be fixed here?", "直してほしい点を書く")}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== "Enter" || !(e.metaKey || e.ctrlKey) || e.nativeEvent.isComposing) return;
          e.preventDefault();
          if (!busy) post();
        }}
      />
      <div className="row">
        <button onClick={post} className="primary" disabled={busy || !text.trim()}>
          {owner ? t("Post as the author", "作者として投稿") : t("Continue on GitHub", "GitHub で投稿")}
        </button>
        {!owner && (
          <button onClick={submit} disabled={busy || !text.trim()} title={ask}>
            {t("I am the author", "作者の方")}
          </button>
        )}
        <span className="muted small">⌘ / Ctrl + Enter</span>
      </div>
      {pasted && <div className="notice small" role="status">{t("The text was too long to pass on, so it was copied. Paste it into the form.", "本文が長いためコピーしました。開いたフォームに貼り付けてください。")}</div>}
      {!owner && (
        <div className="muted small">
          {t(
            "Anyone with a GitHub account can comment, and it is public. Please do not include patient information. The author checks every change made from it.",
            "GitHub のアカウントがあれば誰でも書けます。内容は公開されるので、患者の情報は書かないでください。直すかどうかは作者が確かめて決めます。",
          )}
        </div>
      )}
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
