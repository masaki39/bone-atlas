import { SCENARIO_BY_ID } from "bone-atlas";
import { CDN } from "@/lib/cases";
import { casePath } from "@/lib/caseUrl";
import { SITE, SITE_NAME } from "@/lib/site";

export const dynamic = "force-static";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

/** 図だけのページ。iframe で貼る。属性 (phase・view・lang・loop・plain) は URL の引数で渡し、画面の側で読む (ページは症例ごとに 1 つで済む) */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = Object.hasOwn(SCENARIO_BY_ID, id) ? SCENARIO_BY_ID[id] : undefined;
  if (!s) return new Response("Not found", { status: 404, headers: { "content-type": "text/plain" } });
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${esc(s.text.en.name)} | ${SITE_NAME}</title>
<link rel="canonical" href="${SITE}${casePath(id)}">
<style>html,body{margin:0;height:100%;background:#0f1216}bone-atlas{height:100vh;height:100dvh}</style>
</head>
<body>
<main aria-label="${esc(s.text.en.name)}">
<bone-atlas case="${id}"></bone-atlas>
</main>
<noscript><img src="${SITE}/media/${id}/all.png" alt="${esc(s.text.en.name)}" style="width:100%"></noscript>
<script>
const el = document.querySelector("bone-atlas");
for (const [k, v] of new URLSearchParams(location.search)) if (["phase", "view", "lang", "loop", "plain"].includes(k)) el.setAttribute(k, v);
if (el.lang) document.documentElement.lang = el.lang;
</script>
<script type="module" src="${CDN}"></script>
</body>
</html>
`;
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8" } });
}
