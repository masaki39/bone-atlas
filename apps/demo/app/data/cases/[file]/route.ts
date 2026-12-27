import { SCENARIO_BY_ID, SCENARIOS } from "bone-atlas";
import { caseData } from "@/lib/caseData";
import { json } from "@/lib/caseIndex";

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => SCENARIOS.map((s) => ({ file: `${s.id}.json` }));

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  return json(caseData(SCENARIO_BY_ID[file.replace(/\.json$/, "")]));
}
