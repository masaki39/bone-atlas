import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { LandmarkOverrides } from "bone-atlas";

/** ランドマークの手動修正を assets/landmarks.manual.json に保存する (開発サーバーのみ)。 */
const FILE = path.resolve(process.cwd(), "../../assets/landmarks.manual.json");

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

/** body: { set?: LandmarkOverrides, remove?: string[] } */
export async function POST(req: Request) {
  if (process.env.NODE_ENV === "production") return new Response("disabled", { status: 403 });
  const body = (await req.json()) as { set?: LandmarkOverrides; remove?: string[] };
  const current = await readOverrides();
  for (const [id, o] of Object.entries(body.set ?? {})) {
    current[id] = { ...o, position: o.position.map((c) => Math.round(c * 100) / 100) as [number, number, number] };
  }
  for (const id of body.remove ?? []) delete current[id];
  const sorted = Object.fromEntries(Object.entries(current).sort(([a], [b]) => a.localeCompare(b)));
  await writeFile(FILE, JSON.stringify(sorted, null, 2) + "\n");
  return Response.json(sorted);
}
