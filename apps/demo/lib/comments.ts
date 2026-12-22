/** review-comments.json の 1 件 (/api/comments)。 */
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
