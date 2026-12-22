import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { ReviewComment } from "@/lib/comments";

/**
 * レビューコメントを review-comments.json (リポジトリ直下、.gitignore 済み) に保存する (開発サーバーのみ)。
 * 夜間改善ループはこのファイルの done: false を未対応コメントとして拾う。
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

export async function GET() {
  return Response.json(await readComments());
}

/** body: { add?: { page, target?, body }, done?: { id, done }, remove?: number[] } */
export async function POST(req: Request) {
  if (process.env.NODE_ENV === "production") return new Response("disabled", { status: 403 });
  const body = (await req.json().catch(() => null)) as {
    add?: { page?: unknown; target?: unknown; body?: unknown };
    done?: { id?: unknown; done?: unknown };
    remove?: unknown;
  } | null;
  if (!body) return new Response("bad request", { status: 400 });
  const list = await readComments();
  if (body.add) {
    const text = typeof body.add.body === "string" ? body.add.body.trim() : "";
    const page = typeof body.add.page === "string" ? body.add.page : "";
    if (!text || !page.startsWith("/")) return new Response("page and body are required", { status: 400 });
    list.push({
      id: list.reduce((m, c) => Math.max(m, c.id), 0) + 1,
      page,
      target: typeof body.add.target === "string" ? body.add.target : "",
      body: text.slice(0, 4000),
      createdAt: new Date().toISOString(),
      done: false,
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
