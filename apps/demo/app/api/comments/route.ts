import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { NewComment, ReviewComment } from "@/lib/comments";
import { denied, guarded, useFiles } from "@/lib/server/github";
import { addIssue, listIssues, setIssueDone } from "@/lib/server/issues";

/**
 * レビューコメントの保存。公開版は GitHub の Issue (閉じると対応済み)、
 * 開発サーバーは review-comments.json (リポジトリ直下、.gitignore 済み)。
 * ここで書けるのは合言葉を持つ作者だけ (ラベル review-comment)。ほかの人は GitHub のフォームから書く (lib/communityComment.ts)。
 * 夜間改善ループは done: false (開いている Issue) を未対応コメントとして拾う。
 */
const FILE = path.resolve(process.cwd(), "../../review-comments.json");

async function readComments(): Promise<ReviewComment[]> {
  try {
    const data = JSON.parse(await readFile(FILE, "utf8"));
    return Array.isArray(data) ? (data as ReviewComment[]) : [];
  } catch {
    return [];
  }
}

/** 読むのは誰でもできる (もとの Issue も公開)。GitHub への問い合わせを減らすため、少しの間 Vercel 側で使い回す。 */
export async function GET() {
  if (!useFiles) return guarded(async () => Response.json(await listIssues(), { headers: { "cache-control": "public, max-age=0, s-maxage=20" } }));
  return Response.json(await readComments());
}

interface Body {
  add?: { [K in keyof NewComment]?: unknown };
  done?: { id?: unknown; done?: unknown };
  remove?: unknown;
}

function parseAdd(a: NonNullable<Body["add"]>): NewComment | null {
  const text = typeof a.body === "string" ? a.body.trim().slice(0, 4000) : "";
  const page = typeof a.page === "string" ? a.page : "";
  const target = typeof a.target === "string" ? a.target : "";
  if (!text || !/^\/[\w/-]*$/.test(page) || !/^[\w-]*$/.test(target)) return null;
  const match = (v: unknown, ok: RegExp) => (typeof v === "string" && ok.test(v) ? v : undefined);
  const phase = match(a.phase, /^(before|after|\d{1,2}(\.\d)?)$/);
  const view = match(a.view, /^[a-z]{1,12}$/);
  // Issue の本文 (HTML コメントとリンクの文字) に入れるので、記号を落とす
  const label = typeof a.label === "string" ? a.label.replace(/[<>[\]{}\n\r]|--/g, "").trim().slice(0, 100) || undefined : undefined;
  return { page, target, body: text, ...(phase && { phase }), ...(view && { view }), ...(label && { label }) };
}

/** 一覧 API への反映は遅れることがあるので、書いた 1 件を差し込んで返す。 */
async function postIssue(body: Body): Promise<Response> {
  let changed: ReviewComment;
  if (body.add) {
    const add = parseAdd(body.add);
    if (!add) return new Response("page and body are required", { status: 400 });
    changed = await addIssue(add);
  } else if (body.done && Number.isInteger(body.done.id)) {
    changed = await setIssueDone(body.done.id as number, body.done.done === true);
  } else {
    return new Response("bad request", { status: 400 });
  }
  const others = (await listIssues()).filter((c) => c.id !== changed.id);
  return Response.json([...others, changed].sort((a, b) => a.id - b.id));
}

/** body: { add?: { page, target?, body, phase?, view?, label? }, done?: { id, done }, remove?: number[] } (remove は開発サーバーのみ) */
export async function POST(req: Request) {
  const no = denied(req);
  if (no) return no;
  const body = (await req.json().catch(() => null)) as Body | null;
  if (!body) return new Response("bad request", { status: 400 });
  if (!useFiles) return guarded(() => postIssue(body));
  const list = await readComments();
  if (body.add) {
    const add = parseAdd(body.add);
    if (!add) return new Response("page and body are required", { status: 400 });
    list.push({
      id: list.reduce((m, c) => Math.max(m, c.id), 0) + 1,
      ...add,
      createdAt: new Date().toISOString(),
      done: false,
      owner: true,
    });
  }
  if (body.done && typeof body.done.id === "number") {
    const c = list.find((x) => x.id === body.done!.id);
    if (!c) return new Response("not found", { status: 404 });
    c.done = body.done.done === true;
  }
  const remove = Array.isArray(body.remove) ? body.remove.filter((x): x is number => typeof x === "number") : [];
  const out = remove.length ? list.filter((c) => !remove.includes(c.id)) : list;
  await writeFile(FILE, JSON.stringify(out, null, 2) + "\n");
  return Response.json(out);
}
