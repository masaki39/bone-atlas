import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { LandmarkOverrides } from "bone-atlas";
import { denied, github, GitHubError, guarded, useFiles } from "@/lib/server/github";

/**
 * ランドマークの手動修正を assets/landmarks.manual.json に保存する。
 * 開発サーバーはファイルに書き、公開版は GitHub にコミットする (自動の再デプロイで反映される)。
 */
const REPO_PATH = "assets/landmarks.manual.json";
const FILE = path.resolve(process.cwd(), "../..", REPO_PATH);
/** プレビューでは、そのブランチにコミットする。 */
const BRANCH = process.env.VERCEL_GIT_COMMIT_REF || "main";

async function readOverrides(): Promise<LandmarkOverrides> {
  try {
    return JSON.parse(await readFile(FILE, "utf8")) as LandmarkOverrides;
  } catch {
    return {};
  }
}

export async function GET() {
  return Response.json(await readOverrides());
}

interface Body {
  set?: LandmarkOverrides;
  remove?: string[];
}

const isId = (s: unknown) => typeof s === "string" && /^[A-Za-z0-9]\w*$/.test(s);

function isValid(b: Body | null): b is Body {
  if (!b || typeof b !== "object") return false;
  const okSet = Object.entries(b.set ?? {}).every(
    ([id, o]) =>
      isId(id) && (o?.bone === undefined || isId(o.bone)) &&
      Array.isArray(o?.position) && o.position.length === 3 && o.position.every((c) => Number.isFinite(c)),
  );
  return okSet && (b.remove === undefined || (Array.isArray(b.remove) && b.remove.every(isId)));
}

function apply(current: LandmarkOverrides, body: Body): LandmarkOverrides {
  const next = { ...current };
  for (const [id, o] of Object.entries(body.set ?? {})) {
    next[id] = {
      ...(o.bone === undefined ? {} : { bone: o.bone }),
      position: o.position.map((c) => Math.round(c * 100) / 100) as [number, number, number],
    };
  }
  for (const id of body.remove ?? []) delete next[id];
  return Object.fromEntries(Object.entries(next).sort(([a], [b]) => a.localeCompare(b)));
}

const format = (o: LandmarkOverrides) => JSON.stringify(o, null, 2) + "\n";

async function commit(body: Body): Promise<LandmarkOverrides> {
  for (let attempt = 0; ; attempt++) {
    const file = await github<{ sha: string; content: string }>(`/contents/${REPO_PATH}?ref=${encodeURIComponent(BRANCH)}`);
    const before = Buffer.from(file.content, "base64").toString("utf8");
    const next = apply(JSON.parse(before) as LandmarkOverrides, body);
    if (format(next) === before) return next;
    const ids = [...Object.keys(body.set ?? {}), ...(body.remove ?? [])];
    const title = ids.length > 3 ? `${ids.slice(0, 3).join(", ")} and ${ids.length - 3} more` : ids.join(", ");
    try {
      await github(`/contents/${REPO_PATH}`, "PUT", {
        message: `Landmarks: manual correction of ${title}`,
        content: Buffer.from(format(next)).toString("base64"),
        sha: file.sha,
        branch: BRANCH,
      });
      return next;
    } catch (e) {
      // 409: 読んでから書くまでに別のコミットが入った
      if (!(e instanceof GitHubError && e.status === 409) || attempt >= 2) throw e;
    }
  }
}

/** body: { set?: LandmarkOverrides, remove?: string[] } */
export async function POST(req: Request) {
  const no = denied(req);
  if (no) return no;
  const body = (await req.json().catch(() => null)) as Body | null;
  if (!isValid(body)) return new Response("bad request", { status: 400 });
  if (!useFiles) return guarded(async () => Response.json(await commit(body)));
  const next = apply(await readOverrides(), body);
  await writeFile(FILE, format(next));
  return Response.json(next);
}
