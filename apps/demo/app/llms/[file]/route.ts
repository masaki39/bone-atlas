import { casePath, DATA_SEARCH, dataPath } from "@/lib/caseUrl";
import { caseLines, REGION_LISTS, regionTitle } from "@/lib/caseLists";
import { SITE, SITE_NAME } from "@/lib/site";

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => REGION_LISTS.map((g) => ({ file: `${g.region}.txt` }));

/** 部位ごとの症例の一覧 (英日の名前) */
export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const g = REGION_LISTS.find((x) => `${x.region}.txt` === file)!;
  const body = `# ${SITE_NAME}: ${regionTitle(g)} (${g.count} cases)

Each line is a case ID with its English and Japanese name. For an ID such as \`pso\`: page ${SITE}${casePath("pso")}, data ${SITE}${dataPath("pso")}, pictures ${SITE}/media/pso/all.png. Search: ${SITE}${DATA_SEARCH}?q=PLIF. How to use them, and the credits to show: ${SITE}/llms.txt

${caseLines(g, "##", true)}`;
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
