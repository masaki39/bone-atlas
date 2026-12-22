/** 特定の画面に結び付かないコメントの page (target は "") */
export const GENERAL_PAGE = "/";

/** 投稿したときに見えていたもの */
export interface CommentContext {
  /** /cases の phase (before / after / 百分率) */
  phase?: string;
  view?: string;
  /** 段階の名前 (画面の左上と同じ) */
  label?: string;
}

/** レビューコメント 1 件 (/api/comments)。公開版では id は Issue 番号。 */
export interface ReviewComment extends CommentContext {
  id: number;
  /** ページのパス (例: "/cases")。全体へのコメントは "/" */
  page: string;
  /** ページ内の対象 (例: シナリオ ID)。なければ "" */
  target: string;
  body: string;
  /** ISO 8601 */
  createdAt: string;
  done: boolean;
  /** GitHub のユーザー名 (開発サーバーではなし) */
  author?: string;
  /** このライブラリの作者が書いたか */
  owner: boolean;
}

export type NewComment = Pick<ReviewComment, "page" | "target" | "body"> & CommentContext;
