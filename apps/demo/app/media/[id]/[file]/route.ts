import { SCENARIO_BY_ID } from "bone-atlas";
import { mediaSources, mediaType } from "@/lib/media";

/** 症例の画像と動画を固定の URL で配る。中身は GitHub の置き場にあり、一度取ったものは Vercel の CDN に残る。 */
export async function GET(req: Request, { params }: { params: Promise<{ id: string; file: string }> }) {
  const { id, file } = await params;
  const sources = Object.hasOwn(SCENARIO_BY_ID, id) ? mediaSources(id, file) : null;
  if (!sources) return missing("not found");
  // 動画の途中からの再生 (Safari は必ず範囲を指定して読む)
  const range = req.headers.get("range");
  for (const url of sources) {
    const res = await fetch(url, { headers: range ? { range } : {}, cache: "no-store" });
    if (res.status === 404) continue;
    // 混み合って断られたときは、置き場へ直接取りに行ってもらう
    if (!res.ok) return new Response(null, { status: 307, headers: { location: url, "cache-control": "no-store", "access-control-allow-origin": "*" } });
    const headers = new Headers({
      "content-type": mediaType(file),
      "access-control-allow-origin": "*",
      "accept-ranges": "bytes",
      // 描き直した画像に替わるよう、CDN には 1 時間だけ残す (過ぎても、確かめる間は前のものを返す)
      "cache-control": "public, max-age=3600",
      // 動画は CDN に残さない (残ったものは範囲の指定に全体を返すので、Safari で再生できない)
      "vercel-cdn-cache-control": file.endsWith(".mp4") ? "no-store" : "public, s-maxage=3600, stale-while-revalidate=604800",
    });
    for (const h of ["content-range", "etag"]) if (res.headers.has(h)) headers.set(h, res.headers.get(h)!);
    // 圧縮されて届いたときの長さは中身と合わない
    if (!res.headers.has("content-encoding") && res.headers.has("content-length")) headers.set("content-length", res.headers.get("content-length")!);
    return new Response(res.body, { status: res.status, headers });
  }
  return missing("not made yet: pictures of a new case appear within a few hours of its release");
}

const missing = (why: string) => new Response(why, { status: 404, headers: { "cache-control": "no-store", "access-control-allow-origin": "*" } });
