import { caseSearch, json } from "@/lib/caseIndex";
import { DATA_SEARCH } from "@/lib/caseUrl";
import { SITE } from "@/lib/site";

const DEFAULT = 20;
const MAX = 50;

/** /data/search?q=<語>&limit=<件数>。一覧 (cases.json) は大きいので、AI が数件だけ引けるようにする */
export function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const q = (params.get("q") ?? "").trim().slice(0, 200);
  if (!q) return json({ error: `Add ?q=, for example ${SITE}${DATA_SEARCH}?q=PLIF (English or Japanese). &limit= sets the number of cases (${DEFAULT}, at most ${MAX}).` }, { status: 400 });
  const limit = Math.min(MAX, Math.max(1, Math.trunc(Number(params.get("limit"))) || DEFAULT));
  // デプロイごとに消えるので、長く置いてよい
  return json(caseSearch(q, limit), { headers: { "cache-control": "public, s-maxage=86400" } });
}
