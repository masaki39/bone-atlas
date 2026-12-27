import { caseIndex, json } from "@/lib/caseIndex";

export const dynamic = "force-static";

export const GET = () => json(caseIndex());
