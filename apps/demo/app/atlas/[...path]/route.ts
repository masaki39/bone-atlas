import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";

/**
 * リポジトリ直下の assets/ を /atlas/* として配信する。
 * ブラウザは毎回 ETag で確かめ (no-cache)、変わっていなければ 304 で済ませる。直したランドマークはすぐ反映される。
 */
const ASSETS = path.resolve(process.cwd(), "../../assets");

const TYPES: Record<string, string> = {
  ".json": "application/json; charset=utf-8",
  ".glb": "model/gltf-binary",
};

/**
 * /editor の保存は main へのコミットになる。Vercel の 1 日の上限でデプロイできない日にも公開版に出るよう、
 * 手動修正だけは main の最新を読む (最大で 6 分ほど遅れる)。読めないときは、デプロイに入っている写しを使う。
 */
const MANUAL = path.join(ASSETS, "landmarks.manual.json");
const LATEST = "https://raw.githubusercontent.com/masaki39/bone-atlas/main/assets/landmarks.manual.json";

async function latestManual(): Promise<Uint8Array<ArrayBuffer> | null> {
  if (process.env.VERCEL_ENV !== "production") return null;
  try {
    const res = await fetch(LATEST, { next: { revalidate: 60 }, signal: AbortSignal.timeout(2000) });
    if (!res.ok) return null;
    const text = await res.text();
    const data: unknown = JSON.parse(text);
    return data && typeof data === "object" && !Array.isArray(data) ? new TextEncoder().encode(text) : null;
  } catch {
    return null;
  }
}

export async function GET(req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path: parts } = await params;
  const file = path.resolve(ASSETS, ...parts);
  if (!file.startsWith(ASSETS + path.sep) || file.includes(`${path.sep}raw${path.sep}`)) {
    return new Response("not found", { status: 404 });
  }
  try {
    const body = (file === MANUAL && (await latestManual())) || (await readFile(file));
    // 更新時刻はデプロイで揃えられることがあるので、中身から作る
    const etag = `"${createHash("sha1").update(body).digest("base64url")}"`;
    // ほかのサイトのページからも、モデルと座標を直接読めるようにする (症例の JSON や画像と同じ)
    const headers = { etag, "cache-control": "public, no-cache", "access-control-allow-origin": "*" };
    if (matches(req.headers.get("if-none-match"), etag)) return new Response(null, { status: 304, headers });
    return new Response(body, { headers: { ...headers, "content-type": TYPES[path.extname(file)] ?? "application/octet-stream" } });
  } catch {
    return new Response("not found", { status: 404 });
  }
}

/** If-None-Match に etag があるか。途中で圧縮されると弱い ETag (W/) になって返ってくる。 */
function matches(header: string | null, etag: string): boolean {
  return !!header?.split(",").some((t) => t.trim() === "*" || t.trim().replace(/^W\//, "") === etag);
}
