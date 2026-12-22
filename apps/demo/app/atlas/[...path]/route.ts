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

export async function GET(req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path: parts } = await params;
  const file = path.resolve(ASSETS, ...parts);
  if (!file.startsWith(ASSETS + path.sep) || file.includes(`${path.sep}raw${path.sep}`)) {
    return new Response("not found", { status: 404 });
  }
  try {
    const body = await readFile(file);
    // 更新時刻はデプロイで揃えられることがあるので、中身から作る
    const etag = `"${createHash("sha1").update(body).digest("base64url")}"`;
    const headers = { etag, "cache-control": "public, no-cache" };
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
