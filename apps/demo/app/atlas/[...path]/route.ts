import { readFile } from "node:fs/promises";
import path from "node:path";

/** リポジトリ直下の assets/ を /atlas/* として配信する (ローカルデモ用)。 */
const ASSETS = path.resolve(process.cwd(), "../../assets");

const TYPES: Record<string, string> = {
  ".json": "application/json; charset=utf-8",
  ".glb": "model/gltf-binary",
};

export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path: parts } = await params;
  const file = path.resolve(ASSETS, ...parts);
  if (!file.startsWith(ASSETS + path.sep) || file.includes(`${path.sep}raw${path.sep}`)) {
    return new Response("not found", { status: 404 });
  }
  try {
    const body = await readFile(file);
    return new Response(body, {
      headers: { "content-type": TYPES[path.extname(file)] ?? "application/octet-stream", "cache-control": "no-store" },
    });
  } catch {
    return new Response("not found", { status: 404 });
  }
}
