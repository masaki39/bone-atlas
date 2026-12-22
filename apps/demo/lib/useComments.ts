"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { callApi, hasEditKey } from "@/lib/api";
import type { ReviewComment } from "@/lib/comments";

/** レビューコメントの読み書き。1 画面で 1 度だけ呼び、一覧の件数とコメント欄で共有する。 */
export function useComments() {
  const [all, setAll] = useState<ReviewComment[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** 合言葉を入れた作者の端末か (そのまま投稿でき、対応済みにできる) */
  const [owner, setOwner] = useState(false);

  /** payload がなければ読み込み。ask は合言葉がないときに尋ねる文 (省略すると尋ねない)。 */
  const send = useCallback(async (payload: object | null, ask?: string) => {
    setBusy(true);
    setError(null);
    try {
      const r = await callApi("/api/comments", payload, ask);
      setOwner(process.env.NODE_ENV !== "production" || hasEditKey());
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

  /** シナリオ ID → 未対応の数 */
  const openByTarget = useMemo(() => {
    const n = new Map<string, number>();
    for (const c of all ?? []) if (!c.done && c.page === "/cases") n.set(c.target, (n.get(c.target) ?? 0) + 1);
    return n;
  }, [all]);

  return { all, busy, error, owner, send, openByTarget };
}

export type CommentStore = ReturnType<typeof useComments>;
