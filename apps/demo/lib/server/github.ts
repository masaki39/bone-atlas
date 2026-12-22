/**
 * 公開版 (Vercel) の保存先。レビューコメントは Issue、ランドマークの修正はコミットとして GitHub に書く。
 * 環境変数: GITHUB_TOKEN (このリポジトリの Contents / Issues の読み書き)、EDIT_PASSWORD (合言葉)
 */
import { createHash, timingSafeEqual } from "node:crypto";

const REPO = "masaki39/bone-atlas";

/** 開発サーバーではファイルに保存する。 */
export const useFiles = process.env.NODE_ENV !== "production";

/** 書き込んでよければ null、だめならエラー応答を返す。 */
export function denied(req: Request): Response | null {
  if (useFiles) return null;
  const expected = process.env.EDIT_PASSWORD;
  if (!expected || !process.env.GITHUB_TOKEN) return new Response("saving is not configured", { status: 503 });
  let given = "";
  try {
    given = decodeURIComponent(req.headers.get("x-edit-key") ?? "");
  } catch {
    // 不正なエンコードは不一致として扱う
  }
  const hash = (s: string) => createHash("sha256").update(s).digest();
  return timingSafeEqual(hash(given), hash(expected)) ? null : new Response("wrong passphrase", { status: 401 });
}

export class GitHubError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

export async function github<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const res = await fetch(`https://api.github.com/repos/${REPO}${path}`, {
    method,
    cache: "no-store",
    headers: {
      accept: "application/vnd.github+json",
      // 公開リポジトリなので、読むだけならなくてもよい
      ...(process.env.GITHUB_TOKEN && { authorization: `Bearer ${process.env.GITHUB_TOKEN}` }),
      "user-agent": "bone-atlas-demo",
      "x-github-api-version": "2022-11-28",
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) throw new GitHubError(res.status, `GitHub ${method} ${path.split("?")[0]}: ${res.status}`);
  return (await res.json()) as T;
}

/** GitHub の失敗を 502 (対象がないときは 404) にする。 */
export async function guarded(run: () => Promise<Response>): Promise<Response> {
  try {
    return await run();
  } catch (e) {
    if (!(e instanceof GitHubError)) throw e;
    console.error(e.message);
    return new Response(e.message, { status: e.status === 404 ? 404 : 502 });
  }
}
