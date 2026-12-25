import { caseIndex, json } from "@/lib/caseData";

export const dynamic = "force-static";

export const GET = () => json(caseIndex());
