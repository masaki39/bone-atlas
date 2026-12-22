/** レビューコメント 1 件 (/api/comments)。公開版では id は Issue 番号。 */
export interface ReviewComment {
  id: number;
  /** ページのパス (例: "/cases") */
  page: string;
  /** ページ内の対象 (例: シナリオ ID)。なければ "" */
  target: string;
  body: string;
  /** ISO 8601 */
  createdAt: string;
  done: boolean;
}
